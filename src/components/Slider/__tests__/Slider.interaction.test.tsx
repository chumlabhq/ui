import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Slider } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

beforeAll(() => {
  HTMLElement.prototype.setPointerCapture = vi.fn();
  HTMLElement.prototype.releasePointerCapture = vi.fn();
});

// jsdom lays nothing out: give every element a 100px-wide box so a pointer
// at clientX N reads as N% of the track.
const RECT = { left: 0, right: 100, width: 100, top: 0, bottom: 100, height: 100, x: 0, y: 0, toJSON: () => ({}) };
let rectSpy: ReturnType<typeof vi.spyOn> | undefined;
afterEach(() => rectSpy?.mockRestore());
const layOut = () => {
  rectSpy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(RECT as DOMRect);
};

const move = (clientX: number) =>
  act(() => {
    document.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY: 0 }));
  });
const up = () =>
  act(() => {
    document.dispatchEvent(new PointerEvent("pointerup"));
  });

describe("Slider pointer focus (SL-03)", () => {
  // preventDefault on pointerdown cancels the focus a press would give, so a
  // dragged thumb never took focus and the arrows could not fine-tune it.
  it("focuses the thumb a press grabs, so the arrow keys continue from it", () => {
    layOut();
    render(<Slider aria-label="Volume" defaultValue={50} />);
    const thumb = screen.getByRole("slider");
    fireEvent.pointerDown(thumb, { button: 0, clientX: 50, pointerId: 1 });
    expect(document.activeElement).toBe(thumb);
    up();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(thumb).toHaveAttribute("aria-valuenow", "51");
  });

  it("focuses the thumb a press on the track moves", () => {
    layOut();
    render(<Slider aria-label="Price" defaultValue={[20, 80]} />);
    const [, hi] = screen.getAllByRole("slider");
    fireEvent.pointerDown(hi.parentElement!, { button: 0, clientX: 90, pointerId: 1 });
    expect(document.activeElement).toBe(hi);
    expect(hi).toHaveAttribute("aria-valuenow", "90");
  });

  it("does not open the tooltip for a pointer's focus", () => {
    render(<Slider aria-label="Volume" defaultValue={50} showTooltip />);
    const thumb = screen.getByRole("slider");
    fireEvent.pointerDown(thumb, { button: 0, clientX: 50, pointerId: 1 });
    up();
    expect(document.activeElement).toBe(thumb);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});

describe("Slider thumbs on one value (SL-02)", () => {
  // At [100, 100] thumb 1 is on top and clamps at >= thumb 0, so dragging it
  // left did nothing and thumb 0, underneath, could not be grabbed.
  it("moves the lower thumb when the top one is dragged below the shared value", () => {
    layOut();
    const onValueChange = vi.fn();
    render(<Slider aria-label="Price" defaultValue={[100, 100]} onValueChange={onValueChange} />);
    const [lo, hi] = screen.getAllByRole("slider");
    fireEvent.pointerDown(hi, { button: 0, clientX: 100, pointerId: 1 });
    move(40);
    expect(onValueChange).toHaveBeenLastCalledWith([40, 100]);
    expect(document.activeElement).toBe(lo);
    up();
    // The thumb last used paints on top, so it can be grabbed again.
    expect(lo.style.zIndex).toBe("6");
    expect(hi.style.zIndex).toBe("5");
  });

  it("moves the upper thumb when the bottom one is dragged above the shared value", () => {
    layOut();
    const onValueChange = vi.fn();
    render(<Slider aria-label="Price" defaultValue={[0, 0]} onValueChange={onValueChange} />);
    const [lo] = screen.getAllByRole("slider");
    fireEvent.pointerDown(lo, { button: 0, clientX: 0, pointerId: 1 });
    move(70);
    expect(onValueChange).toHaveBeenLastCalledWith([0, 70]);
  });
});

describe("Slider loading (SL-04)", () => {
  it("holds the value against the keys while loading, and says it is read-only", () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={50} loading onValueChange={onValueChange} />);
    const thumb = screen.getByRole("slider");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    fireEvent.keyDown(thumb, { key: "End" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    expect(thumb).toHaveAttribute("aria-readonly", "true");
    // Still focusable: a save in flight must not drop the user's focus.
    expect(thumb).toHaveAttribute("tabindex", "0");
  });

  it("looks busy, not disabled: a wait cursor and a pulse, with the pointer still on", () => {
    render(<Slider aria-label="Volume" defaultValue={50} loading />);
    const thumb = screen.getByRole("slider");
    const control = thumb.parentElement!;
    expect(control).toHaveAttribute("data-loading");
    expect(control.className).toContain("data-[loading]:cursor-wait");
    expect(control.className).toContain("data-[loading]:animate-pulse");
    // Disabled's look, and no pointer means no wait cursor either.
    expect(control.className).not.toContain("data-[loading]:opacity-50");
    expect(control.className).not.toContain("data-[loading]:pointer-events-none");
    expect(thumb.className).toContain("data-[loading]:cursor-wait");
  });

  it("keeps a static loading cue when reduced motion removes the pulse (V3)", () => {
    // Reduced motion strips animate-pulse, and touch or keyboard users see no
    // cursor: without a static cue a loading slider looks idle and enabled.
    render(<Slider aria-label="Volume" defaultValue={50} loading />);
    const control = screen.getByRole("slider").parentElement!;
    const tokens = control.className.split(/\s+/);
    const cue = tokens.find((t) => t.startsWith("data-[loading]:motion-reduce:opacity-"));
    expect(cue).toBeDefined();
    // Dimmer than idle, but not disabled's 50: loading must not read as off.
    expect(cue).not.toBe("data-[loading]:motion-reduce:opacity-50");
  });

  it("holds the value against a press while loading", () => {
    layOut();
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={50} loading onValueChange={onValueChange} />);
    fireEvent.pointerDown(screen.getByRole("slider").parentElement!, { button: 0, clientX: 90, pointerId: 1 });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("Slider error (SL-05)", () => {
  it("marks every thumb and the fill invalid", () => {
    render(<Slider aria-label="Budget" defaultValue={[10, 40]} error errorMessage="Pick a range" />);
    const thumbs = screen.getAllByRole("slider");
    for (const thumb of thumbs) {
      expect(thumb).toHaveAttribute("aria-invalid", "true");
      expect(thumb).toHaveAttribute("data-invalid");
    }
    const fill = thumbs[0].parentElement!.children[1];
    expect(fill).toHaveAttribute("data-invalid");
    expect(fill.className).toContain("data-[invalid]:bg-cl-error");
  });

  it("sets no aria-invalid without an error", () => {
    render(<Slider aria-label="Budget" defaultValue={10} />);
    expect(screen.getByRole("slider")).not.toHaveAttribute("aria-invalid");
  });
});

describe("Slider inverted keys (SL-17)", () => {
  // Inverted lays the axis out backwards; ArrowRight raised the value and so
  // moved the thumb left, away from the arrow.
  it("moves the thumb toward the arrow on an inverted horizontal slider", () => {
    render(<Slider aria-label="Level" defaultValue={70} inverted />);
    const thumb = screen.getByRole("slider");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(thumb).toHaveAttribute("aria-valuenow", "69");
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    expect(thumb).toHaveAttribute("aria-valuenow", "71");
    // Up and Down keep their meaning on a horizontal slider.
    fireEvent.keyDown(thumb, { key: "ArrowUp" });
    expect(thumb).toHaveAttribute("aria-valuenow", "72");
  });

  it("moves the thumb toward the arrow on an inverted vertical slider", () => {
    render(<Slider aria-label="Level" defaultValue={70} inverted orientation="vertical" />);
    const thumb = screen.getByRole("slider");
    fireEvent.keyDown(thumb, { key: "ArrowUp" });
    expect(thumb).toHaveAttribute("aria-valuenow", "69");
  });
});

describe("Slider range tooltips (SL-07)", () => {
  // At [0, 20] of 1000 the two chips overlapped by 27px and read as one label.
  it("pushes two close tooltips apart, keeping a chip at the track's end in place", () => {
    layOut();
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(40);
    try {
      render(<Slider aria-label="Price" defaultValue={[0, 20]} showTooltip tooltipAlways />);
      const [tip0, tip1] = screen.getAllByRole("tooltip");
      // Centres 20px apart, chips 40px wide, 4px gutter: 24px short. The
      // chip at 0 is already half past the start, so the other takes it all.
      expect(tip0.style.getPropertyValue("--cl-tip-shift")).toBe("0px");
      expect(tip1.style.getPropertyValue("--cl-tip-shift")).toBe("24px");
      expect(tip1.style.transform).toContain("var(--cl-tip-shift, 0px)");
    } finally {
      width.mockRestore();
    }
  });

  it("splits the shortfall when both chips have room", () => {
    layOut();
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(20);
    try {
      render(<Slider aria-label="Price" defaultValue={[45, 55]} showTooltip tooltipAlways />);
      const [tip0, tip1] = screen.getAllByRole("tooltip");
      // 20 + 4 - 10 = 14 short: 7px each way.
      expect(tip0.style.getPropertyValue("--cl-tip-shift")).toBe("-7px");
      expect(tip1.style.getPropertyValue("--cl-tip-shift")).toBe("7px");
    } finally {
      width.mockRestore();
    }
  });

  it("leaves tooltips alone when they fit", () => {
    layOut();
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(20);
    try {
      render(<Slider aria-label="Price" defaultValue={[10, 90]} showTooltip tooltipAlways />);
      for (const tip of screen.getAllByRole("tooltip")) {
        expect(tip.style.getPropertyValue("--cl-tip-shift")).toBe("");
      }
    } finally {
      width.mockRestore();
    }
  });
});

describe("Slider touch target (SL-10)", () => {
  it("widens the pressable band past the 6px groove and the 20px thumb", () => {
    render(<Slider aria-label="Volume" defaultValue={50} />);
    const thumb = screen.getByRole("slider");
    const control = thumb.parentElement!;
    const band = [...control.children].find(
      (el) => el.getAttribute("aria-hidden") === "true" && (el as HTMLElement).style.top === "-9px",
    ) as HTMLElement | undefined;
    expect(band).toBeDefined();
    expect(band!.style.bottom).toBe("-9px");
    const pad = thumb.querySelector<HTMLElement>(':scope > span[aria-hidden="true"]');
    expect(pad?.style.inset).toBe("-8px");
  });
});

describe("Slider close range thumbs (V-02)", () => {
  // The top thumb's invisible hit pad covers the lower thumb's visible edge
  // when the two are close. A press there must grab the thumb whose disc it
  // is on, not drag the top thumb onto the other's value.
  const placeThumbs = (lo: HTMLElement, hi: HTMLElement, loLeft: number, hiLeft: number) => {
    const box = (left: number) => ({ left, right: left + 20, width: 20, top: 0, bottom: 20, height: 20, x: left, y: 0, toJSON: () => ({}) }) as DOMRect;
    // Own properties: a spy on an inherited method lands on the prototype
    // and would move the track too.
    Object.defineProperty(lo, "getBoundingClientRect", { value: () => box(loLeft), configurable: true });
    Object.defineProperty(hi, "getBoundingClientRect", { value: () => box(hiLeft), configurable: true });
  };

  it("gives a press on the lower thumb's disc to that thumb, even on the top thumb's pad", () => {
    layOut();
    const onValueChange = vi.fn();
    render(<Slider aria-label="Price" defaultValue={[50, 59]} onValueChange={onValueChange} />);
    const [lo, hi] = screen.getAllByRole("slider");
    // Max is on top (used last); thumbs 9px apart, Min's disc at 40-60.
    fireEvent.keyDown(hi, { key: "ArrowRight" });
    fireEvent.keyDown(hi, { key: "ArrowLeft" });
    placeThumbs(lo, hi, 40, 49);
    // 4px inside Min's left edge: outside Max's disc, inside its pad.
    fireEvent.pointerDown(hi, { button: 0, clientX: 44, clientY: 10, pointerId: 1 });
    expect(document.activeElement).toBe(lo);
    move(30);
    expect(onValueChange).toHaveBeenLastCalledWith([30, 59]);
    up();
  });

  it("keeps a press inside the top thumb's own disc on the top thumb", () => {
    layOut();
    const onValueChange = vi.fn();
    render(<Slider aria-label="Price" defaultValue={[50, 59]} onValueChange={onValueChange} />);
    const [lo, hi] = screen.getAllByRole("slider");
    placeThumbs(lo, hi, 40, 49);
    // Where the two discs overlap, the top one is what shows.
    fireEvent.pointerDown(hi, { button: 0, clientX: 52, clientY: 10, pointerId: 1 });
    expect(document.activeElement).toBe(hi);
    move(80);
    expect(onValueChange).toHaveBeenLastCalledWith([50, 80]);
    up();
  });
});

describe("Slider vertical end room (V-03)", () => {
  // The thumb centres on the track's ends; without block margin it hung 10px
  // past them, over the caption under the slider.
  it("reserves half a thumb before and after a vertical track", () => {
    render(<Slider aria-label="Level" orientation="vertical" defaultValue={0} />);
    const control = screen.getByRole("slider").parentElement!;
    expect(control.style.marginBlock).toBe("10px");
  });
});

describe("Slider active marks (V-01)", () => {
  // A rimless white active dot was invisible on the light card where it left
  // the fill, so the mark at the minimum looked like a bite out of the fill.
  it("rims an active mark with the accent, and with the error colour when invalid", () => {
    const { rerender } = render(
      <Slider aria-label="Level" defaultValue={50} marks={[{ value: 0 }, { value: 100 }]} />,
    );
    const control = screen.getByRole("slider").parentElement!;
    const active = control.querySelector<HTMLElement>('[data-state="active"]')!;
    // The mark at the minimum straddles the fill's start, so it keeps the rim.
    expect(active).toHaveAttribute("data-edge", "true");
    expect(active.className).toContain("data-[state=active]:data-[edge]:border-cl-accent");
    expect(active.className).toContain("data-[state=active]:data-[edge]:data-[invalid]:border-cl-error");
    expect(active.className).not.toContain("data-[state=active]:border-white");
    expect(active).not.toHaveAttribute("data-invalid");
    rerender(<Slider aria-label="Level" defaultValue={50} error marks={[{ value: 0 }, { value: 100 }]} />);
    expect(control.querySelector('[data-state="active"]')).toHaveAttribute("data-invalid", "true");
  });

  // V-05: the rim on a mark wholly inside the fill merged with the fill and
  // left a 2px white pinprick. Only a mark on the fill's start or end is rimmed.
  it("marks only the active dots on the fill's start or end as data-edge", () => {
    const marks = [0, 25, 50, 75, 100].map((value) => ({ value }));
    const dots = (c: HTMLElement) =>
      [...c.querySelectorAll<HTMLElement>("div")].filter((el) => el.style.width === "6px");
    const edgeOf = (c: HTMLElement) =>
      dots(c).map((el) => el.getAttribute("data-edge") === "true");

    const { container, unmount } = render(
      <Slider aria-label="Level" defaultValue={75} marks={marks} />,
    );
    expect(edgeOf(container)).toEqual([true, false, false, true, false]);
    const classes = dots(container)[1].className;
    expect(classes).toContain("data-[state=active]:border-transparent");
    expect(classes).toContain("data-[state=active]:data-[edge]:border-cl-accent");

    unmount();
    const range = render(<Slider aria-label="Level" defaultValue={[25, 100]} marks={marks} />);
    expect(edgeOf(range.container)).toEqual([false, true, false, false, true]);
  });
});
