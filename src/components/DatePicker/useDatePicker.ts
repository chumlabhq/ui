import { useState, useCallback, useMemo, useRef } from "react";
import type {
  UseDatePickerProps,
  CalendarMonth,
  DateRange,
  DateRangeValue,
} from "./utils/types.js";
import {
  generateCalendarMonth,
  toDateValue,
  isSameDay,
  startOfDay,
  startOfMonth,
  getNextMonth,
  getPreviousMonth,
  setMonthOfDate,
  setYearOfDate,
  isBefore,
  isAfter,
  isDateDisabled,
  sortDates,
  addMonths,
  weeksInMonth,
} from "./utils.js";
import { startOfWeek, endOfWeek } from "date-fns";
import { useControllableState } from "../../utils/useControllableState.js";
import { isRtl } from "../../utils/isBrowser.js";

export function useDatePicker(props: UseDatePickerProps) {
  const {
    selectionMode,
    value,
    defaultValue,
    onValueChange,
    minDate,
    maxDate,
    disabledDates,
    weekStartsOn,
    numberOfMonths,
    showOutsideDays,
    outsideDaysSelectable,
    fixedWeeks,
    disabled,
    showWeekNumbers,
    markers,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onMonthChange,
  } = props;

  // Selection is controllable: pass `value` to drive it externally, or omit it
  // and the picker tracks its own selection (seeded by `defaultValue`), the
  // same way `isOpen` works below. onValueChange still fires either way, and
  // is invoked from the handlers so its two-argument shape is preserved.
  const [currentValue, setCurrentValue, resetValue] = useControllableState<
    Date | DateRange | Date[] | null
  >({
    value,
    defaultValue: defaultValue ?? null,
  });

  const singleValue = selectionMode === "single" ? (currentValue as Date | null | undefined) : undefined;
  const rangeValue = selectionMode === "range" ? (currentValue as DateRange | null | undefined) : undefined;
  const multipleValue = selectionMode === "multiple" ? (currentValue as Date[] | null | undefined) : undefined;

  const emitSingle = selectionMode === "single"
    ? (onValueChange as ((date: Date | null, dateValue: import("./utils/types.js").DateValue | null) => void) | undefined)
    : undefined;
  const emitRange = selectionMode === "range"
    ? (onValueChange as ((range: DateRange | null, rangeValue: DateRangeValue | null) => void) | undefined)
    : undefined;
  const emitMultiple = selectionMode === "multiple"
    ? (onValueChange as ((dates: Date[] | null, dateValues: import("./utils/types.js").DateValue[] | null) => void) | undefined)
    : undefined;

  /**
   * The first and last months holding a selectable day, from every rule that
   * bounds the calendar as a whole rather than day by day. The month and year
   * lists offered every month of a hundred years regardless, and picking one
   * past `maxDate` landed on a grid with nothing in it to choose.
   */
  const monthBounds = useMemo(() => {
    const today = startOfDay(new Date());
    const lower = [minDate, disabledDates?.before, disabledDates?.disablePast ? today : undefined]
      .filter((d): d is Date => !!d)
      .reduce<Date | null>((a, d) => (a && isAfter(a, d) ? a : d), null);
    const upper = [maxDate, disabledDates?.after, disabledDates?.disableFuture ? today : undefined]
      .filter((d): d is Date => !!d)
      .reduce<Date | null>((a, d) => (a && isBefore(a, d) ? a : d), null);
    return {
      min: lower ? startOfMonth(lower) : null,
      max: upper ? startOfMonth(upper) : null,
    };
  }, [minDate, maxDate, disabledDates]);

  const getInitialMonth = () => {
    if (selectionMode === "single" && singleValue) return startOfMonth(singleValue);
    if (selectionMode === "range" && rangeValue?.start)
      return startOfMonth(rangeValue.start);
    if (selectionMode === "multiple" && multipleValue?.length)
      return startOfMonth(multipleValue[0]);
    const thisMonth = startOfMonth(new Date());
    if (monthBounds.min && isBefore(thisMonth, monthBounds.min)) return monthBounds.min;
    if (monthBounds.max && isAfter(thisMonth, monthBounds.max)) return monthBounds.max;
    return thisMonth;
  };

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [displayMonth, setDisplayMonth] = useState<Date>(getInitialMonth);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);
  const [rangeSelectionState, setRangeSelectionState] = useState<
    "start" | "end"
  >("start");

  const selectedDates = useMemo(() => {
    if (selectionMode === "single") {
      return singleValue ? [singleValue] : [];
    }
    if (selectionMode === "range") {
      const dates: Date[] = [];
      if (rangeValue?.start) dates.push(rangeValue.start);
      if (rangeValue?.end) dates.push(rangeValue.end);
      return dates;
    }
    return multipleValue || [];
  }, [selectionMode, singleValue, rangeValue, multipleValue]);

  const rangeStart = selectionMode === "range" ? rangeValue?.start || null : null;
  const rangeEnd = selectionMode === "range" ? rangeValue?.end || null : null;

  const calendarMonths: CalendarMonth[] = useMemo(() => {
    const months: CalendarMonth[] = [];
    // Months side by side share a height: a five-row month beside a six-row
    // one left the shorter grid floating above an empty band.
    const minWeeks = numberOfMonths > 1
      ? Math.max(...Array.from({ length: numberOfMonths }, (_, i) => weeksInMonth(addMonths(displayMonth, i), weekStartsOn)))
      : 0;
    for (let i = 0; i < numberOfMonths; i++) {
      const monthDate = addMonths(displayMonth, i);
      months.push(
        generateCalendarMonth(monthDate, {
          weekStartsOn,
          showOutsideDays,
          fixedWeeks,
          selectedDates,
          rangeStart,
          rangeEnd,
          hoverDate,
          disabledDates,
          minDate,
          maxDate,
          showWeekNumbers,
          markers,
          minWeeks,
        }),
      );
    }
    return months;
  }, [
    displayMonth,
    numberOfMonths,
    weekStartsOn,
    showOutsideDays,
    fixedWeeks,
    selectedDates,
    rangeStart,
    rangeEnd,
    hoverDate,
    disabledDates,
    minDate,
    maxDate,
    showWeekNumbers,
    markers,
  ]);

  const displayMonthRef = useRef(displayMonth);
  const showMonth = useCallback(
    (target: Date) => {
      // Kept inside the bounds, so every way of moving — the lists, the
      // arrows, a year step — stops at the last month with a day to pick.
      let month = target;
      const lastFirstMonth = monthBounds.max && addMonths(monthBounds.max, 1 - numberOfMonths);
      if (lastFirstMonth && isAfter(month, lastFirstMonth)) month = lastFirstMonth;
      if (monthBounds.min && isBefore(month, monthBounds.min)) month = monthBounds.min;
      if (month.getTime() === displayMonthRef.current.getTime()) return;
      displayMonthRef.current = month;
      setDisplayMonth(month);
      onMonthChange?.(month);
    },
    [onMonthChange, monthBounds, numberOfMonths],
  );

  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setFocusedDate(null);
    if (selectionMode === "single" && singleValue) {
      showMonth(startOfMonth(singleValue));
    } else if (selectionMode === "range" && rangeValue?.start) {
      showMonth(startOfMonth(rangeValue.start));
    } else if (selectionMode === "multiple" && multipleValue?.length) {
      showMonth(startOfMonth(multipleValue[0]));
    }
  }, [disabled, selectionMode, singleValue, rangeValue, multipleValue, setIsOpen, showMonth]);

  const isDisabledDate = useCallback(
    (date: Date) => isDateDisabled(date, disabledDates, minDate, maxDate),
    [disabledDates, minDate, maxDate],
  );

  const addDays = (date: Date, days: number): Date => {
    const next = new Date(date);
    next.setDate(date.getDate() + days);
    return next;
  };

  /**
   * The nearest focusable day at or after `target`, travelling in `direction`.
   *
   * A disabled day renders as a disabled `<button>`, which cannot take focus.
   * Landing the roving tabindex on one would move `tabIndex={0}` to a cell the
   * browser refuses to focus, leaving DOM focus on the previous cell and every
   * subsequent arrow key computing from a stale date — the grid would appear to
   * freeze. Stepping over them keeps state and focus on the same element.
   */
  const nextFocusable = useCallback(
    (target: Date, direction: 1 | -1): Date | null => {
      for (let offset = 0; offset <= 366; offset++) {
        const candidate = addDays(target, direction * offset);
        if (minDate && isBefore(candidate, minDate)) return null;
        if (maxDate && isAfter(candidate, maxDate)) return null;
        if (!isDisabledDate(candidate)) return candidate;
      }
      return null;
    },
    [minDate, maxDate, isDisabledDate],
  );

  /**
   * The grid's roving tabindex needs a starting cell, and every way the panel
   * can open has to produce one — `handleOpen`, `defaultOpen`, and a controlled
   * `open` flipped by the consumer. Seeding inside `handleOpen` covered only
   * the first, which left the other two with no tabbable day at all.
   *
   * Derived rather than written into state on open: an effect that seeds state
   * costs a second render before the grid has a tabbable cell, and the roving
   * focus effect downstream would run against the render that had none.
   *
   * APG's date picker opens on the selected day, or on today when there is no
   * selection. Either can be a day the grid cannot focus — today on a weekend
   * when weekends are disabled, or a month the reader has paged away from —
   * and a seed on a disabled `<button>` left focus on the panel with no cell
   * tabbable, so no key did anything. The seed then falls to the nearest
   * enabled day in view, later days first, and failing that the first one.
   */
  const seededFocusDate = useMemo(() => {
    if (!isOpen) return null;
    const preferred = startOfDay(
      (selectionMode === "single" ? singleValue : undefined) ??
        (selectionMode === "range" ? rangeValue?.start : undefined) ??
        (selectionMode === "multiple" ? multipleValue?.[0] : undefined) ??
        new Date(),
    );
    const inView = calendarMonths.flatMap((m) => m.weeks.flat().filter((d) => !d.isOutside && !d.isDisabled));
    const focusable = (date: Date | null) => !!date && inView.some((d) => isSameDay(d.date, date));
    if (focusable(preferred)) return preferred;
    const after = nextFocusable(preferred, 1);
    if (focusable(after)) return after;
    const before = nextFocusable(preferred, -1);
    if (focusable(before)) return before;
    return inView[0]?.date ?? preferred;
  }, [isOpen, selectionMode, singleValue, rangeValue, multipleValue, calendarMonths, nextFocusable]);

  const effectiveFocusedDate = focusedDate ?? seededFocusDate;

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setHoverDate(null);
    setFocusedDate(null);
    if (selectionMode === "range" && rangeValue?.start && !rangeValue?.end) {
      setRangeSelectionState("start");
    }
  }, [selectionMode, rangeValue, setIsOpen]);

  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  }, [isOpen, handleOpen, handleClose]);

  const handleDateSelect = useCallback(
    (date: Date, isOutside: boolean) => {
      if (disabled) return;
      if (isOutside && !outsideDaysSelectable) return;

      const normalizedDate = startOfDay(date);

      if (selectionMode === "single") {
        if (!(singleValue && isSameDay(singleValue, normalizedDate))) {
          setCurrentValue(normalizedDate);
          emitSingle?.(normalizedDate, toDateValue(normalizedDate));
        }
        handleClose();
        return;
      }

      if (selectionMode === "range") {
        if (rangeSelectionState === "start") {
          const newRange: DateRange = { start: normalizedDate, end: null };
          const newRangeValue: DateRangeValue = {
            start: toDateValue(normalizedDate),
            end: null,
          };
          setCurrentValue(newRange);
          emitRange?.(newRange, newRangeValue);
          setRangeSelectionState("end");
        } else {
          const start = rangeValue?.start || normalizedDate;
          let rangeStartDate = start;
          let rangeEndDate = normalizedDate;

          if (isBefore(normalizedDate, start)) {
            rangeStartDate = normalizedDate;
            rangeEndDate = start;
          }

          const newRange: DateRange = {
            start: rangeStartDate,
            end: rangeEndDate,
          };
          const newRangeValue: DateRangeValue = {
            start: toDateValue(rangeStartDate),
            end: toDateValue(rangeEndDate),
          };
          setCurrentValue(newRange);
          emitRange?.(newRange, newRangeValue);
          setRangeSelectionState("start");
          handleClose();
        }
        return;
      }

      if (selectionMode === "multiple") {
        const currentDates = multipleValue || [];
        const existingIndex = currentDates.findIndex((d) =>
          isSameDay(d, normalizedDate),
        );

        let newDates: Date[];
        if (existingIndex >= 0) {
          newDates = currentDates.filter((_, i) => i !== existingIndex);
        } else {
          newDates = sortDates([...currentDates, normalizedDate]);
        }

        const dateValues = newDates.map(toDateValue);
        setCurrentValue(newDates.length > 0 ? newDates : null);
        emitMultiple?.(
          newDates.length > 0 ? newDates : null,
          dateValues.length > 0 ? dateValues : null,
        );
      }
    },
    [
      selectionMode,
      disabled,
      outsideDaysSelectable,
      rangeSelectionState,
      rangeValue,
      multipleValue,
      emitSingle,
      emitRange,
      emitMultiple,
      setCurrentValue,
      handleClose,
      singleValue,
    ],
  );

  const handleMonthNavigation = useCallback(
    (direction: "prev" | "next") => {
      const current = displayMonthRef.current;
      showMonth(direction === "prev" ? getPreviousMonth(current) : getNextMonth(current));
    },
    [showMonth],
  );

  const handleMonthSelect = useCallback(
    (monthIndex: number) => {
      showMonth(setMonthOfDate(displayMonthRef.current, monthIndex));
    },
    [showMonth],
  );

  const handleYearSelect = useCallback(
    (year: number) => {
      showMonth(setYearOfDate(displayMonthRef.current, year));
    },
    [showMonth],
  );

  const handleDateHover = useCallback(
    (date: Date | null) => {
      if (selectionMode === "range" && rangeSelectionState === "end" && date) {
        setHoverDate(date);
      } else {
        setHoverDate(null);
      }
    },
    [selectionMode, rangeSelectionState],
  );

  const handleDateFocus = useCallback((date: Date | null) => {
    setFocusedDate(date);
  }, []);

  const handleClear = useCallback(() => {
    setCurrentValue(null);
    if (selectionMode === "single") {
      emitSingle?.(null, null);
    } else if (selectionMode === "range") {
      emitRange?.(null, null);
      setRangeSelectionState("start");
    } else {
      emitMultiple?.(null, null);
    }
  }, [selectionMode, emitSingle, emitRange, emitMultiple, setCurrentValue]);

  const handleTodayClick = useCallback(() => {
    const today = startOfDay(new Date());
    handleDateSelect(today, false);
  }, [handleDateSelect]);

  const goToToday = useCallback(() => {
    showMonth(startOfMonth(startOfDay(new Date())));
  }, [showMonth]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;

      switch (event.key) {
        case "Escape":
          if (isOpen) {
            event.preventDefault();
            handleClose();
          }
          break;
        case "Enter":
        case " ":
          if (!isOpen) {
            event.preventDefault();
            handleOpen();
          }
          break;
        case "ArrowDown":
          event.preventDefault();
          if (!isOpen) {
            handleOpen();
          }
          break;
      }
    },
    [disabled, isOpen, handleOpen, handleClose],
  );

  /**
   * The calendar grid's keyboard model, deliberately not `useMenuNavigation`.
   *
   * The primitive navigates an index into a list. This navigates dates: Up and
   * Down are ±7 days rather than ±1 item, Home and End are the bounds of the
   * *week* computed from `weekStartsOn`, PageUp and PageDown change month —
   * which replaces the rendered set entirely — and Shift makes that a year.
   * Nothing wraps; it pages. There is no stable index for an index-based hook
   * to hold.
   *
   * Bending the primitive to fit would mean giving it a column count, page
   * handlers and a way to regenerate its items, and every other surface would
   * carry that. It fits nine of twelve surfaces; this is one of the three it
   * does not, and saying so is cheaper than the alternative.
   */
  const handleCalendarKeyDown = useCallback(
    (event: React.KeyboardEvent, date: Date) => {
      if (disabled) return;

      let target: Date | null = null;
      let direction: 1 | -1 = 1;

      switch (event.key) {
        case "ArrowLeft":
        case "ArrowRight": {
          const forward = (event.key === "ArrowRight") !== isRtl(event.currentTarget);
          target = addDays(date, forward ? 1 : -1);
          direction = forward ? 1 : -1;
          break;
        }
        case "ArrowUp":
          target = addDays(date, -7);
          direction = -1;
          break;
        case "ArrowDown":
          target = addDays(date, 7);
          break;
        case "Home":
          // Week bounds, per the WAI-ARIA grid pattern — not month bounds.
          // Same helpers the grid itself is generated with, so a custom
          // `weekStartsOn` moves both together.
          target = startOfDay(startOfWeek(date, { weekStartsOn }));
          direction = 1;
          break;
        case "End":
          target = startOfDay(endOfWeek(date, { weekStartsOn }));
          direction = -1;
          break;
        case "PageUp":
          target = addMonths(date, event.shiftKey ? -12 : -1);
          direction = -1;
          break;
        case "PageDown":
          target = addMonths(date, event.shiftKey ? 12 : 1);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          handleDateSelect(date, false);
          return;
        case "Escape":
          event.preventDefault();
          handleClose();
          return;
        default:
          return;
      }

      event.preventDefault();
      const newDate = nextFocusable(target, direction);
      if (!newDate) return;

      setFocusedDate(newDate);
      if (
        !calendarMonths.some(
          (m) =>
            newDate.getMonth() === m.month.getMonth() &&
            newDate.getFullYear() === m.month.getFullYear(),
        )
      ) {
        showMonth(startOfMonth(newDate));
      }
    },
    [
      showMonth,
      disabled,
      calendarMonths,
      weekStartsOn,
      nextFocusable,
      handleDateSelect,
      handleClose,
    ],
  );

  return {
    isOpen,
    // The resolved selection — the `value` prop when controlled, the internal
    // state otherwise. Consumers must read this rather than the raw prop.
    currentValue,
    // Exposed for selection paths that live outside this hook (presets); a
    // no-op when controlled, since useControllableState defers to the prop.
    setCurrentValue,
    displayMonth,
    calendarMonths,
    selectedDates,
    hoverDate,
    focusedDate: effectiveFocusedDate,
    rangeSelectionState,
    handleOpen,
    handleClose,
    handleToggle,
    handleDateSelect,
    handleMonthNavigation,
    handleMonthSelect,
    handleYearSelect,
    handleDateHover,
    handleDateFocus,
    handleClear,
    handleTodayClick,
    goToToday,
    handleKeyDown,
    handleCalendarKeyDown,
    resetValue,
    monthBounds,
    showMonth,
  };
}
