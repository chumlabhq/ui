import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResizablePanel } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => {
  setReducedMotion(false);
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
});

const renderPanel = (
  props: Partial<React.ComponentPropsWithoutRef<typeof ResizablePanel>> = {},
) =>
  render(
    <ResizablePanel defaultValue={300} minValue={100} maxValue={500} {...props}>
      <div>Panel Content</div>
    </ResizablePanel>,
  );

describe("ResizablePanel — whole pixels on a drag", () => {
  it("rounds a fractional pointer delta before onValueChange", () => {
    const onValueChange = vi.fn();
    renderPanel({ onValueChange });
    const sep = screen.getByRole("separator");
    fireEvent.pointerDown(sep, { clientX: 100, button: 0, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 137.37 });
    expect(onValueChange).toHaveBeenLastCalledWith(337);
    expect(sep).toHaveAttribute("aria-valuenow", "337");
  });
});

describe("ResizablePanel — a drag stops where the layout stops the panel", () => {
  // jsdom lays nothing out, so the rendered size is stubbed: a CSS cap such as
  // max-w-full that holds the panel at 316px whatever its width style says.
  const CAP = 316;
  let spy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    spy = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        const width = parseFloat(this.style.width);
        return Number.isNaN(width) ? 0 : Math.min(width, CAP);
      });
  });
  afterEach(() => spy.mockRestore());

  it("caps the value at the rendered width instead of running on to maxValue", () => {
    const onValueChange = vi.fn();
    const onResizeEnd = vi.fn();
    renderPanel({ onValueChange, onResizeEnd });
    const sep = screen.getByRole("separator");
    fireEvent.pointerDown(sep, { clientX: 100, button: 0, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 200 });
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    expect(onValueChange).toHaveBeenLastCalledWith(CAP);
    fireEvent.pointerMove(document, { clientX: 400 });
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    fireEvent.pointerUp(document);
    expect(onResizeEnd).toHaveBeenLastCalledWith(CAP);
  });

  it("follows the pointer straight back, with no overshoot to undo", () => {
    renderPanel();
    const sep = screen.getByRole("separator");
    fireEvent.pointerDown(sep, { clientX: 100, button: 0, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 400 });
    fireEvent.pointerMove(document, { clientX: 80 });
    // start 300 + (80 - 100) = 280: the handle moves on the first pixel back.
    expect(sep).toHaveAttribute("aria-valuenow", "280");
  });

  it("does not change the value on a bare press over a capped panel", () => {
    const onValueChange = vi.fn();
    renderPanel({ defaultValue: 400, onValueChange });
    const sep = screen.getByRole("separator");
    // The first render already fits 400 to what shows.
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    onValueChange.mockClear();
    fireEvent.pointerDown(sep, { clientX: 100, button: 0, pointerId: 1 });
    fireEvent.pointerUp(document);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
  });

  it("stops keyboard End at the rendered width, callbacks included", async () => {
    const onValueChange = vi.fn();
    const onResizeEnd = vi.fn();
    renderPanel({ onValueChange, onResizeEnd });
    const sep = screen.getByRole("separator");
    sep.focus();
    await userEvent.keyboard("{End}");
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    expect(onValueChange).toHaveBeenLastCalledWith(CAP);
    expect(onResizeEnd).toHaveBeenLastCalledWith(CAP);
    // The probe puts the style back: the panel asks for what it reports.
    expect(sep.parentElement!.style.width).toBe(`${CAP}px`);
  });

  it("does not move the value on an arrow past the rendered width", async () => {
    const onValueChange = vi.fn();
    renderPanel({ defaultValue: CAP, onValueChange });
    const sep = screen.getByRole("separator");
    sep.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    await userEvent.keyboard("{ArrowLeft}");
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP - 10));
  });

  it("steps down from a value the layout was already capping to what shows", async () => {
    const onValueChange = vi.fn();
    renderPanel({ defaultValue: 450, onValueChange });
    const sep = screen.getByRole("separator");
    sep.focus();
    // 450 asked for, 316 on screen: the first render reports 316, and
    // ArrowLeft steps from there, not to an unseen 440.
    expect(onValueChange).toHaveBeenLastCalledWith(CAP);
    await userEvent.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith(CAP - 10);
  });

  it("fits the first render to the rendered width, before any gesture", () => {
    const onValueChange = vi.fn();
    const onResizeStart = vi.fn();
    renderPanel({ defaultValue: 450, onValueChange, onResizeStart });
    const sep = screen.getByRole("separator");
    expect(sep).toHaveAttribute("aria-valuenow", String(CAP));
    expect(sep).toHaveAttribute("aria-valuetext", `${CAP} pixels`);
    expect(onValueChange).toHaveBeenLastCalledWith(CAP);
    // Not a user gesture: no resize lifecycle.
    expect(onResizeStart).not.toHaveBeenCalled();
  });

  it("tells a controlled parent the fitted value on the first render", () => {
    const onValueChange = vi.fn();
    renderPanel({ value: 400, onValueChange });
    expect(onValueChange).toHaveBeenLastCalledWith(CAP);
  });

  it("leaves a value that fits alone on the first render", () => {
    const onValueChange = vi.fn();
    renderPanel({ defaultValue: 250, onValueChange });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "250");
  });
});

describe("ResizablePanel — a container resize refits the value", () => {
  let cap = 1000;
  let callbacks: ResizeObserverCallback[] = [];
  const OriginalRO = globalThis.ResizeObserver;
  let spy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    cap = 1000;
    callbacks = [];
    globalThis.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        callbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    spy = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        const width = parseFloat(this.style.width);
        return Number.isNaN(width) ? 0 : Math.min(width, cap);
      });
  });
  afterEach(() => {
    globalThis.ResizeObserver = OriginalRO;
    spy.mockRestore();
  });
  const resize = (next: number) => {
    cap = next;
    act(() => {
      for (const cb of callbacks) cb([], {} as ResizeObserver);
    });
  };

  it("drops a value at maxValue to the width a narrower window leaves", async () => {
    const onValueChange = vi.fn();
    renderPanel({ onValueChange });
    const sep = screen.getByRole("separator");
    sep.focus();
    await userEvent.keyboard("{End}");
    expect(sep).toHaveAttribute("aria-valuenow", "500");
    resize(246);
    expect(sep).toHaveAttribute("aria-valuenow", "246");
    expect(onValueChange).toHaveBeenLastCalledWith(246);
  });

  it("never reports below minValue, however narrow the container", () => {
    renderPanel();
    resize(60);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "100");
  });

  it("waits out a running width transition instead of fitting to a frame of it", () => {
    const running = [{ playState: "running", transitionProperty: "width" }];
    const proto = HTMLElement.prototype as unknown as { getAnimations?: () => unknown[] };
    const saved = proto.getAnimations;
    proto.getAnimations = () => running;
    try {
      renderPanel();
      const sep = screen.getByRole("separator");
      resize(200);
      expect(sep).toHaveAttribute("aria-valuenow", "300");
      running.length = 0;
      resize(200);
      expect(sep).toHaveAttribute("aria-valuenow", "200");
    } finally {
      proto.getAnimations = saved;
    }
  });

  it("does not refit in the middle of a pointer drag", () => {
    renderPanel();
    const sep = screen.getByRole("separator");
    fireEvent.pointerDown(sep, { clientX: 100, button: 0, pointerId: 1 });
    resize(200);
    expect(sep).toHaveAttribute("aria-valuenow", "300");
    fireEvent.pointerUp(document);
  });
});

describe("ResizablePanel — keyboard without a layout cap", () => {
  it("still takes End to maxValue when the panel renders at full size", async () => {
    const spy = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        const width = parseFloat(this.style.width);
        return Number.isNaN(width) ? 0 : width;
      });
    try {
      renderPanel();
      const sep = screen.getByRole("separator");
      sep.focus();
      await userEvent.keyboard("{End}");
      expect(sep).toHaveAttribute("aria-valuenow", "500");
    } finally {
      spy.mockRestore();
    }
  });
});

describe("ResizablePanel — handle affordance", () => {
  it("paints a resting fill on the default handle, and none when unstyled", () => {
    const { unmount } = renderPanel();
    const tokens = screen.getByRole("separator").className.split(" ");
    expect(tokens).toEqual(expect.arrayContaining(["bg-cl-border-input", "rounded-full"]));
    unmount();
    renderPanel({ unstyled: true });
    expect(screen.getByRole("separator").className.split(" ")).not.toContain("bg-cl-border-input");
  });

  it("insets the bar from the panel's ends, keeping it at least 24px long", () => {
    const { unmount } = renderPanel();
    const horizontal = screen.getByRole("separator").className.split(" ");
    expect(horizontal).toContain("inset-y-[clamp(0px,calc(50%-0.75rem),0.5rem)]");
    expect(horizontal).not.toContain("h-full");
    unmount();
    renderPanel({ resizeDirection: "top" });
    const vertical = screen.getByRole("separator").className.split(" ");
    expect(vertical).toContain("inset-x-[clamp(0px,calc(50%-0.75rem),0.5rem)]");
    expect(vertical).not.toContain("w-full");
  });

  it("widens the touch target across the drag axis to 24px on a coarse pointer", () => {
    const { unmount } = renderPanel();
    expect(screen.getByRole("separator").className.split(" ")).toEqual(
      expect.arrayContaining(["w-2", "pointer-coarse:after:absolute", "pointer-coarse:after:-inset-x-2"]),
    );
    unmount();
    renderPanel({ resizeDirection: "bottom" });
    expect(screen.getByRole("separator").className.split(" ")).toEqual(
      expect.arrayContaining(["h-2", "pointer-coarse:after:absolute", "pointer-coarse:after:-inset-y-2"]),
    );
  });
});
