/**
 * Docs-page defects from the second QA round, each reproduced in a browser
 * before it was fixed here.
 *
 * - The month and year lists dropped focus to <body> when they closed, and
 *   Escape inside one closed the whole calendar.
 * - The arrows at minDate / maxDate clamped silently and looked broken.
 * - The active preset was marked only by its fill.
 * - The label and value took their direction from their own text, so an
 *   English value sat against the icon in an RTL field.
 * - WebKit drew a focus ring on the seed day after a tap; the panel now records
 *   a pointer opening so the ring waits for a key.
 * - The default range's round caps left corner gaps beside the square band.
 */
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act, screen, within } from "@testing-library/react";
import { DatePicker, DEFAULT_DATEPICKER_CLASSES } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";
import { lazyLoaded } from "../../../test/lazyLoads.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 2, 12));
});
afterEach(() => vi.useRealTimers());

const trigger = () => screen.getByRole("combobox");
const panel = () => screen.queryByRole("dialog");
const flush = async () => {
  await act(async () => {
    vi.advanceTimersByTime(50);
  });
};
const open = async () => {
  await act(async () => {
    fireEvent.click(trigger());
  });
  await flush();
};
const key = async (target: Element, k: string) => {
  await act(async () => {
    fireEvent.keyDown(target, { key: k });
  });
  await flush();
};

describe("DatePicker month and year lists, by keyboard", () => {
  it("returns focus to the year button when Enter commits a year", async () => {
    render(<DatePicker aria-label="Date" />);
    await open();
    const yearButton = screen.getByRole("button", { name: "Select year" });
    await act(async () => {
      fireEvent.click(yearButton);
    });
    await flush();
    const listbox = screen.getByRole("listbox", { name: "Select year" });
    await key(document.activeElement!, "ArrowDown");
    await key(document.activeElement!, "ArrowDown");
    expect(listbox.contains(document.activeElement)).toBe(true);
    await key(document.activeElement!, "Enter");

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("grid")).toHaveAccessibleName("January 2029");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Select year" }));

    // And the calendar still answers Escape.
    await key(document.activeElement!, "Escape");
    expect(panel()).toBeNull();
  });

  it("closes only the list on Escape, not the calendar", async () => {
    render(<DatePicker aria-label="Date" />);
    await open();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Select month" }));
    });
    await flush();
    const option = within(screen.getByRole("listbox", { name: "Select month" })).getAllByRole("option")[0];
    await key(option, "Escape");

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Select month" }));
  });

  it("returns focus to the button when an option is clicked", async () => {
    render(<DatePicker aria-label="Date" />);
    await open();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Select month" }));
    });
    await flush();
    const march = within(screen.getByRole("listbox", { name: "Select month" })).getByRole("option", { name: "March" });
    await act(async () => {
      fireEvent.click(march);
    });
    await flush();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Select month" }));
  });
});

describe("DatePicker month arrows at the bounds", () => {
  const nav = (name: string) => screen.getByRole("button", { name });

  it("marks the arrows unavailable at minDate and maxDate, and keeps them focusable", async () => {
    render(<DatePicker aria-label="Date" minDate={new Date(2026, 11, 26)} maxDate={new Date(2027, 1, 1)} />);
    await open();
    expect(screen.getByRole("grid")).toHaveAccessibleName("January 2027");
    for (const name of ["Previous year", "Previous month", "Next month", "Next year"]) {
      expect(nav(name)).not.toHaveAttribute("aria-disabled");
    }

    await act(async () => {
      fireEvent.click(nav("Next month"));
    });
    expect(screen.getByRole("grid")).toHaveAccessibleName("February 2027");
    expect(nav("Next month")).toHaveAttribute("aria-disabled", "true");
    expect(nav("Next year")).toHaveAttribute("aria-disabled", "true");
    expect(nav("Previous month")).not.toHaveAttribute("aria-disabled");
    // Not `disabled`: a disabled button would drop the focus the click gave it.
    expect(nav("Next month")).not.toBeDisabled();
    expect(document.activeElement).toBe(nav("Next month"));

    await act(async () => {
      fireEvent.click(nav("Previous month"));
    });
    await act(async () => {
      fireEvent.click(nav("Previous month"));
    });
    expect(screen.getByRole("grid")).toHaveAccessibleName("December 2026");
    expect(nav("Previous month")).toHaveAttribute("aria-disabled", "true");
    expect(nav("Previous year")).toHaveAttribute("aria-disabled", "true");
  });

  it("treats disablePast as the lower bound for the arrows", async () => {
    render(<DatePicker aria-label="Date" disabledDates={{ disablePast: true }} />);
    await open();
    expect(screen.getByRole("button", { name: "Previous month" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Next month" })).not.toHaveAttribute("aria-disabled");
  });
});

describe("DatePicker presets", () => {
  it("tells assistive tech which preset is in effect", async () => {
    const today = new Date(2027, 0, 2);
    render(
      <DatePicker
        aria-label="Date"
        showPresets
        value={today}
        presets={[
          { label: "Today", getValue: () => today },
          { label: "Tomorrow", getValue: () => new Date(2027, 0, 3) },
        ]}
      />,
    );
    await open();
    await lazyLoaded();
    await flush();
    const group = screen.getByRole("group", { name: "Date presets" });
    expect(within(group).getByRole("button", { name: "Today" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Tomorrow" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("DatePicker text direction", () => {
  it("isolates the label, value and description text without re-directioning their boxes", () => {
    render(<DatePicker label="Required date" required description="Any day." placeholder="Pick a date..." />);
    const value = screen.getByText("Pick a date...");
    const label = screen.getByText("Required date");
    expect(value.tagName).toBe("BDI");
    expect(label.tagName).toBe("BDI");
    expect(screen.getByText("Any day.").tagName).toBe("BDI");
    // `unicode-bidi: plaintext` on the box made English text an LTR paragraph,
    // and `text-start` then aligned it to the wrong side of an RTL field.
    expect(value.parentElement!.className).not.toContain("plaintext");
    expect(label.parentElement!.className).not.toContain("plaintext");
    expect(trigger()).toHaveAccessibleName("Required date");
  });
});

describe("DatePicker focus ring after a pointer opening", () => {
  it("records a pointer opening on the panel and clears it on the first key", async () => {
    render(<DatePicker aria-label="Date" />);
    await act(async () => {
      fireEvent.pointerDown(trigger());
      fireEvent.click(trigger());
    });
    await flush();
    expect(panel()).toHaveAttribute("data-pointer-opened");

    await key(document.activeElement!, "ArrowRight");
    expect(panel()).not.toHaveAttribute("data-pointer-opened");
  });

  it("does not record a keyboard opening", async () => {
    render(<DatePicker aria-label="Date" />);
    trigger().focus();
    await act(async () => {
      fireEvent.keyDown(trigger(), { key: "Enter" });
    });
    await flush();
    expect(panel()).not.toBeNull();
    expect(panel()).not.toHaveAttribute("data-pointer-opened");
  });

  it("gates the default ring width, not its colour, on that attribute", () => {
    const item = DEFAULT_DATEPICKER_CLASSES.item.split(" ");
    expect(item).toContain("not-in-data-[pointer-opened]:focus-visible:ring-2");
    expect(item).not.toContain("focus-visible:ring-2");
    expect(item).toContain("focus-visible:ring-cl-accent");
  });
});

describe("DatePicker default range caps", () => {
  // Not on an unselected end (the hover preview): round3 tests that it stays a
  // full circle.
  it("squares a cap's inner side where it meets the band", () => {
    const item = DEFAULT_DATEPICKER_CLASSES.item.split(" ");
    expect(item).toContain("[&[data-range]:not([data-range=end]:not([data-selected])):has(+[data-range]:not([data-range=end]:not([data-selected])))]:rounded-e-none");
    expect(item).toContain("[[data-range]:not([data-range=end]:not([data-selected]))+&[data-range]:not([data-range=end]:not([data-selected]))]:rounded-s-none");
  });
});
