import {
  Fragment,
  useRef,
  useEffect,
  useId,
  forwardRef,
  memo,
  useCallback,
  useMemo,
  useState,
} from "react";
import { useLayer } from "../../utils/layers.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { cycleTabWithin } from "../../utils/focusUtils.js";
import { comboboxNameProps } from "../../utils/comboboxName.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import type {
  DatePickerProps,
  DatePickerClasses,
  CalendarDay,
  DatePreset,
  DateRange,
  DateRangeValue,
  DateValue,
  DateMarker,
  UseDatePickerProps,
} from "./utils/types.js";
import { useDatePicker } from "./useDatePicker.js";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  XIcon,
  DoubleChevronLeftIcon,
  DoubleChevronRightIcon,
  TodayIcon,
  CheckIcon,
} from "./icons.js";
import {
  formatDate,
  formatDateRange,
  formatMultipleDates,
  getWeekdayHeaders,
  getMonthOptions,
  getYearOptions,
  getYear,
  getMonth,
  isSameDay,
  toDateString,
  addMonths,
} from "./utils.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useMenuNavigation } from "../../utils/menu/useMenuNavigation.js";
import { useHydrated } from "../../utils/useHydrated.js";
import { useLazyComponent } from "../../utils/useLazyComponent.js";
import type { PresetsPanelProps } from "./PresetsPanel.js";
import type { MarkerTooltipProps } from "./MarkerTooltip.js";
import { isBrowser, MIRROR_IN_RTL, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { motionSafeClasses } from "../../utils/classLayers.js";
import { createPortal } from "react-dom";
import { CircularLoader } from "../Loader/index.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import {
  DEFAULT_DATEPICKER_CLASSES,
  UNSTYLED_DATEPICKER_CLASSES,
} from "./constants.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

interface DropdownProps {
  value: number;
  options: { value: number; label: string }[];
  onChange: (value: number) => void;
  buttonClassName?: string;
  menuClassName?: string;
  itemClassName?: string;
  selectedIcon?: React.ReactNode;
  ariaLabel: string;
  /** Which edge of the button the list lines up with; `end` keeps a list opened near the panel's far edge inside it. */
  align?: "start" | "end";
}

const CustomDropdown = memo(function CustomDropdown({
  value,
  options,
  onChange,
  buttonClassName,
  menuClassName,
  itemClassName,
  selectedIcon,
  ariaLabel,
  align = "start",
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedOptionRef = useRef<HTMLButtonElement>(null);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = options[selectedIndex];

  // `role="listbox"` is right for a month/year picker, so the behaviour it
  // promises is implemented here rather than the role dropped: with 12 months
  // and a long year list, tabbing through every option is not a substitute for
  // arrow keys and a roving tabindex.
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const toggleMenu = () => {
    if (!isOpen) setActiveIndex(selectedIndex < 0 ? 0 : selectedIndex);
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>('[role="option"][tabindex="0"]');
    option?.focus();
  }, [isOpen, activeIndex]);

  /**
   * Closing unmounts the option that holds focus, which drops it to <body>:
   * the calendar stayed open with nothing inside it listening for keys, so
   * Escape did nothing and only an outside click got out.
   */
  const closeToButton = () => {
    setIsOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  /**
   * The shared keyboard model, on the only DatePicker surface it fits.
   *
   * A plain vertical list: wrap at the ends, Home and End, Enter and Space to
   * commit, Escape to dismiss. The calendar grid beside it is not this shape and
   * is deliberately left alone — see the note above `handleCalendarKeyDown`.
   *
   * The index stays local state because opening seeds it from the current
   * value, and the surface is not unmounted between opens.
   */
  const { onKeyDown: handleListKeyDown } = useMenuNavigation<(typeof options)[number]>({
    items: options,
    isOpen,
    activeIndex,
    onActiveIndexChange: setActiveIndex,
    onSelect: (option) => {
      onChange(option.value);
      closeToButton();
    },
    onClose: (reason) => {
      // Tab as well as Escape: this listbox lives inside the picker's focus
      // trap, and closing on Tab keeps the trap cycling over the panel rather
      // than over the menu. Tab moves focus on by itself; Escape has nowhere
      // to go but back to the button.
      if (reason === "escape") closeToButton();
      else setIsOpen(false);
    },
  });

  const handleListboxKeyDown = (e: React.KeyboardEvent) => {
    // Escape belongs to the innermost surface: the list closes, the calendar
    // around it stays.
    if (e.key === "Escape") e.stopPropagation();
    handleListKeyDown(e);
  };

  useEffect(() => {
    if (!isBrowser) return;
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && selectedOptionRef.current) {
      selectedOptionRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleMenu();
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        type="button"
        className={buttonClassName}
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span>{selectedOption?.label}</span>
        {isOpen ? (
          <ChevronUpIcon className="w-4 h-4" />
        ) : (
          <ChevronDownIcon className="w-4 h-4" />
        )}
      </button>
      {isOpen && (
        <div
          ref={listRef}
          className={menuClassName}
          style={align === "end" ? END_ALIGNED : undefined}
          role="listbox"
          aria-label={ariaLabel}
          onKeyDown={handleListboxKeyDown}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                ref={isSelected ? selectedOptionRef : undefined}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={index === activeIndex ? 0 : -1}
                data-selected={isSelected || undefined}
                className={itemClassName}
                onClick={() => {
                  onChange(option.value);
                  closeToButton();
                }}
              >
                <span>{option.label}</span>
                {isSelected &&
                  (selectedIcon || <CheckIcon className="w-4 h-4" />)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

CustomDropdown.displayName = "CustomDropdown";

/**
 * The marker tooltip is the other surface that estimates rather than measures,
 * and it had the mirror of Table's problem. It carries `role="tooltip"`, which
 * looks correct and does nothing on its own: a tooltip is announced only when
 * something references it, and no cell did. It was also hover-only, so its
 * content — the marker's label, description and type — reached a pointer user
 * and nobody else.
 *
 * `describedBy` wires it to the cell that owns it, and the cell shows it on
 * focus as well as hover, which is what makes it reachable at all.
 */
function useMarkerTooltip(
  marker: DateMarker | undefined,
  showTooltip: boolean,
  portalContainer?: HTMLElement | null,
  tooltipId?: string,
) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState<MarkerTooltipProps["position"] | null>(null);

  const [placement, setPlacement] = useState<"top" | "bottom">("top");

  const handleMouseEnter = useCallback((e: { currentTarget: EventTarget & HTMLElement }) => {
    if (!marker || !showTooltip) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const gap = 6;
    // Above the cell by default, where it covers days already passed rather
    // than the row the reader is moving into; below it when the top of the
    // viewport is too close. Anchored to the cell's top edge, translateY(-100%)
    // lifts the tooltip by its rendered height, which no estimate can.
    const nextPlacement: "top" | "bottom" = rect.top - gap - 100 < 0 ? "bottom" : "top";
    const top = nextPlacement === "top" ? rect.top - gap : rect.bottom + gap;
    // The calendar's edges, not the viewport's: a tooltip on a first-column
    // day hung past the panel it belongs to.
    const panel = e.currentTarget.closest('[role="dialog"]')?.getBoundingClientRect();
    setPosition({
      top,
      left: rect.left + rect.width / 2,
      minLeft: Math.max(panel?.left ?? 0, 8),
      maxRight: Math.min(panel?.right ?? window.innerWidth, window.innerWidth - 8),
    });
    setPlacement(nextPlacement);
    setIsVisible(true);
  }, [marker, showTooltip]);

  const handleMouseLeave = useCallback(() => {
    setIsVisible(false);
    setPosition(null);
  }, []);

  // Same guard as the calendar portal. Reachable only from a pointer event
  // today, so it never fired on a server — but the state that gates it is one
  // refactor away from being an initial value, which is exactly how Modal and
  // Drawer got here.
  const tooltipTarget = useHydrated() ? (portalContainer ?? document.body) : null;

  const Tooltip = useLazyComponent<MarkerTooltipProps>(showTooltip, loadMarkerTooltip);

  const tooltipPortal =
    isVisible && position && marker && tooltipTarget && Tooltip
      ? createPortal(
          // Module-cached identity — see `useLazyComponent`.
          // eslint-disable-next-line react-hooks/static-components
          <Tooltip
            marker={marker}
            tooltipId={tooltipId}
            position={position}
            placement={placement}
          />,
          tooltipTarget,
        )
      : null;

  return {
    tooltipPortal,
    handleMouseEnter,
    handleMouseLeave,
    // Gated on the tooltip existing, not merely on it being wanted: the
    // subtree is in a chunk now, and a reference to an element that has not
    // arrived is a dangling `aria-describedby`.
    describedBy: isVisible && Tooltip ? tooltipId : undefined,
  };
}

/**
 * Consecutive marked days that carry the same label, as one entry: a
 * three-day absence reads "17–19 Vacation" rather than the label three times.
 */
function groupMarkedDays(days: CalendarDay[]) {
  const runs: { first: number; last: number; label: string | undefined; color: string | undefined }[] = [];
  for (const day of days) {
    const label = day.marker?.label;
    const color = day.marker?.color;
    const prev = runs[runs.length - 1];
    if (prev && prev.last + 1 === day.dayOfMonth && prev.label === label && prev.color === color) {
      prev.last = day.dayOfMonth;
    } else {
      runs.push({ first: day.dayOfMonth, last: day.dayOfMonth, label, color });
    }
  }
  return runs;
}

interface DayCellProps {
  day: CalendarDay;
  datePickerId: string;
  classes: {
    day: string;
    markerIndicator: string;
  };
  isFocused: boolean;
  showOutsideDays: boolean;
  showMarkerIndicator: boolean;
  showMarkerTooltip: boolean;
  showTodayIndicator: boolean;
  portalContainer?: HTMLElement | null;
  onSelect: (date: Date, isOutside: boolean) => void;
  onHover: (date: Date | null) => void;
  onFocus: (date: Date | null) => void;
  onKeyDown: (event: React.KeyboardEvent, date: Date) => void;
}

const DayCell = memo(function DayCell({
  day,
  datePickerId,
  classes: cls,
  isFocused,
  showOutsideDays,
  showTodayIndicator,
  showMarkerIndicator,
  showMarkerTooltip,
  portalContainer,
  onSelect,
  onHover,
  onFocus,
  onKeyDown,
}: DayCellProps) {
  const markerColor = day.marker?.color;
  const dayId = `${datePickerId}-day-${day.date.toISOString()}`;
  const {
    tooltipPortal,
    handleMouseEnter: tooltipEnter,
    handleMouseLeave: tooltipLeave,
    describedBy,
  } = useMarkerTooltip(
    day.isMarked ? day.marker : undefined,
    showMarkerTooltip,
    portalContainer,
    `${dayId}-marker`,
  );

  if (day.dayOfMonth === 0 || (day.isOutside && !showOutsideDays)) {
    return <div className={cls.day} aria-hidden="true" />;
  }

  const classNames = cn(cls.day);

  return (
    <>
      <button
        type="button"
        id={dayId}
        role="gridcell"
        aria-describedby={describedBy}
        aria-selected={day.isSelected || undefined}
        aria-disabled={day.isDisabled || undefined}
        aria-current={day.isToday ? "date" : undefined}
        tabIndex={isFocused ? 0 : -1}
        disabled={day.isDisabled}
        className={classNames}
        data-selected={day.isSelected || undefined}
        data-today={(day.isToday && showTodayIndicator) || undefined}
        data-disabled={day.isDisabled || undefined}
        data-outside={day.isOutside || undefined}
        data-range-start={day.isRangeStart || undefined}
        data-range-end={day.isRangeEnd || undefined}
        data-in-range={day.isInRange || undefined}
        // ADR 002 R4 / Amendment D: one attribute with a value, so a consumer
        // writes data-[range=middle] rather than three booleans. The booleans
        // stay until Task 3 retires them with the keys they mirror.
        data-range={
          day.isRangeStart
            ? "start"
            : day.isRangeEnd
              ? "end"
              : day.isInRange
                ? "middle"
                : undefined
        }
        data-highlighted={isFocused || undefined}
        data-marked={day.isMarked || undefined}
        data-marker-type={day.marker?.type || undefined}
        onClick={() => !day.isDisabled && onSelect(day.date, day.isOutside)}
        onMouseEnter={(e) => { onHover(day.date); tooltipEnter(e); }}
        onMouseLeave={() => { onHover(null); tooltipLeave(); }}
        // SC 1.4.13: a pointer-only tooltip tells a keyboard user nothing when
        // the arrow keys land on a marked day.
        onFocus={(e) => { onFocus(day.date); tooltipEnter(e); }}
        onBlur={tooltipLeave}
        onKeyDown={(e) => onKeyDown(e, day.date)}
      >
        {day.dayOfMonth}
        {day.isMarked && showMarkerIndicator && (
          <span
            className={cls.markerIndicator}
            style={markerColor ? { backgroundColor: markerColor } : undefined}
            aria-hidden="true"
          />
        )}
      </button>
      {tooltipPortal}
    </>
  );
});

DayCell.displayName = "DayCell";

/** See `useLazyComponent`: the loader has to be a module-scope constant. */
const loadPresets = () =>
  import("./PresetsPanel.js").then((module) => module.PresetsPanel);

/** The calendar icon under the clear button: out of sight, still holding its room. */
const HIDDEN_UNDER_CLEAR: React.CSSProperties = { display: "contents", visibility: "hidden" };
const SHOWN: React.CSSProperties = { display: "contents" };
const HIDDEN_SPACER: React.CSSProperties = { visibility: "hidden" };
const END_ALIGNED: React.CSSProperties = { insetInlineEnd: 0 };
/**
 * The grid as wide as its seven days, centred in its month. A month whose
 * header is wider than the days ("February" beside the spacer arrows) stretched
 * the grid's 1fr columns past the 40px cells, and the fraction of a pixel left
 * between cells showed as hairlines through a range band.
 */
const GRID_FIT: React.CSSProperties = { width: "fit-content", marginInline: "auto" };
const isoDate = (date: Date | null | undefined) => (date ? toDateString(date) : "");

/**
 * Whether the last input was a press rather than a key. WebKit matches
 * `:focus-visible` on a cell focused from script even after a tap, so the seed
 * day wore a focus ring every time the calendar opened by pointer; the panel
 * records how it was opened and the ring waits for the first key.
 */
let lastInputWasPointer = false;
let modalityTracked = false;
const trackModality = () => {
  if (modalityTracked || !isBrowser) return;
  modalityTracked = true;
  const opts = { capture: true, passive: true } as const;
  document.addEventListener("pointerdown", () => { lastInputWasPointer = true; }, opts);
  document.addEventListener("keydown", () => { lastInputWasPointer = false; }, opts);
};

const loadMarkerTooltip = () =>
  import("./MarkerTooltip.js").then((module) => module.MarkerTooltip);

/**
 * DatePicker -- a full-featured date picker supporting single, range, and multiple
 * date selection with calendar popover, presets, markers, locale support, keyboard
 * navigation, week numbers, and fully customizable styling via the classes system.
 *
 * @see DATEPICKER.ai.md for full usage guide, props, styling, and patterns.
 */
const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      selectionMode = "single",
      value,
      defaultValue,
      onValueChange,
      onClear,
      minDate,
      maxDate,
      disabledDates,
      weekStartsOn = 0,
      locale,
      numberOfMonths = 1,
      showTodayIndicator = true,
      showTodayButton = false,
      todayAction = false,
      // date-fns' localized medium date: "Jan 12, 2027" in English, as before,
      // and "12 janv. 2027" with `fr` — a fixed pattern kept US order in
      // every locale.
      dateFormat = "PP",
      showWeekNumbers = false,
      showOutsideDays: showOutsideDaysProp,
      outsideDaysSelectable = true,
      fixedWeeks = false,
      showPresets = false,
      presets,
      markers,
      showMarkerIndicator = true,
      showMarkerTooltip = true,
      id,
      name,
      placeholder,
      disabled = false,
      error = false,
      errorMessage,
      label,
      description,
      success = false,
      successMessage,
      loading = false,
      clearable = true,
      required = false,
      fullWidth = false,
      showCalendarIcon = true,
      calendarIcon,
      clearIcon,
      prevMonthIcon,
      nextMonthIcon,
      prevYearIcon,
      nextYearIcon,
      todayIcon,
      monthDropdownSelectedIcon,
      yearDropdownSelectedIcon,
      classes: classesProp,
      unstyled = false,
      className = "",
      portalContainer,
      lockScroll = false,
      dropdownZIndex: dropdownZIndexProp,
      dropdownSide = "bottom",
      forceDropdownSide = false,
      dropdownOffset = 4,
      keepMounted = false,
      reduceMotion = "auto",
      onMonthChange,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);
    // Off by default beside another month: the last days of January repeated
    // as the first row of February read as two selectable copies of each day.
    const showOutsideDays = showOutsideDaysProp ?? numberOfMonths === 1;

    const prefersReducedMotionForClasses = useReducedMotion(reduceMotion);

    const baseClassesRaw = unstyled
      ? UNSTYLED_DATEPICKER_CLASSES
      : DEFAULT_DATEPICKER_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);

    const mergedClasses = useMemo<Required<DatePickerClasses>>(() => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
      input: mergeSlot(baseClasses.input, classesProp?.input),
      triggerActions: mergeSlot(baseClasses.triggerActions, classesProp?.triggerActions),
      icon: mergeSlot(baseClasses.icon, classesProp?.icon),
      clearTrigger: mergeSlot(baseClasses.clearTrigger, classesProp?.clearTrigger),
      label: mergeSlot(baseClasses.label, classesProp?.label),
      message: mergeSlot(baseClasses.message, classesProp?.message),
      description: mergeSlot(baseClasses.description, classesProp?.description),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      header: mergeSlot(baseClasses.header, classesProp?.header),
      row: mergeSlot(baseClasses.row, classesProp?.row),
      navTrigger: mergeSlot(baseClasses.navTrigger, classesProp?.navTrigger),
      listRow: mergeSlot(baseClasses.listRow, classesProp?.listRow),
      list: mergeSlot(baseClasses.list, classesProp?.list),
      listHeader: mergeSlot(baseClasses.listHeader, classesProp?.listHeader),
      weekday: mergeSlot(baseClasses.weekday, classesProp?.weekday),
      item: mergeSlot(baseClasses.item, classesProp?.item),
      weekNumber: mergeSlot(baseClasses.weekNumber, classesProp?.weekNumber),
      presetGroup: mergeSlot(baseClasses.presetGroup, classesProp?.presetGroup),
      presetTrigger: mergeSlot(baseClasses.presetTrigger, classesProp?.presetTrigger),
      footer: mergeSlot(baseClasses.footer, classesProp?.footer),
      todayTrigger: mergeSlot(baseClasses.todayTrigger, classesProp?.todayTrigger),
      markerIndicator: mergeSlot(baseClasses.markerIndicator, classesProp?.markerIndicator),
      markerList: mergeSlot(baseClasses.markerList, classesProp?.markerList),
      monthSelect: mergeSlot(baseClasses.monthSelect, classesProp?.monthSelect),
      yearSelect: mergeSlot(baseClasses.yearSelect, classesProp?.yearSelect),
      subContent: mergeSlot(baseClasses.subContent, classesProp?.subContent),
      subItem: mergeSlot(baseClasses.subItem, classesProp?.subItem),
    }), [classesProp, baseClasses]);

    useReducedMotion(reduceMotion);

    const generatedId = useId();
    const datePickerId = id || name || generatedId;
    const triggerId = id ?? `${datePickerId}-trigger`;
    const labelId = `${datePickerId}-label`;
    const valueId = `${datePickerId}-value`;

  useAccessibleNameWarning("DatePicker", { label, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy });
    const calendarId = `${datePickerId}-calendar`;
    const errorId = `${datePickerId}-error`;
    const successId = `${datePickerId}-success`;
    const descriptionId = `${datePickerId}-description`;

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const mergedTriggerRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);
    const calendarRef = useRef<HTMLDivElement>(null);

    const {
      isOpen,
      currentValue,
      setCurrentValue,
      calendarMonths,
      focusedDate,
      handleClose,
      handleToggle,
      handleDateSelect,
      handleMonthNavigation,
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
    } = useDatePicker({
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
      defaultOpen,
      onOpenChange,
      onMonthChange,
    } as UseDatePickerProps);

    const singleValue = selectionMode === "single" ? (currentValue as Date | null | undefined) : undefined;
    const rangeValue = selectionMode === "range" ? (currentValue as DateRange | null | undefined) : undefined;
    const multipleValue = selectionMode === "multiple" ? (currentValue as Date[] | null | undefined) : undefined;

    const emitSingle = selectionMode === "single"
      ? (onValueChange as ((date: Date | null, dateValue: DateValue | null) => void) | undefined)
      : undefined;
    const emitRange = selectionMode === "range"
      ? (onValueChange as ((range: DateRange | null, rangeValue: DateRangeValue | null) => void) | undefined)
      : undefined;
    const emitMultiple = selectionMode === "multiple"
      ? (onValueChange as ((dates: Date[] | null, dateValues: DateValue[] | null) => void) | undefined)
      : undefined;

    useEffect(() => {
      if (!isOpen || !lockScroll) return;

      const preventScroll = (e: Event) => {
        if (calendarRef.current?.contains(e.target as Node)) return;
        e.preventDefault();
      };

      window.addEventListener("wheel", preventScroll, { capture: true, passive: false });
      window.addEventListener("touchmove", preventScroll, { capture: true, passive: false });

      const preventKeyScroll = (e: KeyboardEvent) => {
        if (calendarRef.current?.contains(e.target as Node)) return;
        const scrollKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
        if (scrollKeys.includes(e.key) && (e.target === document.body || e.target === document.documentElement)) {
          e.preventDefault();
        }
      };
      window.addEventListener("keydown", preventKeyScroll, { capture: true });

      return () => {
        window.removeEventListener("wheel", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("touchmove", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("keydown", preventKeyScroll, { capture: true } as EventListenerOptions);
      };
    }, [isOpen, lockScroll]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        const target = event.target as Node;
        if (containerRef.current?.contains(target)) return;
        if (calendarRef.current?.contains(target)) return;
        handleClose();
        returnFocusAfterOutsidePress(triggerRef.current, event);
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
      }

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isOpen, handleClose]);

    useEffect(trackModality, []);


    const previousActiveElement = useRef<HTMLElement | null>(null);
    const openSinceMount = useRef(isOpen);
    const pagedByKeyRef = useRef(false);

    useEffect(() => {
      if (!isOpen) {
        openSinceMount.current = false;
        return;
      }

      const active = document.activeElement;
      previousActiveElement.current = active instanceof HTMLElement ? active : null;
      // Captured now rather than read in the cleanup: the ref may point at a
      // different node by then, and this is the trigger that was open.
      const trigger = triggerRef.current;
      const sinceMount = openSinceMount.current;

      // The grid is positioned before it is visible, so focus waits for the
      // same frame the panel becomes measurable in.
      const timer = setTimeout(() => {
        const panel = calendarRef.current;
        if (!panel) return;
        const rovingCell = panel.querySelector<HTMLElement>(
          '[role="gridcell"][tabindex="0"]:not([disabled])',
        );
        if (sinceMount) return;
        panel.setAttribute("aria-modal", "true");
        // Set here rather than rendered: it describes this one opening, and
        // the first key inside the panel clears it.
        panel.toggleAttribute("data-pointer-opened", lastInputWasPointer);
        (rovingCell ?? panel).focus();
      }, 10);

      return () => {
        clearTimeout(timer);
        // Returning focus is what makes Escape and outside-click recoverable
        // for a keyboard user; without it focus falls back to <body>.
        //
        // The trigger, not `previousActiveElement`, is the destination: this is
        // a popup owned by a trigger, and a pointer user can open it without
        // ever focusing anything, in which case the recorded element is <body>.
        if (!sinceMount) (trigger ?? previousActiveElement.current)?.focus?.({ preventScroll: true });
      };
    }, [isOpen]);

    /**
     * A calendar open since mount (`defaultOpen`, or a controlled `open` that
     * starts true) never took focus, so it is not modal and nothing traps the
     * reader inside it. A keyboard reader who tabbed past it left it open over
     * the content below for good — only a pointer press outside closed it.
     * Focus arriving anywhere outside the field and its panel now closes it,
     * the keyboard's counterpart to that press. A calendar opened by the
     * reader moves focus into itself and keeps Tab inside, so it is untouched.
     */
    useEffect(() => {
      if (!isOpen || !openSinceMount.current) return;
      const handleFocusIn = (event: FocusEvent) => {
        const target = event.target as Node;
        if (containerRef.current?.contains(target)) return;
        if (calendarRef.current?.contains(target)) return;
        handleClose();
      };
      document.addEventListener("focusin", handleFocusIn);
      return () => document.removeEventListener("focusin", handleFocusIn);
    }, [isOpen, handleClose]);

    // Roving tabindex moves the attribute; this moves the actual focus with it.
    // Without it every arrow key recomputed from the one cell that still had
    // DOM focus, so navigation advanced exactly one day and then stopped.
    useEffect(() => {
      if (!isOpen || !focusedDate) return;
      const panel = calendarRef.current;
      if (!panel) return;
      const cell = panel.querySelector<HTMLElement>(
        '[role="gridcell"][tabindex="0"]:not([disabled])',
      );
      if (!cell || cell === document.activeElement) return;
      // Paging by month unmounts the cell that had focus, which drops the
      // browser back to <body>; that is our own re-render, not the user
      // leaving, so the roving cell reclaims it. Any other element outside the
      // panel means focus genuinely left, and is left alone.
      const active = document.activeElement;
      if (panel.contains(active) || ((active === null || active === document.body) && (!openSinceMount.current || pagedByKeyRef.current))) {
        cell.focus();
      }
    }, [isOpen, focusedDate]);

    /**
     * ArrowDown on a trigger whose calendar is already open — `defaultOpen`, a
     * controlled `open`, or focus moved back by the reader — goes into the
     * grid. The hook's handler only opens, so it did nothing at all here.
     */
    const handleTriggerKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (isOpen && event.key === "ArrowDown") {
          const cell = calendarRef.current?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]:not([disabled])');
          if (cell) {
            event.preventDefault();
            cell.focus();
            return;
          }
        }
        handleKeyDown(event);
      },
      [isOpen, handleKeyDown],
    );

    /**
     * Tab off the field's last control (the trigger, or the clear button after
     * it) goes into a calendar open since mount. The panel is portaled to the
     * end of the document, so the browser's own Tab order skipped it, landed on
     * whatever followed the field and — with the blur-close above — shut the
     * calendar the reader could see. A calendar the reader opened already holds
     * focus, so this only ever applies to the open-on-load one.
     */
    const handleFieldKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "Tab" || event.shiftKey || event.defaultPrevented) return;
        if (!isOpen || !openSinceMount.current) return;
        const controls = containerRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (!controls?.length || event.target !== controls[controls.length - 1]) return;
        const panel = calendarRef.current;
        const cell = panel?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]:not([disabled])');
        const destination = cell ?? panel;
        if (!destination) return;
        event.preventDefault();
        destination.focus();
      },
      [isOpen],
    );

    /**
     * Matches the trigger's width when the calendar is only a little narrower,
     * so their edges line up. A wider gap — a full-width field — is left alone:
     * a calendar stretched to the page is a grid floating in empty space.
     */
    const sizeToTrigger = useCallback((node: HTMLDivElement | null) => {
      const triggerWidth = triggerRef.current?.offsetWidth ?? 0;
      if (node && triggerWidth > node.offsetWidth && triggerWidth <= node.offsetWidth * 1.25) {
        node.style.minWidth = `${triggerWidth}px`;
      }
    }, []);
    const calendarRefs = useMemo(() => mergeRefs(calendarRef, sizeToTrigger), [sizeToTrigger]);

    const handlePanelKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        pagedByKeyRef.current = true;
        calendarRef.current?.removeAttribute("data-pointer-opened");
        if (event.key === "Escape") {
          event.preventDefault();
          if (openSinceMount.current) triggerRef.current?.focus({ preventScroll: true });
          handleClose();
          return;
        }
        if (event.key === "Tab" && calendarRef.current) {
          cycleTabWithin(calendarRef.current, event);
        }
      },
      [handleClose],
    );

    const displayValue = (() => {
      if (selectionMode === "single" && singleValue) {
        return formatDate(singleValue, dateFormat, locale);
      }
      if (selectionMode === "range" && rangeValue?.start && !rangeValue.end) {
        // Half a range: the trailing dash says an end date is still to come.
        return `${formatDate(rangeValue.start, dateFormat, locale)} – …`;
      }
      if (selectionMode === "range" && (rangeValue?.start || rangeValue?.end)) {
        return formatDateRange(rangeValue, dateFormat, locale);
      }
      if (selectionMode === "multiple" && multipleValue?.length) {
        // One date and a count: three full dates joined by commas outran any
        // trigger narrower than the page and truncated mid-date.
        return formatMultipleDates(multipleValue, dateFormat, locale, 1);
      }
      return "";
    })();

    const defaultPlaceholder = (() => {
      if (selectionMode === "single") return "Select a date";
      if (selectionMode === "range") return "Select date range";
      return "Select dates";
    })();

    const hasValue = displayValue !== "";
    const showClear = clearable && hasValue && !disabled && !loading;

    const handleClearClick = useCallback(
      (e: React.SyntheticEvent) => {
        e.stopPropagation();
        // The button unmounts with the value it clears, which drops focus to
        // <body>; the trigger is where the reader was and where they go next.
        triggerRef.current?.focus();
        handleClear();
        onClear?.();
      },
      [handleClear, onClear],
    );

    const handlePresetClick = useCallback(
      (preset: DatePreset) => {
        const presetValue = preset.getValue();

        if (selectionMode === "single" && presetValue instanceof Date) {
          const dateValue = {
            date: presetValue,
            dateString: presetValue.toISOString().split("T")[0],
          };
          setCurrentValue(presetValue);
          emitSingle?.(presetValue, dateValue);
          handleClose();
        } else if (
          selectionMode === "range" &&
          typeof presetValue === "object" &&
          "start" in presetValue
        ) {
          const range = presetValue as DateRange;
          setCurrentValue(range);
          emitRange?.(range, {
            start: range.start
              ? {
                  date: range.start,
                  dateString: range.start.toISOString().split("T")[0],
                }
              : null,
            end: range.end
              ? {
                  date: range.end,
                  dateString: range.end.toISOString().split("T")[0],
                }
              : null,
          });
          handleClose();
        } else if (selectionMode === "multiple" && Array.isArray(presetValue)) {
          const dates = presetValue;
          const dateValues = dates.map((d) => ({
            date: d,
            dateString: d.toISOString().split("T")[0],
          }));
          setCurrentValue(dates);
          emitMultiple?.(dates, dateValues);
        }
      },
      [selectionMode, emitSingle, emitRange, emitMultiple, setCurrentValue, handleClose],
    );

    const weekdays = getWeekdayHeaders(weekStartsOn, "EEE", locale);
    const fullWidthClass = fullWidth ? "w-full" : "";
    const showFooter = showTodayButton;

    // Fetched at mount when `showPresets` is set, null until it resolves. The
    // panel is inside a portal that only opens on interaction, so the chunk is
    // always there before anyone can see the space it fills.
    const PresetsPanel = useLazyComponent<PresetsPanelProps>(showPresets, loadPresets);

    const firstMonth = calendarMonths[0].month;
    const monthOptions = getMonthOptions(locale);
    const inBounds = (month: Date) =>
      (!monthBounds.min || month >= monthBounds.min) && (!monthBounds.max || month <= monthBounds.max);
    // The arrows at a bound clamped silently and looked broken. Announced as
    // unavailable rather than `disabled`: a disabled button drops the focus a
    // click just gave it to <body>, where the calendar's keys stop working.
    const atFirstMonth = !!monthBounds.min && firstMonth <= monthBounds.min;
    const atLastMonth =
      !!monthBounds.max && firstMonth >= addMonths(monthBounds.max, 1 - numberOfMonths);
    const navIcons = {
      prevYear: prevYearIcon || <DoubleChevronLeftIcon className={cn(MIRROR_IN_RTL, "w-4 h-4")} />,
      prevMonth: prevMonthIcon || <ChevronLeftIcon className={cn(MIRROR_IN_RTL, "w-4 h-4")} />,
      nextMonth: nextMonthIcon || <ChevronRightIcon className={cn(MIRROR_IN_RTL, "w-4 h-4")} />,
      nextYear: nextYearIcon || <DoubleChevronRightIcon className={cn(MIRROR_IN_RTL, "w-4 h-4")} />,
    };
    // A month that carries no arrows holds their room with invisible copies, so
    // every header spreads the same five items: without them a second month's
    // title slid to the edge and the first month's « and ‹ drifted apart.
    // `visibility: hidden` also keeps them out of the accessibility tree.
    const navSpacers = numberOfMonths > 1 && (
      <>
        <span className={mergedClasses.navTrigger} style={HIDDEN_SPACER}>{navIcons.prevYear}</span>
        <span className={mergedClasses.navTrigger} style={HIDDEN_SPACER}>{navIcons.prevMonth}</span>
      </>
    );

    const dayCellClasses = useMemo(
      () => ({
        day: mergedClasses.item,
        markerIndicator: mergedClasses.markerIndicator,
      }),
      [mergedClasses],
    );

    return (
      <div
        {...rest}
        className={cn(mergedClasses.root, fullWidthClass, className)}
        data-disabled={disabled || undefined}
        data-error={error || undefined}
        data-open={isOpen || undefined}
        data-loading={loading || undefined}
        data-valid={(!error && success) || undefined}
      >
        {label && (
          <label id={labelId} htmlFor={triggerId} className={mergedClasses.label || undefined}>
            {/* Isolated, not re-directioned: the label keeps the field's
                direction, so it starts on the field's start side, while an
                English label in an RTL page keeps its punctuation in place. */}
            <bdi>{label}</bdi>
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}

        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}><bdi>{description}</bdi></div>
        )}

        {name && (
          <FormValue
            entries={(selectionMode === "multiple"
              ? [...(multipleValue ?? [])].sort((a, b) => +a - +b).map(toDateString)
              : [rangeValue && (rangeValue.start || rangeValue.end) ? `${isoDate(rangeValue.start)}/${isoDate(rangeValue.end)}` : isoDate(singleValue)]
            ).map((date) => [name, date] as const)}
            required={required}
            disabled={disabled}
            onReset={resetValue}
            focusTarget={triggerRef}
          />
        )}

        <div
          ref={containerRef}
          className="relative"
          onKeyDown={handleFieldKeyDown}
        >
          <button
            ref={mergedTriggerRef}
            type="button"
            id={triggerId}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-controls={isOpen ? calendarId : undefined}
            {...comboboxNameProps({ valueId, labelId, hasLabel: !!label, ariaLabel, ariaLabelledBy })}
            aria-invalid={error || undefined}
            aria-describedby={[ariaDescribedBy, description && descriptionId, error && errorMessage ? errorId : undefined, success && !error && successMessage ? successId : undefined].filter(Boolean).join(" ") || undefined}
            aria-required={required || undefined}
            aria-busy={loading || undefined}
            disabled={disabled || loading}
            onClick={handleToggle}
            onKeyDown={handleTriggerKeyDown}
            className={cn(mergedClasses.trigger)}
            data-placeholder={!hasValue || undefined}
            data-disabled={disabled || undefined}
            data-error={error || undefined}
            data-valid={(!error && success) || undefined}
            data-open={isOpen || undefined}
            data-loading={loading || undefined}
          >
            {/* The text run is isolated, the box is not. `unicode-bidi:
                plaintext` on the box made an English value an LTR paragraph,
                so `text-start` put it against the icon in an RTL field; a
                <bdi> keeps the punctuation right and the alignment the field's. */}
            <span id={valueId} className={mergedClasses.input || undefined}>
              <bdi>{hasValue ? displayValue : placeholder || defaultPlaceholder}</bdi>
            </span>
            <div className={mergedClasses.triggerActions || undefined}>
              {loading ? (
                <CircularLoader size={16} thickness={2} reduceMotion={reduceMotion} unstyled={unstyled} />
              ) : (
                showCalendarIcon && (
                  <span style={showClear ? HIDDEN_UNDER_CLEAR : SHOWN}>
                    {calendarIcon || <CalendarIcon className={mergedClasses.icon} />}
                  </span>
                )
              )}
            </div>
          </button>

          {/* A sibling of the trigger, not a child of it. This was a
              `<span role="button" tabIndex={0}>` inside the trigger `<button>`:
              interactive content nested in a button is invalid, the inner
              control never took focus, and its `aria-label` was folded into the
              trigger's own name. A real button here is reachable by Tab and
              announces itself. */}
          {showClear && (
            <button
              type="button"
              aria-label="Clear selection"
              className={mergedClasses.clearTrigger}
              onClick={handleClearClick}
            >
              {clearIcon || <XIcon className="w-4 h-4" />}
            </button>
          )}

          {(isOpen || keepMounted) && (
            <MenuSurface
              ref={calendarRefs}
              trigger={triggerRef}
              isOpen={isOpen}
              side={dropdownSide}
              forceSide={forceDropdownSide}
              gap={dropdownOffset}
              zIndex={dropdownZIndex}
              portalContainer={portalContainer}
              keepMounted={keepMounted}
              matchTriggerWidth={false}
              // The calendar sizes to its content, not to the field that opens
              // it, which is why it has always set an explicit width.
              style={{ width: "max-content" }}
              id={calendarId}
              role="dialog"
              tabIndex={-1}
              onKeyDown={handlePanelKeyDown}
              aria-label={`${selectionMode === "single" ? "Date" : selectionMode === "range" ? "Date range" : "Multiple dates"} picker`}
              className={mergedClasses.content}
            >
              {showPresets && PresetsPanel && (
                // eslint-disable-next-line react-hooks/static-components
                <PresetsPanel
                  presets={presets}
                  selectionMode={selectionMode}
                  value={singleValue}
                  rangeValue={rangeValue}
                  multipleValue={multipleValue}
                  presetsClassName={mergedClasses.presetGroup}
                  presetButtonClassName={mergedClasses.presetTrigger}
                  onPresetClick={handlePresetClick}
                />
              )}

              <div className={mergedClasses.listRow}>
                {calendarMonths.map((calendarMonth, monthIndex) => {
                  const monthYear = getYear(calendarMonth.month);
                  const monthIdx = getMonth(calendarMonth.month);
                  const markedDays = calendarMonth.weeks.flat().filter((day) => day.isMarked && !day.isOutside);

                  return (
                    <div
                      key={monthIndex}
                      className={mergedClasses.list}
                    >
                      <div className={mergedClasses.header}>
                        {monthIndex === 0 ? (
                          <>
                            <button
                              type="button"
                              aria-label="Previous year"
                              aria-disabled={atFirstMonth || undefined}
                              data-disabled={atFirstMonth || undefined}
                              onClick={(e) => {
                                e.currentTarget.focus();
                                if (!atFirstMonth) showMonth(addMonths(firstMonth, -12));
                              }}
                              className={mergedClasses.navTrigger}
                            >
                              {navIcons.prevYear}
                            </button>
                            <button
                              type="button"
                              aria-label="Previous month"
                              aria-disabled={atFirstMonth || undefined}
                              data-disabled={atFirstMonth || undefined}
                              onClick={(e) => {
                                e.currentTarget.focus();
                                if (!atFirstMonth) handleMonthNavigation("prev");
                              }}
                              className={mergedClasses.navTrigger}
                            >
                              {navIcons.prevMonth}
                            </button>
                          </>
                        ) : (
                          navSpacers
                        )}

                        <div role="status" style={SR_ONLY_STYLE}>
                          {formatDate(calendarMonth.month, "MMMM yyyy", locale)}
                        </div>
                        <div className={mergedClasses.row}>
                          <CustomDropdown
                            value={monthIdx}
                            options={monthOptions.filter((o) => o.value === monthIdx || inBounds(new Date(monthYear, o.value, 1)))}
                            onChange={(m) => showMonth(addMonths(new Date(monthYear, m, 1), -monthIndex))}
                            buttonClassName={mergedClasses.monthSelect}
                            menuClassName={mergedClasses.subContent}
                            itemClassName={mergedClasses.subItem}
                            selectedIcon={monthDropdownSelectedIcon}
                            ariaLabel="Select month"
                          />
                          <CustomDropdown
                            value={monthYear}
                            options={getYearOptions(monthYear).filter(
                              (o) =>
                                o.value === monthYear ||
                                ((!monthBounds.min || o.value >= monthBounds.min.getFullYear()) &&
                                  (!monthBounds.max || o.value <= monthBounds.max.getFullYear())),
                            )}
                            onChange={(y) => showMonth(addMonths(new Date(y, monthIdx, 1), -monthIndex))}
                            buttonClassName={mergedClasses.yearSelect}
                            menuClassName={mergedClasses.subContent}
                            itemClassName={mergedClasses.subItem}
                            selectedIcon={yearDropdownSelectedIcon}
                            ariaLabel="Select year"
                            align="end"
                          />
                        </div>

                        {monthIndex === calendarMonths.length - 1 ? (
                          <>
                            <button
                              type="button"
                              aria-label="Next month"
                              aria-disabled={atLastMonth || undefined}
                              data-disabled={atLastMonth || undefined}
                              onClick={(e) => {
                                e.currentTarget.focus();
                                if (!atLastMonth) handleMonthNavigation("next");
                              }}
                              className={mergedClasses.navTrigger}
                            >
                              {navIcons.nextMonth}
                            </button>
                            <button
                              type="button"
                              aria-label="Next year"
                              aria-disabled={atLastMonth || undefined}
                              data-disabled={atLastMonth || undefined}
                              onClick={(e) => {
                                e.currentTarget.focus();
                                if (!atLastMonth) showMonth(addMonths(firstMonth, 12));
                              }}
                              className={mergedClasses.navTrigger}
                            >
                              {navIcons.nextYear}
                            </button>
                          </>
                        ) : (
                          navSpacers
                        )}
                      </div>

                      <div
                        role="grid"
                        style={GRID_FIT}
                        aria-label={formatDate(
                          calendarMonth.month,
                          "MMMM yyyy",
                          locale,
                        )}
                      >
                        {/* Inside the grid, not above it. A `row` whose parent
                            is not a grid, table or rowgroup belongs to no table
                            structure, and this one sat outside while the six
                            date rows sat inside — reported on every fixture
                            that renders the calendar. */}
                        <div
                          className={mergedClasses.listHeader}
                          style={showWeekNumbers ? { gridTemplateColumns: "auto repeat(7, 1fr)" } : undefined}
                          role="row"
                          aria-label="Days of the week"
                        >
                          {showWeekNumbers && (
                            <div
                              className={mergedClasses.weekNumber}
                              aria-hidden="true"
                            >
                              #
                            </div>
                          )}
                          {weekdays.map((day) => (
                            <div
                              key={day}
                              className={mergedClasses.weekday}
                              role="columnheader"
                              aria-label={day}
                            >
                              {/* Isolated like the label and value: "dim." and
                                  "So." keep their stop after the word in RTL. */}
                              <span dir="auto">{day}</span>
                            </div>
                          ))}
                        </div>

                        {calendarMonth.weeks.map((week, weekIndex) => (
                          <div
                            key={weekIndex}
                            role="row"
                            className="grid grid-cols-7"
                            style={showWeekNumbers ? { gridTemplateColumns: "auto repeat(7, 1fr)" } : undefined}
                          >
                            {showWeekNumbers && (
                              <div
                                className={mergedClasses.weekNumber}
                                aria-hidden="true"
                              >
                                {week[0]?.weekNumber ?? ""}
                              </div>
                            )}
                            {week.map((day) => (
                              <DayCell
                                key={day.date.toISOString()}
                                day={day}
                                datePickerId={datePickerId}
                                classes={dayCellClasses}
                                isFocused={
                                  focusedDate
                                    ? isSameDay(day.date, focusedDate)
                                    : false
                                }
                                showOutsideDays={showOutsideDays}
                                showTodayIndicator={showTodayIndicator}
                                showMarkerIndicator={showMarkerIndicator}
                                showMarkerTooltip={showMarkerTooltip}
                                portalContainer={portalContainer}
                                onSelect={handleDateSelect}
                                onHover={handleDateHover}
                                onFocus={handleDateFocus}
                                onKeyDown={handleCalendarKeyDown}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                      {markedDays.length > 0 && (
                        <p data-marker-list className={mergedClasses.markerList}>
                          {groupMarkedDays(markedDays).map((run, i) => (
                            <Fragment key={run.first}>
                              {i > 0 && " · "}
                              <span dir="auto" data-marker-entry="">
                                {run.first === run.last ? run.first : `${run.first}–${run.last}`} {run.label}
                              </span>
                            </Fragment>
                          ))}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {showFooter && (
                <div className={mergedClasses.footer}>
                  {showTodayButton && todayAction && (
                    <button
                      type="button"
                      className={mergedClasses.todayTrigger}
                      onClick={handleTodayClick}
                    >
                      <span className="flex items-center gap-2">
                        {todayIcon || <TodayIcon className="w-4 h-4" />}
                        <span>Today</span>
                      </span>
                    </button>
                  )}
                  {!todayAction && showTodayButton && (
                    <button
                      type="button"
                      className={mergedClasses.todayTrigger}
                      onClick={goToToday}
                    >
                      <span className="flex items-center gap-2">
                        {todayIcon || <TodayIcon className="w-4 h-4" />}
                        <span>Go to today</span>
                      </span>
                    </button>
                  )}
                </div>
              )}
            </MenuSurface>
          )}
        </div>

        <ErrorAlert id={errorId} className={mergedClasses.message} message={error && errorMessage} />

        <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && successMessage} />
      </div>
    );
  },
);

DatePicker.displayName = "DatePicker";

export default DatePicker;
