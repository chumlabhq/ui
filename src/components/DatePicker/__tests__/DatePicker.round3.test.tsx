/**
 * Docs-page defects from the third QA round, each reproduced in a browser
 * before it was fixed here.
 *
 * - The marked-days line repeated a multi-day label once per day ("17 Vacation
 *   · 18 Vacation · 19 Vacation") and wrapped in the middle of an entry.
 * - Weekday headers whose abbreviation ends in a stop ("dim.", "So.") drew the
 *   stop before the word in RTL.
 * - While the end of a range was being chosen, the hovered cell lost the
 *   rounding on its inner side and read as a clipped ring.
 */
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act, screen } from "@testing-library/react";
import { fr } from "date-fns/locale";
import { DatePicker, DEFAULT_DATEPICKER_CLASSES } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 2, 12));
});
afterEach(() => vi.useRealTimers());

const trigger = () => screen.getByRole("combobox");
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
const markerList = () => document.querySelector("[data-marker-list]");
const day = (d: number) =>
  document.querySelector<HTMLElement>(
    `[role=gridcell][id$="-day-${new Date(2027, 0, d).toISOString()}"]`,
  )!;

describe("DatePicker marked-days line", () => {
  it("joins consecutive days with the same label into one entry", async () => {
    const vacation = { label: "Vacation", color: "#f59e0b" };
    render(
      <DatePicker
        aria-label="Date"
        value={new Date(2027, 0, 10)}
        markers={[
          { date: new Date(2027, 0, 17), ...vacation },
          { date: new Date(2027, 0, 18), ...vacation },
          { date: new Date(2027, 0, 19), ...vacation },
          // A gap starts a new entry, and so does another label on the next day.
          { date: new Date(2027, 0, 21), ...vacation },
          { date: new Date(2027, 0, 22), label: "Review", color: "#6366f1" },
        ]}
      />,
    );
    await open();

    expect(markerList()?.textContent).toBe("17–19 Vacation · 21 Vacation · 22 Review");
  });

  it("marks each entry so a line breaks between entries, not inside one", async () => {
    render(
      <DatePicker
        aria-label="Date"
        value={new Date(2027, 0, 10)}
        markers={[
          { date: new Date(2027, 0, 10), label: "Release Day" },
          { date: new Date(2027, 0, 14), label: "Company holiday" },
        ]}
      />,
    );
    await open();

    const entries = [...markerList()!.querySelectorAll("[data-marker-entry]")];
    expect(entries.map((e) => e.textContent)).toEqual(["10 Release Day", "14 Company holiday"]);
    expect(DEFAULT_DATEPICKER_CLASSES.markerList.split(" ")).toContain(
      "[&>[data-marker-entry]]:inline-block",
    );
  });
});

describe("DatePicker weekday headers", () => {
  it("isolates each abbreviation's direction", async () => {
    render(<DatePicker aria-label="Date" locale={fr} value={new Date(2027, 0, 12)} />);
    await open();

    const headers = screen.getAllByRole("columnheader");
    expect(headers).toHaveLength(7);
    for (const header of headers) {
      const inner = header.querySelector("[dir]");
      expect(inner?.getAttribute("dir")).toBe("auto");
      expect(inner?.textContent).toBe(header.getAttribute("aria-label"));
    }
  });
});

describe("DatePicker default range caps during the hover preview", () => {
  // The variant selectors of the two classes that square a cap's inner side,
  // with Tailwind's `&` pointed at the cell under test.
  const squaringSelectors = () =>
    DEFAULT_DATEPICKER_CLASSES.item
      .split(" ")
      .filter((c) => /\]:rounded-[se]-none$/.test(c))
      .map((c) => c.slice(1, c.lastIndexOf("]:")).replace(/&/g, "[role=gridcell]"));

  const preview = async (start: number, hover: number) => {
    render(<DatePicker aria-label="Dates" selectionMode="range" />);
    await open();
    await act(async () => {
      fireEvent.click(day(start));
    });
    await act(async () => {
      fireEvent.mouseEnter(day(hover));
    });
  };
  const squared = (el: Element) => squaringSelectors().filter((sel) => el.matches(sel));

  it("finds both squaring classes", () => {
    expect(squaringSelectors()).toHaveLength(2);
  });

  it("keeps the hovered end a full circle after the start", async () => {
    await preview(12, 15);
    expect(day(15)).toHaveAttribute("data-range", "end");
    expect(day(15)).not.toHaveAttribute("data-selected");
    expect(squared(day(15))).toEqual([]);
    // The band itself is still squared against the start.
    expect(squared(day(12))).toHaveLength(1);
  });

  it("keeps the hovered end a full circle before the start", async () => {
    await preview(15, 12);
    expect(day(12)).toHaveAttribute("data-range", "end");
    expect(squared(day(12))).toEqual([]);
  });

  it("leaves the start round beside a hovered end on the next day", async () => {
    await preview(12, 13);
    expect(squared(day(12))).toEqual([]);
    expect(squared(day(13))).toEqual([]);
  });

  it("still squares a committed range's caps", async () => {
    render(
      <DatePicker
        aria-label="Dates"
        selectionMode="range"
        value={{ start: new Date(2027, 0, 12), end: new Date(2027, 0, 15) }}
      />,
    );
    await open();
    expect(squared(day(12))).toHaveLength(1);
    expect(squared(day(15))).toHaveLength(1);
  });
});
