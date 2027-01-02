/**
 * What the trigger says, and which months the calendar offers.
 *
 * Each case here was a defect on the docs page: a French value in US order, a
 * half-picked range indistinguishable from a single date, three full dates
 * truncated mid-word, month and year lists that led past `maxDate` to a grid
 * with nothing to pick, and two months repeating each other's edge days.
 */
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act, screen, within } from "@testing-library/react";
import { fr, de } from "date-fns/locale";
import { DatePicker, DEFAULT_DATEPICKER_CLASSES } from "../index.js";
import { MarkerTooltip } from "../MarkerTooltip.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 2, 12));
});
afterEach(() => vi.useRealTimers());

const trigger = () => screen.getByRole("combobox");

const open = async () => {
  await act(async () => {
    fireEvent.click(trigger());
  });
  await act(async () => {
    vi.advanceTimersByTime(50);
  });
};

const listOptions = async (name: "Select month" | "Select year", index = 0) => {
  await act(async () => {
    fireEvent.click(screen.getAllByRole("button", { name })[index]);
  });
  return within(screen.getByRole("listbox", { name })).getAllByRole("option").map((o) => o.textContent);
};

describe("DatePicker trigger text", () => {
  it("formats the value in the locale's own order when no dateFormat is given", () => {
    const { unmount } = render(<DatePicker aria-label="Date" locale={fr} value={new Date(2027, 0, 12)} />);
    expect(trigger()).toHaveTextContent("12 janv. 2027");
    unmount();
    render(<DatePicker aria-label="Date" locale={de} value={new Date(2027, 0, 12)} />);
    expect(trigger()).toHaveTextContent("12. Jan. 2027");
  });

  it("keeps the English default as it was", () => {
    render(<DatePicker aria-label="Date" value={new Date(2027, 0, 12)} />);
    expect(trigger()).toHaveTextContent("Jan 12, 2027");
  });

  it("still honours an explicit dateFormat under a locale", () => {
    render(<DatePicker aria-label="Date" locale={fr} dateFormat="dd/MM/yyyy" value={new Date(2027, 0, 12)} />);
    expect(trigger()).toHaveTextContent("12/01/2027");
  });

  it("marks a half-picked range as waiting for its end", () => {
    render(<DatePicker aria-label="Stay" selectionMode="range" value={{ start: new Date(2027, 0, 9), end: null }} />);
    expect(trigger()).toHaveTextContent("Jan 9, 2027 – …");
  });

  it("joins a whole range with an en dash", () => {
    render(<DatePicker aria-label="Stay" selectionMode="range" value={{ start: new Date(2027, 0, 9), end: new Date(2027, 0, 12) }} />);
    expect(trigger()).toHaveTextContent("Jan 9, 2027 – Jan 12, 2027");
  });

  it("shows the first of several dates and a count of the rest", () => {
    render(
      <DatePicker
        aria-label="Days"
        selectionMode="multiple"
        value={[new Date(2027, 0, 12), new Date(2027, 0, 15), new Date(2027, 0, 20)]}
      />,
    );
    expect(trigger()).toHaveTextContent("Jan 12, 2027 +2 more");
  });

  it("marks the placeholder so it can take the muted colour", () => {
    const { rerender } = render(<DatePicker aria-label="Date" value={null} />);
    expect(trigger()).toHaveAttribute("data-placeholder");
    rerender(<DatePicker aria-label="Date" value={new Date(2027, 0, 12)} />);
    expect(trigger()).not.toHaveAttribute("data-placeholder");
  });

  it("isolates the value's and the label's text so its punctuation stays put", () => {
    // Isolated in a <bdi>, not `unicode-bidi: plaintext` on the box: that made
    // the box an LTR paragraph and misaligned it in an RTL field. See
    // DatePicker.round2.test.tsx.
    render(<DatePicker label="Required date" required placeholder="Pick a date..." />);
    expect(screen.getByText("Pick a date...").tagName).toBe("BDI");
    expect(screen.getByText("Required date").tagName).toBe("BDI");
  });
});

describe("DatePicker month and year lists", () => {
  it("offers only the months and years minDate and maxDate allow", async () => {
    render(<DatePicker aria-label="Date" minDate={new Date(2026, 11, 26)} maxDate={new Date(2027, 1, 1)} />);
    await open();
    expect(await listOptions("Select year")).toEqual(["2026", "2027"]);
  });

  it("drops the months outside the bounds in the shown year", async () => {
    render(<DatePicker aria-label="Date" minDate={new Date(2026, 11, 26)} maxDate={new Date(2027, 1, 1)} />);
    await open();
    expect(await listOptions("Select month")).toEqual(["January", "February"]);
  });

  it("treats disablePast as a lower bound", async () => {
    render(<DatePicker aria-label="Date" disabledDates={{ disablePast: true }} />);
    await open();
    expect((await listOptions("Select year"))[0]).toBe("2027");
  });

  it("stops the next-year arrow at the last month with a day to pick", async () => {
    render(<DatePicker aria-label="Date" maxDate={new Date(2027, 2, 10)} />);
    await open();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    });
    expect(screen.getByRole("grid")).toHaveAccessibleName("March 2027");
  });
});

describe("DatePicker with two months", () => {
  it("hides outside days by default, so no day appears twice", async () => {
    render(<DatePicker aria-label="Stay" selectionMode="range" numberOfMonths={2} />);
    await open();
    const days = screen.getAllByRole("gridcell").map((c) => c.id);
    expect(new Set(days).size).toBe(days.length);
    expect(document.querySelector("[data-outside]")).toBeNull();
  });

  it("still shows them when asked", async () => {
    render(<DatePicker aria-label="Stay" selectionMode="range" numberOfMonths={2} showOutsideDays />);
    await open();
    expect(document.querySelector("[data-outside]")).not.toBeNull();
  });

  it("gives both grids the same number of rows", async () => {
    // January 2027 fills six rows from a Sunday start, February five.
    render(<DatePicker aria-label="Stay" selectionMode="range" numberOfMonths={2} defaultValue={{ start: new Date(2027, 0, 9), end: null }} />);
    await open();
    const rows = screen.getAllByRole("grid").map((g) => within(g).getAllByRole("row").length);
    expect(rows).toEqual([7, 7]);
  });

  it("moves to the chosen month of the second grid, not a year away", async () => {
    render(<DatePicker aria-label="Stay" selectionMode="range" numberOfMonths={2} defaultValue={{ start: new Date(2026, 11, 9), end: null }} />);
    await open();
    await listOptions("Select month", 1);
    await act(async () => {
      fireEvent.click(screen.getByRole("option", { name: /March/ }));
    });
    expect(screen.getAllByRole("grid").map((g) => g.getAttribute("aria-label"))).toEqual(["February 2027", "March 2027"]);
  });
});

describe("DatePicker day and list styling", () => {
  const item = DEFAULT_DATEPICKER_CLASSES.item.split(" ");

  it("fills the band between range endpoints, not only its text", () => {
    expect(item).toContain("data-[range=middle]:bg-cl-accent-bg");
  });

  it("previews the range end under the pointer before it is picked", () => {
    expect(item.some((c) => c.startsWith("data-[range=end]:not-data-[selected]:ring"))).toBe(true);
  });

  it("marks a disabled day differently from an outside one", () => {
    expect(item).toContain("data-[disabled]:line-through");
  });

  it("keeps day cells at 40px on a coarse pointer", () => {
    expect(item).toEqual(expect.arrayContaining(["pointer-coarse:w-10", "pointer-coarse:h-10"]));
  });

  it("opens the year list from the end of its button, inside the panel", async () => {
    render(<DatePicker aria-label="Date" />);
    await open();
    await listOptions("Select year");
    expect(screen.getByRole("listbox", { name: "Select year" }).style.insetInlineEnd).toBe("0");
  });
});

describe("MarkerTooltip", () => {
  it("is held inside the calendar's edges rather than centred past them", () => {
    render(
      <MarkerTooltip
        marker={{ date: new Date(2027, 0, 17), label: "Vacation" }}
        position={{ top: 100, left: 2, minLeft: 50, maxRight: 300 }}
        placement="top"
      />,
    );
    expect(screen.getByRole("tooltip").style.translate).toBe("48px 0");
  });
});
