import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRef } from "react";
import { act, render } from "@testing-library/react";
import { useAnchoredPosition } from "../useAnchoredPosition.js";
import { readViewport, type AnchoredPosition } from "../anchoredPosition.js";

/**
 * The hook every floating surface in the package is positioned by.
 *
 * jsdom lays nothing out, so the rects are stubbed: a trigger far below the
 * viewport, as a `defaultOpen` Dropdown, DatePicker or CascadingDropdown far
 * down a docs page has. Clamped, the surface sat pinned to the viewport's
 * bottom edge over unrelated content and followed the reader's scroll.
 */
const rect = (top: number, left: number, width: number, height: number) =>
  ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

const seen: Array<AnchoredPosition | null> = [];

function Probe({ triggerTop }: { triggerTop: number }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const floating = useRef<HTMLDivElement>(null);
  seen.push(useAnchoredPosition(trigger, floating, true, { side: "bottom", gap: 4, forceSide: true }));
  return (
    <>
      <button ref={(el) => { trigger.current = el; if (el) el.getBoundingClientRect = () => rect(triggerTop, 100, 200, 40); }}>t</button>
      <div ref={(el) => { floating.current = el; if (el) el.getBoundingClientRect = () => rect(0, 0, 200, 300); }}>f</div>
    </>
  );
}

describe("useAnchoredPosition", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { value: 1000, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    seen.length = 0;
  });

  it("leaves a surface with its trigger when the trigger is below the viewport", () => {
    render(<Probe triggerTop={2000} />);
    expect(seen.at(-1)?.top).toBe(2000 + 40 + 4);
  });

  it("never clamps a surface back over a trigger that is in view", () => {
    render(<Probe triggerTop={700} />);
    // Forced below, 300 tall from 744: it runs past the 800 px edge rather than
    // being pulled up over its 40 px trigger at 700.
    expect(seen.at(-1)?.top).toBe(700 + 40 + 4);
  });

  // V-07: a kept-mounted surface is display:none while closed, so it measures
  // 0 wide and the width correction never matched. When the surface's side
  // changed in the commit that closed it (SearchableDropdown drops the side it
  // opened on), the correction measured the hidden surface and left a
  // position on it, computed from a zero-size box; the next open near the
  // viewport's bottom came up as a 56px panel below the trigger.
  it("leaves no position on a closed surface whose side changed as it closed", () => {
    const positions: Array<AnchoredPosition | null> = [];
    function KeptMounted({ isOpen, side }: { isOpen: boolean; side: "top" | "bottom" }) {
      const trigger = useRef<HTMLButtonElement>(null);
      const floating = useRef<HTMLDivElement>(null);
      positions.push(useAnchoredPosition(trigger, floating, isOpen, { side, gap: 4, fit: true }));
      return (
        <>
          <button ref={(el) => { trigger.current = el; if (el) el.getBoundingClientRect = () => rect(690, 100, 200, 40); }}>t</button>
          <div
            ref={(el) => {
              floating.current = el;
              // Hidden, it has no box.
              if (el) el.getBoundingClientRect = () => (isOpen ? rect(0, 0, 200, 283) : rect(0, 0, 0, 0));
            }}
          >
            f
          </div>
        </>
      );
    }
    const { rerender } = render(<KeptMounted isOpen side="top" />);
    expect(positions.at(-1)?.side).toBe("top");
    rerender(<KeptMounted isOpen={false} side="bottom" />);
    expect(positions.at(-1)).toBeNull();
    rerender(<KeptMounted isOpen side="bottom" />);
    // Reopened with 66px below and 686px above: the 283px panel goes up.
    expect(positions.at(-1)?.side).toBe("top");
    expect(positions.at(-1)?.maxHeight).toBeGreaterThan(283);
  });

  describe("what it re-measures on", () => {
    const observed: Element[] = [];
    const Original = globalThis.ResizeObserver;
    beforeEach(() => {
      observed.length = 0;
      globalThis.ResizeObserver = class {
        observe(el: Element) { observed.push(el); }
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    });
    afterEach(() => {
      globalThis.ResizeObserver = Original;
      vi.restoreAllMocks();
    });

    it("watches the page's own box, so content landing above the trigger moves the surface", () => {
      render(<Probe triggerTop={200} />);
      expect(observed).toContain(document.documentElement);
    });
  });

  describe("committing a scroll's measurement", () => {
    it("commits in the frame it measures in, so a submenu measured next reads its moved row", () => {
      const frames: FrameRequestCallback[] = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
        frames.push(cb);
        return frames.length;
      });
      vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
      let triggerTop = 200;
      function Moving() {
        const trigger = useRef<HTMLButtonElement>(null);
        const floating = useRef<HTMLDivElement>(null);
        const p = useAnchoredPosition(trigger, floating, true, { gap: 4 });
        return (
          <>
            <button ref={(el) => { trigger.current = el; if (el) el.getBoundingClientRect = () => rect(triggerTop, 100, 200, 40); }}>t</button>
            <div data-testid="surface" data-top={p?.top} ref={(el) => { floating.current = el; if (el) el.getBoundingClientRect = () => rect(0, 0, 200, 100); }}>f</div>
          </>
        );
      }
      const { getByTestId } = render(<Moving />);
      expect(getByTestId("surface").dataset.top).toBe("244");
      triggerTop = 80;
      window.dispatchEvent(new Event("scroll"));
      const frame = frames.pop();
      expect(frame).toBeDefined();
      // Outside `act`: without a synchronous commit the DOM still holds 244.
      frame!(0);
      expect(getByTestId("surface").dataset.top).toBe("124");
    });
  });

  describe("a surface capped under fit", () => {
    it("decides its side from the height it hides, so a menu that grows after opening flips", () => {
      // Opened on a 40 px loading row under a trigger at 600: capped to the
      // 188 px below. Then 300 px of options arrive; the box stays at the cap
      // and the rest is scrolled inside it.
      let content = 40;
      const positions: Array<AnchoredPosition | null> = [];
      function Growing({ tick }: { tick: number }) {
        const trigger = useRef<HTMLButtonElement>(null);
        const floating = useRef<HTMLDivElement>(null);
        positions.push(useAnchoredPosition(trigger, floating, true, { gap: 4, fit: true, side: "bottom" }));
        void tick;
        return (
          <>
            <button ref={(el) => { trigger.current = el; if (el) el.getBoundingClientRect = () => rect(600, 100, 200, 40); }}>t</button>
            <div
              ref={(el) => {
                floating.current = el;
                if (!el) return;
                const box = () => Math.min(content, 800 - 644 - 8);
                el.getBoundingClientRect = () => rect(0, 0, 200, box());
                Object.defineProperty(el, "clientHeight", { get: box, configurable: true });
                Object.defineProperty(el, "scrollHeight", { get: () => content, configurable: true });
              }}
            >
              f
            </div>
          </>
        );
      }
      const { rerender } = render(<Growing tick={0} />);
      expect(positions.at(-1)?.side).toBe("bottom");
      content = 300;
      rerender(<Growing tick={1} />);
      act(() => {
        window.dispatchEvent(new Event("resize"));
      });
      expect(positions.at(-1)?.side).toBe("top");
    });
  });

  describe("readViewport", () => {
    afterEach(() => {
      document.documentElement.style.scrollPaddingTop = "";
      document.documentElement.style.scrollPaddingBottom = "";
      document.body.style.overflow = "";
    });

    it("reads a fixed header and footer from the root's scroll-padding", () => {
      document.documentElement.style.scrollPaddingTop = "64px";
      document.documentElement.style.scrollPaddingBottom = "auto";
      const v = readViewport();
      expect(v.insetTop).toBe(64);
      expect(v.insetBottom).toBe(0);
    });

    it("reads how far the page can scroll, and none under a scroll lock", () => {
      const root = document.scrollingElement ?? document.documentElement;
      vi.spyOn(root, "scrollHeight", "get").mockReturnValue(3000);
      vi.spyOn(root, "clientHeight", "get").mockReturnValue(800);
      root.scrollTop = 500;
      vi.spyOn(root, "scrollTop", "get").mockReturnValue(500);
      expect(readViewport()).toMatchObject({ scrollUp: 500, scrollDown: 1700 });
      document.body.style.overflow = "hidden";
      expect(readViewport()).toMatchObject({ scrollUp: 0, scrollDown: 0 });
      vi.restoreAllMocks();
    });
  });
});
