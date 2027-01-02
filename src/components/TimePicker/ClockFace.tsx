import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { isBrowser } from "../../utils/isBrowser.js";
import type { TimeValue, ClockSelectionMode, ClockFaceProps } from "./utils/types.js";
import { clampMinuteStep, getDefaultTimeValue, pad, timeValueToMinutes, isMinutesInRange } from "./utils.js";

/**
 * Radius of the outer number ring, expressed as a percentage offset
 * from the center of a 100x100 coordinate system (used for both SVG
 * and CSS `calc(50% + N%)`).
 */
const OUTER_RADIUS = 40;

/**
 * Radius of the inner number ring (24h hours 12-23). Smaller than
 * OUTER_RADIUS to create a visually distinct second ring.
 */
const INNER_RADIUS = 26;

/**
 * Normalised distance threshold (0-1, where 1 = edge of clock face)
 * below which pointer interactions select from the inner ring rather
 * than the outer ring in 24h mode.
 */
const INNER_RING_NORMALIZED_THRESHOLD = 0.65;

/**
 * Half the gap the hand leaves around the inner ring when it points past it,
 * in the same 100x100 units: a text-xs label is about 9 units tall on the
 * 176px face. Drawn through, the line struck out the label under it — "20"
 * when 8 is selected.
 */
const INNER_LABEL_CLEARANCE = 5;

function getPosition(
  value: number,
  total: number,
  radius: number,
): { x: number; y: number } {
  const angle = ((value / total) * 360 - 90) * (Math.PI / 180);
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

function getAngleFromCenter(
  centerX: number,
  centerY: number,
  x: number,
  y: number,
): number {
  const dx = x - centerX;
  const dy = y - centerY;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (angle < 0) angle += 360;
  return angle;
}

function getDistanceFromCenter(
  centerX: number,
  centerY: number,
  x: number,
  y: number,
): number {
  const dx = x - centerX;
  const dy = y - centerY;
  return Math.sqrt(dx * dx + dy * dy);
}

export function ClockFace({
  value,
  format,
  minuteStep,
  onValueChange,
  onConfirm,
  onCancel,
  disabled = false,
  classes: cls,
  style,
  reduceMotion = false,
  minTime,
  maxTime,
  cancelText = "Cancel",
  confirmText = "OK",
}: ClockFaceProps) {
  const safeStep = clampMinuteStep(minuteStep);
  const [selectionMode, setSelectionMode] =
    useState<ClockSelectionMode>("hours");
  const [isDragging, setIsDragging] = useState(false);
  const clockRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  // Set when a press on the face picks an hour, so its release moves on to
  // the minutes, as the user's next choice.
  const hourPickedRef = useRef(false);

  const displayValue = useMemo(
    (): TimeValue => value ?? getDefaultTimeValue(format, safeStep, minTime, maxTime),
    [value, format, safeStep, minTime, maxTime],
  );

  // An hour is disabled if NO minute within it is in range. On a 12-hour clock
  // the face's hour means nothing without the period shown beside it: this
  // tested `hour * 60`, read every hour as AM, and disabled 1-5 PM under a
  // 09:00-17:00 bound. Both checks convert through `timeValueToMinutes`, the one
  // place a TimeValue becomes minutes from midnight.
  const isHourDisabled = useCallback(
    (hour: number): boolean => {
      if (!minTime && !maxTime) return false;
      for (let m = 0; m < 60; m += safeStep) {
        const total = timeValueToMinutes({ hours: hour, minutes: m, period: displayValue.period }, format);
        if (isMinutesInRange(total, format, minTime, maxTime)) {
          return false;
        }
      }
      return true;
    },
    [minTime, maxTime, format, safeStep, displayValue.period],
  );

  const isMinuteDisabled = useCallback(
    (minute: number): boolean => {
      if (!minTime && !maxTime) return false;
      const total = timeValueToMinutes({ ...displayValue, minutes: minute }, format);
      return !isMinutesInRange(total, format, minTime, maxTime);
    },
    [minTime, maxTime, format, displayValue],
  );

  const isCurrentTimeInRange = useMemo(() => {
    return isMinutesInRange(
      timeValueToMinutes(displayValue, format),
      format,
      minTime,
      maxTime,
    );
  }, [displayValue, format, minTime, maxTime]);

  const outerNumbers = useMemo(() => {
    if (selectionMode === "minutes") {
      // Always show 12 cardinal markers (0, 5, 10, …, 55) regardless of
      // step. With a small step like 1 or 2, rendering every step value
      // crams 30–60 labels around the face and they overlap into
      // unreadable mush. Snap behavior is controlled by safeStep
      // separately in the pointer handler — the visible labels are just
      // a guide.
      return [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    }

    if (format === "24h") {
      return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    }

    return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  }, [selectionMode, format]);

  const innerNumbers = useMemo(() => {
    if (selectionMode === "minutes" || format === "12h") {
      return [];
    }
    return [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  }, [selectionMode, format]);

  const { handAngle, isInnerRing } = useMemo(() => {
    if (selectionMode === "minutes") {
      const angle = (displayValue.minutes / 60) * 360;
      return { handAngle: angle, isInnerRing: false };
    }

    if (format === "24h") {
      const hour = displayValue.hours;
      if (hour >= 12) {
        const angle = ((hour - 12) / 12) * 360;
        return { handAngle: angle, isInnerRing: true };
      }
      const angle = (hour / 12) * 360;
      return { handAngle: angle, isInnerRing: false };
    }

    const hour = displayValue.hours === 12 ? 0 : displayValue.hours;
    const angle = (hour / 12) * 360;
    return { handAngle: angle, isInnerRing: false };
  }, [selectionMode, displayValue, format]);

  const handleClockInteraction = useCallback(
    (clientX: number, clientY: number) => {
      if (disabled || !clockRef.current) return;

      const rect = clockRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const radius = rect.width / 2;

      const angle = getAngleFromCenter(centerX, centerY, clientX, clientY);
      const distance = getDistanceFromCenter(
        centerX,
        centerY,
        clientX,
        clientY,
      );
      const normalizedDistance = distance / radius;

      if (selectionMode === "minutes") {
        let minute = Math.round((angle / 360) * 60);
        if (minute === 60) minute = 0;

        minute = Math.round(minute / safeStep) * safeStep;
        if (minute >= 60) minute = 0;

        if (!isMinuteDisabled(minute)) {
          onValueChange({ ...displayValue, minutes: minute });
        }
      } else {
        let hour = Math.round((angle / 360) * 12);
        if (hour === 12) hour = 0;

        if (format === "24h") {
          const isInner = normalizedDistance < INNER_RING_NORMALIZED_THRESHOLD;
          if (isInner) {
            hour = hour + 12;
            if (hour === 24) hour = 12;
          }
        } else {
          if (hour === 0) hour = 12;
        }

        if (!isHourDisabled(hour)) {
          hourPickedRef.current = true;
          onValueChange({ ...displayValue, hours: hour });
        }
      }
    },
    [disabled, selectionMode, safeStep, displayValue, format, onValueChange, isHourDisabled, isMinuteDisabled],
  );

  const endDrag = useCallback(() => {
    setIsDragging(false);
    activePointerId.current = null;
    if (hourPickedRef.current) {
      hourPickedRef.current = false;
      setSelectionMode("minutes");
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0) return;
      e.preventDefault();
      const el = e.currentTarget;
      el.setPointerCapture(e.pointerId);
      activePointerId.current = e.pointerId;
      setIsDragging(true);
      handleClockInteraction(e.clientX, e.clientY);
    },
    [disabled, handleClockInteraction],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging || e.pointerId !== activePointerId.current) return;
      handleClockInteraction(e.clientX, e.clientY);
    },
    [isDragging, handleClockInteraction],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== activePointerId.current) return;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Already released, which pointercancel and pointerup can race to do.
      }
      endDrag();
    },
    [endDrag],
  );

  const handlePointerCancel = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== activePointerId.current) return;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Already released, which pointercancel and pointerup can race to do.
      }
      endDrag();
    },
    [endDrag],
  );

  useEffect(() => {
    if (!isBrowser) return;
    const onWindowPointerUp = () => {
      if (isDragging) endDrag();
    };
    if (isDragging) {
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerUp);
    }
    return () => {
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    };
  }, [isDragging, endDrag]);

  const togglePeriod = useCallback(
    (period: "AM" | "PM") => {
      if (disabled) return;
      onValueChange({ ...displayValue, period });
    },
    [disabled, displayValue, onValueChange],
  );

  const adjustFromKeyboard = useCallback(
    (delta: number) => {
      if (disabled) return;
      if (selectionMode === "minutes") {
        let m = displayValue.minutes + delta * safeStep;
        m = Math.round(m / safeStep) * safeStep;
        while (m < 0) m += 60;
        while (m >= 60) m -= 60;
        onValueChange({ ...displayValue, minutes: m });
        return;
      }
      if (format === "12h") {
        let h = displayValue.hours + delta;
        if (h < 1) h = 12;
        if (h > 12) h = 1;
        onValueChange({ ...displayValue, hours: h });
        return;
      }
      let h24 = displayValue.hours + delta;
      if (h24 < 0) h24 = 23;
      if (h24 > 23) h24 = 0;
      onValueChange({ ...displayValue, hours: h24 });
    },
    [disabled, selectionMode, format, displayValue, onValueChange, safeStep],
  );

  const handleClockKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      switch (e.key) {
        case "Enter":
          // Hours, then minutes, then done: the order the pointer path takes.
          e.preventDefault();
          if (selectionMode === "hours") setSelectionMode("minutes");
          else if (isCurrentTimeInRange) onConfirm();
          break;
        case "ArrowRight":
        case "ArrowUp":
          e.preventDefault();
          adjustFromKeyboard(1);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          e.preventDefault();
          adjustFromKeyboard(-1);
          break;
        case "PageUp":
          e.preventDefault();
          adjustFromKeyboard(selectionMode === "minutes" ? 3 : 2);
          break;
        case "PageDown":
          e.preventDefault();
          adjustFromKeyboard(selectionMode === "minutes" ? -3 : -2);
          break;
        case "Home":
          e.preventDefault();
          if (selectionMode === "minutes") {
            onValueChange({ ...displayValue, minutes: 0 });
          } else if (format === "12h") {
            onValueChange({ ...displayValue, hours: 12 });
          } else {
            onValueChange({ ...displayValue, hours: 0 });
          }
          break;
        case "End":
          e.preventDefault();
          if (selectionMode === "minutes") {
            const last = 60 - safeStep;
            onValueChange({ ...displayValue, minutes: last });
          } else if (format === "12h") {
            onValueChange({ ...displayValue, hours: 11 });
          } else {
            onValueChange({ ...displayValue, hours: 23 });
          }
          break;
        default:
          break;
      }
    },
    [disabled, adjustFromKeyboard, selectionMode, format, displayValue, onValueChange, safeStep, isCurrentTimeInRange, onConfirm],
  );

  const handleContainerKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      // Escape from inside the clock closes it, as it does from the field.
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
        return;
      }
      if (e.key !== "Tab" || !containerRef.current) return;

      const focusable = containerRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (isBrowser) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [onCancel],
  );

  const renderNumber = useCallback(
    (num: number, index: number, isInner: boolean) => {
      const total = 12;
      const radius = isInner ? INNER_RADIUS : OUTER_RADIUS;
      const position =
        selectionMode === "minutes"
          ? getPosition(num, 60, radius)
          : getPosition(index, total, radius);

      let isSelected = false;
      if (selectionMode === "minutes") {
        isSelected = displayValue.minutes === num;
      } else {
        isSelected = displayValue.hours === num;
      }

      const isDisabled = selectionMode === "minutes"
        ? isMinuteDisabled(num)
        : isHourDisabled(num);

      const displayNum =
        selectionMode === "minutes" && num === 0 ? "00" : num.toString();

      return (
        <div
          key={`${isInner ? "inner" : "outer"}-${num}`}
          className={[
            cls.clockNumber,
            isInner && cls.clockNumber,
          ]
            .filter(Boolean)
            .join(" ")}
          style={{
            position: "absolute",
            left: `calc(50% + ${position.x}%)`,
            top: `calc(50% + ${position.y}%)`,
            transform: "translate(-50%, -50%)",
            ...(reduceMotion ? { transition: "none", animation: "none" } : {}),
          }}
          data-selected={isSelected || undefined}
          data-inner={isInner || undefined}
          data-disabled={isDisabled || undefined}
          aria-disabled={isDisabled || undefined}
        >
          {displayNum}
        </div>
      );
    },
    [
      selectionMode,
      displayValue,
      cls.clockNumber,
      reduceMotion,
      isHourDisabled,
      isMinuteDisabled,
    ],
  );

  const handEndPosition = useMemo(() => {
    const radius = isInnerRing ? INNER_RADIUS : OUTER_RADIUS;
    const angleRad = (handAngle - 90) * (Math.PI / 180);
    return {
      x: Math.cos(angleRad) * radius,
      y: Math.sin(angleRad) * radius,
    };
  }, [handAngle, isInnerRing]);

  // The hand, as the segments drawn: broken around the inner ring's label when
  // it points at the outer ring past it.
  const handSegments = useMemo(() => {
    const radius = isInnerRing ? INNER_RADIUS : OUTER_RADIUS;
    const crossesInner = !isInnerRing && innerNumbers.length > 0;
    const spans: Array<[number, number]> = crossesInner
      ? [[0, INNER_RADIUS - INNER_LABEL_CLEARANCE], [INNER_RADIUS + INNER_LABEL_CLEARANCE, radius]]
      : [[0, radius]];
    const angleRad = (handAngle - 90) * (Math.PI / 180);
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    return spans.map(([from, to]) => ({
      x1: 50 + cos * from,
      y1: 50 + sin * from,
      x2: 50 + cos * to,
      y2: 50 + sin * to,
    }));
  }, [handAngle, isInnerRing, innerNumbers.length]);

  const sliderMax =
    selectionMode === "hours" ? (format === "24h" ? 23 : 12) : 59;
  // The slider's units are the face's own: the hour shown (0-23, or 1-12 on a
  // 12-hour clock) in hours mode, the minute (0-59) in minutes mode. Bounded by
  // minTime/maxTime, its range is the values the face renders enabled, so a
  // screen reader hears the range the picker will accept.
  const sliderRange = useMemo(() => {
    // A 12-hour clock's hours run 1-12; it reported a minimum of 0.
    const whole = { min: selectionMode === "hours" && format === "12h" ? 1 : 0, max: sliderMax };
    if (!minTime && !maxTime) return whole;
    const values =
      selectionMode === "hours"
        ? Array.from({ length: format === "24h" ? 24 : 12 }, (_, i) => (format === "24h" ? i : i + 1))
        : Array.from({ length: Math.ceil(60 / safeStep) }, (_, i) => i * safeStep);
    const enabled = values.filter((v) => !(selectionMode === "hours" ? isHourDisabled(v) : isMinuteDisabled(v)));
    return enabled.length ? { min: Math.min(...enabled), max: Math.max(...enabled) } : whole;
  }, [selectionMode, format, safeStep, minTime, maxTime, sliderMax, isHourDisabled, isMinuteDisabled]);
  const sliderNow =
    selectionMode === "hours" ? displayValue.hours : displayValue.minutes;

  return (
    <div
      ref={containerRef}
      className={cls.clockContent}
      style={{
        ...style,
        ...(reduceMotion ? { transition: "none", animation: "none" } : {}),
      }}
      data-disabled={disabled || undefined}
      onMouseDown={(e) => e.preventDefault()}
      onKeyDown={handleContainerKeyDown}
    >
      <div className={cls.clockDisplay} dir="auto">
        <button
          type="button"
          className={[
            cls.clockHours,
          ]
            .filter(Boolean)
            .join(" ")}
          data-state={selectionMode === "hours" ? "active" : undefined}
          onClick={() => setSelectionMode("hours")}
          aria-pressed={selectionMode === "hours"}
          // Named for what it sets, with the digits it shows (SC 2.5.3): "08"
          // alone said nothing of hours beside the dial's "Select hours".
          aria-label={`${pad(displayValue.hours)} hours`}
          data-active={selectionMode === "hours" || undefined}
          disabled={disabled}
        >
          {pad(displayValue.hours)}
        </button>
        <span className={cls.clockSeparator}>:</span>
        <button
          type="button"
          className={[
            cls.clockMinutes,
          ]
            .filter(Boolean)
            .join(" ")}
          data-state={selectionMode === "minutes" ? "active" : undefined}
          onClick={() => setSelectionMode("minutes")}
          aria-pressed={selectionMode === "minutes"}
          aria-label={`${pad(displayValue.minutes)} minutes`}
          data-active={selectionMode === "minutes" || undefined}
          disabled={disabled}
        >
          {pad(displayValue.minutes)}
        </button>

        {format === "12h" && (
          <div className={cls.row}>
            <button
              type="button"
              className={[
                cls.periodTrigger,
              ]
                .filter(Boolean)
                .join(" ")}
          data-state={displayValue.period === "AM" ? "active" : undefined}
              onClick={() => togglePeriod("AM")}
              aria-pressed={displayValue.period === "AM"}
              data-active={displayValue.period === "AM" || undefined}
              disabled={disabled}
            >
              AM
            </button>
            <button
              type="button"
              className={[
                cls.periodTrigger,
              ]
                .filter(Boolean)
                .join(" ")}
          data-state={displayValue.period === "PM" ? "active" : undefined}
              onClick={() => togglePeriod("PM")}
              aria-pressed={displayValue.period === "PM"}
              data-active={displayValue.period === "PM" || undefined}
              disabled={disabled}
            >
              PM
            </button>
          </div>
        )}
      </div>

      <div
        ref={clockRef}
        className={cls.clockFace}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleClockKeyDown}
        role="slider"
        aria-label={
          selectionMode === "hours" ? "Select hours" : "Select minutes"
        }
        aria-valuemin={sliderRange.min}
        aria-valuemax={sliderRange.max}
        aria-valuenow={sliderNow}
        tabIndex={disabled ? -1 : 0}
      >
        <svg
          aria-hidden="true"
          className={cls.clockHand}
          viewBox="0 0 100 100"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          {handSegments.map((seg, i) => (
            <line
              key={i}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              className={cls.clockHandLine}
              strokeWidth="0.8"
            />
          ))}
          <circle cx="50" cy="50" r="1.5" className={cls.clockCenter} />
        </svg>

        <div
          className={cls.clockHandDot}
          style={{
            position: "absolute",
            left: `calc(50% + ${handEndPosition.x}%)`,
            top: `calc(50% + ${handEndPosition.y}%)`,
            transform: "translate(-50%, -50%)",
          }}
        />

        {outerNumbers.map((num, index) => renderNumber(num, index, false))}

        {innerNumbers.map((num, index) => renderNumber(num, index, true))}
      </div>

      <div className={cls.footer}>
        <button
          type="button"
          className={cls.cancelTrigger}
          onClick={onCancel}
          disabled={disabled}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className={cls.confirmTrigger}
          onClick={onConfirm}
          disabled={disabled || !isCurrentTimeInRange}
        >
          {confirmText}
        </button>
      </div>
    </div>
  );
}

export default ClockFace;
