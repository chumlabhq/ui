/**
 * Docs-page defects from the final regression pass, each reproduced in a
 * browser before it was fixed here.
 *
 * - A calendar open since mount (`defaultOpen`) was never modal and never took
 *   focus, so a keyboard reader who tabbed past it left it open over the page
 *   for good: only a pointer press outside closed it.
 * - A month whose header was wider than its seven days stretched the grid's
 *   columns past the 40px cells, and the sub-pixel gaps showed as hairlines
 *   through a range band (the second month of `numberOfMonths={2}`).
 * - With week numbers, the panel came out 2px wider than a phone-width field.
 * - On a touch screen the nav arrows were 24px, the clear button 32px and the
 *   preset chips 27px tall.
 */
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act, screen } from "@testing-library/react";
import { DatePicker, DEFAULT_DATEPICKER_CLASSES } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 2, 12));
});
afterEach(() => vi.useRealTimers());

const dialogs = () => document.querySelectorAll('[role="dialog"]');
const flush = async () => {
  await act(async () => {
    vi.advanceTimersByTime(50);
  });
};

describe("a calendar open since mount", () => {
  it("closes when focus moves to something outside the field and its panel", async () => {
    const onOpenChange = vi.fn();
    render(
      <>
        <DatePicker aria-label="Date" defaultOpen onOpenChange={onOpenChange} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await flush();
    expect(dialogs()).toHaveLength(1);
    await act(async () => {
      screen.getByRole("button", { name: "Elsewhere" }).focus();
    });
    expect(dialogs()).toHaveLength(0);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Focus stays where the reader sent it, rather than being pulled back.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Elsewhere" }));
  });

  it("stays open while focus is on its own trigger or inside its panel", async () => {
    render(
      <>
        <DatePicker aria-label="Date" defaultOpen defaultValue={new Date(2027, 0, 15)} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await flush();
    await act(async () => {
      screen.getByRole("combobox").focus();
    });
    expect(dialogs()).toHaveLength(1);
    await act(async () => {
      fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    });
    expect(dialogs()).toHaveLength(1);
    expect(document.activeElement?.textContent?.trim()).toBe("15");
  });

  it("takes Tab from its trigger into the grid instead of skipping past the portaled panel", async () => {
    render(
      <>
        <DatePicker aria-label="Date" defaultOpen clearable={false} defaultValue={new Date(2027, 0, 15)} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await flush();
    await act(async () => {
      screen.getByRole("combobox").focus();
    });
    let tab!: boolean;
    await act(async () => {
      tab = fireEvent.keyDown(screen.getByRole("combobox"), { key: "Tab" });
    });
    expect(tab).toBe(false);
    expect(dialogs()).toHaveLength(1);
    expect(document.activeElement?.textContent?.trim()).toBe("15");
  });

  it("waits for the clear button, the field's last control, before Tab goes into the grid", async () => {
    render(<DatePicker aria-label="Date" defaultOpen clearable defaultValue={new Date(2027, 0, 15)} />);
    await flush();
    const trigger = screen.getByRole("combobox");
    const clear = screen.getByRole("button", { name: "Clear selection" });
    // From the trigger, the browser's own Tab (to the clear button) stands.
    expect(fireEvent.keyDown(trigger, { key: "Tab" })).toBe(true);
    // Shift+Tab is never taken.
    expect(fireEvent.keyDown(clear, { key: "Tab", shiftKey: true })).toBe(true);
    await act(async () => {
      clear.focus();
      fireEvent.keyDown(clear, { key: "Tab" });
    });
    expect(document.activeElement?.textContent?.trim()).toBe("15");
  });

  it("leaves a calendar the reader opened alone: that one holds focus itself", async () => {
    render(
      <>
        <DatePicker aria-label="Date" />
        <button type="button">Elsewhere</button>
      </>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("combobox"));
    });
    await flush();
    expect(dialogs()).toHaveLength(1);
    await act(async () => {
      screen.getByRole("button", { name: "Elsewhere" }).focus();
    });
    expect(dialogs()).toHaveLength(1);
  });
});

describe("the day grid", () => {
  it("is as wide as its days, centred, so a wider month header cannot stretch its columns", async () => {
    render(<DatePicker aria-label="Date" defaultOpen numberOfMonths={2} />);
    await flush();
    const grids = [...document.querySelectorAll<HTMLElement>('[role="grid"]')];
    expect(grids).toHaveLength(2);
    for (const grid of grids) {
      expect(grid.style.width).toBe("fit-content");
      expect(grid.style.marginInline).toBe("auto");
    }
  });
});

describe("week numbers on a phone", () => {
  it("keeps the column at 20px below 640px, so the panel fits a phone-width field", () => {
    const cls = DEFAULT_DATEPICKER_CLASSES.weekNumber.split(/\s+/);
    expect(cls).toContain("w-5");
    expect(cls).not.toContain("w-6");
  });
});

describe("touch targets", () => {
  const classes = (slot: keyof typeof DEFAULT_DATEPICKER_CLASSES) =>
    DEFAULT_DATEPICKER_CLASSES[slot].split(/\s+/);

  it("gives the nav arrows a 44px-tall press area on a coarse pointer", () => {
    expect(classes("navTrigger")).toEqual(
      expect.arrayContaining(["relative", "pointer-coarse:after:absolute", "pointer-coarse:after:-inset-y-2", "pointer-coarse:p-1.5"]),
    );
  });

  it("gives the month and year buttons a 44px-tall press area on a coarse pointer", () => {
    for (const slot of ["monthSelect", "yearSelect"] as const) {
      expect(classes(slot)).toEqual(
        expect.arrayContaining(["relative", "pointer-coarse:after:absolute", "pointer-coarse:after:-inset-y-1.5"]),
      );
    }
  });

  it("gives the clear button a 44px press area on a coarse pointer", () => {
    expect(classes("clearTrigger")).toEqual(
      expect.arrayContaining(["pointer-coarse:after:absolute", "pointer-coarse:after:-inset-1.5"]),
    );
  });

  it("makes the preset chips 36px with a press area into the gap on a coarse pointer", () => {
    expect(classes("presetTrigger")).toEqual(
      expect.arrayContaining(["relative", "pointer-coarse:min-h-9", "pointer-coarse:after:absolute", "pointer-coarse:after:-inset-y-1"]),
    );
  });
});
