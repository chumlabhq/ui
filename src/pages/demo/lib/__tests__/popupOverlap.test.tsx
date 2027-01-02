import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { overlapsOpenPopup, scrollToClear, useKeepFocusClearOf, useOverlapsOpenPopup } from "../popupOverlap.js";

type Box = { left: number; top: number; width: number; height: number };

function place(el: Element, { left, top, width, height }: Box) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}),
  } as DOMRect);
}

/** The pill where the docs put it on an iPhone 13: bottom-left, 90 x 41. */
const PILL: Box = { left: 20, top: 603, width: 90, height: 41 };

function setup(trigger: string, surface: Box | null) {
  document.body.innerHTML = `
    <button id="pill">Menu</button>
    ${trigger}
    <div id="panel" style="position: fixed"><div id="list" role="listbox"></div></div>`;
  place(document.getElementById("pill")!, PILL);
  const panel = document.getElementById("panel")!;
  place(panel, surface ?? { left: 0, top: 0, width: 0, height: 0 });
  place(document.getElementById("list")!, { left: 0, top: 0, width: 0, height: 0 });
  return document.getElementById("pill")!;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("the docs menu pill's popup check", () => {
  it("is true while an open popup's surface covers the pill", () => {
    const pill = setup(
      '<button aria-haspopup="dialog" aria-expanded="true" aria-controls="list"></button>',
      { left: 37, top: 355, width: 316, height: 343 },
    );
    expect(overlapsOpenPopup(pill)).toBe(true);
  });

  it("counts a combobox that does not say aria-haspopup", () => {
    const pill = setup(
      '<input role="combobox" aria-expanded="true" aria-controls="list" />',
      { left: 37, top: 500, width: 200, height: 200 },
    );
    expect(overlapsOpenPopup(pill)).toBe(true);
  });

  it("is false for a popup that starts open far below the fold", () => {
    // DropdownDemo's "Starts open": expanded on arrival, 20000px down the page.
    const pill = setup(
      '<button aria-haspopup="listbox" aria-expanded="true" aria-controls="list"></button>',
      { left: 37, top: 20058, width: 316, height: 240 },
    );
    expect(overlapsOpenPopup(pill)).toBe(false);
  });

  it("is false once the popup closes, and for disclosures that are not popups", () => {
    const closed = setup(
      '<button aria-haspopup="dialog" aria-expanded="false" aria-controls="list"></button>',
      { left: 37, top: 355, width: 316, height: 343 },
    );
    expect(overlapsOpenPopup(closed)).toBe(false);
    // Show code: aria-expanded, no popup.
    const disclosure = setup(
      '<button aria-expanded="true" aria-controls="list"></button>',
      { left: 37, top: 355, width: 316, height: 343 },
    );
    expect(overlapsOpenPopup(disclosure)).toBe(false);
  });

  it("hides the pill through the hook, and shows it again when the popup closes", async () => {
    // A frame queue run by hand: the hook re-measures for a few frames after
    // each change, so a callback run inline would recurse.
    let queued: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      queued.push(cb);
      return queued.length;
    });
    const frame = () => {
      const run = queued;
      queued = [];
      run.forEach((cb) => cb(0));
    };
    function Pill() {
      const ref = useRef<HTMLButtonElement>(null);
      const covered = useOverlapsOpenPopup(ref);
      return <button ref={ref} data-covered={String(covered)}>Menu</button>;
    }
    const { getByText } = render(
      <>
        <Pill />
        <button aria-haspopup="dialog" aria-expanded="false" aria-controls="clock">
          Time
        </button>
        <div id="clock" style={{ position: "fixed" }} />
      </>,
    );
    const pill = getByText("Menu");
    place(pill, PILL);
    place(document.getElementById("clock")!, { left: 37, top: 355, width: 202, height: 298 });
    act(frame);
    expect(pill).toHaveAttribute("data-covered", "false");
    await act(async () => {
      getByText("Time").setAttribute("aria-expanded", "true");
      await Promise.resolve();
      frame();
    });
    expect(pill).toHaveAttribute("data-covered", "true");
    await act(async () => {
      getByText("Time").setAttribute("aria-expanded", "false");
      await Promise.resolve();
      frame();
    });
    expect(pill).toHaveAttribute("data-covered", "false");
    raf.mockRestore();
  });
});

const rect = ({ left, top, width, height }: Box) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

describe("keeping keyboard focus out from under the pill", () => {
  it("scrolls a control under the pill until it clears it, with a gap", () => {
    // A button 610-652, across the pill's 603-644.
    expect(scrollToClear(rect({ left: 20, top: 610, width: 120, height: 42 }), rect(PILL))).toBe(652 - 603 + 12);
  });

  it("leaves a control beside or above the pill alone", () => {
    expect(scrollToClear(rect({ left: 200, top: 610, width: 100, height: 30 }), rect(PILL))).toBe(0);
    expect(scrollToClear(rect({ left: 20, top: 400, width: 100, height: 30 }), rect(PILL))).toBe(0);
    expect(scrollToClear(rect({ left: 20, top: 610, width: 100, height: 30 }), rect({ left: 0, top: 0, width: 0, height: 0 }))).toBe(0);
  });

  it("leaves an element too tall to fit above the pill alone, such as main after Skip to content", () => {
    // <main> from the header down, 12,000px: its bottom is always under the pill.
    expect(scrollToClear(rect({ left: 0, top: 64, width: 768, height: 12000 }), rect(PILL))).toBe(0);
    // A control that only just fits above the pill still scrolls.
    const fits = PILL.top - 12;
    expect(scrollToClear(rect({ left: 20, top: 100, width: 120, height: fits }), rect(PILL))).toBe(100 + fits - PILL.top + 12);
  });

  it("scrolls the window when a keyboard-focused control in main lands under it", () => {
    function Shell() {
      const ref = useRef<HTMLButtonElement>(null);
      useKeepFocusClearOf(ref);
      return (
        <>
          <button ref={ref}>Menu</button>
          <main>
            <button>Under</button>
          </main>
        </>
      );
    }
    const { getByText } = render(<Shell />);
    place(getByText("Menu"), PILL);
    const under = getByText("Under");
    place(under, { left: 20, top: 610, width: 120, height: 42 });
    // jsdom does not track :focus-visible; keyboard focus is what is being modelled.
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, sel: string) {
      return sel === ":focus-visible" ? true : matches.call(this, sel);
    });
    const scrollBy = vi.fn();
    const original = window.scrollBy;
    window.scrollBy = scrollBy as typeof window.scrollBy;
    try {
      under.focus();
      expect(scrollBy).toHaveBeenCalledWith({ top: 652 - 603 + 12 });
    } finally {
      window.scrollBy = original;
    }
  });
});

describe("the docs menu pill's tooltip check", () => {
  const overlapping: Box = { left: 30, top: 590, width: 120, height: 30 };
  const clear: Box = { left: 200, top: 100, width: 120, height: 30 };

  function tooltipSetup(bubble: Box, trigger: Box) {
    document.body.innerHTML = `
      <button id="pill">Menu</button>
      <button id="save" aria-describedby="tip-1">Save</button>
      <div id="tip-1" role="tooltip" data-state="open">Saved to your library</div>`;
    place(document.getElementById("pill")!, PILL);
    place(document.getElementById("tip-1")!, bubble);
    place(document.getElementById("save")!, trigger);
    return document.getElementById("pill")!;
  }

  it("is true while an open tooltip's bubble overlaps the pill", () => {
    expect(overlapsOpenPopup(tooltipSetup(overlapping, clear))).toBe(true);
  });

  it("is true while the element an open tooltip describes sits under the pill", () => {
    expect(overlapsOpenPopup(tooltipSetup(clear, overlapping))).toBe(true);
  });

  it("is false for an open tooltip elsewhere on the page", () => {
    expect(overlapsOpenPopup(tooltipSetup(clear, clear))).toBe(false);
  });
});
