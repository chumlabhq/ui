import React, { forwardRef, useMemo } from "react";
import type { AvatarGroupProps } from "../utils/types.js";
import { AvatarGroupCount } from "./AvatarGroupCount.js";
import { Slot } from "../../../utils/Slot.js";
import {
  DEFAULT_SIZE,
  DEFAULT_SPACING,
  DEFAULT_SHAPE,
  AVATAR_GROUP_ITEM_FOCUS,
} from "../utils/constants.js";
import { AvatarGroupContext } from "../utils/context.js";
import { cn } from "../../../utils/scopedCn.js";
import { getBorderRadius } from "../utils/helpers.js";

const flattenChildren = (nodes: React.ReactNode): React.ReactNode[] =>
  React.Children.map(nodes, (child) =>
    React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment
      ? flattenChildren(child.props.children)
      : child,
  ) ?? [];

const layoutClassNames = {
  stack: "flex items-center",
  grid: "flex flex-wrap items-center gap-2",
  inline: "inline-flex items-center",
};

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      children,
      maxVisible,
      size = DEFAULT_SIZE,
      shape,
      bordered,
      spacing,
      // The ring separates overlapping avatars from the page behind them, so
      // it is the page colour — `white` is a light-theme value that draws a
      // halo in dark.
      ringColor = "var(--cl-bg)",
      showTooltip = false,
      total,
      layout = "stack",
      reverseOrder = false,
      renderSurplus,
      onAvatarClick,
      dir,
      classes = {},
      asChild = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const effectiveSpacing = spacing ?? DEFAULT_SPACING;
    const effectiveShape = shape ?? DEFAULT_SHAPE;

    const effectiveMax =
      maxVisible != null && Number.isFinite(maxVisible) && maxVisible > 0
        ? Math.floor(maxVisible)
        : undefined;

    const { visibleChildren, remainingChildren, remainingCount, totalCount } =
      useMemo(() => {
        const childArray = flattenChildren(children);
        const orderedArray = reverseOrder
          ? [...childArray].reverse()
          : childArray;
        const visible = effectiveMax
          ? orderedArray.slice(0, effectiveMax)
          : orderedArray;
        const remaining = effectiveMax
          ? orderedArray.slice(effectiveMax)
          : [];
        const count =
          total !== undefined
            ? Math.max(0, total - (effectiveMax ?? childArray.length))
            : remaining.length;
        return {
          visibleChildren: visible,
          remainingChildren: remaining,
          remainingCount: count,
          totalCount: total ?? childArray.length,
        };
      }, [children, effectiveMax, total, reverseOrder]);

    const tooltipContent = useMemo(() => {
      if (!showTooltip || remainingChildren.length === 0) return undefined;
      return remainingChildren
        .map((child) => {
          if (React.isValidElement(child)) {
            const props = child.props as Record<string, unknown>;
            return (props.name as string) || (props.alt as string) || "";
          }
          return "";
        })
        .filter(Boolean)
        .join(", ");
    }, [showTooltip, remainingChildren]);

    const Comp = asChild ? Slot : "div";

    const ariaLabel = useMemo(() => {
      const hiddenCount =
        remainingCount > 0 ? `, ${remainingCount} more not shown` : "";
      return `Avatar group with ${totalCount} member${totalCount !== 1 ? "s" : ""}${hiddenCount}`;
    }, [totalCount, remainingCount]);

    const contextValue = useMemo(
      () => ({
        size,
        shape: effectiveShape,
        bordered,
        ringColor,
        spacing: effectiveSpacing,
      }),
      [size, effectiveShape, bordered, ringColor, effectiveSpacing],
    );

    const itemClassName = classes.item ?? "shrink-0";
    // A clickable item is a Tab stop, and the browser's default outline drew
    // a square around a round avatar. The library's ring instead, offset past
    // the 2px separating ring each avatar paints, and cut to the group's shape.
    const clickableItemClassName = onAvatarClick
      ? cn(itemClassName, AVATAR_GROUP_ITEM_FOCUS) || undefined
      : itemClassName || undefined;
    const itemRadius = getBorderRadius(effectiveShape);

    return (
      <AvatarGroupContext.Provider value={contextValue}>
        <Comp
          ref={ref}
          className={cn(layoutClassNames[layout], classes.root, className) || undefined}
          style={style}
          dir={dir}
          role="group"
          aria-label={ariaLabel}
          {...rest}
        >
          {visibleChildren.map((child, index) => {
            const childName = React.isValidElement(child)
              ? ((child.props as Record<string, unknown>).name as string | undefined)
              : undefined;
            // Prefer the child's own React key. Fall back to a content-aware
            // composite (name + index) so reordering preserves identity better
            // than a bare index, then to index alone if no name is present.
            const fallbackKey = childName ? `${childName}-${index}` : index;
            const itemKey = React.isValidElement(child)
              ? (child.key ?? fallbackKey)
              : fallbackKey;

            return (
              <div
                key={itemKey}
                className={clickableItemClassName}
                role={onAvatarClick ? "button" : undefined}
                tabIndex={onAvatarClick ? 0 : undefined}
                aria-label={onAvatarClick ? childName || `Avatar ${index + 1}` : undefined}
                style={{
                  marginInlineStart: index === 0 ? 0 : effectiveSpacing,
                  zIndex: visibleChildren.length - index,
                  position: "relative",
                  cursor: onAvatarClick ? "pointer" : undefined,
                  borderRadius: onAvatarClick ? itemRadius : undefined,
                  ...(onAvatarClick && {
                    "--cl-group-item-top": visibleChildren.length + 1,
                  }),
                } as React.CSSProperties}
                onClick={
                  onAvatarClick
                    ? (e: React.MouseEvent) => onAvatarClick({ index, name: childName }, e)
                    : undefined
                }
                onKeyDown={
                  onAvatarClick
                    ? (e: React.KeyboardEvent<HTMLDivElement>) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          // Trigger the native click so the existing onClick
                          // handler fires with a real React.MouseEvent.
                          // Avoids casting a KeyboardEvent into a MouseEvent.
                          e.currentTarget.click();
                        }
                      }
                    : undefined
                }
              >
                {child}
              </div>
            );
          })}
          {remainingCount > 0 &&
            // Only the default surplus joins the stack. `renderSurplus` hands
            // the slot to the caller, whose element is not necessarily an
            // avatar at all — the overlap wrapper dragged a plain "and 2 more"
            // caption under the last avatar and overrode the margin it set for
            // itself.
            (renderSurplus ? (
              renderSurplus(remainingCount)
            ) : (
              // The same wrapper the avatars get, so the surplus overlaps on
              // the same negative margin instead of sitting after the stack as
              // a caption. zIndex 0 puts it under the last avatar, continuing
              // the descending order rather than restarting it.
              <div
                className={itemClassName || undefined}
                style={{
                  marginInlineStart:
                    visibleChildren.length === 0 ? 0 : effectiveSpacing,
                  zIndex: 0,
                  position: "relative",
                }}
              >
                <AvatarGroupCount
                  // `classes.surplus` is in the public type and was read
                  // nowhere: a consumer could pass it, the type accepted it,
                  // and it painted nothing.
                  className={classes.surplus}
                  count={remainingCount}
                  size={size}
                  shape={effectiveShape}
                  bordered={bordered}
                  tooltip={tooltipContent}
                />
              </div>
            ))}
        </Comp>
      </AvatarGroupContext.Provider>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";
