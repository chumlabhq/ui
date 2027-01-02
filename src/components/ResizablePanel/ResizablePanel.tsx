import {
  forwardRef,
  useState,
  useId,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  type KeyboardEvent,
  type CSSProperties,
} from "react";
import type { ResizablePanelProps } from "./utils/types.js";
import {
  DEFAULT_RESIZABLEPANEL_CLASSES,
  UNSTYLED_RESIZABLEPANEL_CLASSES,
} from "./utils/constants.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { isBrowser, isRtl } from "../../utils/isBrowser.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
/**
 * Component: ResizablePanel
 *
 * Purpose: Draggable resizable panel with constraints, keyboard resizing, and WAI-ARIA separator.
 *
 * Reference: RESIZABLEPANEL.ai.md (this directory), src/pages/demo/ResizablePanelDemo.tsx
 */
const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(
  (props, ref) => {
    const {
      children,
      value: valueProp,
      defaultValue = 300,
      onValueChange,
      onResizeStart,
      onResizeEnd,
      minValue = 200,
      maxValue = 800,
      resizeDirection = "end",
      step = 10,
      disabled = false,
      reduceMotion = "auto",
      unstyled = false,
      "aria-label": ariaLabel = "Resize panel",
      classes: classesProp,
      handleContent,
      className,
      style,
      id: idProp,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...rest
    } = props;

    const prefersReducedMotion = useReducedMotion(reduceMotion);

    const isVertical =
      resizeDirection === "top" || resizeDirection === "bottom";

    const baseClassesRaw = unstyled ? UNSTYLED_RESIZABLEPANEL_CLASSES : DEFAULT_RESIZABLEPANEL_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const mergedClasses = useMemo(() => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      handle: mergeSlot(baseClasses.handle, classesProp?.handle),
    }), [classesProp, baseClasses]);

    const generatedId = useId();
    const panelId = generatedId;

    const clampedDefault = Math.max(minValue, Math.min(maxValue, defaultValue));

    const [rawSize, setSize] = useControllableState<number>({
      value: valueProp,
      defaultValue: clampedDefault,
      onChange: onValueChange,
    });

    const size = Math.max(minValue, Math.min(maxValue, rawSize));

    useEffect(() => {
      if (valueProp === undefined && size !== rawSize) {
        setSize(size);
      }
    }, [valueProp, size, rawSize, setSize]);

    const [isResizing, setIsResizing] = useState(false);
    const isResizingRef = useRef(false);
    const startPosRef = useRef(0);
    const startSizeRef = useRef(0);
    const startDirectionRef = useRef(resizeDirection);
    const startRtlRef = useRef(false);
    const sizeRef = useRef(size);
    const minValueRef = useRef(minValue);
    const maxValueRef = useRef(maxValue);
    const dragStartedRef = useRef(false);
    const onResizeStartRef = useRef(onResizeStart);
    const onResizeEndRef = useRef(onResizeEnd);
    const setSizeRef = useRef(setSize);
    const savedBodyCursorRef = useRef("");
    const savedBodyUserSelectRef = useRef("");
    const captureTargetRef = useRef<Element | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const capRef = useRef<number | null>(null);
    const pointerIdRef = useRef<number | null>(null);

    useIsomorphicLayoutEffect(() => {
      sizeRef.current = size;
      minValueRef.current = minValue;
      maxValueRef.current = maxValue;
      onResizeStartRef.current = onResizeStart;
      onResizeEndRef.current = onResizeEnd;
      setSizeRef.current = setSize;
    });

    // While a pointer drag runs, the value follows what the layout can paint.
    // A CSS cap (max-w-full on a phone, a flex parent shrinking the panel) let
    // the value run to maxValue while the panel stopped at the container's
    // edge: the handle was dragged out of view, the readout and aria-valuenow
    // named a size that was not on screen, and dragging back moved nothing
    // until the finger had undone the overshoot. Measured before paint, so the
    // capped value is the one that renders, and later moves of the same drag
    // stop at it. It also runs on the render that ends the drag, which can
    // carry the last move with it. Keyboard resizing fits the same way, in
    // the key handler (fitToLayout).
    useIsomorphicLayoutEffect(() => {
      // Not on a bare press: only a drag that has moved changes the value.
      if (!dragStartedRef.current || !rootRef.current) return;
      if (!isResizing) dragStartedRef.current = false;
      const rendered = isVertical
        ? rootRef.current.offsetHeight
        : rootRef.current.offsetWidth;
      if (rendered <= 0 || rendered >= size - 1) return;
      const capped = Math.max(minValue, Math.min(maxValue, rendered));
      capRef.current = capped;
      if (capped !== size) setSize(capped);
    }, [isResizing, isVertical, size, minValue, maxValue, setSize]);

    // Outside a gesture the value follows the layout too: on the first render
    // and whenever the panel is resized from outside (a narrower window, a
    // flex parent shrinking). Only the drag and key paths fitted, so at a
    // 320px viewport aria-valuenow and the readouts said 300 over a 246px
    // panel until the first touch snapped them, and End followed by a
    // narrower window left 500 reported over 246 painted. A width transition
    // that is still running is left alone: its in-between sizes are not a cap.
    useIsomorphicLayoutEffect(() => {
      const el = rootRef.current;
      if (!el) return;
      const prop = isVertical ? "height" : "width";
      const fit = () => {
        if (isResizingRef.current) return;
        const animating = el.getAnimations?.().some(
          (a) =>
            a.playState === "running" &&
            (a as CSSTransition).transitionProperty === prop,
        );
        if (animating) return;
        const rendered = isVertical ? el.offsetHeight : el.offsetWidth;
        const current = sizeRef.current;
        if (rendered <= 0 || rendered >= current - 1) return;
        const capped = Math.max(
          minValueRef.current,
          Math.min(maxValueRef.current, rendered),
        );
        if (capped !== current) setSizeRef.current(capped);
      };
      fit();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(fit);
      observer.observe(el);
      return () => observer.disconnect();
    }, [isVertical]);

    const releasePointerCapture = useCallback(() => {
      if (captureTargetRef.current && pointerIdRef.current !== null) {
        try {
          captureTargetRef.current.releasePointerCapture(
            pointerIdRef.current,
          );
        } catch {
          void 0;
        }
      }
      captureTargetRef.current = null;
      pointerIdRef.current = null;
    }, []);

    const restoreBodyStyles = useCallback(() => {
      if (!isBrowser) return;
      document.body.style.cursor = savedBodyCursorRef.current;
      document.body.style.userSelect = savedBodyUserSelectRef.current;
    }, []);

    const cancelResize = useCallback(() => {
      if (!isResizingRef.current) return;
      isResizingRef.current = false;
      setIsResizing(false);
      restoreBodyStyles();
      releasePointerCapture();
      setSizeRef.current(startSizeRef.current);
      if (dragStartedRef.current) onResizeEndRef.current?.(startSizeRef.current);
    }, [restoreBodyStyles, releasePointerCapture]);

    const finishResize = useCallback(() => {
      if (!isResizingRef.current) return;
      isResizingRef.current = false;
      setIsResizing(false);
      restoreBodyStyles();
      releasePointerCapture();
      if (dragStartedRef.current) onResizeEndRef.current?.(sizeRef.current);
    }, [restoreBodyStyles, releasePointerCapture]);

    useEffect(() => {
      if (!isBrowser) return;
      const clamp = (v: number) =>
        Math.max(minValueRef.current, Math.min(maxValueRef.current, v));

      const handlePointerMove = (e: PointerEvent) => {
        if (!isResizingRef.current) return;
        const dir = startDirectionRef.current;
        const isVert = dir === "top" || dir === "bottom";
        const delta = isVert
          ? e.clientY - startPosRef.current
          : (e.clientX - startPosRef.current) * (startRtlRef.current ? -1 : 1);
        if (!dragStartedRef.current) {
          if (delta === 0) return;
          dragStartedRef.current = true;
          onResizeStartRef.current?.(startSizeRef.current);
        }
        const newSize =
          dir === "end" || dir === "bottom"
            ? startSizeRef.current + delta
            : startSizeRef.current - delta;
        // Whole pixels: a fractional clientX (trackpad, zoom, high-DPI, touch)
        // otherwise reached onValueChange as 357.3699951171875 while
        // aria-valuenow, rounded, read 357.
        const next = clamp(Math.round(newSize));
        setSizeRef.current(
          capRef.current === null
            ? next
            : Math.max(minValueRef.current, Math.min(capRef.current, next)),
        );
      };

      const handlePointerUp = () => {
        finishResize();
      };

      const handlePointerCancel = () => {
        cancelResize();
      };

      const handleKeyDown = (e: globalThis.KeyboardEvent) => {
        if (!isResizingRef.current) return;
        if (e.key === "Escape") {
          e.preventDefault();
          cancelResize();
        }
      };

      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);
      document.addEventListener("pointercancel", handlePointerCancel);
      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerCancel);
        document.removeEventListener("keydown", handleKeyDown);
        if (isResizingRef.current) {
          isResizingRef.current = false;
          document.body.style.cursor = savedBodyCursorRef.current;
          document.body.style.userSelect = savedBodyUserSelectRef.current;
        }
      };
    }, [finishResize, cancelResize]);

    const handlePointerDown = useCallback(
      (e: React.PointerEvent) => {
        if (disabled) return;
        if (e.button !== 0) return;
        e.preventDefault();
        isResizingRef.current = true;
        setIsResizing(true);
        startDirectionRef.current = resizeDirection;
        startRtlRef.current = isRtl(e.currentTarget);
        startPosRef.current = isVertical ? e.clientY : e.clientX;
        startSizeRef.current = sizeRef.current;
        if (isBrowser) {
          savedBodyCursorRef.current = document.body.style.cursor;
          savedBodyUserSelectRef.current = document.body.style.userSelect;
          document.body.style.cursor = isVertical ? "row-resize" : "col-resize";
          document.body.style.userSelect = "none";
        }
        captureTargetRef.current = e.currentTarget;
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragStartedRef.current = false;
        capRef.current = null;
      },
      [disabled, resizeDirection, isVertical],
    );

    // The size the panel renders at when asked for `target`, read by laying
    // it out with transitions off and putting the style back before paint.
    // undefined where nothing lays out (SSR, jsdom).
    const fitToLayout = useCallback(
      (target: number): number | undefined => {
        const el = rootRef.current;
        if (!el) return undefined;
        const prop = isVertical ? "height" : "width";
        const measure = () => (isVertical ? el.offsetHeight : el.offsetWidth);
        const savedSize = el.style[prop];
        const savedTransition = el.style.transition;
        el.style.transition = "none";
        el.style[prop] = `${target}px`;
        const rendered = measure();
        el.style[prop] = savedSize;
        // Flushed again before the transition comes back, so the probe never
        // becomes the start of an animated width change.
        measure();
        el.style.transition = savedTransition;
        return rendered > 0 ? rendered : undefined;
      },
      [isVertical],
    );

    const handleSeparatorKeyDown = useCallback(
      (e: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;
        const resolvedStep = e.shiftKey ? step * 5 : step;
        const clamp = (v: number) => Math.max(minValue, Math.min(maxValue, v));

        let newSize: number | undefined;

        switch (e.key) {
          case "ArrowRight":
          case "ArrowLeft":
            if (isVertical) return;
            e.preventDefault();
            newSize = clamp(
              sizeRef.current +
                ((resizeDirection === "end") === ((e.key === "ArrowRight") !== isRtl(e.currentTarget))
                  ? resolvedStep
                  : -resolvedStep),
            );
            break;
          case "ArrowDown":
            if (!isVertical) return;
            e.preventDefault();
            newSize = clamp(
              sizeRef.current +
                (resizeDirection === "bottom" ? resolvedStep : -resolvedStep),
            );
            break;
          case "ArrowUp":
            if (!isVertical) return;
            e.preventDefault();
            newSize = clamp(
              sizeRef.current +
                (resizeDirection === "bottom" ? -resolvedStep : resolvedStep),
            );
            break;
          case "Home":
            e.preventDefault();
            newSize = minValue;
            break;
          case "End":
            e.preventDefault();
            newSize = maxValue;
            break;
          default:
            return;
        }

        // A key moves the value only as far as the layout lets the panel go.
        // Under a CSS cap (max-w-full on a phone, a flex parent) End set
        // maxValue and the readout and aria-valuenow named 600 while 316 was
        // on screen, and arrows inside that gap changed the value with no
        // visible movement. The target size is laid out once, synchronously,
        // and the value stops at what rendered.
        if (newSize !== undefined) {
          const fitted = fitToLayout(newSize);
          if (fitted !== undefined && fitted < newSize - 1) {
            newSize = Math.max(minValue, fitted);
          }
        }

        if (newSize !== undefined && newSize !== sizeRef.current) {
          onResizeStartRef.current?.(sizeRef.current);
          setSize(newSize);
          onResizeEndRef.current?.(newSize);
        }
      },
      [disabled, step, resizeDirection, isVertical, minValue, maxValue, setSize, fitToLayout],
    );

    const roundedSize = Math.round(size);
    const sizeProperty = isVertical ? "height" : "width";

    return (
      <div
        {...rest}
        ref={rootRef}
        id={panelId}
        className={cn(mergedClasses.root, className)}
        style={
          {
            ...style,
            [sizeProperty]: `${size}px`,
            "--resizable-panel-size": `${roundedSize}px`,
            "--resizable-panel-min": `${minValue}px`,
            "--resizable-panel-max": `${maxValue}px`,
          } as CSSProperties
        }
        data-resizing={isResizing || undefined}
        data-disabled={disabled || undefined}
        data-reduce-motion={prefersReducedMotion || undefined}
      >
        {children}
        <div
          ref={ref}
          role="separator"
          id={idProp}
          tabIndex={disabled ? undefined : 0}
          aria-orientation={isVertical ? "horizontal" : "vertical"}
          aria-valuenow={roundedSize}
          aria-valuemin={minValue}
          aria-valuemax={maxValue}
          aria-valuetext={`${roundedSize} pixels`}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-disabled={disabled || undefined}
          aria-controls={panelId}
          onPointerDown={handlePointerDown}
          onKeyDown={handleSeparatorKeyDown}
          className={cn(
            isVertical
              ? cn(
                  // Inset from the ends so a rounded bar stays inside a
                  // rounded root, but never below 24px long; 24px across it
                  // to a touch, the 8px bar unchanged (WCAG 2.5.8).
                  "inset-x-[clamp(0px,calc(50%-0.75rem),0.5rem)] h-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2",
                  resizeDirection === "bottom" ? "-bottom-1" : "-top-1",
                )
              : cn(
                  "inset-y-[clamp(0px,calc(50%-0.75rem),0.5rem)] w-2 pointer-coarse:after:absolute pointer-coarse:after:inset-y-0 pointer-coarse:after:-inset-x-2",
                  resizeDirection === "end" ? "-end-1" : "-start-1",
                ),
            disabled
              ? "cursor-default"
              : isVertical
                ? "cursor-row-resize"
                : "cursor-col-resize",
            mergedClasses.handle,
          )}
          data-resizing={isResizing || undefined}
          data-disabled={disabled || undefined}
          data-direction={resizeDirection}
        >
          {handleContent}
        </div>
      </div>
    );
  },
);

ResizablePanel.displayName = "ResizablePanel";

export { ResizablePanel };
export default ResizablePanel;
