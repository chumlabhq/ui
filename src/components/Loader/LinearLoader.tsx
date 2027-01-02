import { forwardRef, useMemo, type CSSProperties } from "react";
import type { LinearLoaderProps, LinearLoaderClasses } from "./utils/types.js";
import {
  DEFAULT_LINEAR_LOADER_CLASSES,
  UNSTYLED_LINEAR_LOADER_CLASSES,
} from "./utils/constants.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";

import { motionSafeClasses } from "../../utils/classLayers.js";

/** Set to -1 by the root's `[&:dir(rtl)]` class; read by the keyframes and the anchor. */
const DIR_VAR = "--cl-linear-loader-dir";

const LinearLoader = forwardRef<HTMLDivElement, LinearLoaderProps>(
  (
    {
      height = 4,
      width = "100%",
      animationDuration = 1500,
      trackColor,
      borderRadius = 9999,
      reduceMotion = "auto",
      classes: classesProp,
      unstyled = false,
      className = "",
      style,
      ...rest
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion(reduceMotion, unstyled);
    // The default track is the indicator's colour at 20%, painted on the track
    // alone. It was `currentColor` with `opacity: 0.2` on the root, and the bar
    // is inside the root, so the bar faded with it: 1:1, nothing visible moving.
    const trackBg = trackColor ?? "color-mix(in srgb, currentColor 20%, transparent)";
    const w = typeof width === "number" ? `${width}px` : width;

    const baseClassesRaw = unstyled
      ? UNSTYLED_LINEAR_LOADER_CLASSES
      : DEFAULT_LINEAR_LOADER_CLASSES;

    const baseClasses = motionSafeClasses(
      baseClassesRaw,
      useReducedMotion(reduceMotion),
    );
    const mergedClasses: Required<LinearLoaderClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        range: mergeSlot(baseClasses.range, classesProp?.range),
      }),
      [classesProp, baseClasses],
    );

    const rootStyle: CSSProperties = {
      width: w,
      height: `${height}px`,
      borderRadius: `${borderRadius}px`,
      backgroundColor: trackBg,
      overflow: "hidden",
      position: "relative",
      ...style,
    };

    // An indeterminate segment, not a full-width bar: at 100% of the track it
    // passed through a state identical to a finished determinate bar every
    // cycle, and under reduced motion it stood still as exactly that. Reduced
    // motion parks it in the middle, where it cannot be read as an amount done.
    //
    // The keyframes flip the travel with --cl-linear-loader-dir (-1 when the
    // root's computed direction is rtl), so the anchor reads the same variable:
    // the left edge at 1, the right edge (60% = 100% - the 40% segment) at -1.
    // Anchoring by `insetInlineStart` instead put the segment at the right under
    // RTL whether or not the variable was set — and it is unset wherever the
    // `[&:dir(rtl)]` class does not apply (a browser without `:dir()`, a root
    // whose classes were replaced). There the segment started mid-track, swept
    // off the right edge and jumped back, never covering the inline-end fifth.
    // Read from the variable, a loader without it sweeps the whole track left
    // to right, like the full-width bar it replaced.
    const barStyle: CSSProperties = {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: prefersReducedMotion
        ? "30%"
        : `calc((1 - var(${DIR_VAR}, 1)) * 30%)`,
      width: "40%",
      borderRadius: "inherit",
      backgroundColor: "currentColor",
      animation: prefersReducedMotion ? "none" : `linear-loader-slide ${animationDuration}ms ease-in-out infinite`,
    };

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-label="Loading"
        className={cn(mergedClasses.root, className) || undefined}
        style={rootStyle}
        data-reduce-motion={prefersReducedMotion || undefined}
        {...rest}
      >
        <div className={mergedClasses.range || undefined} style={barStyle} />
      </div>
    );
  },
);

LinearLoader.displayName = "LinearLoader";

export default LinearLoader;
