import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, Ref } from "react";
import type { SliderProps, SliderClasses, SliderValue } from "./utils/types.js";
import {
  DEFAULT_SLIDER_CLASSES,
  UNSTYLED_SLIDER_CLASSES,
} from "./utils/constants.js";
import { isBrowser, isRtl, INLINE_SIGN, inlineSigned } from "../../utils/isBrowser.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { setRef } from "../../utils/mergeRefs.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function snapToStep(val: number, min: number, step: number) {
  const steps = Math.round((val - min) / step);
  return clamp(
    min + steps * step,
    min,
    min + Math.ceil((1e12 - min) / step) * step,
  );
}


function valueToPercent(val: number, min: number, max: number) {
  return ((val - min) / (max - min)) * 100;
}

function percentToValue(pct: number, min: number, max: number, step: number) {
  const raw = min + (pct / 100) * (max - min);
  return snapToStep(raw, min, step);
}

function isRange(v: SliderValue): v is [number, number] {
  return Array.isArray(v);
}

const TRACK_HIT_STYLE_H: CSSProperties = { position: "absolute", insetInline: 0, top: "-9px", bottom: "-9px" };
const TRACK_HIT_STYLE_V: CSSProperties = { position: "absolute", top: 0, bottom: 0, insetInline: "-9px" };
const THUMB_HIT_STYLE: CSSProperties = { position: "absolute", inset: "-8px", borderRadius: "50%" };

interface ThumbProps {
  value: number;
  index: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  /** Saving: the value is read-only until it finishes. */
  loading: boolean;
  invalid: boolean;
  orientation: "horizontal" | "vertical";
  inverted: boolean;
  isDragging: boolean;
  /** The thumb last moved, painted above the other where the two overlap. */
  lifted: boolean;
  animationDuration: number;
  classes: Required<SliderClasses>;
  showTooltip: boolean;
  tooltipAlways: boolean;
  formatTooltip: (v: number) => string;
  renderThumb?: SliderProps["renderThumb"];
  id: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  ariaValueText?: string;
  /** The Slider's own ref, which lands on the first thumb. */
  thumbRef?: Ref<HTMLDivElement>;
  /** True while a pointer press is focusing the thumb: no tooltip for that focus. */
  pointerFocusRef: React.RefObject<boolean>;
  /** Re-spaces the range tooltips once this thumb's tooltip appears or goes. */
  onTooltipLayout: () => void;
  onPointerDown: (e: React.PointerEvent, index: number) => void;
  onKeyDown: (e: ReactKeyboardEvent, index: number) => void;
}

function Thumb({
  value,
  index,
  min,
  max,
  disabled,
  loading,
  invalid,
  orientation,
  inverted,
  isDragging,
  lifted,
  animationDuration,
  classes,
  showTooltip,
  tooltipAlways,
  formatTooltip,
  renderThumb,
  id,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  ariaValueText,
  thumbRef,
  pointerFocusRef,
  onTooltipLayout,
  onPointerDown,
  onKeyDown,
}: ThumbProps) {
  const [hovered, setHovered] = useState(false);
  const pct = valueToPercent(value, min, max);
  const pos = inverted ? 100 - pct : pct;
  const isHorizontal = orientation === "horizontal";
  const thumbSize = 20;

  const positionTransition =
    isDragging || animationDuration <= 0
      ? "none"
      : `inset-inline-start ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1), bottom ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1)`;

  const thumbStyle: CSSProperties = isHorizontal
    ? {
        insetInlineStart: `${pos}%`,
        top: "50%",
        transform: `translate(${inlineSigned("-50%")}, -50%)`,
        transition: positionTransition,
      }
    : {
        bottom: `${pos}%`,
        left: "50%",
        transform: "translate(-50%, 50%)",
        transition: positionTransition,
      };

  const tooltipVisible =
    showTooltip && (isDragging || hovered || tooltipAlways);

  // `--cl-tip-shift` is written by the Slider, never by React: it pushes two
  // range tooltips apart when the thumbs are too close for both labels.
  const tooltipStyle: CSSProperties = isHorizontal
    ? {
        bottom: "100%",
        left: "50%",
        transform: "translateX(calc(-50% + var(--cl-tip-shift, 0px)))",
        marginBottom: "8px",
      }
    : {
        insetInlineEnd: "100%",
        top: "50%",
        transform: "translateY(calc(-50% + var(--cl-tip-shift, 0px)))",
        marginInlineEnd: "8px",
      };

  useIsomorphicLayoutEffect(() => {
    onTooltipLayout();
  }, [tooltipVisible, onTooltipLayout]);

  const thumbClassName = cn(
    classes.thumb,
  );

  return (
    <div
      ref={thumbRef}
      role="slider"
      tabIndex={disabled ? undefined : 0}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={ariaValueText ?? formatTooltip(value)}
      aria-orientation={orientation}
      aria-disabled={disabled || undefined}
      aria-readonly={(loading && !disabled) || undefined}
      aria-invalid={invalid || undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      id={id}
      className={thumbClassName || undefined}
      style={{
        position: "absolute",
        width: `${thumbSize}px`,
        height: `${thumbSize}px`,
        zIndex: isDragging ? 10 : lifted ? 6 : 5,
        ...thumbStyle,
      }}
      data-index={index}
      data-dragging={isDragging || undefined}
      data-state={isDragging ? "active" : undefined}
      data-disabled={disabled || undefined}
      data-loading={loading || undefined}
      data-invalid={invalid || undefined}
      onPointerDown={(e) => onPointerDown(e, index)}
      onKeyDown={(e) => onKeyDown(e, index)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        // A press focuses the thumb so the arrows fine-tune what the drag
        // set; that focus is the pointer's, and the tooltip follows the
        // pointer (hover/drag), not a focus nobody asked to see.
        if (!pointerFocusRef.current) setHovered(true);
      }}
      onBlur={() => setHovered(false)}
    >
      {/* Touch target. The thumb paints 20px; a finger needs more. 36px of
          invisible hit area, centred, inherits the thumb's cursor and events. */}
      <span aria-hidden="true" style={THUMB_HIT_STYLE} />
      {renderThumb
        ? renderThumb({ value, index, isDragging, isDisabled: disabled })
        : null}
      {tooltipVisible && (
        <div
          className={classes.value || undefined}
          style={{ position: "absolute", ...tooltipStyle }}
          role="tooltip"
        >
          <span dir="auto">{formatTooltip(value)}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Component: Slider
 *
 * Purpose: Range slider with single/dual thumbs, marks, tooltips, vertical orientation.
 *
 * AI Usage Guidelines:
 * - Use `number` value for single, `[number, number]` for range
 * - Use `marks` for labeled positions on the track
 * - Use `showTooltip` to display value above thumb
 * - Use `orientation="vertical"` for vertical sliders
 *
 * Reference: SLIDER.ai.md (this directory), src/pages/demo/SliderDemo.tsx
 */
const Slider = forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      onValueCommit,
      min = 0,
      max = 100,
      step = 1,
      minStepsBetweenThumbs = 0,
      orientation = "horizontal",
      inverted = false,
      showTooltip = false,
      tooltipAlways = false,
      formatTooltip = String,
      marks,
      showMarkLabels = true,
      renderThumb,
      renderMark,
      markDotSize = 6,
      animationDuration: animationDurationProp = 200,
      id,
      name,
      label,
      description,
      disabled = false,
      required = false,
      error = false,
      errorMessage,
      success,
      successMessage,
      loading,
      classes: classesProp,
      unstyled = false,
      className,
      style,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedByProp,
      "aria-valuetext": ariaValueText,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const sliderId = id || generatedId;
    const thumbIdOf = (index: number) => (index === 0 && id ? id : `${sliderId}-thumb-${index}`);
    const labelId = `${sliderId}-label`;
    const descriptionId = `${sliderId}-description`;
    const errorId = `${sliderId}-error`;
    const successId = `${sliderId}-success`;

    const firstThumbRef = useRef<HTMLDivElement>(null);
    const mergedThumbRef = useCallback(
      (node: HTMLDivElement | null) => {
        firstThumbRef.current = node;
        setRef(ref, node);
      },
      [ref],
    );
    const [currentValue, setCurrentValue, resetValue] = useControllableState<SliderValue>({
      value: valueProp,
      defaultValue: defaultValue ?? min,
      onChange: onValueChange,
    });

    const isRangeMode = isRange(currentValue);
    const values: [number, number] = isRangeMode
      ? currentValue
      : [currentValue as number, currentValue as number];

    const [activeThumb, setActiveThumbState] = useState<number | null>(null);
    // Read by the document pointermove listener, which can switch thumbs
    // mid-drag (two thumbs on one value) before React re-renders.
    const activeThumbRef = useRef<number | null>(null);
    // The thumb last pressed or moved. Two thumbs on one value overlap, and
    // the one just used stays on top so it can be grabbed again.
    const [lastThumb, setLastThumb] = useState<number | null>(null);
    const setActiveThumb = useCallback((index: number | null) => {
      activeThumbRef.current = index;
      setActiveThumbState(index);
      if (index !== null) setLastThumb(index);
    }, []);
    const pointerFocusRef = useRef(false);
    // Only true once an actual pointermove has fired after pointerdown.
    // Lets a plain click on a mark/track animate smoothly to the new
    // position; once the user starts dragging, transitions turn off so
    // the thumb tracks the cursor 1:1.
    const [isDragging, setIsDragging] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const valuesRef = useRef(values);
    const commitRef = useRef(onValueCommit);

    useIsomorphicLayoutEffect(() => {
      valuesRef.current = values;
      commitRef.current = onValueCommit;
    });

    const prefersReducedMotion = useReducedMotion("auto", unstyled);
    const animationDuration = prefersReducedMotion ? 0 : animationDurationProp;
    const baseClassesRaw = unstyled
      ? UNSTYLED_SLIDER_CLASSES
      : DEFAULT_SLIDER_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const mc: Required<SliderClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        track: mergeSlot(baseClasses.track, classesProp?.track),
        range: mergeSlot(baseClasses.range, classesProp?.range),
        thumb: mergeSlot(baseClasses.thumb, classesProp?.thumb),
        value: mergeSlot(baseClasses.value, classesProp?.value),
        mark: mergeSlot(baseClasses.mark, classesProp?.mark),
        markLabel: mergeSlot(baseClasses.markLabel, classesProp?.markLabel),
        message: mergeSlot(baseClasses.message, classesProp?.message),
      }),
      [classesProp, baseClasses],
    );

    const updateValue = useCallback(
      (thumbIndex: number, newVal: number) => {
        const clamped = clamp(snapToStep(newVal, min, step), min, max);
        if (isRangeMode) {
          const prev = valuesRef.current;
          const next: [number, number] = [...prev];
          next[thumbIndex] = clamped;

          const minDist = minStepsBetweenThumbs * step;
          if (thumbIndex === 0 && next[0] > next[1] - minDist) {
            next[0] = next[1] - minDist;
          } else if (thumbIndex === 1 && next[1] < next[0] + minDist) {
            next[1] = next[0] + minDist;
          }

          next[0] = clamp(next[0], min, max);
          next[1] = clamp(next[1], min, max);
          setCurrentValue(next);
          return next;
        }
        setCurrentValue(clamped);
        return [clamped, clamped];
      },
      [isRangeMode, min, max, step, minStepsBetweenThumbs, setCurrentValue],
    );

    const interactionStartRef = useRef<readonly number[]>(values);
    const commitIfChanged = useCallback(
      (start: readonly number[], next: readonly number[]) => {
        if (`${next}` === `${start}`) return;
        commitRef.current?.(isRangeMode ? (next as [number, number]) : next[0]);
      },
      [isRangeMode],
    );

    const getValueFromPointer = useCallback(
      (clientX: number, clientY: number) => {
        const track = trackRef.current;
        if (!track) return min;
        const rect = track.getBoundingClientRect();
        let pct: number;
        if (orientation === "horizontal") {
          pct = ((isRtl(track) ? rect.right - clientX : clientX - rect.left) / rect.width) * 100;
        } else {
          pct = ((rect.bottom - clientY) / rect.height) * 100;
        }
        if (inverted) pct = 100 - pct;
        pct = clamp(pct, 0, 100);
        return percentToValue(pct, min, max, step);
      },
      [min, max, step, orientation, inverted],
    );

    const getClosestThumb = useCallback(
      (val: number) => {
        if (!isRangeMode) return 0;
        const [lo, hi] = valuesRef.current;
        const distLo = Math.abs(val - lo);
        const distHi = Math.abs(val - hi);
        if (distLo < distHi) return 0;
        if (distHi < distLo) return 1;
        return val <= lo ? 0 : 1;
      },
      [isRangeMode],
    );

    /**
     * Focus a thumb from a pointer press.
     *
     * The pointerdown handlers call preventDefault — it stops text selection
     * and touch scrolling mid-drag — and that also cancels the focus the
     * press would have given, so a thumb dragged with the mouse never took
     * focus and the arrow keys could not fine-tune it afterwards.
     */
    const focusThumb = useCallback((index: number) => {
      const thumb = trackRef.current?.querySelector<HTMLElement>(
        `[role="slider"][data-index="${index}"]`,
      );
      if (!thumb || thumb.ownerDocument.activeElement === thumb) return;
      pointerFocusRef.current = true;
      try {
        // focusVisible: false — the preventDefault also hides the press from
        // the engine's focus-visible heuristic, so a mouse drag painted the
        // keyboard ring. Chromium and WebKit both honour the option.
        thumb.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
      } finally {
        pointerFocusRef.current = false;
      }
    }, []);

    const handleTrackPointerDown = useCallback(
      (e: React.PointerEvent) => {
        if (disabled || loading || e.button !== 0) return;
        e.preventDefault();
        const val = getValueFromPointer(e.clientX, e.clientY);
        const idx = getClosestThumb(val);
        interactionStartRef.current = valuesRef.current;
        updateValue(idx, val);
        setActiveThumb(idx);
        focusThumb(idx);
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      },
      [disabled, loading, getValueFromPointer, getClosestThumb, updateValue, setActiveThumb, focusThumb],
    );

    /**
     * The thumb a press on a thumb meant.
     *
     * Each thumb's invisible 36px hit pad belongs to it, and the thumb on top
     * takes the press. Two close range thumbs: the top one's pad covered the
     * visible edge of the other, so pressing the lower thumb grabbed the upper
     * one and dragged it onto the lower's value. A press inside a thumb's
     * painted disc is that thumb's (the top one's first); a press on the pads
     * alone goes to the nearest thumb.
     */
    const pickPressedThumb = useCallback(
      (e: React.PointerEvent, index: number) => {
        const track = trackRef.current;
        if (!isRangeMode || !track) return index;
        const distance = (i: number) => {
          const thumb = track.querySelector<HTMLElement>(`[role="slider"][data-index="${i}"]`);
          if (!thumb) return null;
          const r = thumb.getBoundingClientRect();
          return {
            d: Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)),
            radius: r.width / 2,
          };
        };
        const own = distance(index);
        const other = distance(1 - index);
        if (!own || !other || own.d <= own.radius) return index;
        return other.d < own.d ? 1 - index : index;
      },
      [isRangeMode],
    );

    const handleThumbPointerDown = useCallback(
      (e: React.PointerEvent, pressed: number) => {
        if (disabled || loading || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const index = pickPressedThumb(e, pressed);
        interactionStartRef.current = valuesRef.current;
        setActiveThumb(index);
        focusThumb(index);
        if (isBrowser) {
          document.body.style.cursor = "grabbing";
          document.body.style.userSelect = "none";
        }
      },
      [disabled, loading, pickPressedThumb, setActiveThumb, focusThumb],
    );

    useEffect(() => {
      if (activeThumb === null) return;
      if (!isBrowser) return;

      const handleMove = (e: PointerEvent) => {
        // First real pointermove flips the slider into drag mode so
        // CSS transitions disable for 1:1 cursor tracking. Click→release
        // without a move stays in the animated path.
        setIsDragging(true);
        const val = getValueFromPointer(e.clientX, e.clientY);
        let index = activeThumbRef.current ?? activeThumb;
        // Two thumbs on one value: whichever is on top, it can only move one
        // way (thumb 0 is held below thumb 1, thumb 1 above thumb 0), so the
        // other is stuck underneath. The drag's direction says which one the
        // user meant.
        const [lo, hi] = valuesRef.current;
        if (isRangeMode && lo === hi && val !== lo) {
          const meant = val < lo ? 0 : 1;
          if (meant !== index) {
            index = meant;
            setActiveThumb(meant);
            focusThumb(meant);
          }
        }
        updateValue(index, val);
      };

      const handleUp = () => {
        activeThumbRef.current = null;
        setActiveThumbState(null);
        setIsDragging(false);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        commitIfChanged(interactionStartRef.current, valuesRef.current);
      };

      document.addEventListener("pointermove", handleMove);
      document.addEventListener("pointerup", handleUp);
      return () => {
        document.removeEventListener("pointermove", handleMove);
        document.removeEventListener("pointerup", handleUp);
      };
    }, [activeThumb, isRangeMode, getValueFromPointer, updateValue, commitIfChanged, setActiveThumb, focusThumb]);

    const handleKeyDown = useCallback(
      (e: ReactKeyboardEvent, index: number) => {
        // Loading is a save in flight: the pointer is already held off by the
        // control's styles, and the keys are held off here.
        if (disabled || loading) return;
        const largeStep = step * 10;
        let newVal: number | undefined;
        const current = valuesRef.current[index];
        // An arrow moves the thumb toward itself. Inverted flips the axis the
        // slider lays out on, so it flips that axis's arrows too: on an
        // inverted horizontal slider ArrowRight moved the thumb left.
        const flipV = inverted && orientation === "vertical";
        const flipH = inverted && orientation === "horizontal";

        switch (e.key) {
          case "ArrowUp":
          case "ArrowDown":
            e.preventDefault();
            newVal = current + ((e.key === "ArrowUp") !== flipV ? 1 : -1) * (e.shiftKey ? largeStep : step);
            break;
          case "ArrowRight":
          case "ArrowLeft":
            e.preventDefault();
            newVal = current + (((e.key === "ArrowRight") !== isRtl(e.currentTarget as Element)) !== flipH ? 1 : -1) * (e.shiftKey ? largeStep : step);
            break;
          case "Home":
            e.preventDefault();
            newVal = min;
            break;
          case "End":
            e.preventDefault();
            newVal = max;
            break;
          case "PageUp":
            e.preventDefault();
            newVal = current + largeStep;
            break;
          case "PageDown":
            e.preventDefault();
            newVal = current - largeStep;
            break;
        }

        if (newVal !== undefined) {
          setLastThumb(index);
          commitIfChanged(valuesRef.current, updateValue(index, newVal));
        }
      },
      [disabled, loading, step, min, max, inverted, orientation, updateValue, commitIfChanged],
    );

    const isHorizontal = orientation === "horizontal";
    const TRACK_SIZE = 6; // px — thickness of the track bar
    const THUMB_SIZE = 20; // px — diameter of the thumb

    const pct0 = valueToPercent(values[0], min, max);
    const pct1 = valueToPercent(values[1], min, max);

    const rangeStart = isRangeMode ? Math.min(pct0, pct1) : 0;
    const rangeEnd = isRangeMode ? Math.max(pct0, pct1) : pct0;

    const rangeStyle: CSSProperties = isHorizontal
      ? {
          position: "absolute",
          top: 0,
          bottom: 0,
          ...(inverted
            ? { insetInlineEnd: `${rangeStart}%`, insetInlineStart: `${100 - rangeEnd}%` }
            : { insetInlineStart: `${rangeStart}%`, insetInlineEnd: `${100 - rangeEnd}%` }),
          transition:
            isDragging || animationDuration <= 0
              ? "none"
              : `inset-inline-start ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1), inset-inline-end ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
        }
      : {
          position: "absolute",
          insetInline: 0,
          ...(inverted
            ? { top: `${rangeStart}%`, bottom: `${100 - rangeEnd}%` }
            : { bottom: `${rangeStart}%`, top: `${100 - rangeEnd}%` }),
          transition:
            isDragging || animationDuration <= 0
              ? "none"
              : `top ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1), bottom ${animationDuration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
        };

    // Reserve space: thumb overhang, mark labels below, always-visible tooltips above
    const hasMarkLabels = marks?.some((m) => m.label) && showMarkLabels;
    const thumbPad = (THUMB_SIZE - TRACK_SIZE) / 2;
    const markLabelSpace = hasMarkLabels ? 24 : 0;
    const tooltipSpace = showTooltip && tooltipAlways ? 32 : 0;

    // Wrapper is exactly TRACK_SIZE; margin reserves room for thumb/marks/tooltips
    const wrapperStyle: CSSProperties = isHorizontal
      ? {
          height: `${TRACK_SIZE}px`,
          width: "100%",
          marginTop: `${Math.max(thumbPad, tooltipSpace)}px`,
          marginBottom: `${Math.max(thumbPad, markLabelSpace)}px`,
        }
      : {
          width: `${TRACK_SIZE}px`,
          height: "100%",
          flex: "1 1 0%",
          // The thumb centres on the track's ends, so at the minimum and
          // maximum half of it hangs past them: at 0 it sat on the caption
          // under a vertical slider, and at 100 it reached the padding above.
          marginBlock: `${THUMB_SIZE / 2}px`,
          marginInlineStart: `${Math.max(thumbPad, tooltipSpace)}px`,
          marginInlineEnd: `${Math.max(thumbPad, markLabelSpace)}px`,
        };

    /**
     * Keep two range tooltips from printing over each other.
     *
     * At [0, 20] of 1000 the `$0` and `$20` chips overlapped by 27px and read
     * as one garbled label. When the gap between the thumbs is less than half
     * of each chip plus a small gutter, both chips move apart by half the
     * shortfall. Computed from the values and the track, not from the chips'
     * painted rects, so a thumb still gliding to a clicked point gives the
     * right answer.
     */
    const v0 = values[0];
    const v1 = values[1];
    const separateTooltips = useCallback(() => {
      const track = trackRef.current;
      if (!track || !isRangeMode) return;
      const tips = [0, 1].map((i) =>
        track.querySelector<HTMLElement>(`[data-index="${i}"] > [role="tooltip"]`),
      );
      for (const tip of tips) tip?.style.removeProperty("--cl-tip-shift");
      const [tip0, tip1] = tips;
      if (!tip0 || !tip1 || max === min) return;
      const horizontal = orientation === "horizontal";
      const rect = track.getBoundingClientRect();
      const length = horizontal ? rect.width : rect.height;
      const size = (tip: HTMLElement) => (horizontal ? tip.offsetWidth : tip.offsetHeight);
      // Each thumb's centre in physical px from the track's left (or top):
      // RTL and inverted flip a horizontal track, and a vertical one counts
      // up from the bottom unless inverted.
      const at = (v: number) => {
        const pct = valueToPercent(v, min, max);
        const pos = ((inverted ? 100 - pct : pct) / 100) * length;
        const fromEnd = horizontal ? isRtl(track) : true;
        return fromEnd ? length - pos : pos;
      };
      const [first, second] = at(v0) <= at(v1)
        ? [{ tip: tip0, c: at(v0) }, { tip: tip1, c: at(v1) }]
        : [{ tip: tip1, c: at(v1) }, { tip: tip0, c: at(v0) }];
      const w1 = size(first.tip);
      const w2 = size(second.tip);
      const shortfall = (w1 + w2) / 2 + 4 - (second.c - first.c);
      if (shortfall <= 0) return;
      // Half each, but never further past the track's ends than a chip
      // already is: a chip on a thumb at 0 stays put and the other takes the
      // whole shortfall.
      const half = shortfall / 2;
      const roomBefore = Math.max(0, first.c - w1 / 2);
      const roomAfter = Math.max(0, length - w2 / 2 - second.c);
      let before = Math.min(half, roomBefore);
      let after = Math.min(half, roomAfter);
      const leftover = shortfall - before - after;
      if (after < half) before += leftover;
      else after += leftover;
      const px = (n: number) => `${Math.round(n * 100) / 100}px`;
      first.tip.style.setProperty("--cl-tip-shift", px(-before));
      second.tip.style.setProperty("--cl-tip-shift", px(after));
    }, [isRangeMode, orientation, inverted, min, max, v0, v1]);

    useIsomorphicLayoutEffect(() => {
      separateTooltips();
    });

    const ariaDescribedBy =
      [
        ariaDescribedByProp,
        description ? descriptionId : null,
        error && errorMessage ? errorId : null,
        success && !error && successMessage ? successId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;
    const labelledBy = ariaLabelledBy ?? (label ? labelId : undefined);
    const named = !!labelledBy || !!ariaLabel;
    useEffect(() => {
      if (process.env.NODE_ENV !== "production" && !named) console.warn("Slider: no accessible name.");
    }, [named]);

    return (
      <div
        className={cn(mc.root, className) || undefined}
        style={style}
        data-disabled={disabled || undefined}
        data-error={error || undefined}
        data-loading={loading || undefined}
        aria-busy={loading || undefined}
        data-valid={(!error && success) || undefined}
        data-orientation={orientation}
        {...rest}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={thumbIdOf(0)}
            className={mc.label || undefined}
          >
            {label}
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}

        {description && (
          <p id={descriptionId} className={mc.description || undefined}>
            {description}
          </p>
        )}

        {/* Track wrapper — box-content so padding doesn't shrink track */}
        <div
          ref={trackRef}
          className={cn(mc.control, INLINE_SIGN)}
          style={{ position: "relative", overflow: "visible", ...wrapperStyle }}
          onPointerDown={handleTrackPointerDown}
          data-orientation={orientation}
          data-disabled={disabled || undefined}
          data-loading={loading || undefined}
        >
          {/* Track background */}
          <div
            className={mc.track || undefined}
            style={{ position: "absolute", inset: 0 }}
            data-disabled={disabled || undefined}
          />

          {/* Filled range */}
          <div
            className={mc.range || undefined}
            style={rangeStyle}
            data-disabled={disabled || undefined}
            data-invalid={error || undefined}
          />

          {/* Touch target. The groove is 6px, and a tap 4px off its centre
              missed the control entirely; this widens the pressable band to
              24px across the track (WCAG 2.5.8) without changing the paint. */}
          <div aria-hidden="true" style={isHorizontal ? TRACK_HIT_STYLE_H : TRACK_HIT_STYLE_V} />

          {/* Marks — dots and labels positioned directly in the wrapper */}
          {marks?.map((mark) => {
            const markPct = valueToPercent(mark.value, min, max);
            const markPos = inverted ? 100 - markPct : markPct;
            const inRange = isRangeMode
              ? mark.value >= Math.min(values[0], values[1]) &&
                mark.value <= Math.max(values[0], values[1])
              : mark.value <= values[0];
            // A mark on the fill's start or end straddles its edge; every other
            // active mark sits wholly inside the fill. Only the straddling one
            // needs a rim to hold its shape against the card.
            const onFillEdge =
              inRange &&
              (isRangeMode
                ? mark.value === Math.min(values[0], values[1]) ||
                  mark.value === Math.max(values[0], values[1])
                : mark.value === min || mark.value === values[0]);

            const dotPositionStyle: CSSProperties = isHorizontal
              ? { insetInlineStart: `${markPos}%`, top: "50%", transform: `translate(${inlineSigned("-50%")}, -50%)` }
              : { bottom: `${markPos}%`, left: "50%", transform: "translate(-50%, 50%)" };

            const customMark = renderMark?.({
              value: mark.value,
              label: mark.label,
              isActive: inRange,
              isDisabled: disabled,
              percent: markPct,
            });

            return (
              <React.Fragment key={mark.value}>
                {/* Dot */}
                {renderMark ? (
                  <div
                    style={{ position: "absolute", zIndex: 1, ...dotPositionStyle }}
                  >
                    {customMark}
                  </div>
                ) : (
                  <div
                    className={mc.mark || undefined}
                    data-state={inRange ? "active" : undefined}
                    data-edge={onFillEdge || undefined}
                    data-disabled={disabled || undefined}
                    data-invalid={error || undefined}
                    style={{
                      position: "absolute",
                      width: `${markDotSize}px`,
                      height: `${markDotSize}px`,
                      borderRadius: "50%",
                      zIndex: 1,
                      ...dotPositionStyle,
                    }}
                  />
                )}
                {showMarkLabels && mark.label && (
                  <span
                    className={mc.markLabel || undefined}
                    style={{
                      position: "absolute",
                      whiteSpace: "nowrap",
                      ...(isHorizontal
                        ? {
                            insetInlineStart: `${markPos}%`,
                            top: "100%",
                            /**
                             * The end labels align to their end, not to their
                             * middle.
                             *
                             * Centring every label puts half of the first one
                             * left of 0% and half of the last one right of
                             * 100%, so `1` and `0` hung off the left of the
                             * track and `5` and `100` off the right. Only the
                             * two ends have anything to hang off, so only the
                             * two ends change: the first reads from the track's
                             * start, the last back from its end, and every
                             * label in between stays centred on its tick.
                             */
                            transform: `translateX(${inlineSigned(markPos <= 0 ? "0%" : markPos >= 100 ? "-100%" : "-50%")})`,
                            marginTop: "8px",
                          }
                        : { bottom: `${markPos}%`, insetInlineStart: "100%", transform: "translateY(50%)", marginInlineStart: "8px" }),
                    }}
                  >
                    {mark.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}

          {/* Thumb(s) */}
          {isRangeMode ? (
            <>
              <Thumb
                value={values[0]}
                index={0}
                thumbRef={mergedThumbRef}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                loading={!!loading}
                invalid={error}
                orientation={orientation}
                inverted={inverted}
                lifted={lastThumb === 0}
                pointerFocusRef={pointerFocusRef}
                onTooltipLayout={separateTooltips}
                isDragging={isDragging && activeThumb === 0}
                animationDuration={animationDuration}
                classes={mc}
                showTooltip={showTooltip}
                tooltipAlways={tooltipAlways}
                formatTooltip={formatTooltip}
                renderThumb={renderThumb}
                id={thumbIdOf(0)}
                ariaDescribedBy={ariaDescribedBy}
                ariaLabel={ariaLabel ?? "Minimum"}
                ariaLabelledBy={labelledBy && `${labelledBy} ${thumbIdOf(0)}`}
                ariaValueText={ariaValueText}
                onPointerDown={handleThumbPointerDown}
                onKeyDown={handleKeyDown}
              />
              <Thumb
                value={values[1]}
                index={1}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                loading={!!loading}
                invalid={error}
                orientation={orientation}
                inverted={inverted}
                lifted={lastThumb === 1}
                pointerFocusRef={pointerFocusRef}
                onTooltipLayout={separateTooltips}
                isDragging={isDragging && activeThumb === 1}
                animationDuration={animationDuration}
                classes={mc}
                showTooltip={showTooltip}
                tooltipAlways={tooltipAlways}
                formatTooltip={formatTooltip}
                renderThumb={renderThumb}
                id={thumbIdOf(1)}
                ariaDescribedBy={ariaDescribedBy}
                ariaLabel={ariaLabel ?? "Maximum"}
                ariaLabelledBy={labelledBy && `${labelledBy} ${thumbIdOf(1)}`}
                ariaValueText={ariaValueText}
                onPointerDown={handleThumbPointerDown}
                onKeyDown={handleKeyDown}
              />
            </>
          ) : (
            <Thumb
              value={values[0]}
              index={0}
              thumbRef={mergedThumbRef}
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              loading={!!loading}
              invalid={error}
              orientation={orientation}
              inverted={inverted}
              lifted={false}
              pointerFocusRef={pointerFocusRef}
              onTooltipLayout={separateTooltips}
              isDragging={isDragging && activeThumb === 0}
              animationDuration={animationDuration}
              classes={mc}
              showTooltip={showTooltip}
              tooltipAlways={tooltipAlways}
              formatTooltip={formatTooltip}
              renderThumb={renderThumb}
              id={thumbIdOf(0)}
                ariaDescribedBy={ariaDescribedBy}
              ariaLabel={ariaLabel}
              ariaLabelledBy={labelledBy}
              ariaValueText={ariaValueText}
              onPointerDown={handleThumbPointerDown}
              onKeyDown={handleKeyDown}
            />
          )}
        </div>

        {name && (
          <FormValue
            entries={
              isRangeMode
                ? [[`${name}[0]`, String(values[0])], [`${name}[1]`, String(values[1])]]
                : [[name, String(values[0])]]
            }
            required={required}
            disabled={disabled}
            onReset={resetValue}
            focusTarget={firstThumbRef}
          />
        )}

        {loading && <span role="status" style={SR_ONLY_STYLE}>Loading</span>}
        <ErrorAlert id={errorId} className={mc.message || undefined} message={error && errorMessage} />

        <SuccessStatus id={successId} className={mc.message || undefined} message={success && !error && successMessage} />
      </div>
    );
  },
);

Slider.displayName = "Slider";

export default Slider;
