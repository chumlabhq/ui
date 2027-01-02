import { forwardRef, useState, useCallback, useMemo, useEffect, type SyntheticEvent } from "react";
import { mergeSlot } from "../../utils/mergeSlot.js";
import type {
  AvatarProps,
  AvatarTooltipConfig,
  AvatarStatusConfig,
  AvatarClasses,
} from "./utils/types.js";
import { Tooltip } from "../Tooltip/index.js";
import { Slot } from "../../utils/Slot.js";
import {
  DEFAULT_SIZE,
  DEFAULT_SHAPE,
  DEFAULT_AVATAR_CLASSES,
  UNSTYLED_AVATAR_CLASSES,
  AVATAR_ACTION,
  AVATAR_TOOLTIP_TRIGGER,
} from "./utils/constants.js";
import {
  parseBorder,
  getInitials,
  getNumericSize,
  getFontSize,
  getStatusSize,
  getBorderRadius,
  generateColors,
  getStatusColor,
  getStatusPosition,
} from "./utils/helpers.js";
import { useAvatarGroupContext } from "./utils/context.js";
import { AvatarShimmer } from "./components/AvatarShimmer.js";
import { cn, composeClasses } from "../../utils/scopedCn.js";
import { injectStyles } from "../../utils/injectStyles.js";
import { isTooltipConfig } from "../../utils/isTooltipConfig.js";

// One rule per property, each keyed on its own variable. A single rule keyed on
// `--avatar-dark-bg` also forced `border-color`, so `bordered="2px solid …"`
// lost its colour in dark to whatever the hash picked.
const AVATAR_DARK_CSS = [
  `.dark [style*="--avatar-dark-bg"]{background-color:var(--avatar-dark-bg)!important}`,
  `.dark [style*="--avatar-dark-text"]{color:var(--avatar-dark-text)!important}`,
  `.dark [style*="--avatar-dark-border"]{border-color:var(--avatar-dark-border)!important}`,
].join("");
import { useReducedMotion } from "../../utils/useReducedMotion.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
const isStatusConfig = (status: unknown): status is AvatarStatusConfig => {
  return (
    typeof status === "object" &&
    status !== null &&
    !Array.isArray(status) &&
    "type" in status
  );
};

/**
 * Component: Avatar
 *
 * Purpose:
 * Displays a user representation as an image, initials (from name), or custom
 * fallback content. Auto-falls back through image → fallback → initials.
 *
 * AI Usage Guidelines:
 * - Use `name` for initials and `src` for images — both can coexist (image wins, initials are fallback)
 * - Use `autoColor` for deterministic colors from the name hash
 * - Wrap in `<AvatarGroup maxVisible={N}>` for stacked groups with overflow counting
 * - Use `<AvatarBadge>` as a sibling inside a relative container for notifications
 *
 * Behavior:
 * - Image loads: shows image. Image fails: shows initials or fallback.
 * - `loading={true}` shows shimmer in place of content.
 * - AvatarGroup provides size/shape/bordered via context to all children.
 *
 * Reference:
 * - AVATAR.ai.md (this directory) — full AI knowledge doc with props, styling guide, patterns
 * - src/pages/demo/AvatarDemo.tsx — live demo with all features implemented
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      name,
      src,
      alt,
      size,
      shape,
      maxInitials = 2,
      fallback,
      autoColor = false,
      colors,
      bordered,
      status,
      tooltip,
      imageConfig,
      classes: classesProp,
      unstyled = false,
      textStyle,
      loading = false,
      reduceMotion = "auto",
      onLoad,
      onError,
      asChild = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    useEffect(() => {
      injectStyles("avatar-dark-v2", AVATAR_DARK_CSS);
    }, []);

    const groupCtx = useAvatarGroupContext();
    const effectiveSize = size ?? groupCtx?.size ?? DEFAULT_SIZE;
    const effectiveShape = shape ?? groupCtx?.shape ?? DEFAULT_SHAPE;
    const effectiveBordered = bordered ?? groupCtx?.bordered;

    const effectiveReduceMotion = useReducedMotion(reduceMotion, unstyled);

    const [imageError, setImageError] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [prevSrc, setPrevSrc] = useState(src);

    // React-endorsed derived state reset: https://react.dev/reference/react/useState#storing-information-from-previous-renders
    if (prevSrc !== src) {
      setPrevSrc(src);
      setImageError(false);
      setImageLoaded(false);
    }

    const initials = getInitials(name, maxInitials);
    const numericSize = getNumericSize(effectiveSize);
    const fontSize = getFontSize(effectiveSize);
    const statusSize = getStatusSize(effectiveSize);
    const borderRadius = getBorderRadius(effectiveShape);

    // The prop, not the bare query: the class strings carry motion utilities of
    // their own, and only the prop reaches those.
    const prefersReducedMotionForClasses = useReducedMotion(reduceMotion);

    const baseClassesRaw = unstyled ? UNSTYLED_AVATAR_CLASSES : DEFAULT_AVATAR_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);

    const mergedClasses: Required<AvatarClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        loading: composeClasses(baseClasses.loading, classesProp?.loading),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        image: mergeSlot(baseClasses.image, classesProp?.image),
        fallback: mergeSlot(baseClasses.fallback, classesProp?.fallback),
        status: mergeSlot(baseClasses.status, classesProp?.status),
      }),
      [classesProp, baseClasses],
    );

    const generatedColors = useMemo(
      () => (autoColor ? generateColors(name, colors) : null),
      [autoColor, name, colors],
    );

    const handleImageError = useCallback((event: SyntheticEvent<HTMLImageElement>) => {
      setImageError(true);
      onError?.(event);
    }, [onError]);

    const handleImageLoad = useCallback((event: SyntheticEvent<HTMLImageElement>) => {
      setImageLoaded(true);
      onLoad?.(event);
    }, [onLoad]);

    const imgRef = useCallback((node: HTMLImageElement | null) => {
      if (node && node.complete && node.naturalWidth > 0) {
        setImageLoaded(true);
      }
    }, []);

    const statusConfig = useMemo(() => {
      if (!status) return null;
      if (isStatusConfig(status)) return status;
      return { type: status, position: "bottom-end" as const };
    }, [status]);

    const tooltipConfig = useMemo(() => {
      if (!tooltip) return null;
      if (isTooltipConfig<AvatarTooltipConfig>(tooltip)) return tooltip;
      return { content: tooltip };
    }, [tooltip]);

    if (loading) {
      return (
        <AvatarShimmer
          size={effectiveSize}
          shape={effectiveShape}
          reduceMotion={reduceMotion}
          classes={mergedClasses.loading}
          unstyled={unstyled}
          style={
            groupCtx
              ? { boxShadow: `0 0 0 2px ${groupCtx.ringColor}` }
              : undefined
          }
        />
      );
    }

    const showImage = src && !imageError;
    // Initials and fallback stay under the image until it actually paints.
    // Rendering only the `<img>` while it loaded left a blank tinted disc for
    // the whole request, where Radix, MUI and shadcn all show the fallback in
    // that window. The image fades in over the top, so it reads as a crossfade
    // rather than the flash of initials that Radix's `delayMs` exists to avoid.
    const imagePending = Boolean(showImage) && !imageLoaded;
    const showFallback = (!showImage || imagePending) && fallback && !initials;
    const showInitials = (!showImage || imagePending) && initials;

    const isAction = !!rest.onClick && !asChild;
    const accessibleName = alt || name || rest["aria-label"] || undefined;

    const containerStyle: React.CSSProperties = {
      width: numericSize,
      height: numericSize,
      borderRadius,
      fontSize,
      backgroundColor: generatedColors ? `var(--avatar-bg, ${generatedColors.background})` : undefined,
      color: generatedColors ? `var(--avatar-text, ${generatedColors.text})` : undefined,
      border: parseBorder(effectiveBordered, generatedColors ? `var(--avatar-border, ${generatedColors.border})` : undefined),
      position: "relative",
      ...(generatedColors ? {
        "--avatar-bg": generatedColors.background,
        "--avatar-text": generatedColors.text,
        "--avatar-border": generatedColors.border,
        "--avatar-dark-bg": generatedColors.darkBackground,
        "--avatar-dark-text": generatedColors.darkText,
        // Only for the border this component generated. A border string the
        // caller wrote is theirs in both themes.
        ...(effectiveBordered === true
          ? { "--avatar-dark-border": generatedColors.darkBorder }
          : {}),
      } as React.CSSProperties : {}),
      ...(groupCtx ? { boxShadow: `0 0 0 2px ${groupCtx.ringColor}` } : {}),
      ...style,
    };

    const Comp = asChild ? Slot : "div";

    const avatarElement = (
      <Comp
        ref={ref}
        className={cn(mergedClasses.root, isAction && AVATAR_ACTION, className) || undefined}
        style={containerStyle}
        // `role="img"` only with a name to give it: an avatar with nothing but
        // a fallback glyph was an unnamed image (axe `role-img-alt`), and
        // `aria-label` is prohibited without a role, so both go together.
        role={isAction ? "button" : !showImage && accessibleName ? "img" : undefined}
        tabIndex={isAction ? 0 : undefined}
        aria-label={showImage && !isAction ? undefined : accessibleName}
        data-has-image={showImage || undefined}
        data-shape={effectiveShape}
        {...rest}
        onKeyDown={
          isAction
            ? (event: React.KeyboardEvent<HTMLDivElement>) => {
                rest.onKeyDown?.(event);
                if (!event.defaultPrevented && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }
            : rest.onKeyDown
        }
      >
        <div
          className={mergedClasses.control || undefined}
          style={{ borderRadius }}
        >
          {showFallback && (
            <span
              className={mergedClasses.fallback || undefined}
              // Decorative while an image is on its way: the `<img>`'s `alt`
              // is the accessible name, and a second copy underneath would
              // read the avatar out twice.
              aria-hidden={showImage || undefined}
            >
              {fallback}
            </span>
          )}
          {showInitials && (
            <span
              className={mergedClasses.fallback || undefined}
              style={textStyle}
              aria-hidden={showImage || undefined}
            >
              {initials}
            </span>
          )}
          {showImage && (
            <img
              ref={imgRef}
              src={src}
              alt={alt || name || "Avatar"}
              srcSet={imageConfig?.srcSet}
              sizes={imageConfig?.sizes}
              loading={imageConfig?.loading ?? "lazy"}
              decoding={imageConfig?.decoding ?? "async"}
              crossOrigin={imageConfig?.crossOrigin}
              referrerPolicy={imageConfig?.referrerPolicy}
              fetchPriority={imageConfig?.fetchPriority}
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={cn(mergedClasses.image, imageConfig?.className) || undefined}
              style={
                effectiveReduceMotion
                  ? { opacity: 1 }
                  : {
                      opacity: imageLoaded ? 1 : 0,
                      transition: imageLoaded ? "none" : "opacity 0.2s ease-in-out",
                    }
              }
            />
          )}
        </div>

        {statusConfig && (
          <span
            className={cn(mergedClasses.status, statusConfig.className) || undefined}
            style={{
              width: statusSize,
              height: statusSize,
              backgroundColor: getStatusColor(
                statusConfig.type,
                statusConfig.color,
              ),
              ...getStatusPosition(
                statusConfig.position ?? "bottom-end",
                statusSize,
              ),
            }}
            // `role="img"`, not a bare span: ARIA prohibits `aria-label` on the
            // implicit `generic` role, so the label was dropped and the status
            // announced to nobody. axe flags it as `aria-prohibited-attr`.
            role="img"
            aria-label={`${name || alt || "User"} is ${statusConfig.type}`}
          />
        )}
      </Comp>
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
          // A plain avatar is not focusable, so the tooltip makes its own
          // trigger the Tab stop. Left to the browser that drew a square
          // outline around a round avatar; this is the library's ring, cut to
          // the avatar's shape.
          className={unstyled ? undefined : AVATAR_TOOLTIP_TRIGGER}
          style={{ borderRadius }}
        >
          {avatarElement}
        </Tooltip>
      );
    }

    return avatarElement;
  },
);

Avatar.displayName = "Avatar";

export default Avatar;
