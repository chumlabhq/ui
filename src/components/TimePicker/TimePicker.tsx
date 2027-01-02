import {
  useRef,
  useEffect,
  useId,
  forwardRef,
  memo,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import { useLayer } from "../../utils/layers.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import type { TimePickerProps, TimePickerClasses, TimeValue, ClockFaceClasses } from "./utils/types.js";
import {
  DEFAULT_TIMEPICKER_CLASSES,
  UNSTYLED_TIMEPICKER_CLASSES,
  TIMEPICKER_SPINNER_CLASS,
} from "./utils/constants.js";
import { useTimePickerState } from "./useTimePicker.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { useAnchoredPosition } from "../../utils/useAnchoredPosition.js";
import { ChevronDownIcon, CheckIcon as CheckIconDefault, ClearIcon as ClearIconDefault, SpinnerIcon } from "./icons.js";
import { useClockFace } from "./useClockFace.js";
import { formatTimeValue, parseTimeInput, getDefaultTimeValue, clampMinuteStep, isMinutesInRange, timeValueToMinutes, generateTimeOptions, pastedTimeText } from "./utils.js";
import { isBrowser, pointerMoved, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";

import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import { motionSafe, motionSafeClasses } from "../../utils/classLayers.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { readViewport } from "../../utils/anchoredPosition.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

/**
 * The most an anchored, capped clock may have cut off, whatever its padding:
 * a sub-pixel or two of rounding, a few px of an unstyled panel's buttons.
 * Past the panel's own bottom padding (or this), it becomes a sheet.
 */
const CLOCK_ANCHORED_MIN_CUT = 4;
/**
 * The longest text the field takes: "hh:mm AM/PM", the 12-hour placeholder.
 * Any time the parser reads fits; past it, "a 99999999999999999999" ran out of
 * the 224px field.
 */
const MAX_TIME_INPUT_LENGTH = 11;
const CLOCK_PANEL_SCROLL_STYLE = { maxHeight: "inherit", overflowY: "auto" } as const;

const TimeOption = memo(function TimeOption({
  time,
  isSelected,
  isFocused,
  dropdownId,
  index,
  classes,
  showSelectedIcon,
  selectedIcon,
  renderOptionContent,
  onSelect,
  onHover,
  optionTextClass,
}: {
  time: string;
  isSelected: boolean;
  isFocused: boolean;
  dropdownId: string;
  index: number;
  classes: {
    option: string;
    selectedIcon: string;
  };
  showSelectedIcon: boolean;
  selectedIcon?: ReactNode;
  renderOptionContent?: (time: string, isSelected: boolean) => ReactNode;
  onSelect: (time: string) => void;
  onHover: (index: number) => void;
  optionTextClass: string;
}) {
  const combinedClassName = [classes.option].filter(Boolean).join(" ");

  return (
    <div
      id={`${dropdownId}-option-${index}`}
      role="option"
      aria-selected={isSelected}
      aria-label={time}
      className={combinedClassName}
      data-selected={isSelected || undefined}
      data-highlighted={isFocused || undefined}
      onMouseDown={(e) => {
        e.preventDefault();
        onSelect(time);
      }}
      onMouseMove={() => { if (pointerMoved()) onHover(index); }}
    >
      {/* The time reads left to right in any page: in a right-to-left one the
          bidi algorithm painted "01:30 PM" as "PM 01:30". Isolated rather than
          the row turned LTR, so it still sits at the start of the row. */}
      <span className={optionTextClass}>
        {renderOptionContent ? renderOptionContent(time, isSelected) : <bdi dir="ltr">{time}</bdi>}
      </span>
      {isSelected &&
        showSelectedIcon &&
        (selectedIcon || <CheckIconDefault className={classes.selectedIcon} />)}
    </div>
  );
});

/**
 * Component: TimePicker
 *
 * Purpose:
 * A time input with a dropdown list or an analog clock face. Supports 12/24-hour formats,
 * min/max constraints, smart parsing, clearable, portal-based positioning, and full keyboard navigation.
 *
 * AI Usage Guidelines:
 * - Use `<TimePicker />` for any time selection need
 * - Minimum: `value` + `onValueChange` for controlled, or no props for uncontrolled
 * - Use `mode="clock"` for an analog clock face; default is the dropdown list
 * - Use `forceDropdownSide` to lock dropdown direction without auto-flipping
 *
 * Behavior:
 * - Dropdown: filterable list with keyboard navigation (Arrow, Enter, Escape)
 * - Clock: analog face with pointer/keyboard interaction, OK/Cancel to commit
 * - Portal-rendered dropdown with auto-flip positioning
 *
 * Reference:
 * - TIMEPICKER.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/TimePickerDemo.tsx — live demo
 */
const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      onBlur,
      format = "24h",
      minuteStep = 15,
      minTime,
      maxTime,
      id,
      name,
      placeholder,
      disabled = false,
      error = false,
      errorMessage,
      description,
      success,
      successMessage,
      loading,
      label,
      required = false,
      showEndIcon = true,
      endIcon,
      showSelectedIcon = true,
      selectedIcon,
      renderOptionContent,
      fullWidth = false,
      mode = "dropdown",
      clearable = true,
      onClear,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      lockScroll = false,
      dropdownSide = "bottom",
      forceDropdownSide = false,
      dropdownZIndex: dropdownZIndexProp,
      dropdownOffset = 4,
      keepMounted = false,
      portalContainer,
      classes: classesProp,
      unstyled = false,
      className,
      style,
      reduceMotion = "auto",
      onCancel,
      onConfirm,
      cancelText,
      confirmText,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
        ...restProps
    },
    ref,
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);

    const prefersReducedMotionForClasses = useReducedMotion(reduceMotion);

    const baseClassesRaw = unstyled
      ? UNSTYLED_TIMEPICKER_CLASSES
      : DEFAULT_TIMEPICKER_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);

    const mergedClasses = useMemo<Required<TimePickerClasses>>(() => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      label: mergeSlot(baseClasses.label, classesProp?.label),
      control: mergeSlot(baseClasses.control, classesProp?.control),
      trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
      input: mergeSlot(baseClasses.input, classesProp?.input),
      icon: mergeSlot(baseClasses.icon, classesProp?.icon),
      clearTrigger: mergeSlot(baseClasses.clearTrigger, classesProp?.clearTrigger),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      list: mergeSlot(baseClasses.list, classesProp?.list),
      item: mergeSlot(baseClasses.item, classesProp?.item),
      itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
      empty: mergeSlot(baseClasses.empty, classesProp?.empty),
      message: mergeSlot(baseClasses.message, classesProp?.message),
      description: mergeSlot(baseClasses.description, classesProp?.description),
      clockContent: mergeSlot(baseClasses.clockContent, classesProp?.clockContent),
      clockDisplay: mergeSlot(baseClasses.clockDisplay, classesProp?.clockDisplay),
      clockHours: mergeSlot(baseClasses.clockHours, classesProp?.clockHours),
      clockMinutes: mergeSlot(baseClasses.clockMinutes, classesProp?.clockMinutes),
      clockSeparator: mergeSlot(baseClasses.clockSeparator, classesProp?.clockSeparator),
      clockFace: mergeSlot(baseClasses.clockFace, classesProp?.clockFace),
      clockHand: mergeSlot(baseClasses.clockHand, classesProp?.clockHand),
      clockHandLine: mergeSlot(baseClasses.clockHandLine, classesProp?.clockHandLine),
      clockHandDot: mergeSlot(baseClasses.clockHandDot, classesProp?.clockHandDot),
      clockNumber: mergeSlot(baseClasses.clockNumber, classesProp?.clockNumber),
      clockCenter: mergeSlot(baseClasses.clockCenter, classesProp?.clockCenter),
      footer: mergeSlot(baseClasses.footer, classesProp?.footer),
      cancelTrigger: mergeSlot(baseClasses.cancelTrigger, classesProp?.cancelTrigger),
      confirmTrigger: mergeSlot(baseClasses.confirmTrigger, classesProp?.confirmTrigger),
      row: mergeSlot(baseClasses.row, classesProp?.row),
      periodTrigger: mergeSlot(baseClasses.periodTrigger, classesProp?.periodTrigger),
    }), [classesProp, baseClasses]);

    // Fetched at mount when the clock mode is asked for, and null until it
    // resolves — see `useClockFace`.
    const ClockFace = useClockFace(mode === "clock");

    const clockClasses = useMemo<Required<ClockFaceClasses>>(() => ({
      clockContent: mergedClasses.clockContent,
      clockDisplay: mergedClasses.clockDisplay,
      clockHours: mergedClasses.clockHours,
      clockMinutes: mergedClasses.clockMinutes,
      clockSeparator: mergedClasses.clockSeparator,
      clockFace: mergedClasses.clockFace,
      clockHand: mergedClasses.clockHand,
      clockHandLine: mergedClasses.clockHandLine,
      clockHandDot: mergedClasses.clockHandDot,
      clockNumber: mergedClasses.clockNumber,
      clockCenter: mergedClasses.clockCenter,
      footer: mergedClasses.footer,
      cancelTrigger: mergedClasses.cancelTrigger,
      confirmTrigger: mergedClasses.confirmTrigger,
      row: mergedClasses.row,
      periodTrigger: mergedClasses.periodTrigger,
    }), [mergedClasses]);

    const optionClasses = useMemo(() => ({
      option: mergedClasses.item,
      selectedIcon: mergedClasses.itemIndicator,
    }), [mergedClasses.item, mergedClasses.itemIndicator]);

    const prefersReducedMotion = useReducedMotion(reduceMotion);

    const [value, setValueState, resetValue] = useControllableState<string | null>({
      value: valueProp,
      defaultValue: defaultValue ?? null,
    });

    const [rangeError, setRangeError] = useState(false);
    // Text that was typed, was not a time, and was reverted: said once, so the
    // field does not silently swap "25:00" back to what it held.
    const [revertedText, setRevertedText] = useState<string | null>(null);
    const handleValueChange = useCallback(
      (time: string | null, timeValue: TimeValue | null) => {
        // A commit that changes nothing — Tab or blur after a refused entry
        // reverted the field — is not a new answer, so the refusal it just
        // explained stays: an empty field otherwise dropped "25:00" silently.
        if (time === value) return;
        setRangeError(false);
        setRevertedText(null);
        setValueState(time);
        onValueChange?.(time, timeValue);
      },
      [value, setValueState, onValueChange],
    );

    const [isOpen, setIsOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    const generatedId = useId();
    const dropdownId = id || name || generatedId;
    const listboxId = `${dropdownId}-listbox`;

    // The one combobox in the package that is an `<input>`, which is why the
    // axe sweep never faulted it: `button-name` does not apply, and the
    // placeholder is a name axe accepts and a screen reader announces as a
    // hint. ACCESSIBILITY.md records that gap; this is the warning it needed.
    useAccessibleNameWarning("TimePicker", {
      label,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    });
    const clockPopupId = `${dropdownId}-clock`;
    const triggerId = id ?? `${dropdownId}-trigger`;
    const errorId = `${dropdownId}-error`;
    const descriptionId = `${dropdownId}-description`;
    const successId = `${dropdownId}-success`;

    const formatBound = (bound: string | undefined) => {
      const parsed = bound ? parseTimeInput(bound, format) : null;
      return parsed ? formatTimeValue(parsed, format) : bound;
    };
    // The consumer's own message wins; otherwise the field says why it refused
    // what was typed, which aria-invalid and a red border alone did not.
    // The field's own messages are English sentences. In an RTL block one that
    // starts with a quote and digits ("0 pm" is not a time...) had its quote,
    // digits and final period moved by the bidi algorithm, so each is an
    // isolated <bdi>: its direction comes from its first letter, always Latin
    // here (typed text holds only digits, ":", a/m/p), so the run is LTR
    // without writing a direction. A consumer's errorMessage is left alone.
    const ownMessage =
      rangeError
        ? minTime && maxTime
          ? `Choose a time between ${formatBound(minTime)} and ${formatBound(maxTime)}.`
          : minTime
            ? `Choose a time no earlier than ${formatBound(minTime)}.`
            : `Choose a time no later than ${formatBound(maxTime)}.`
        : revertedText
          ? // The field was put back to the time it held, inside a red border:
            // said, so a valid-looking time is not read as the one refused.
            value
            ? `\u201c${revertedText}\u201d is not a time. The time is still ${value}.`
            : `\u201c${revertedText}\u201d is not a time.`
          : null;
    const fieldError: ReactNode =
      (error && errorMessage) || (ownMessage && <bdi>{ownMessage}</bdi>);

    // Both refusals — out of range, not a time — are an error state, so they
    // look and announce alike: the reverted text showed red words under a
    // field that was neither aria-invalid nor red.
    const invalid = error || rangeError || !!revertedText || undefined;

    const describedByParts = [
      ariaDescribedBy,
      description ? descriptionId : null,
      fieldError ? errorId : null,
      success && successMessage && !error && !fieldError ? successId : null,
    ].filter(Boolean);
    const describedBy = describedByParts.length > 0 ? describedByParts.join(" ") : undefined;

    const containerRef = useRef<HTMLDivElement>(null);
    const dropdownContentRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedInputRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
    // Tracks whether a mousedown on the trigger is in progress so the
    // blur handler can skip its close — the click handler will handle it.
    const isTriggerMouseDownRef = useRef(false);
    const resetsRef = useRef(0);

    const safeMinuteStep = clampMinuteStep(minuteStep);
    const optionTextClass = unstyled ? "" : "flex-1";
    const wrapperLayoutClass = unstyled ? "" : "relative";

    const defaultPlaceholder = format === "12h" ? "hh:mm AM/PM" : "hh:mm";

    // The list an open shows: opening ends any filter, so this is the whole list.
    const allOptions = useMemo(
      () => generateTimeOptions(format, safeMinuteStep, minTime, maxTime),
      [format, safeMinuteStep, minTime, maxTime],
    );

    const {
      inputValue,
      focusedIndex,
      displayOptions,
      setFocusedIndex,
      handleToggle: hookHandleToggle,
      handleClose: hookHandleClose,
      handleOpen: hookHandleOpen,
      handleInputChange: hookHandleInputChange,
      handleOptionSelect: hookHandleOptionSelect,
      handleKeyDown: hookHandleKeyDown,
      handleBlur,
      discardTyped,
    } = useTimePickerState({
      value,
      format,
      minuteStep: safeMinuteStep,
      minTime,
      maxTime,
      disabled,
      onValueChange: handleValueChange,
    });

    /** What the field shows for the committed value: anything else in it was typed. */
    const committedText = useMemo(() => {
      if (!value) return "";
      const parsed = parseTimeInput(value, format);
      return parsed ? formatTimeValue(parsed, format) : value;
    }, [value, format]);

    const handleToggle = useCallback(() => {
      if (disabled || loading) return;
      hookHandleToggle();
      isTriggerMouseDownRef.current = false;
      setIsOpen((prev: boolean) => !prev);
    }, [disabled, loading, hookHandleToggle, setIsOpen]);

    const handleClose = useCallback(() => {
      hookHandleClose();
      setIsOpen(false);
    }, [hookHandleClose, setIsOpen]);

    const handleOpen = useCallback(() => {
      hookHandleOpen();
      setIsOpen(true);
    }, [hookHandleOpen, setIsOpen]);

    const handleInputChange = useCallback((newValue: string) => {
      setRangeError(false);
      setRevertedText(null);
      hookHandleInputChange(newValue);
      if (!isOpen) {
        setIsOpen(true);
      }
    }, [hookHandleInputChange, isOpen, setIsOpen]);

    const handleOptionSelect = useCallback((time: string) => {
      // A pick is an answer even when it is the time already held.
      setRangeError(false);
      setRevertedText(null);
      hookHandleOptionSelect(time);
      handleClose();
    }, [hookHandleOptionSelect, handleClose]);

    const handleClear = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      // The click stops here, so the trigger's toggle never clears the flag
      // its mousedown set, and the next blur would be skipped.
      isTriggerMouseDownRef.current = false;
      handleValueChange(null, null);
      onClear?.();
      inputRef.current?.focus({ preventScroll: true });
    }, [handleValueChange, onClear]);

    const refuseOutOfRange = useCallback(() => {
      const typed = parseTimeInput(inputValue, format);
      const refused = !!typed && !isMinutesInRange(timeValueToMinutes(typed, format), format, minTime, maxTime);
      if (refused) setRangeError(true);
      return refused;
    }, [inputValue, format, minTime, maxTime]);

    /** Notes typed text the commit is about to revert because it is not a time. */
    const noteUnparseable = useCallback(() => {
      const typed = inputValue.trim();
      if (typed && !parseTimeInput(typed, format)) setRevertedText(typed);
    }, [inputValue, format]);

    const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
      // Loading, the field is read-only: Tab still leaves it, nothing else acts.
      if (disabled || loading) return;

      switch (event.key) {
        case "Enter":
          if (isOpen && focusedIndex >= 0 && displayOptions[focusedIndex]) {
            event.preventDefault();
            handleOptionSelect(displayOptions[focusedIndex]);
            return;
          }
          if (refuseOutOfRange()) event.preventDefault();
          else {
            noteUnparseable();
            hookHandleKeyDown(event);
          }
          handleClose();
          return;
        case "Tab":
          if (!refuseOutOfRange()) {
            noteUnparseable();
            hookHandleKeyDown(event);
          }
          // An open clock is the next stop, not something Tab closes: its
          // dial, hours, minutes and OK were otherwise out of keyboard reach.
          if (mode === "clock" && isOpen && !event.shiftKey) {
            const dial = dropdownContentRef.current?.querySelector<HTMLElement>(
              '[role="slider"]:not([tabindex="-1"])',
            );
            if (dial) {
              event.preventDefault();
              dial.focus({ preventScroll: true });
              // Moving into the panel, so bring the dial into view: the panel
              // can sit partly past a scroll edge (focus-reveal.contract).
              dial.scrollIntoView({ block: "nearest", inline: "nearest" });
              return;
            }
          }
          handleClose();
          return;
        case "Escape":
          // Text typed and not committed goes back to the committed time, as
          // a refused entry does: left, a long string stayed in the field,
          // overflowing it, until focus left.
          if (inputValue !== committedText) {
            event.preventDefault();
            discardTyped();
            setRangeError(false);
            setRevertedText(null);
          }
          if (isOpen) {
            event.preventDefault();
            handleClose();
          }
          return;
        case "ArrowDown":
          event.preventDefault();
          if (!isOpen) {
            handleOpen();
            if (mode === "dropdown") {
              // The committed time, when there is one, is where the list starts.
              const selected = allOptions.indexOf(inputValue);
              setFocusedIndex(selected >= 0 ? selected : 0);
            }
            return;
          }
          break;
        case "ArrowUp":
          if (!isOpen && mode === "dropdown") {
            event.preventDefault();
            handleOpen();
            const selected = allOptions.indexOf(inputValue);
            setFocusedIndex(selected >= 0 ? selected : allOptions.length - 1);
            return;
          }
          break;
      }

      if (mode === "dropdown") hookHandleKeyDown(event);
    }, [disabled, loading, isOpen, focusedIndex, displayOptions, allOptions, inputValue, committedText, discardTyped, hookHandleKeyDown, handleOptionSelect, handleClose, handleOpen, setFocusedIndex, refuseOutOfRange, noteUnparseable, mode]);

    const pasteCaretRef = useRef<number | null>(null);
    useIsomorphicLayoutEffect(() => {
      const caret = pasteCaretRef.current;
      if (caret === null) return;
      pasteCaretRef.current = null;
      const el = inputRef.current;
      if (el && document.activeElement === el) el.setSelectionRange(caret, caret);
    }, [inputValue]);

    const openSinceMount = useRef(isOpen);
    useEffect(() => {
      if (!isOpen) openSinceMount.current = false;
      else if (!openSinceMount.current) inputRef.current?.focus({ preventScroll: true });
    }, [isOpen]);

    // Opened on a committed time, the list shows it: scrolled within the list
    // itself, so the page never moves.
    useEffect(() => {
      if (!isOpen || mode !== "dropdown" || !isBrowser) return;
      const list = document.getElementById(listboxId);
      const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!list || !selected) return;
      const listRect = list.getBoundingClientRect();
      const optionRect = selected.getBoundingClientRect();
      list.scrollTop += optionRect.top - listRect.top - (listRect.height - optionRect.height) / 2;
      // Once per open: later highlights scroll through the effect below.
    }, [isOpen, mode, listboxId]);

    useEffect(() => {
      if (!isOpen || focusedIndex < 0 || !isBrowser) return;
      const optionEl = document.getElementById(`${dropdownId}-option-${focusedIndex}`);
      optionEl?.scrollIntoView({ block: "nearest" });
    }, [isOpen, focusedIndex, dropdownId]);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;

      const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        const target = event.target as Node;
        if (containerRef.current?.contains(target)) return;
        if (dropdownContentRef.current?.contains(target)) return;
        handleClose();
        returnFocusAfterOutsidePress(inputRef.current, event);
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isOpen, handleClose]);

    useEffect(() => {
      if (!lockScroll || !isOpen || !isBrowser) return;

      const preventScroll = (e: Event) => {
        if (dropdownContentRef.current?.contains(e.target as Node)) return;
        if (containerRef.current?.contains(e.target as Node)) return;
        e.preventDefault();
      };

      const preventKeyScroll = (e: KeyboardEvent) => {
        if (containerRef.current?.contains(e.target as Node)) return;
        const scrollKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
        if (scrollKeys.includes(e.key) && (e.target === document.body || e.target === document.documentElement)) {
          e.preventDefault();
        }
      };

      window.addEventListener("wheel", preventScroll, { capture: true, passive: false });
      window.addEventListener("touchmove", preventScroll, { capture: true, passive: false });
      window.addEventListener("keydown", preventKeyScroll, { capture: true });

      return () => {
        window.removeEventListener("wheel", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("touchmove", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("keydown", preventKeyScroll, { capture: true } as EventListenerOptions);
      };
    }, [lockScroll, isOpen]);

    const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      const resets = resetsRef.current;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // If the blur was caused by clicking the trigger (chevron, etc.),
          // skip — the click handler's handleToggle will manage open state.
          if (isTriggerMouseDownRef.current) {
            isTriggerMouseDownRef.current = false;
            return;
          }
          const active = document.activeElement;
          if (containerRef.current?.contains(active)) return;
          if (dropdownContentRef.current?.contains(active)) return;
          if (resetsRef.current === resets && !refuseOutOfRange()) {
            noteUnparseable();
            handleBlur();
          }
          handleClose();
          onBlur?.(event);
        });
      });
    };

    const [localClockValue, setLocalClockValue] = useState<TimeValue | null>(
      null,
    );

    const clockValue = useMemo(() => {
      if (localClockValue !== null) {
        return localClockValue;
      }
      if (value) {
        return parseTimeInput(value, format);
      }
      return null;
    }, [localClockValue, value, format]);

    const handleClockChange = useCallback((timeValue: TimeValue) => {
      setLocalClockValue(timeValue);
    }, []);

    /** Closes the clock, and gives focus back to the field if the clock held it. */
    const closeClock = useCallback(() => {
      const held = isBrowser && !!dropdownContentRef.current?.contains(document.activeElement);
      setLocalClockValue(null);
      handleClose();
      if (held) inputRef.current?.focus({ preventScroll: true });
    }, [handleClose]);

    const handleClockConfirm = useCallback(() => {
      // The same default the face previews: snapped to the step, inside the range.
      const resolved = clockValue ?? getDefaultTimeValue(format, safeMinuteStep, minTime, maxTime);
      const formatted = formatTimeValue(resolved, format);
      setRangeError(false);
      setRevertedText(null);
      handleValueChange(formatted, resolved);
      closeClock();
      onConfirm?.();
    }, [clockValue, format, safeMinuteStep, minTime, maxTime, handleValueChange, closeClock, onConfirm]);

    const handleClockCancel = useCallback(() => {
      closeClock();
      onCancel?.();
    }, [closeClock, onCancel]);

    const triggerElRef = useRef<HTMLDivElement>(null);
    const dropdownCoords = useAnchoredPosition(
      triggerElRef,
      dropdownContentRef,
      isOpen,
      { side: dropdownSide, gap: dropdownOffset, forceSide: forceDropdownSide },
    );

    // Where neither side of the field holds most of the clock — a landscape
    // phone — it is laid over the viewport instead, rather than capped to the
    // larger side: that left a 140px window onto a 360px clock, most of it the
    // draggable dial, with OK out of sight. Centred, and capped to the viewport.
    // A clock a few px too tall stays anchored and scrolls those few px: a
    // portrait phone's centred field otherwise had the clock float over it,
    // with no scrim, on whether the 12h clock's AM/PM tipped it past the room.
    // "A few" is its bottom padding, no more: a cut of a quarter of the clock
    // hid Cancel and OK below the fold of a panel nothing showed could scroll.
    const [clockSheetBox, setClockSheetBox] = useState<{ top: number; maxHeight: number } | null>(null);
    useIsomorphicLayoutEffect(() => {
      if (mode !== "clock" || !isOpen || !isBrowser) return;
      const margin = 8;
      const check = () => {
        const surface = dropdownContentRef.current;
        const trigger = triggerElRef.current;
        if (!surface || !trigger) return;
        // The panel scrolls itself, inside a surface that does not: measured
        // on the surface alone, a capped panel read as its capped height.
        const panel = surface.firstElementChild as HTMLElement | null;
        const natural = Math.max(
          surface.scrollHeight + surface.offsetHeight - surface.clientHeight,
          panel ? panel.scrollHeight + panel.offsetHeight - panel.clientHeight : 0,
        );
        const rect = trigger.getBoundingClientRect();
        // The room the anchored surface is capped to, as it measures it: past
        // a fixed header or footer (the root's scroll-padding) as well as the
        // margin. Measured from the viewport's edges instead, a centred field
        // under the docs' sticky header "fitted" above, while the surface,
        // kept out from under the header, opened below with OK cut off.
        const vp = readViewport();
        const viewport = vp.height;
        const room = Math.max(
          rect.top - (vp.insetTop ?? 0),
          viewport - (vp.insetBottom ?? 0) - rect.bottom,
        ) - dropdownOffset - margin;
        // Only the panel's bottom padding may be cut: any more and it is the
        // Cancel/OK row that goes, with nothing to show the panel scrolls.
        let padding = 0;
        if (panel) {
          const style = getComputedStyle(panel);
          padding = (parseFloat(style.paddingBottom) || 0) + (parseFloat(style.borderBottomWidth) || 0);
        }
        const allowedCut = Math.max(CLOCK_ANCHORED_MIN_CUT, padding);
        const top = vp.offsetTop + Math.max(margin, Math.round((viewport - natural) / 2));
        const maxHeight = viewport - 2 * margin;
        setClockSheetBox((prev) =>
          natural - room <= allowedCut
            ? null
            : prev && prev.top === top && prev.maxHeight === maxHeight
              ? prev
              : { top, maxHeight },
        );
      };
      check();
      window.addEventListener("resize", check);
      // And whatever else resizes it: a 12h clock's AM/PM, a consumer's classes.
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(check);
      if (dropdownContentRef.current) observer?.observe(dropdownContentRef.current);
      return () => {
        window.removeEventListener("resize", check);
        observer?.disconnect();
      };
      // `ClockFace` too: the face loads lazily, so the surface grows once it has.
    }, [mode, isOpen, dropdownOffset, ClockFace]);
    const clockSheet = mode === "clock" && isOpen ? clockSheetBox : null;

    const shouldRenderDropdown = mode === "dropdown"
      ? (isOpen || keepMounted)
      : isOpen; // Clock mode always remounts to reset selectionMode

    const dropdownPortal = shouldRenderDropdown ? (
      <MenuSurface
        ref={dropdownContentRef}
        trigger={triggerElRef}
        isOpen={isOpen}
        side={dropdownSide}
        forceSide={forceDropdownSide}
        gap={dropdownOffset}
        zIndex={dropdownZIndex}
        portalContainer={portalContainer}
        // Clock mode remounts on every open to reset its selection mode,
        // so `keepMounted` is the dropdown mode's alone.
        keepMounted={mode === "dropdown" ? keepMounted : false}
        matchTriggerWidth={mode === "dropdown"}
        data-position={mode === "dropdown" ? (dropdownCoords?.side ?? dropdownSide) : undefined}
        {...(mode === "dropdown"
          ? {
              className: mergedClasses.content,
            }
          : {
              id: clockPopupId,
              role: "dialog",
              "aria-label": typeof label === "string" ? label : "Select time",
            })}
        // Where neither side holds the clock — a phone, a trigger mid-screen —
        // it is capped to the larger side and scrolls, so OK is never cut off.
        fitAvailableHeight={mode === "clock"}
        style={mode === "clock" && clockSheet !== null ? clockSheet : undefined}
        data-sheet={clockSheet !== null || undefined}
      >
        {mode === "dropdown" ? (
          <>
            {/* Beside the listbox, not inside it: a listbox owns options, and
                "no matching times" is a status message. It had no role at all,
                so a filter that emptied the list said nothing to anyone. */}
            {displayOptions.length === 0 ? (
              <div role="status" className={mergedClasses.empty}>
                No matching times
              </div>
            ) : null}
            <div
              id={listboxId}
              role="listbox"
              aria-label={typeof label === "string" ? label : "Time options"}
              className={mergedClasses.list}
            >
              {displayOptions.map((time, index) => (
                <TimeOption
                  key={time}
                  time={time}
                  isSelected={time === inputValue}
                  isFocused={index === focusedIndex}
                  dropdownId={dropdownId}
                  index={index}
                  classes={optionClasses}
                  showSelectedIcon={showSelectedIcon}
                  selectedIcon={selectedIcon}
                  renderOptionContent={renderOptionContent}
                  onSelect={handleOptionSelect}
                  onHover={setFocusedIndex}
                  optionTextClass={optionTextClass}
                />
              ))}
            </div>
          </>
        ) : ClockFace ? (
          // Module-cached identity — see `useLazyComponent`.
          // eslint-disable-next-line react-hooks/static-components
          <ClockFace
            value={clockValue}
            format={format}
            minuteStep={safeMinuteStep}
            onValueChange={handleClockChange}
            onConfirm={handleClockConfirm}
            onCancel={handleClockCancel}
            disabled={disabled}
            classes={clockClasses}
            reduceMotion={prefersReducedMotion}
            minTime={minTime}
            maxTime={maxTime}
            cancelText={cancelText}
            confirmText={confirmText}
            // The panel scrolls, not the surface around it: a scrolling surface
            // clipped the panel's shadow to a square box behind its rounded
            // corners. `inherit` takes the surface's cap, whichever set it.
            style={CLOCK_PANEL_SCROLL_STYLE}
          />
        ) : null}
      </MenuSurface>
    ) : null;

    const showClearButton = clearable && value && !disabled;

    return (
      <div
        {...restProps}
        className={[mergedClasses.root, className, fullWidth ? "w-full" : ""]
          .filter(Boolean)
          .join(" ")}
        style={style}
        data-disabled={disabled || undefined}
        data-error={invalid}
        data-open={isOpen || undefined}
        data-loading={loading || undefined}
        aria-busy={loading || undefined}
        data-valid={(!error && success) || undefined}
      >
        {name ? (
          <FormValue
            entries={[[name, value ?? ""]]}
            required={required}
            disabled={disabled}
            onReset={() => {
              if (!resetValue()) return;
              resetsRef.current += 1;
              discardTyped();
              setRangeError(false);
            }}
            focusTarget={inputRef}
          />
        ) : null}
        {label && (
          <label htmlFor={triggerId} className={mergedClasses.label} data-disabled={disabled || undefined}>
            {label}
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}
        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}>{description}</div>
        )}

        <div
          ref={containerRef}
          className={[wrapperLayoutClass, mergedClasses.control].filter(Boolean).join(" ")}
          data-loading={loading || undefined}
        >
          <div
            ref={triggerElRef}
            onMouseDown={(e) => {
              if (!loading) isTriggerMouseDownRef.current = true;
              // A press on the chevron or the padding keeps focus where it is:
              // closing the list with a second chevron click blurred the input
              // and left focus on <body>. The input itself takes its own press.
              if (e.target !== inputRef.current) e.preventDefault();
            }}
            onClick={handleToggle}
            className={mergedClasses.trigger}
            style={fullWidth && !unstyled ? { width: "100%" } : undefined}
            data-disabled={disabled || undefined}
            data-error={invalid}
            data-valid={(!error && success) || undefined}
            data-open={isOpen || undefined}
          >
            <input
              ref={mergedInputRef}
              id={triggerId}
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-haspopup={mode === "dropdown" ? "listbox" : "dialog"}
              aria-controls={
                isOpen
                  ? mode === "dropdown"
                    ? listboxId
                    : clockPopupId
                  : undefined
              }
              aria-activedescendant={
                mode === "dropdown" &&
                isOpen &&
                focusedIndex >= 0 &&
                displayOptions[focusedIndex]
                  ? `${dropdownId}-option-${focusedIndex}`
                  : undefined
              }
              aria-autocomplete={mode === "dropdown" ? "list" : "none"}
              aria-label={!label ? ariaLabel : undefined}
              aria-labelledby={ariaLabelledBy}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              aria-required={required || undefined}
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleInputBlur}
              onClick={(e) => {
                e.stopPropagation();
                // The click stops here, so the trigger's toggle never clears the
                // flag its mousedown set: left set, it swallowed the next blur,
                // so onBlur never fired and typed text was never committed.
                isTriggerMouseDownRef.current = false;
                if (!isOpen && !disabled && !loading) {
                  handleOpen();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                if (loading) return;
                // Into the selection, as a native paste would: replacing the
                // whole field turned "4:45 pm" with "4" selected into "11".
                const el = e.currentTarget;
                // The time it starts with, then cut to the field's length:
                // cut first, "09:30 extra junk" kept a stray "a" after the time.
                const pasted = pastedTimeText(e.clipboardData.getData("text"));
                const start = el.selectionStart ?? el.value.length;
                const end = el.selectionEnd ?? el.value.length;
                // Cut to the field's length, as a native paste into a
                // `maxLength` field is.
                const room = Math.max(0, MAX_TIME_INPUT_LENGTH - (el.value.length - (end - start)));
                const fitted = pasted.slice(0, room);
                handleInputChange(el.value.slice(0, start) + fitted + el.value.slice(end));
                // And the caret ends after what was pasted, not at the end of
                // the field, where the controlled re-render would leave it.
                pasteCaretRef.current = start + fitted.length;
              }}
              placeholder={placeholder || defaultPlaceholder}
              maxLength={MAX_TIME_INPUT_LENGTH}
              disabled={disabled}
              readOnly={loading || undefined}
              // A time reads left to right in a right-to-left page as well.
              dir="ltr"
              className={mergedClasses.input}
              autoComplete="off"
            />
            {showClearButton && (
              <button
                type="button"
                className={mergedClasses.clearTrigger}
                onClick={handleClear}
                aria-label="Clear time"
                // SC 2.1.1: this was tabIndex={-1}, so clearing could only be done
                // with a pointer — and for a single select there is no other way
                // back to an empty value.
              >
                {/* The icon is sized unless the consumer styles the trigger. This read
                    `mergedClasses.clearTrigger`, whose library default is never empty, so
                    the icon was never sized and the button rendered 0×0: the ADR 002
                    codemod (a3354b7a) moved the test from the old, empty-by-default
                    `clearIcon` slot onto the button's. */}
                <ClearIconDefault className={classesProp?.clearTrigger ? "" : "w-4 h-4"} />
              </button>
            )}
            {loading ? (
              <SpinnerIcon className={cn(mergedClasses.icon, unstyled ? "" : motionSafe(TIMEPICKER_SPINNER_CLASS, prefersReducedMotion))} />
            ) : showEndIcon &&
              (endIcon ? (
                <span className={mergedClasses.icon} aria-hidden>
                  {endIcon}
                </span>
              ) : (
                <ChevronDownIcon
                  className={cn(
                    mergedClasses.icon,
                    // The transition lives in the endIcon default; drop it here
                    // rather than re-adding it, so `classes.endIcon` and
                    // `unstyled` both reach it.
                    prefersReducedMotion && "transition-none",
                    !prefersReducedMotion && isOpen && "rotate-180",
                  )}
                />
              ))}
          </div>

          {dropdownPortal}
        </div>

        {loading && <span role="status" style={SR_ONLY_STYLE}>Loading</span>}
        <ErrorAlert id={errorId} className={mergedClasses.message} message={fieldError} />
        <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && !fieldError && successMessage} />
      </div>
    );
  },
);

TimePicker.displayName = "TimePicker";

export default TimePicker;
