import React, { forwardRef, useMemo } from "react";
import type {
  CountryFlagGroupProps,
  CountryFlagGroupCountProps,
  CountryFlagTooltipConfig,
  CountryFlagProps,
  CountryFlagGroupClasses,
} from "../utils/types.js";
import {
  DEFAULT_COUNTRYFLAG_GROUP_CLASSES,
  UNSTYLED_COUNTRYFLAG_GROUP_CLASSES,
  TOOLTIP_TRIGGER_CLASS,
} from "../utils/constants.js";
import { Tooltip } from "../../Tooltip/index.js";
import { cn } from "../../../utils/scopedCn.js";
import { mergeSlot } from "../../../utils/mergeSlot.js";
import { getPixelSize, isTooltipConfig } from "../utils/helpers.js";
import { CountryFlagGroupContext, useCountryFlagGroupContext } from "../utils/context.js";

export const CountryFlagGroup = forwardRef<HTMLDivElement, CountryFlagGroupProps>(
  (
    {
      children,
      maxVisible,
      size = "md",
      showCountTooltip = false,
      countTooltip,
      surplusTooltipContent,
      renderSurplus,
      classes: classesProp,
      unstyled = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const baseClasses = unstyled ? UNSTYLED_COUNTRYFLAG_GROUP_CLASSES : DEFAULT_COUNTRYFLAG_GROUP_CLASSES;
    const effectiveMax =
      maxVisible != null && Number.isFinite(maxVisible) && maxVisible > 0 ? Math.floor(maxVisible) : undefined;

    const mergedClasses: Required<CountryFlagGroupClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        count: mergeSlot(baseClasses.count, classesProp?.count),
      }),
      [baseClasses, classesProp],
    );

    const { visibleChildren, remainingChildren, remainingCount, totalCount } =
      useMemo(() => {
        const arr = React.Children.toArray(children);
        const visible = effectiveMax ? arr.slice(0, effectiveMax) : arr;
        const remaining = effectiveMax ? arr.slice(effectiveMax) : [];
        return {
          visibleChildren: visible,
          remainingChildren: remaining,
          remainingCount: remaining.length,
          totalCount: arr.length,
        };
      }, [children, effectiveMax]);

    const countTooltipContent = useMemo(() => {
      if (surplusTooltipContent) return surplusTooltipContent;
      if (!showCountTooltip || remainingChildren.length === 0) return undefined;
      return remainingChildren
        .map((child) => {
          if (React.isValidElement<CountryFlagProps>(child)) {
            return child.props.alt || child.props.code?.toUpperCase() || "";
          }
          return "";
        })
        .filter(Boolean)
        .join(", ");
    }, [surplusTooltipContent, showCountTooltip, remainingChildren]);

    const ariaLabel = useMemo(() => {
      const hidden = remainingCount > 0 ? `, ${remainingCount} more not shown` : "";
      return `Flag group with ${totalCount} flag${totalCount !== 1 ? "s" : ""}${hidden}`;
    }, [totalCount, remainingCount]);

    const pixelSize = getPixelSize(size);

    const contextValue = useMemo(
      () => ({ itemClassName: mergedClasses.item, size, unstyled }),
      [mergedClasses.item, size, unstyled],
    );

    return (
      <CountryFlagGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn(mergedClasses.root, className) || undefined}
          style={style}
          role="group"
          aria-label={ariaLabel}
          {...rest}
        >
          {visibleChildren}
          {remainingCount > 0 &&
            (renderSurplus ? (
              renderSurplus(remainingCount)
            ) : (
              <CountryFlagGroupCount
                count={remainingCount}
                size={pixelSize}
                className={mergedClasses.count}
                tooltip={
                  countTooltipContent
                    ? {
                        content: countTooltipContent,
                        side: countTooltip?.side ?? "top",
                        align: countTooltip?.align ?? "center",
                        sideOffset: countTooltip?.sideOffset,
                        delayDuration: countTooltip?.delayDuration,
                        className: countTooltip?.className,
                        showArrow: countTooltip?.showArrow ?? true,
                      }
                    : undefined
                }
              />
            ))}
        </div>
      </CountryFlagGroupContext.Provider>
    );
  },
);

/** `+99` and no further: three glyphs is what an flag-sized tile can hold. */
const MAX_COUNT = 99;
const WIDEST_COUNT_GLYPHS = 3;
const GLYPH_WIDTH_RATIO = 0.62;
const MIN_COUNT_FONT_SIZE = 7;

export const CountryFlagGroupCount = forwardRef<HTMLDivElement, CountryFlagGroupCountProps>(
  ({ count, size = "md", tooltip, className, style, ...rest }, ref) => {
    const groupContext = useCountryFlagGroupContext();
    const pixelSize = getPixelSize(size);
    const height = Math.round(pixelSize * 0.75);

    const tooltipConfig = useMemo(() => {
      if (!tooltip) return null;
      if (isTooltipConfig<CountryFlagTooltipConfig>(tooltip)) return tooltip;
      return { content: tooltip };
    }, [tooltip]);

    // The surplus is the last TILE in the stack, not a chip beside it — the
    // decision AvatarGroup's surplus already landed on, and the reason is the
    // same: a count that breaks out of the overlap reads as a separate control,
    // and a count that grows with its content moves every flag before it. This
    // was both. `marginLeft: 8` cancelled the row's own -6px overlap so the
    // chip sat apart, and `minWidth` let `+2` and `+47` render at different
    // widths.
    //
    // So: exactly the tile a flag occupies, fixed, inside the same overlap. The
    // type is what gives — sized to fit the widest count the cap allows.
    // `AvatarGroupCount` carries the full reasoning for the glyph-width and
    // floor numbers below.
    //
    // The whole tile is visible: it comes last in the row, so it paints over
    // the flag before it rather than under. The type is centred in the tile —
    // a start padding for a "covered" edge put `+2` 3px off centre.
    const fontSize = Math.max(
      MIN_COUNT_FONT_SIZE,
      Math.min(
        Math.round(height * 0.45),
        Math.floor(pixelSize / (WIDEST_COUNT_GLYPHS * GLYPH_WIDTH_RATIO)),
      ),
    );
    const countElement = (
      <div
        ref={ref}
        // `relative`: grouped flags are positioned (their hairline overlay
        // needs it), and an unpositioned tile would paint beneath them.
        className={cn("relative shrink-0 inline-flex items-center justify-center", className) || undefined}
        style={{
          width: pixelSize,
          minWidth: pixelSize,
          maxWidth: pixelSize,
          height,
          boxSizing: "border-box",
          paddingInlineStart: 0,
          paddingInlineEnd: 0,
          fontSize,
          ...style,
        }}
        role="img"
        aria-label={`${count} more flag${count !== 1 ? "s" : ""} not shown`}
        {...rest}
      >
        {/* `+` is bidi-neutral: in an RTL row it resolved to the run's
            direction and painted after the digits, "2+". The count is a
            number, so it is laid out left to right wherever it sits. */}
        <span dir="ltr">+{Math.min(count, MAX_COUNT)}</span>
      </div>
    );

    if (tooltipConfig) {
      return (
        <Tooltip
          content={tooltipConfig.content}
          side={tooltipConfig.side ?? "top"}
          align={tooltipConfig.align ?? "center"}
          sideOffset={tooltipConfig.sideOffset ?? 6}
          delayDuration={tooltipConfig.delayDuration ?? 200}
          classes={tooltipConfig.className ? { content: tooltipConfig.className } : undefined}
          showArrow={tooltipConfig.showArrow ?? true}
          className={groupContext?.unstyled ? undefined : TOOLTIP_TRIGGER_CLASS}
        >
          {countElement}
        </Tooltip>
      );
    }

    return countElement;
  },
);

CountryFlagGroup.displayName = "CountryFlagGroup";
CountryFlagGroupCount.displayName = "CountryFlagGroupCount";
