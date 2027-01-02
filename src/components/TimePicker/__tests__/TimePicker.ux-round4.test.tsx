import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { lazyLoaded } from "../../../test/lazyLoads.js";
import { TimePicker } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

function layout({ viewport, natural, top, panelPadding = 0, headerInset = 0 }: { viewport: number; natural: number; top: number; panelPadding?: number; headerInset?: number }) {
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(viewport);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.getAttribute("role") === "dialog" ? natural : 0;
  });
  const rect = (t: number, h: number) => ({ top: t, bottom: t + h, left: 0, right: 224, width: 224, height: h, x: 0, y: t, toJSON: () => ({}) });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return (this.querySelector(":scope > input[role='combobox']") ? rect(top, 38) : rect(0, 0)) as DOMRect;
  });
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
    const style = real(el, pseudo);
    const isPanel = el.parentElement?.getAttribute("role") === "dialog" && el.parentElement.firstElementChild === el;
    const isRoot = el === document.documentElement;
    if (!isPanel && !isRoot) return style;
    return new Proxy(style, {
      get: (target, key) =>
        isPanel && key === "paddingBottom"
          ? `${panelPadding}px`
          : isRoot && key === "scrollPaddingTop"
            ? `${headerInset}px`
            : Reflect.get(target, key, target),
    });
  });
}

describe("TimePicker: an anchored clock never cuts off its Cancel/OK row", () => {
  it("becomes a sheet when more than its bottom padding would be cut off", async () => {
    // Desktop 1280x620, the field at 280-318: 290px below against a 362px clock.
    // Three quarters of it fitted, so it stayed anchored with Cancel and OK off-screen.
    layout({ viewport: 620, natural: 362, top: 280 });
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveAttribute("data-sheet"));
    expect(dialog.style.top).toBe("129px");
    expect(dialog.style.maxHeight).toBe("604px");
  });

  it("becomes a sheet on a small phone whose centred field has 36px too little room", async () => {
    // iPhone SE, 568px tall, the field at 279-317: 267px above for a 304px 12h clock.
    layout({ viewport: 568, natural: 304, top: 279, panelPadding: 12 });
    render(<TimePicker mode="clock" format="12h" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveAttribute("data-sheet"));
  });

  it("stays anchored when only the panel's bottom padding is cut", async () => {
    // 10px short, inside a 12px bottom padding: the buttons all show.
    layout({ viewport: 650, natural: 304, top: 306, panelPadding: 12 });
    render(<TimePicker mode="clock" format="12h" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.firstElementChild).not.toBeNull());
    expect(dialog).not.toHaveAttribute("data-sheet");
  });

  it("counts a fixed header as the anchored surface does", async () => {
    // iPhone 13, the field centred at 349-387 under a 64px sticky header (the
    // root's scroll-padding-top). 337px above the field "held" the 298px clock,
    // but the surface keeps out from under the header: it had 273px, opened
    // below, and cut Cancel and OK off.
    layout({ viewport: 664, natural: 298, top: 349, panelPadding: 12, headerInset: 64 });
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveAttribute("data-sheet"));
  });
});
