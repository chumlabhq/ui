import { forwardRef } from "react";
import type {
  CountryFlagShimmerProps,
  CountryFlagGroupShimmerProps,
} from "../utils/types.js";
import { cn } from "../../../utils/scopedCn.js";
import { motionSafe } from "../../../utils/classLayers.js";
import { getPixelSize } from "../utils/helpers.js";
import {
  COUNTRY_FLAG_GROUP_SHIMMER_CLASSES,
  DEFAULT_COUNTRY_FLAG_SHIMMER_CLASSES,
  UNSTYLED_COUNTRY_FLAG_SHIMMER_CLASSES,
} from "../utils/constants.js";
import { DEFAULT_ASPECT_RATIO } from "../utils/constants.js";
import { useReducedMotion } from "../../../utils/useReducedMotion.js";
import { useCountryFlagGroupContext } from "../utils/context.js";

export const CountryFlagShimmer = forwardRef<HTMLSpanElement, CountryFlagShimmerProps>(
  (
    {
      size = "md",
      aspectRatio = DEFAULT_ASPECT_RATIO,
      animate = true,
      reduceMotion = "auto",
      className,
      classes,
      unstyled = false,
      style,
      ...rest
    },
    ref,
  ) => {
    const groupContext = useCountryFlagGroupContext();
    const effectiveUnstyled = unstyled || !!groupContext?.unstyled;
    const pixelSize = getPixelSize(size);
    const width = pixelSize;
    const height = Math.round(pixelSize * aspectRatio);
    const effectiveReduceMotion = useReducedMotion(reduceMotion);
    const shouldAnimate = animate && !effectiveReduceMotion;

    const base = effectiveUnstyled
      ? UNSTYLED_COUNTRY_FLAG_SHIMMER_CLASSES
      : DEFAULT_COUNTRY_FLAG_SHIMMER_CLASSES;
    const rootClass = cn(base.root, classes?.root);

    return (
      <span
        ref={ref}
        className={cn(
          motionSafe(cn(rootClass, className) ?? "", !shouldAnimate),
        )}
        style={{ width, height, ...style }}
        role="status"
        aria-label="Loading flag"
        {...rest}
      />
    );
  },
);

CountryFlagShimmer.displayName = "CountryFlagShimmer";

export const CountryFlagGroupShimmer = forwardRef<HTMLDivElement, CountryFlagGroupShimmerProps>(
  (
    {
      count = 3,
      size = "md",
      aspectRatio = DEFAULT_ASPECT_RATIO,
      animate = true,
      reduceMotion = "auto",
      showCount = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const pixelSize = getPixelSize(size);
    const width = pixelSize;
    const height = Math.round(pixelSize * aspectRatio);
    const effectiveReduceMotion = useReducedMotion(reduceMotion);
    const shouldAnimate = animate && !effectiveReduceMotion;

    /**
     * Two elements per placeholder, as in AvatarGroupShimmer. One translucent
     * skeleton tile per flag doubled its alpha wherever the row overlaps, so
     * the stack read as one bar with lighter seams rather than as flags. The
     * outer tile is opaque page colour with a page-coloured ring — the cut-out
     * a real group draws between flags — and never animates; only the grey
     * inside it pulses. Both take the root's corner radius (`className=
     * "rounded-[3px]"` used to round only the row, leaving square tiles).
     *
     * The cut-out is the colour of the surface the group sits on, which only
     * the consumer knows: set `--cl-flag-group-ring` on the shimmer (or any
     * ancestor) to match it, as a real group's `classes.item` outline would.
     * Unset, it is the page colour.
     */
    const ringColour = "var(--cl-flag-group-ring, var(--cl-bg))";
    const tileStyle = {
      borderRadius: "inherit",
      backgroundColor: ringColour,
      boxShadow: `0 0 0 2px ${ringColour}`,
    } as const;
    const fillClassName = cn(COUNTRY_FLAG_GROUP_SHIMMER_CLASSES.fill, shouldAnimate && "animate-pulse");

    const tile = (key: string | number, tileWidth: number, tileHeight: number) => (
      <span
        key={key}
        className={COUNTRY_FLAG_GROUP_SHIMMER_CLASSES.item}
        style={{ ...tileStyle, width: tileWidth, height: tileHeight }}
      >
        <span className={fillClassName} style={{ borderRadius: "inherit" }} />
      </span>
    );

    return (
      <div
        ref={ref}
        className={cn(COUNTRY_FLAG_GROUP_SHIMMER_CLASSES.root, className)}
        style={style}
        role="status"
        aria-label="Loading flag group"
        {...rest}
      >
        {Array.from({ length: count }).map((_, index) => tile(index, width, height))}
        {/* The surplus tile CountryFlagGroupCount draws: one flag's width at
            the 4:3 it always uses, whatever the flags' own aspect ratio. */}
        {showCount && tile("count", pixelSize, Math.round(pixelSize * 0.75))}
      </div>
    );
  },
);

CountryFlagGroupShimmer.displayName = "CountryFlagGroupShimmer";
