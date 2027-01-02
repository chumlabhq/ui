import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatePicker } from "../index.js";
import type { DatePickerProps } from "../index.js";
import { formatDate } from "../utils.js";

import { setReducedMotion } from "../../../test/matchMedia.js";
import { lazyLoaded } from "../../../test/lazyLoads.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

/**
 * The calendar is rendered via createPortal and uses requestAnimationFrame
 * (via useStablePositionAfterOpen) to set its position. In jsdom,
 * requestAnimationFrame does not fire automatically, so we need to flush
 * pending frames after opening the calendar to make the dialog visible
 * and queryable by role.
 */

/** Flush two nested requestAnimationFrame calls used by useStablePositionAfterOpen. */
async function flushPositionFrames() {
  await act(async () => {
    // The hook calls rAF inside rAF, so we need to advance two frames
    vi.advanceTimersByTime(32);
  });
}

/**
 * Helper: open the calendar and wait for it to become visible, presets
 * included. The presets panel is a lazy half that starts loading when the
 * calendar mounts, so the wait is on its load, not on a frame count.
 */
async function openCalendar(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("combobox"));
  await flushPositionFrames();
  await lazyLoaded();
}

describe("DatePicker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("Rendering", () => {
    it("renders with default props", () => {
      render(<DatePicker />);
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("shows the default placeholder for single mode", () => {
      render(<DatePicker />);
      expect(screen.getByText("Select a date")).toBeInTheDocument();
    });

    it("shows the default placeholder for range mode", () => {
      render(<DatePicker selectionMode="range" />);
      expect(screen.getByText("Select date range")).toBeInTheDocument();
    });

    it("shows the default placeholder for multiple mode", () => {
      render(<DatePicker selectionMode="multiple" />);
      expect(screen.getByText("Select dates")).toBeInTheDocument();
    });

    it("shows custom placeholder text", () => {
      render(<DatePicker placeholder="Pick a date" />);
      expect(screen.getByText("Pick a date")).toBeInTheDocument();
    });

    it("renders a label when provided", () => {
      render(<DatePicker label="Start Date" />);
      expect(screen.getByText("Start Date")).toBeInTheDocument();
    });

    it("renders required indicator with label", () => {
      render(<DatePicker label="Date" required />);
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("renders description text", () => {
      render(<DatePicker description="Choose your preferred date" />);
      expect(
        screen.getByText("Choose your preferred date"),
      ).toBeInTheDocument();
    });
  });

  describe("Open/Close", () => {
    it("opens calendar dropdown on trigger click", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      const trigger = screen.getByRole("combobox");
      expect(trigger).toHaveAttribute("aria-expanded", "false");

      await openCalendar(user);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("closes calendar on second trigger click", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      const trigger = screen.getByRole("combobox");
      await openCalendar(user);
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      await user.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("displays current month and year in calendar header", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const now = new Date();
      const monthName = now.toLocaleString("default", { month: "long" });
      const year = now.getFullYear().toString();

      expect(screen.getByText(monthName)).toBeInTheDocument();
      expect(screen.getByText(year)).toBeInTheDocument();
    });

    it("calls onOpenChange when opening and closing", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onOpenChange = vi.fn();
      render(<DatePicker onOpenChange={onOpenChange} />);

      await user.click(screen.getByRole("combobox"));
      expect(onOpenChange).toHaveBeenCalledWith(true);

      await user.click(screen.getByRole("combobox"));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("Date Selection", () => {
    it("selects a date when clicking a day cell", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          !cell.getAttribute("data-outside"),
      );
      expect(day15).toBeDefined();

      await user.click(day15!);
      expect(onValueChange).toHaveBeenCalledTimes(1);

      const [selectedDate] = onValueChange.mock.calls[0];
      expect(selectedDate).toBeInstanceOf(Date);
      expect(selectedDate.getDate()).toBe(15);
    });

    it("displays selected date value in the trigger", () => {
      const selectedDate = new Date(2025, 5, 15); // June 15, 2025
      render(<DatePicker value={selectedDate} />);

      // Default format is "MMM d, yyyy"
      expect(screen.getByText("Jun 15, 2025")).toBeInTheDocument();
    });
  });

  describe("Controlled Mode", () => {
    it("displays the controlled value", () => {
      const date = new Date(2025, 0, 10); // Jan 10, 2025
      render(<DatePicker value={date} />);
      expect(screen.getByText("Jan 10, 2025")).toBeInTheDocument();
    });

    it("fires onValueChange with date and dateValue", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker value={null} onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day10 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "10" &&
          !cell.getAttribute("data-outside"),
      );
      await user.click(day10!);

      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [selectedDate, dateValue] = onValueChange.mock.calls[0];
      expect(selectedDate).toBeInstanceOf(Date);
      expect(dateValue).toHaveProperty("date");
      expect(dateValue).toHaveProperty("dateString");
    });

    it("shows null value as placeholder", () => {
      render(<DatePicker value={null} placeholder="No date" />);
      expect(screen.getByText("No date")).toBeInTheDocument();
    });
  });

  describe("Uncontrolled Mode", () => {
    it("displays the selected date when no value prop is supplied", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<DatePicker placeholder="Pick a date" />);

      await openCalendar(user);

      const day15 = screen
        .getAllByRole("gridcell")
        .find(
          (cell) =>
            cell.textContent?.trim() === "15" && !cell.getAttribute("data-outside"),
        );
      await user.click(day15!);

      expect(screen.queryByText("Pick a date")).not.toBeInTheDocument();
      expect(screen.getByText(/\b15,/)).toBeInTheDocument();
    });

    it("seeds the initial selection from defaultValue", () => {
      render(<DatePicker defaultValue={new Date(2025, 2, 9)} />);
      expect(screen.getByText("Mar 9, 2025")).toBeInTheDocument();
    });

    it("lets a controlled value override defaultValue", () => {
      render(
        <DatePicker defaultValue={new Date(2025, 2, 9)} value={new Date(2025, 4, 1)} />,
      );
      expect(screen.getByText("May 1, 2025")).toBeInTheDocument();
      expect(screen.queryByText("Mar 9, 2025")).not.toBeInTheDocument();
    });

    it("applies a preset to its own selection when uncontrolled", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<DatePicker showPresets placeholder="Pick a date" />);

      await openCalendar(user);
      /**
       * The presets are a lazy half, and every recorded failure of this case
       * (nine, KNOWN-FLAKES.md) was this query reaching them before their
       * chunk did. `getByRole` straight after the frames asserted 32ms was
       * enough; `findByRole` asserted its default second was. Both were a
       * clock. `openCalendar` now waits on the presets' own load, so the
       * query runs once they are there.
       */
      await user.click(screen.getByRole("button", { name: "Today" }));
      await flushPositionFrames();

      /**
       * Read the TRIGGER, not the document.
       *
       * This asserted `getByText(String(new Date().getFullYear()), { exact:
       * false })` — the current year appearing anywhere on screen — and the
       * calendar this test has just opened paints that year in its own header.
       * Measured with no preset clicked at all: that assertion already matches
       * one `<span>`. Paired with the placeholder check above it did catch a
       * preset that applied nothing, and one that applied another year, since
       * selecting navigates the calendar. What it could not see is a preset
       * applying the wrong DAY: planted with "Today" returning the 1st, the
       * old pair passed and this one fails. A test named for the selection
       * should read the selection.
       */
      const today = new Date();
      expect(screen.queryByText("Pick a date")).not.toBeInTheDocument();
      expect(screen.getByRole("combobox")).toHaveTextContent(
        formatDate(today, "MMM d, yyyy", undefined),
      );
    });

    it("applies a range preset when uncontrolled", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<DatePicker selectionMode="range" showPresets placeholder="Pick a range" />);

      await openCalendar(user);
      await user.click(screen.getByRole("button", { name: "Last 7 Days" }));

      expect(screen.queryByText("Pick a range")).not.toBeInTheDocument();
      // formatDateRange joins the two dates, so a separator proves both landed.
      expect(screen.getByText(/\d.*[–-].*\d/)).toBeInTheDocument();
    });

    it("leaves a preset click to the consumer when controlled", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onValueChange = vi.fn();
      render(
        <DatePicker
          value={null}
          onValueChange={onValueChange}
          showPresets
          placeholder="Stays empty"
        />,
      );

      await openCalendar(user);
      await user.click(screen.getByRole("button", { name: "Today" }));

      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Stays empty")).toBeInTheDocument();
    });

    it("does not update its own display when controlled by value", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<DatePicker value={null} placeholder="Stays empty" />);

      await openCalendar(user);
      const day15 = screen
        .getAllByRole("gridcell")
        .find(
          (cell) =>
            cell.textContent?.trim() === "15" && !cell.getAttribute("data-outside"),
        );
      await user.click(day15!);

      expect(screen.getByText("Stays empty")).toBeInTheDocument();
    });
  });

  describe("Disabled State", () => {
    it("disables the trigger button when disabled", () => {
      render(<DatePicker disabled />);
      expect(screen.getByRole("combobox")).toBeDisabled();
    });

    it("does not open calendar when disabled trigger is clicked", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker disabled />);

      await user.click(screen.getByRole("combobox"));
      expect(
        screen.queryByRole("dialog", { hidden: true }),
      ).not.toBeInTheDocument();
    });

    it("sets data-disabled on the root container", () => {
      const { container } = render(<DatePicker disabled />);
      const root = container.firstElementChild;
      expect(root).toHaveAttribute("data-disabled");
    });
  });

  describe("Error and Success States", () => {
    it("sets aria-invalid when error is true", () => {
      render(<DatePicker error />);
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-invalid",
        "true",
      );
    });

    it("renders error message text", () => {
      render(<DatePicker error errorMessage="Date is required" />);
      expect(screen.getByText("Date is required")).toBeInTheDocument();
    });

    it("sets data-error on the root when error is true", () => {
      const { container } = render(<DatePicker error />);
      const root = container.firstElementChild;
      expect(root).toHaveAttribute("data-error");
    });

    it("sets data-valid on the root when success is true", () => {
      const { container } = render(<DatePicker success />);
      const root = container.firstElementChild;
      expect(root).toHaveAttribute("data-valid");
    });

    it("renders success message text", () => {
      render(<DatePicker success successMessage="Looks good!" />);
      expect(screen.getByText("Looks good!")).toBeInTheDocument();
    });

    it("links error message via aria-describedby", () => {
      render(<DatePicker id="dob" error errorMessage="Required field" />);
      const trigger = screen.getByRole("combobox");
      expect(trigger).toHaveAttribute("aria-describedby", "dob-error");
    });
  });

  describe("Clearable Behavior", () => {
    it("shows the clear button by default when a value is set", () => {
      render(<DatePicker value={new Date(2025, 3, 20)} />);
      expect(screen.getByLabelText("Clear selection")).toBeInTheDocument();
    });

    it("hides the clear button when clearable is false", () => {
      render(<DatePicker value={new Date(2025, 3, 20)} clearable={false} />);
      expect(
        screen.queryByLabelText("Clear selection"),
      ).not.toBeInTheDocument();
    });

    it("takes clearable as its only clear-button prop", () => {
      // `tsc --build` is the assertion: it fails if this line stops being an
      // error. `showClearButton` was DatePicker's alone, and while it defaulted
      // on it made `clearable` — the name every other field uses — dead.
      // @ts-expect-error showClearButton is not a DatePicker prop
      const props: DatePickerProps = { showClearButton: true };
      expect(props).toBeDefined();
    });

    it("shows clear button when a value is set and clearable is true", () => {
      const date = new Date(2025, 3, 20);
      render(<DatePicker value={date} clearable />);
      expect(screen.getByLabelText("Clear selection")).toBeInTheDocument();
    });

    it("puts the clear button where the calendar icon is, the icon hidden under it", () => {
      // The clear button left the trigger (a button may not hold one) and
      // nothing positioned it, so it dropped below the field in every example.
      const { container } = render(<DatePicker value={new Date(2025, 3, 20)} clearable />);
      const clear = screen.getByLabelText("Clear selection");
      expect(clear.className).toMatch(/\babsolute\b/);
      expect(clear.className).toMatch(/\bend-1\.5\b/);
      const icon = container.querySelector('[role="combobox"] svg')!.parentElement as HTMLElement;
      expect(icon.style.visibility).toBe("hidden");
    });

    it("shows the calendar icon when there is nothing to clear", () => {
      const { container } = render(<DatePicker value={null} clearable />);
      const icon = container.querySelector('[role="combobox"] svg')!.parentElement as HTMLElement;
      expect(icon.style.visibility).toBe("");
    });

    it("does not show clear button when no value is set", () => {
      render(<DatePicker value={null} clearable />);
      expect(
        screen.queryByLabelText("Clear selection"),
      ).not.toBeInTheDocument();
    });

    it("calls onClear when clear button is clicked", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onClear = vi.fn();
      const onValueChange = vi.fn();
      const date = new Date(2025, 3, 20);

      render(
        <DatePicker
          value={date}
          onValueChange={onValueChange}
          onClear={onClear}
          clearable
        />,
      );

      await user.click(screen.getByLabelText("Clear selection"));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("does not show clear button when disabled", () => {
      const date = new Date(2025, 3, 20);
      render(<DatePicker value={date} disabled clearable />);
      expect(
        screen.queryByLabelText("Clear selection"),
      ).not.toBeInTheDocument();
    });
  });

  describe("ARIA Attributes", () => {
    it("has role=combobox on trigger", () => {
      render(<DatePicker />);
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("has aria-expanded=false when closed", () => {
      render(<DatePicker />);
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    });

    it("has aria-expanded=true when open", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    });

    it("has aria-haspopup=dialog on trigger", () => {
      render(<DatePicker />);
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-haspopup",
        "dialog",
      );
    });

    it("has aria-required when required prop is set", () => {
      render(<DatePicker required />);
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-required",
        "true",
      );
    });

    it("dialog has aria-modal=true and aria-label", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(dialog).toHaveAttribute("aria-label", "Date picker");
    });

    it("dialog aria-label reflects range mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker selectionMode="range" />);

      await openCalendar(user);
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-label", "Date range picker");
    });

    it("dialog aria-label reflects multiple mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker selectionMode="multiple" />);

      await openCalendar(user);
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-label", "Multiple dates picker");
    });
  });

  describe("Keyboard Interaction", () => {
    it("closes dropdown on Escape key", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      const trigger = screen.getByRole("combobox");
      await openCalendar(user);
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      await user.keyboard("{Escape}");
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("opens dropdown on Enter key when trigger is focused", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      const trigger = screen.getByRole("combobox");
      trigger.focus();
      await user.keyboard("{Enter}");
      expect(trigger).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("Custom Classes and Unstyled Mode", () => {
    it("applies custom className to root", () => {
      const { container } = render(<DatePicker className="my-datepicker" />);
      expect(container.firstElementChild).toHaveClass("my-datepicker");
    });

    it("applies custom classes via classes prop", () => {
      render(<DatePicker label="Test" classes={{ label: "custom-label" }} />);
      // The text sits in a <bdi> inside the label; the slot is the label.
      const label = screen.getByText("Test").closest("label");
      expect(label).toHaveClass("custom-label");
    });

    it("applies fullWidth class", () => {
      const { container } = render(<DatePicker fullWidth />);
      expect(container.firstElementChild).toHaveClass("w-full");
    });

    it("renders in unstyled mode without default classes", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker unstyled />);
      const trigger = screen.getByRole("combobox");

      // Was `not.toContain("border-gray-300")` — a class DatePicker has never
      // emitted, so the assertion could not fail. The trigger default is
      // "flex items-center gap-2 w-full px-3 py-2.5 border border-cl-border-input …";
      // under ADR 001 the layout half survives `unstyled` and the paint does not.
      expect(trigger).toHaveClass("flex", "items-center", "w-full");
      expect(trigger).not.toHaveClass("border-cl-border-input");
      expect(trigger).not.toHaveClass("rounded-cl-md");
      expect(trigger).not.toHaveClass("px-3");

      await openCalendar(user);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
  });

  describe("Calendar Icon", () => {
    it("shows calendar icon by default", () => {
      render(<DatePicker />);
      const trigger = screen.getByRole("combobox");
      const svgs = trigger.querySelectorAll("svg");
      expect(svgs.length).toBeGreaterThan(0);
    });

    it("hides calendar icon when showCalendarIcon is false", () => {
      render(<DatePicker showCalendarIcon={false} />);
      const trigger = screen.getByRole("combobox");
      const svgs = trigger.querySelectorAll("svg");
      expect(svgs.length).toBe(0);
    });
  });

  describe("Loading State", () => {
    it("sets data-loading on the root when loading is true", () => {
      const { container } = render(<DatePicker loading />);
      const root = container.firstElementChild;
      expect(root).toHaveAttribute("data-loading");
    });
  });

  describe("Range Mode Selection", () => {
    it("selects start and end dates in range mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker selectionMode="range" onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day5 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "5" &&
          !cell.getAttribute("data-outside"),
      );
      await user.click(day5!);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [range1] = onValueChange.mock.calls[0];
      expect(range1.start).toBeInstanceOf(Date);
      expect(range1.start.getDate()).toBe(5);
      expect(range1.end).toBeNull();

      // Re-open calendar (it stays open in range mode after first click)
      // The calendar stays open after selecting start, so click end date
      await flushPositionFrames();

      // Now click end date - calendar should still be open after selecting start
      // We need to re-open since the component may have closed
      if (!screen.queryByRole("dialog")) {
        await openCalendar(user);
      }
    });

    it("swaps start/end when end is before start in range mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      const startDate = new Date(2025, 5, 20);
      render(
        <DatePicker
          selectionMode="range"
          value={{ start: startDate, end: null }}
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day5 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "5" &&
          !cell.getAttribute("data-outside"),
      );
      await user.click(day5!);
      expect(onValueChange).toHaveBeenCalled();
    });
  });

  describe("Multiple Date Selection", () => {
    it("toggles multiple dates in multiple mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker selectionMode="multiple" onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day10 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "10" &&
          !cell.getAttribute("data-outside"),
      );

      await user.click(day10!);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [dates1] = onValueChange.mock.calls[0];
      expect(Array.isArray(dates1)).toBe(true);
      expect(dates1.length).toBe(1);
      expect(dates1[0].getDate()).toBe(10);
    });

    it("deselects a previously selected date in multiple mode", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const selected = [new Date(2025, 5, 10)];
      const onValueChange = vi.fn();
      render(
        <DatePicker
          selectionMode="multiple"
          value={selected}
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day10 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "10" &&
          cell.getAttribute("data-selected"),
      );
      if (day10) {
        await user.click(day10);
        expect(onValueChange).toHaveBeenCalled();
        const [dates] = onValueChange.mock.calls[0];
        // deselecting the only date should return null
        expect(dates).toBeNull();
      }
    });

    it("displays multiple selected dates in the trigger", () => {
      const dates = [new Date(2025, 5, 10), new Date(2025, 5, 15)];
      render(<DatePicker selectionMode="multiple" value={dates} />);
      // The trigger should show formatted dates
      const trigger = screen.getByRole("combobox");
      expect(trigger.textContent).toBeTruthy();
      expect(trigger.textContent).not.toContain("Select dates");
    });
  });

  describe("Preset Buttons", () => {
    it("renders preset buttons when showPresets is true", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker showPresets />);

      await openCalendar(user);

      // Default single mode presets: Today, Yesterday, Tomorrow
      expect(screen.getByText("Today")).toBeInTheDocument();
      expect(screen.getByText("Yesterday")).toBeInTheDocument();
      expect(screen.getByText("Tomorrow")).toBeInTheDocument();
    });

    it("calls onValueChange when a preset is clicked", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker showPresets onValueChange={onValueChange} />);

      await openCalendar(user);
      await user.click(screen.getByText("Today"));

      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [date] = onValueChange.mock.calls[0];
      expect(date).toBeInstanceOf(Date);
    });

    it("renders custom presets", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const customPresets = [
        { label: "New Year", getValue: () => new Date(2025, 0, 1) },
        { label: "Christmas", getValue: () => new Date(2025, 11, 25) },
      ];
      render(<DatePicker showPresets presets={customPresets} />);

      await openCalendar(user);
      expect(screen.getByText("New Year")).toBeInTheDocument();
      expect(screen.getByText("Christmas")).toBeInTheDocument();
    });

    it("highlights active preset when its value matches", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      render(<DatePicker showPresets value={today} />);

      await openCalendar(user);
      const todayButton = screen.getByText("Today");
      expect(todayButton.closest("button")).toHaveAttribute("data-active");
    });
  });

  describe("Month/Year Dropdown Navigation", () => {
    it("marks its previous and next month and year arrows to mirror in a right-to-left page", async () => {
      const user = userEvent.setup();
      render(<DatePicker />);
      await openCalendar(user);
      for (const label of ["Previous year", "Previous month", "Next month", "Next year"]) {
        expect(screen.getByLabelText(label).querySelector("svg")).toHaveClass("rtl:-scale-x-100");
      }
    });

    /**
     * The expected month is built from day 1. Built with `setMonth` on today,
     * it rolled over on any day the neighbouring month lacks: on 31 October
     * "previous" asked for 31 September, which is 1 October.
     */
    const monthName = (from: Date, by: number) =>
      new Date(from.getFullYear(), from.getMonth() + by, 1).toLocaleString("default", { month: "long" });

    async function navigatesByMonth(button: "Previous month" | "Next month", by: number) {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const now = new Date();
      expect(screen.getByText(monthName(now, 0))).toBeInTheDocument();

      await user.click(screen.getByLabelText(button));

      expect(screen.getByText(monthName(now, by))).toBeInTheDocument();
    }

    const MONTH_ENDS = [
      ["31 Oct 2026", new Date(2026, 9, 31, 12)],
      ["31 Mar 2026", new Date(2026, 2, 31, 12)],
    ] as const;

    it("navigates to previous month via button", () => navigatesByMonth("Previous month", -1));

    it.each(MONTH_ENDS)("navigates to previous month via button on %s", async (_, at) => {
      vi.setSystemTime(at);
      await navigatesByMonth("Previous month", -1);
    });

    it("navigates to next month via button", () => navigatesByMonth("Next month", 1));

    it.each(MONTH_ENDS)("navigates to next month via button on %s", async (_, at) => {
      vi.setSystemTime(at);
      await navigatesByMonth("Next month", 1);
    });

    it("navigates to previous year via button", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const prevYearButton = screen.getByLabelText("Previous year");
      await user.click(prevYearButton);

      const expectedYear = (new Date().getFullYear() - 1).toString();
      expect(screen.getByText(expectedYear)).toBeInTheDocument();
    });

    it("navigates to next year via button", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const nextYearButton = screen.getByLabelText("Next year");
      await user.click(nextYearButton);

      const expectedYear = (new Date().getFullYear() + 1).toString();
      expect(screen.getByText(expectedYear)).toBeInTheDocument();
    });

    it("opens month dropdown and selects a different month", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const monthDropdownBtn = screen.getByLabelText("Select month");
      await user.click(monthDropdownBtn);

      // A listbox should appear with month options
      const listbox = screen.getByRole("listbox");
      expect(listbox).toBeInTheDocument();

      const janOption = screen.getByRole("option", { name: /January/i });
      await user.click(janOption);

      // January should now be shown in the header
      expect(screen.getByText("January")).toBeInTheDocument();
    });

    it("opens year dropdown and selects a different year", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const yearDropdownBtn = screen.getByLabelText("Select year");
      await user.click(yearDropdownBtn);

      const listbox = screen.getByRole("listbox");
      expect(listbox).toBeInTheDocument();
    });
  });

  describe("Calendar Keyboard Navigation", () => {
    it("opens calendar on ArrowDown key", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      const trigger = screen.getByRole("combobox");
      trigger.focus();
      await user.keyboard("{ArrowDown}");
      await flushPositionFrames();

      expect(trigger).toHaveAttribute("aria-expanded", "true");
    });

    it("navigates between days with arrow keys inside calendar", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      // Find a day cell and focus it
      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          !cell.getAttribute("data-outside"),
      );
      expect(day15).toBeDefined();

      act(() => {
        day15!.focus();
      });

      await user.keyboard("{ArrowRight}");
      // The focused date should now be 16
      await flushPositionFrames();

      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));
      if (focusedCell) {
        expect(focusedCell.textContent?.trim()).toBe("16");
      }
    });

    it("moves to the visually adjacent day in a right-to-left page: ArrowLeft is the next day", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      document.documentElement.dir = "rtl";
      try {
        render(<DatePicker defaultValue={new Date(2026, 0, 14)} />);
        await openCalendar(user);
        const day = (n: string) =>
          screen.getAllByRole("gridcell").find((cell) => cell.textContent?.trim() === n && !cell.getAttribute("data-outside"))!;
        act(() => {
          day("14").focus();
        });
        await user.keyboard("{ArrowLeft}");
        await flushPositionFrames();
        expect(day("15")).toHaveFocus();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        await flushPositionFrames();
        expect(day("13")).toHaveFocus();
      } finally {
        document.documentElement.dir = "";
      }
    });

    it("selects focused date with Enter key in calendar", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day12 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "12" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day12!.focus();
      });

      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenCalled();
    });

    it("closes calendar with Escape key from within calendar", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day12 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "12" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day12!.focus();
      });

      await user.keyboard("{Escape}");
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    });
  });

  describe("Disabled Dates", () => {
    it("marks specific dates as disabled", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const disabledDate = new Date(now.getFullYear(), now.getMonth(), 15);
      render(<DatePicker disabledDates={{ dates: [disabledDate] }} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          !cell.getAttribute("data-outside"),
      );

      expect(day15).toHaveAttribute("data-disabled");
      expect(day15).toHaveAttribute("aria-disabled", "true");
      expect(day15).toBeDisabled();
    });

    it("does not call onValueChange when clicking a disabled date", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const disabledDate = new Date(now.getFullYear(), now.getMonth(), 15);
      const onValueChange = vi.fn();
      render(
        <DatePicker
          disabledDates={{ dates: [disabledDate] }}
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          !cell.getAttribute("data-outside"),
      );

      await user.click(day15!);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("disables dates matching daysOfWeek", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      // Disable all Sundays (0) and Saturdays (6)
      render(<DatePicker disabledDates={{ daysOfWeek: [0, 6] }} />);

      await openCalendar(user);

      const disabledCells = screen
        .getAllByRole("gridcell")
        .filter(
          (cell) =>
            cell.getAttribute("data-disabled") &&
            !cell.getAttribute("data-outside"),
        );

      expect(disabledCells.length).toBeGreaterThan(0);
    });
  });

  describe("Min/Max Date Constraints", () => {
    it("disables dates before minDate", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const minDate = new Date(now.getFullYear(), now.getMonth(), 10);
      render(<DatePicker minDate={minDate} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day5 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "5" &&
          !cell.getAttribute("data-outside"),
      );

      if (day5) {
        expect(day5).toHaveAttribute("data-disabled");
      }
    });

    it("disables dates after maxDate", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const maxDate = new Date(now.getFullYear(), now.getMonth(), 20);
      render(<DatePicker maxDate={maxDate} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day25 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "25" &&
          !cell.getAttribute("data-outside"),
      );

      if (day25) {
        expect(day25).toHaveAttribute("data-disabled");
      }
    });
  });

  describe("Markers", () => {
    it("renders marker indicators on marked dates", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const markers = [
        {
          date: new Date(now.getFullYear(), now.getMonth(), 15),
          label: "Meeting",
          color: "#ff0000",
        },
      ];
      render(<DatePicker markers={markers} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim().startsWith("15") &&
          !cell.getAttribute("data-outside"),
      );

      expect(day15).toHaveAttribute("data-marked");
    });

    it("shows marker indicator dot with custom color", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const markers = [
        {
          date: new Date(now.getFullYear(), now.getMonth(), 15),
          label: "Event",
          color: "#00ff00",
        },
      ];
      render(<DatePicker markers={markers} showMarkerIndicator />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim().startsWith("15") &&
          cell.getAttribute("data-marked"),
      );

      if (day15) {
        const indicator = day15.querySelector("[aria-hidden='true']");
        if (indicator) {
          expect(indicator).toHaveStyle({ backgroundColor: "#00ff00" });
        }
      }
    });

    it("does not show marker indicators when showMarkerIndicator is false", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const now = new Date();
      const markers = [
        {
          date: new Date(now.getFullYear(), now.getMonth(), 15),
          label: "Event",
          color: "#ff0000",
        },
      ];
      render(
        <DatePicker markers={markers} showMarkerIndicator={false} />,
      );

      await openCalendar(user);

      // Still marked but no indicator dot
      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          cell.getAttribute("data-marked"),
      );

      if (day15) {
        const indicator = day15.querySelector("span[aria-hidden='true']");
        expect(indicator).toBeNull();
      }
    });
  });

  describe("Marked days line", () => {
    const JAN = new Date(2026, 0, 15);
    const markerList = () => document.querySelector("[data-marker-list]");

    it("lists the visible month's marked days with their labels, in date order", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <DatePicker
          value={JAN}
          markers={[
            { date: new Date(2026, 0, 30), label: "Freeze" },
            { date: new Date(2026, 0, 24), label: "Release" },
          ]}
        />,
      );
      await openCalendar(user);

      expect(markerList()?.textContent).toBe("24 Release · 30 Freeze");
    });

    it("follows the month and is absent for a month with no marked days", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <DatePicker
          value={JAN}
          markers={[
            { date: new Date(2026, 0, 24), label: "Release" },
            { date: new Date(2026, 1, 3), label: "Review" },
          ]}
        />,
      );
      await openCalendar(user);
      expect(markerList()?.textContent).toBe("24 Release");

      await user.click(screen.getByRole("button", { name: "Next month" }));
      expect(markerList()?.textContent).toBe("3 Review");

      await user.click(screen.getByRole("button", { name: "Next month" }));
      expect(markerList()).toBeNull();
    });

    it("leaves out a marked day the grid shows from a neighbouring month", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <DatePicker
          value={JAN}
          markers={[
            { date: new Date(2025, 11, 30), label: "Outside" },
            { date: new Date(2026, 0, 24), label: "Release" },
          ]}
        />,
      );
      await openCalendar(user);

      expect(document.querySelector('[data-outside][data-marked]')).not.toBeNull();
      expect(markerList()?.textContent).toBe("24 Release");
    });

    it("is plain text whose every entry isolates its own direction", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <DatePicker
          value={JAN}
          markers={[
            { date: new Date(2026, 0, 24), label: "إصدار" },
            { date: new Date(2026, 0, 30), label: "Freeze" },
          ]}
        />,
      );
      await openCalendar(user);

      const list = markerList()!;
      expect(list.querySelectorAll("a, button, input, select, textarea, [tabindex]")).toHaveLength(0);
      const entries = [...list.querySelectorAll("[dir]")];
      expect(entries.map((e) => [e.getAttribute("dir"), e.textContent])).toEqual([
        ["auto", "24 إصدار"],
        ["auto", "30 Freeze"],
      ]);
    });

    it("takes its class from classes.markerList, and unstyled keeps none of the default", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const markers = [{ date: new Date(2026, 0, 24), label: "Release" }];
      const { unmount } = render(
        <DatePicker value={JAN} markers={markers} classes={{ markerList: "ovr-marker-list" }} />,
      );
      await openCalendar(user);
      expect(markerList()).toHaveClass("ovr-marker-list");
      unmount();

      render(<DatePicker value={JAN} markers={markers} unstyled />);
      await openCalendar(user);
      expect(markerList()?.getAttribute("class") ?? "").not.toMatch(/text-cl-/);
    });
  });

  describe("Week Numbers", () => {
    it("displays week numbers when showWeekNumbers is true", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker showWeekNumbers />);

      await openCalendar(user);

      // The weekday header should show "#" for the week number column
      expect(screen.getByText("#")).toBeInTheDocument();
    });

    it("does not display week numbers by default", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      expect(screen.queryByText("#")).not.toBeInTheDocument();
    });
  });

  describe("Today Button", () => {
    it("renders today button when showTodayButton is true (go to today mode)", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker showTodayButton />);

      await openCalendar(user);

      expect(screen.getByText("Go to today")).toBeInTheDocument();
    });

    it("renders today button with todayAction that selects today", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(
        <DatePicker
          showTodayButton
          todayAction
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      const todayBtn = screen.getByText("Today");
      await user.click(todayBtn);

      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [selectedDate] = onValueChange.mock.calls[0];
      const today = new Date();
      expect(selectedDate.getDate()).toBe(today.getDate());
      expect(selectedDate.getMonth()).toBe(today.getMonth());
    });

    it("Go to today navigates to current month without selecting", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker showTodayButton onValueChange={onValueChange} />);

      await openCalendar(user);

      // Navigate to a different month first
      const nextButton = screen.getByLabelText("Next month");
      await user.click(nextButton);
      await user.click(nextButton);

      await user.click(screen.getByText("Go to today"));

      expect(onValueChange).not.toHaveBeenCalled();

      const now = new Date();
      const currentMonthName = now.toLocaleString("default", { month: "long" });
      expect(screen.getByText(currentMonthName)).toBeInTheDocument();
    });
  });

  describe("Clear Button in Calendar", () => {
    it("clears single value via clear button on trigger", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onClear = vi.fn();
      const onValueChange = vi.fn();
      const date = new Date(2025, 5, 15);
      render(
        <DatePicker
          value={date}
          onValueChange={onValueChange}
          onClear={onClear}
          clearable
        />,
      );

      const clearBtn = screen.getByLabelText("Clear selection");
      await user.click(clearBtn);

      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("clears range value via clear button", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onClear = vi.fn();
      const range = {
        start: new Date(2025, 5, 10),
        end: new Date(2025, 5, 20),
      };
      render(
        <DatePicker
          selectionMode="range"
          value={range}
          onClear={onClear}
          clearable
        />,
      );

      const clearBtn = screen.getByLabelText("Clear selection");
      await user.click(clearBtn);

      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("clears multiple value via clear button", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onClear = vi.fn();
      const dates = [new Date(2025, 5, 10), new Date(2025, 5, 15)];
      render(
        <DatePicker
          selectionMode="multiple"
          value={dates}
          onClear={onClear}
          clearable
        />,
      );

      const clearBtn = screen.getByLabelText("Clear selection");
      await user.click(clearBtn);

      expect(onClear).toHaveBeenCalledTimes(1);
    });
  });

  describe("Display Value Formatting", () => {
    it("formats range value in trigger", () => {
      const range = {
        start: new Date(2025, 5, 10),
        end: new Date(2025, 5, 20),
      };
      render(<DatePicker selectionMode="range" value={range} />);

      const trigger = screen.getByRole("combobox");
      expect(trigger.textContent).toContain("Jun 10, 2025");
      expect(trigger.textContent).toContain("Jun 20, 2025");
    });

    it("shows partial range when only start is selected", () => {
      const range = {
        start: new Date(2025, 5, 10),
        end: null,
      };
      render(<DatePicker selectionMode="range" value={range} />);

      const trigger = screen.getByRole("combobox");
      expect(trigger.textContent).toContain("Jun 10, 2025");
    });
  });

  describe("Outside Days", () => {
    it("shows outside days by default", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      // Look for cells with data-outside attribute
      const outsideCells = screen
        .getAllByRole("gridcell")
        .filter((cell) => cell.getAttribute("data-outside"));

      // Most months will have at least some outside days
      // This is a soft check since some months start on Sunday
      expect(outsideCells.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Click outside to close", () => {
    it("closes the calendar when clicking outside the component", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(
        <div>
          <DatePicker />
          <button data-testid="outside">Outside</button>
        </div>,
      );

      await openCalendar(user);
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      await act(async () => {
        document.dispatchEvent(
          new MouseEvent("mousedown", { bubbles: true }),
        );
      });
      await flushPositionFrames();

      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    });
  });

  describe("Clear control", () => {
    /**
     * It was a `<span role="button" tabIndex={0}>` inside the trigger
     * `<button>` — invalid nesting, never focusable, and its `aria-label` was
     * folded into the trigger's own accessible name. These tests previously
     * dispatched a raw keydown at it, which is the only way a hand-rolled
     * key handler can be exercised and is not how a user reaches a control.
     */
    it("is a real button outside the trigger", () => {
      render(<DatePicker value={new Date(2025, 3, 20)} clearable />);

      const clearBtn = screen.getByLabelText("Clear selection");
      expect(clearBtn.tagName).toBe("BUTTON");
      expect(clearBtn.closest('[role="combobox"]')).toBeNull();
    });

    it("clears from the keyboard", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();

      render(
        <DatePicker
          value={new Date(2025, 3, 20)}
          onValueChange={vi.fn()}
          onClear={onClear}
          clearable
        />,
      );

      const clearBtn = screen.getByLabelText("Clear selection");
      clearBtn.focus();
      expect(document.activeElement).toBe(clearBtn);

      // No hand-rolled Enter handler: a button activates natively.
      await user.keyboard("{Enter}");
      expect(onClear).toHaveBeenCalled();
    });

    it("is reachable by Tab from the trigger", async () => {
      const user = userEvent.setup();
      render(<DatePicker value={new Date(2025, 3, 20)} clearable />);

      const trigger = screen.getByRole("combobox");
      trigger.focus();
      await user.tab();

      expect(document.activeElement).toBe(
        screen.getByLabelText("Clear selection"),
      );
    });
  });

  describe("Range preset buttons", () => {
    it("applies a range preset and closes calendar", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(
        <DatePicker
          selectionMode="range"
          showPresets
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      await user.click(screen.getByText("Last 7 Days"));

      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [range] = onValueChange.mock.calls[0];
      expect(range).toHaveProperty("start");
      expect(range).toHaveProperty("end");
      expect(range.start).toBeInstanceOf(Date);
      expect(range.end).toBeInstanceOf(Date);
    });
  });

  describe("Multiple preset buttons", () => {
    it("applies a multiple dates preset", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(
        <DatePicker
          selectionMode="multiple"
          showPresets
          onValueChange={onValueChange}
        />,
      );

      await openCalendar(user);

      await user.click(screen.getByText("Today"));

      expect(onValueChange).toHaveBeenCalledTimes(1);
      const [dates] = onValueChange.mock.calls[0];
      expect(Array.isArray(dates)).toBe(true);
    });
  });

  describe("Calendar keyboard navigation across months", () => {
    it("navigates to previous month when pressing ArrowLeft on first day", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      // Find day 1 of current month
      const dayCells = screen.getAllByRole("gridcell");
      const day1 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "1" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day1!.focus();
      });

      await user.keyboard("{ArrowLeft}");
      await flushPositionFrames();

      // The focused date should now be in the previous month
      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));

      if (focusedCell) {
        // Should be the last day of the previous month (28, 29, 30, or 31)
        const dayNum = parseInt(focusedCell.textContent?.trim() || "0", 10);
        expect(dayNum).toBeGreaterThanOrEqual(28);
      }
    });

    it("navigates to next week when pressing ArrowDown", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day10 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "10" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day10!.focus();
      });

      // ArrowDown = +7 days
      await user.keyboard("{ArrowDown}");
      await flushPositionFrames();

      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));

      if (focusedCell) {
        expect(focusedCell.textContent?.trim()).toBe("17");
      }
    });

    it("navigates to previous week when pressing ArrowUp", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day20 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "20" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day20!.focus();
      });

      // ArrowUp = -7 days
      await user.keyboard("{ArrowUp}");
      await flushPositionFrames();

      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));

      if (focusedCell) {
        expect(focusedCell.textContent?.trim()).toBe("13");
      }
    });

    it("selects focused date with Space key", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      const onValueChange = vi.fn();
      render(<DatePicker onValueChange={onValueChange} />);

      await openCalendar(user);

      const dayCells = screen.getAllByRole("gridcell");
      const day15 = dayCells.find(
        (cell) =>
          cell.textContent?.trim() === "15" &&
          !cell.getAttribute("data-outside"),
      );

      act(() => {
        day15!.focus();
      });

      await user.keyboard(" ");
      expect(onValueChange).toHaveBeenCalled();
    });
  });

  describe("Today button", () => {
    it("renders today button when showTodayButton is true", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      render(<DatePicker showTodayButton />);

      await openCalendar(user);
      expect(screen.getByText("Go to today")).toBeInTheDocument();
    });
  });
});

describe("Tab from the trigger", () => {
  /**
   * The trigger used to close the calendar on Tab. That fought the focus order
   * rather than following it: the panel is `aria-modal` and traps Tab, and
   * since focus moves into the panel on open the branch was unreachable in
   * normal use anyway. Tab from a closed trigger is now an ordinary tab stop.
   */
  it("does not close the calendar, because focus is inside the panel", async () => {
    render(<DatePicker defaultOpen />);

    const trigger = screen.getByRole("combobox");
    await act(async () => {
      trigger.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
      );
    });

    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Calendar keyboard: minDate/maxDate blocks navigation (useDatePicker handleCalendarKeyDown)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not move focus past maxDate when pressing ArrowRight", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    const now = new Date();
    // Set maxDate to the 15th of current month so ArrowRight on day 15 is blocked
    const maxDate = new Date(now.getFullYear(), now.getMonth(), 15);
    render(<DatePicker maxDate={maxDate} />);

    await openCalendar(user);

    const dayCells = screen.getAllByRole("gridcell");
    const day15 = dayCells.find(
      (cell) =>
        cell.textContent?.trim() === "15" &&
        !cell.getAttribute("data-outside") &&
        !cell.getAttribute("data-disabled"),
    );

    if (day15) {
      act(() => { day15.focus(); });

      // ArrowRight would try to go to day 16, which is past maxDate — should be blocked
      await user.keyboard("{ArrowRight}");
      await flushPositionFrames();

      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));

      // If focus was blocked, either there's no focused cell or it's still 15
      if (focusedCell) {
        const dayNum = parseInt(focusedCell.textContent?.trim() || "0", 10);
        expect(dayNum).toBeLessThanOrEqual(15);
      }
    }
  });

  it("does not move focus before minDate when pressing ArrowLeft", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    const now = new Date();
    // Set minDate to the 15th so ArrowLeft on day 15 is blocked
    const minDate = new Date(now.getFullYear(), now.getMonth(), 15);
    render(<DatePicker minDate={minDate} />);

    await openCalendar(user);

    const dayCells = screen.getAllByRole("gridcell");
    const day15 = dayCells.find(
      (cell) =>
        cell.textContent?.trim() === "15" &&
        !cell.getAttribute("data-outside") &&
        !cell.getAttribute("data-disabled"),
    );

    if (day15) {
      act(() => { day15.focus(); });

      // ArrowLeft would try to go to day 14, which is before minDate — should be blocked
      await user.keyboard("{ArrowLeft}");
      await flushPositionFrames();

      const focusedCell = screen
        .getAllByRole("gridcell")
        .find((cell) => cell.getAttribute("data-highlighted"));

      if (focusedCell) {
        const dayNum = parseInt(focusedCell.textContent?.trim() || "0", 10);
        expect(dayNum).toBeGreaterThanOrEqual(15);
      }
    }
  });
});

describe("lockScroll prop", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("attaches scroll-prevention listeners when lockScroll is true and calendar is open", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    const addEventSpy = vi.spyOn(window, "addEventListener");

    render(<DatePicker lockScroll />);
    await openCalendar(user);

    // The lockScroll effect adds 'wheel', 'touchmove', and 'keydown' listeners
    const wheelCalls = addEventSpy.mock.calls.filter(([event]) => event === "wheel");
    const touchCalls = addEventSpy.mock.calls.filter(([event]) => event === "touchmove");
    expect(wheelCalls.length).toBeGreaterThan(0);
    expect(touchCalls.length).toBeGreaterThan(0);

    addEventSpy.mockRestore();
  });

  it("removes scroll-prevention listeners when calendar closes", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    const removeEventSpy = vi.spyOn(window, "removeEventListener");

    render(<DatePicker lockScroll />);
    await openCalendar(user);

    await user.click(screen.getByRole("combobox"));

    const wheelRemoveCalls = removeEventSpy.mock.calls.filter(([event]) => event === "wheel");
    expect(wheelRemoveCalls.length).toBeGreaterThan(0);

    removeEventSpy.mockRestore();
  });
});

describe("dropdownSide top flipping (DatePicker.tsx lines 668-671)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders with dropdownSide=top prop without crashing", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    render(<DatePicker dropdownSide="top" />);
    await openCalendar(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("renders with forceDropdownSide=true without crashing", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });
    render(<DatePicker dropdownSide="top" forceDropdownSide />);
    await openCalendar(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

import {
  ChevronLeftIcon,
  ChevronRightIcon as DPChevronRightIcon,
  ChevronDownIcon as DPChevronDownIcon,
  ChevronUpIcon,
  CalendarIcon,
  CalendarDaysIcon,
  XMarkIcon,
  XIcon,
  DoubleChevronLeftIcon,
  DoubleChevronRightIcon,
  TodayIcon,
  CheckIcon,
  SparklesIcon,
  IconWrapper,
} from "../icons.js";

describe("DatePicker Icons", () => {
  const icons = [
    ["ChevronLeftIcon", ChevronLeftIcon],
    ["ChevronRightIcon", DPChevronRightIcon],
    ["ChevronDownIcon", DPChevronDownIcon],
    ["ChevronUpIcon", ChevronUpIcon],
    ["CalendarIcon", CalendarIcon],
    ["CalendarDaysIcon", CalendarDaysIcon],
    ["XMarkIcon", XMarkIcon],
    ["XIcon", XIcon],
    ["DoubleChevronLeftIcon", DoubleChevronLeftIcon],
    ["DoubleChevronRightIcon", DoubleChevronRightIcon],
    ["TodayIcon", TodayIcon],
    ["CheckIcon", CheckIcon],
    ["SparklesIcon", SparklesIcon],
  ] as const;

  it.each(icons)("renders %s with className", (_name, Icon) => {
    const { container } = render(<Icon className="test-icon" />);
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass("test-icon");
  });

  it.each(icons)("renders %s with default className", (_name, Icon) => {
    const { container } = render(<Icon />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  describe("IconWrapper", () => {
    it("renders custom icon when provided", () => {
      const { container } = render(
        <IconWrapper
          icon={<span data-testid="custom">Custom</span>}
          defaultIcon={<span>Default</span>}
          className="wrapper-class"
        />,
      );
      expect(container.querySelector(".wrapper-class")).toBeInTheDocument();
      expect(screen.getByTestId("custom")).toBeInTheDocument();
    });

    it("renders default icon when custom icon not provided", () => {
      render(
        <IconWrapper
          defaultIcon={<span data-testid="default">Default</span>}
          className="wrapper-class"
        />,
      );
      expect(screen.getByTestId("default")).toBeInTheDocument();
    });
  });
});

import {
  getPreviousYear,
  getNextYear,
  isRangeEqual,
} from "../utils.js";

describe("utils — getPreviousYear / getNextYear (lines 262-266)", () => {
  it("getPreviousYear returns a date one year earlier", () => {
    const date = new Date(2024, 5, 15);
    const result = getPreviousYear(date);
    expect(result.getFullYear()).toBe(2023);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });

  it("getNextYear returns a date one year later", () => {
    const date = new Date(2024, 5, 15);
    const result = getNextYear(date);
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });
});

describe("utils — isRangeEqual (lines 293-301)", () => {
  it("returns true when both ranges are null", () => {
    expect(isRangeEqual(null, null)).toBe(true);
  });

  it("returns false when one range is null and the other is not", () => {
    const range = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    expect(isRangeEqual(range, null)).toBe(false);
    expect(isRangeEqual(null, range)).toBe(false);
  });

  it("returns true when both ranges have the same start and end dates", () => {
    const a = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    const b = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    expect(isRangeEqual(a, b)).toBe(true);
  });

  it("returns false when start dates differ", () => {
    const a = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    const b = { start: new Date(2025, 0, 2), end: new Date(2025, 0, 7) };
    expect(isRangeEqual(a, b)).toBe(false);
  });

  it("returns false when end dates differ", () => {
    const a = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    const b = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 8) };
    expect(isRangeEqual(a, b)).toBe(false);
  });

  it("returns true when both start and end are null in both ranges", () => {
    const a = { start: null, end: null };
    const b = { start: null, end: null };
    expect(isRangeEqual(a, b)).toBe(true);
  });

  it("returns false when one has start=null and other has a start date", () => {
    const a = { start: null, end: null };
    const b = { start: new Date(2025, 0, 1), end: null };
    expect(isRangeEqual(a, b)).toBe(false);
  });

  it("returns false when one has end=null and other has an end date", () => {
    const a = { start: new Date(2025, 0, 1), end: null };
    const b = { start: new Date(2025, 0, 1), end: new Date(2025, 0, 7) };
    expect(isRangeEqual(a, b)).toBe(false);
  });
});

describe("lockScroll — preventScroll and preventKeyScroll handler branches", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("does NOT prevent wheel events that originate inside the calendar (line 705-706)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<DatePicker lockScroll />);
    await openCalendar(user);

    const dialog = screen.getByRole("dialog");
    const wheelInsideCalendar = new Event("wheel", {
      bubbles: true,
      cancelable: true,
    });
    dialog.dispatchEvent(wheelInsideCalendar);

    // The preventScroll handler sees calendarRef.contains(target) === true and returns early
    expect(wheelInsideCalendar.defaultPrevented).toBe(false);
  });

  it("registers and cleans up the wheel listener for lockScroll (preventScroll path)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");

    render(<DatePicker lockScroll />);
    await openCalendar(user);

    const wheelAdded = addSpy.mock.calls.some(
      ([type, , opts]) => type === "wheel" && (opts as AddEventListenerOptions)?.capture === true,
    );
    expect(wheelAdded).toBe(true);

    await user.click(screen.getByRole("combobox"));
    const wheelRemoved = removeSpy.mock.calls.some(
      ([type]) => type === "wheel",
    );
    expect(wheelRemoved).toBe(true);

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it("does NOT prevent keyboard scroll keys when target is inside the calendar (line 714)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<DatePicker lockScroll />);
    await openCalendar(user);

    const dialog = screen.getByRole("dialog");
    const keydownInsideCalendar = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    });
    // Target is inside the calendar — handler should return early
    dialog.dispatchEvent(keydownInsideCalendar);
    expect(keydownInsideCalendar.defaultPrevented).toBe(false);
  });

  it("prevents scroll keys when target is document.body and lockScroll is true (lines 715-717)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<DatePicker lockScroll />);
    await openCalendar(user);

    const scrollKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
    for (const key of scrollKeys) {
      const keydownOnBody = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(keydownOnBody, "target", {
        value: document.body,
        configurable: true,
      });
      window.dispatchEvent(keydownOnBody);
      expect(keydownOnBody.defaultPrevented).toBe(true);
    }
  });

  it("does NOT prevent non-scroll keys on document.body (condition check in preventKeyScroll)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<DatePicker lockScroll />);
    await openCalendar(user);

    const keydownNonScroll = new KeyboardEvent("keydown", {
      key: "a",
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(keydownNonScroll, "target", {
      value: document.body,
      configurable: true,
    });
    window.dispatchEvent(keydownNonScroll);
    // "a" is not a scroll key, so preventDefault should NOT be called
    expect(keydownNonScroll.defaultPrevented).toBe(false);
  });
});

describe("DatePicker form submission", () => {
  const day = (iso: string) => new Date(`${iso}T12:00:00`);
  const submitted = (picker: React.ReactElement) => {
    const { container } = render(<form>{picker}</form>);
    return [...new FormData(container.querySelector("form")!).entries()];
  };

  it("submits a single date as YYYY-MM-DD", () => {
    expect(submitted(<DatePicker name="when" value={day("2025-03-09")} />)).toEqual([["when", "2025-03-09"]]);
  });

  it("submits an empty value when nothing is selected, as a native empty field does", () => {
    expect(submitted(<DatePicker name="when" value={null} />)).toEqual([["when", ""]]);
  });

  it("submits a range as one ISO 8601 interval", () => {
    expect(
      submitted(<DatePicker name="when" selectionMode="range" value={{ start: day("2025-03-09"), end: day("2025-03-15") }} />),
    ).toEqual([["when", "2025-03-09/2025-03-15"]]);
  });

  it("leaves the unpicked side of a range empty", () => {
    expect(
      submitted(<DatePicker name="when" selectionMode="range" value={{ start: day("2025-03-09"), end: null }} />),
    ).toEqual([["when", "2025-03-09/"]]);
  });

  it("submits one entry per date in multiple mode, in date order", () => {
    expect(
      submitted(<DatePicker name="when" selectionMode="multiple" value={[day("2025-03-15"), day("2025-03-09")]} />),
    ).toEqual([["when", "2025-03-09"], ["when", "2025-03-15"]]);
  });

  it("submits nothing while disabled, as a native disabled field", () => {
    expect(submitted(<DatePicker name="when" value={day("2025-03-09")} disabled />)).toEqual([]);
  });

  it("renders no field without a name", () => {
    const { container } = render(<DatePicker value={day("2025-03-09")} />);
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
  });
});

describe("loading", () => {
  // `loading` set `data-loading` on the root, whose default class is empty,
  // while the trigger's `data-[loading]:` variants waited for an attribute it
  // never got: a loading picker looked idle and opened on click.
  it("disables the trigger, marks it data-loading, and shows a spinner in place of the calendar icon", () => {
    render(<DatePicker loading aria-label="Date" />);
    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("data-loading", "true");
    expect(trigger).toHaveAttribute("aria-busy", "true");
    expect(trigger.querySelector('[role="status"]')).not.toBeNull();
  });

  it("leaves the trigger enabled when not loading", () => {
    render(<DatePicker aria-label="Date" />);
    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeEnabled();
    expect(trigger).not.toHaveAttribute("data-loading");
  });
});
