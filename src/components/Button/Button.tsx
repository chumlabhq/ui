import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import type {
  ButtonProps,
  ButtonClasses,
  ButtonAsButtonProps,
  ButtonAsAnchorProps,
  ButtonAsSpanProps,
  ButtonAsChildProps,
} from "./utils/types.js";
import {
  DEFAULT_BUTTON_CLASSES,
  UNSTYLED_BUTTON_CLASSES,
  HOVER_ANIMATION_MAP,
  CONTINUOUS_ANIMATION_MAP,
  BUTTON_SIZE_CLASSES,
  BUTTON_LOADER_SIZE,
  DEFAULT_BUTTON_SIZE,
} from "./utils/constants.js";
import { CircularLoader } from "../Loader/index.js";
import { Tooltip } from "../Tooltip/index.js";
import { Slot } from "../../utils/Slot.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";

import { motionSafeClasses, structuralOnly } from "../../utils/classLayers.js";
/**
 * Intrinsic elements that understand a `disabled` attribute. An `asChild` child
 * outside this set (an `<a>`, a `<div>`) rendered `disabled` as a dead
 * attribute and stayed live underneath it.
 */
const NATIVE_DISABLED_TAGS = new Set([
  "button",
  "input",
  "select",
  "textarea",
  "fieldset",
  "optgroup",
  "option",
]);

/**
 * Component: Button
 *
 * Purpose:
 * A polymorphic, accessible button rendering as `<button>`, `<a>`, or `<span>`.
 * Provides structural defaults (padding, focus ring, disabled) — visual theme
 * is applied via className.
 *
 * AI Usage Guidelines:
 * - Always pass className for visual styling — defaults have no colors
 * - Use as="a" with href for links, as="span" for non-semantic triggers
 * - Use startIcon/endIcon for icons, loading for async states
 * - See "Common variant recipes" in BUTTON.ai.md for copy-paste className values
 *
 * Behavior:
 * - className merges after defaults: cn(classes.root, fullWidth, group, className)
 * - loading=true auto-disables and shows spinner
 * - Icon animations via iconAnimation prop (hover or continuous)
 *
 * Reference:
 * - BUTTON.ai.md (this directory) — full AI knowledge doc with variant recipes and patterns
 * - src/pages/demo/ButtonDemo.tsx — live demo with all features implemented
 */
const Button = forwardRef<HTMLElement, ButtonProps>((props, ref) => {
  const {
    children,
    size,
    startIcon,
    endIcon,
    loading = false,
    loadingContent,
    loaderPosition = "end",
    loaderSize,
    loader,
    fullWidth = false,
    asChild = false,
    classes: classesProp,
    unstyled = false,
    className,
    iconAnimation = "none",
    animateOnHover = true,
    animateIcon = "trailing",
    reduceMotion = "auto",
    tooltip,
    tooltipProps,
    as: asProp,
    ...rest
  } = props;

  const as = "asChild" in props && props.asChild ? undefined : (asProp ?? "button");
  const disabled = "disabled" in rest ? (rest.disabled ?? false) : false;
  const isDisabled = disabled || loading;

  // `loading` sets the native `disabled`, and a browser blurs a focused control
  // the moment it is disabled: Chromium synchronously, WebKit a task later.
  // Focus went to <body> and stayed there after the load ended, which sent a
  // keyboard user back to the top of the page for pressing Enter. Remember that
  // the blur was the disable's doing and hand focus back when loading ends —
  // only if nothing else has taken it in between.
  const buttonElRef = useRef<HTMLButtonElement | null>(null);
  const refocusAfterLoadingRef = useRef(false);
  const wasLoadingRef = useRef(loading);
  // A native listener, not React's onBlur: Chromium fires this blur inside the
  // commit that sets `disabled`, and React drops events dispatched mid-commit.
  const detachFocusOutRef = useRef<(() => void) | null>(null);
  const trackButton = useCallback((el: HTMLButtonElement | null) => {
    detachFocusOutRef.current?.();
    detachFocusOutRef.current = null;
    buttonElRef.current = el;
    if (!el) return;
    // A blur on an element that is now disabled was the disable's doing, not
    // the user's.
    const onFocusOut = () => {
      refocusAfterLoadingRef.current = el.disabled;
    };
    el.addEventListener("focusout", onFocusOut);
    detachFocusOutRef.current = () => el.removeEventListener("focusout", onFocusOut);
  }, []);
  const buttonRef = useMemo(
    () => mergeRefs(ref as React.Ref<HTMLButtonElement>, trackButton),
    [ref, trackButton],
  );
  useEffect(() => {
    const wasLoading = wasLoadingRef.current;
    wasLoadingRef.current = loading;
    if (!wasLoading || loading || !refocusAfterLoadingRef.current) return;
    refocusAfterLoadingRef.current = false;
    const el = buttonElRef.current;
    if (!el || disabled || !el.isConnected) return;
    const active = el.ownerDocument.activeElement;
    if (active === null || active === el.ownerDocument.body) el.focus();
  }, [loading, disabled]);

  // as="span": Space activates on release, as a native button does, and a held
  // Enter activates once rather than on every auto-repeat.
  const spacePressedRef = useRef(false);

  const effectiveReduceMotion = useReducedMotion(reduceMotion);

  const prefersReducedMotionForClasses = useReducedMotion(reduceMotion);

  const baseClassesRaw = unstyled ? UNSTYLED_BUTTON_CLASSES : DEFAULT_BUTTON_CLASSES;
  const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);
  // Resolved even when `size` is absent, so an unset prop paints `md` — which
  // is the button as it was. `data-size` below stays absent in that case: the
  // attribute reports what the consumer asked for, not what was rendered.
  const sizeClassesRaw = BUTTON_SIZE_CLASSES[size ?? DEFAULT_BUTTON_SIZE];
  const sizeClasses = unstyled ? structuralOnly(sizeClassesRaw) : sizeClassesRaw;
  const mergedClasses: Required<ButtonClasses> = useMemo(
    () => ({
      // Size BEFORE the consumer's classes, in the same tailwind-merge groups:
      // `px-6` loses to their `px-8`, `text-base` to their `text-lg`. Written
      // as `data-[size=lg]:px-6` it would have survived their class and won at
      // paint time, which is how `border-none` beat a consumer's `border`.
      root: mergeSlot(cn(baseClasses.root, sizeClasses.root), classesProp?.root),
      itemText: mergeSlot(cn(baseClasses.itemText, sizeClasses.itemText), classesProp?.itemText),
      icon: mergeSlot(cn(baseClasses.icon, sizeClasses.icon), classesProp?.icon),
      loading: mergeSlot(baseClasses.loading, classesProp?.loading),
    }),
    [classesProp, baseClasses, sizeClasses],
  );
  const resolvedLoaderSize = loaderSize ?? BUTTON_LOADER_SIZE[size ?? DEFAULT_BUTTON_SIZE];

  // The loader takes the button's own text colour, not the accent it paints
  // standalone. On a primary button the two were the same value — the spinner
  // measured rgb(91,155,255) on a rgb(91,155,255) background, 1.00:1 — so the
  // two captions that exist to demonstrate `loaderPosition` were the only two
  // with no visible loader. A caller passing `loader` keeps whatever it paints.
  const loaderElement = loader ?? (
    <CircularLoader
      size={resolvedLoaderSize}
      thickness={2}
      classes={{ root: "text-current" }}
      aria-hidden="true"
    />
  );

  const loadingAnnouncement = loading ? (
    <span
      role="status"
      aria-live="polite"
      style={{
        position: "absolute",
        width: 1,
        height: 1,
        padding: 0,
        margin: -1,
        overflow: "hidden",
        clip: "rect(0, 0, 0, 0)",
        whiteSpace: "nowrap",
        border: 0,
      }}
    >
      Loading
    </span>
  ) : null;

  const displayContent = loading && loadingContent ? loadingContent : children;

  const effectiveAnimation = effectiveReduceMotion || unstyled ? "none" : iconAnimation;

  const animationClasses = useMemo(() => {
    // No motionSafeClasses here: `effectiveAnimation` above is already forced to
    // "none" under reduced motion, so the map never reaches the DOM.
    const map = animateOnHover ? HOVER_ANIMATION_MAP : CONTINUOUS_ANIMATION_MAP;
    const classes = effectiveAnimation !== "none" ? map[effectiveAnimation] : "";
    return {
      leading:
        (animateIcon === "leading" || animateIcon === "both") && classes
          ? classes
          : "",
      trailing:
        (animateIcon === "trailing" || animateIcon === "both") && classes
          ? classes
          : "",
    };
  }, [effectiveAnimation, animateOnHover, animateIcon]);

  const content = (
    <span className={mergedClasses.itemText || undefined}>
      {loadingAnnouncement}
      {loaderPosition === "start" && loading && (
        <span className={mergedClasses.loading || undefined}>{loaderElement}</span>
      )}
      {startIcon && (
        <span aria-hidden="true" className={cn(mergedClasses.icon, animationClasses.leading) || undefined}>
          {startIcon}
        </span>
      )}
      {displayContent}
      {endIcon && (
        <span aria-hidden="true" className={cn(mergedClasses.icon, animationClasses.trailing) || undefined}>
          {endIcon}
        </span>
      )}
      {loaderPosition === "end" && loading && (
        <span className={mergedClasses.loading || undefined}>{loaderElement}</span>
      )}
    </span>
  );

  const combinedClassName = cn(
    mergedClasses.root,
    fullWidth && "w-full",
    effectiveAnimation !== "none" && "group",
    className,
  );

  const dataProps = {
    "aria-busy": loading || undefined,
    "aria-disabled": isDisabled || undefined,
    "data-loading": loading || undefined,
    "data-disabled": isDisabled || undefined,
    "data-full-width": fullWidth || undefined,
    "data-size": size || undefined,
  };

  const handleDisabledClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const wrapWithTooltip = (element: React.ReactElement) => {
    if (!tooltip) return element;
    return (
      <Tooltip
        content={tooltip}
        side={tooltipProps?.side}
        align={tooltipProps?.align}
        sideOffset={tooltipProps?.sideOffset}
        maxWidth={tooltipProps?.maxWidth}
        delayDuration={tooltipProps?.delayDuration}
        showArrow={tooltipProps?.showArrow}
        // asChild: Tooltip adds none of its default trigger classes (`block
        // truncate`) to the button, so the root's coarse-pointer `::after`
        // (BUTTON_TOUCH_TARGET) is not clipped and a long label wraps as on a
        // plain Button.
        classes={tooltipProps?.contentClassName ? { content: tooltipProps.contentClassName } : undefined}
        contentStyle={tooltipProps?.contentStyle}
        asChild
      >
        {element}
      </Tooltip>
    );
  };

  if (asChild && children) {
    const {
      onClick: childOnClick,
      disabled: _childDisabled,
      ...childRest
    } = rest as ButtonAsChildProps & { disabled?: boolean };

    // The child's own props win the Slot merge, so what a disabled child must
    // lose — its href, its place in the Tab order — is taken off the child
    // itself. Left on, a disabled `<a>` opened on middle-click, took focus on
    // Tab and followed on Enter from a screen reader's virtual cursor. This is
    // what `as="a"` already does. A component child (a router Link) keeps its
    // props: what they mean is its business, and `disabled` is forwarded to it.
    const child = isValidElement<Record<string, unknown>>(children) ? children : null;
    const intrinsicTag = child && typeof child.type === "string" ? child.type : null;
    const takesDisabled = intrinsicTag === null || NATIVE_DISABLED_TAGS.has(intrinsicTag);
    let slotChild: React.ReactNode = children;
    if (isDisabled && child && intrinsicTag && !takesDisabled) {
      const overrides: Record<string, unknown> = {};
      if (intrinsicTag === "a" || "href" in child.props) {
        overrides.href = undefined;
        overrides.tabIndex = -1;
      } else if (typeof child.props.tabIndex === "number" && child.props.tabIndex >= 0) {
        overrides.tabIndex = -1;
      }
      slotChild = cloneElement(child, overrides);
    }

    return wrapWithTooltip(
      <Slot
        ref={ref}
        className={combinedClassName || undefined}
        onClick={
          isDisabled
            ? handleDisabledClick
            : (childOnClick as React.MouseEventHandler<HTMLElement> | undefined)
        }
        // Middle-click is `auxclick`, not `click`: it opened the link in a new
        // tab straight past the suppressed onClick.
        onAuxClick={isDisabled ? handleDisabledClick : undefined}
        {...dataProps}
        {...(takesDisabled && _childDisabled !== undefined ? { disabled: _childDisabled } : {})}
        {...childRest}
        aria-disabled={isDisabled || undefined}
      >
        {slotChild}
      </Slot>,
    );
  }

  if (as === "a") {
    const {
      href,
      target,
      rel,
      onClick,
      style,
      disabled: _anchorDisabled,
      ...anchorRest
    } = rest as ButtonAsAnchorProps & { disabled?: boolean };

    return wrapWithTooltip(
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={isDisabled ? undefined : href}
        target={isDisabled ? undefined : target}
        rel={isDisabled ? undefined : rel}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={isDisabled ? handleDisabledClick : onClick}
        className={combinedClassName || undefined}
        style={style}
        {...dataProps}
        {...anchorRest}
      >
        {content}
      </a>,
    );
  }

  if (as === "span") {
    const {
      onClick,
      onKeyDown: spanOnKeyDown,
      onKeyUp: spanOnKeyUp,
      onBlur: spanOnBlur,
      style,
      disabled: _spanDisabled,
      ...spanRest
    } = rest as ButtonAsSpanProps & { disabled?: boolean };
    const activateSpan = (e: React.KeyboardEvent<HTMLSpanElement>) =>
      (onClick as React.MouseEventHandler<HTMLSpanElement> | undefined)?.(
        e as unknown as React.MouseEvent<HTMLSpanElement>,
      );

    if (process.env.NODE_ENV !== "production") {
      const hasAriaLabel =
        "aria-label" in (rest as Record<string, unknown>) ||
        "aria-labelledby" in (rest as Record<string, unknown>);
      if (!children && !hasAriaLabel) {
        console.warn(
          'Button: A <span role="button"> without text content should have an `aria-label` or `aria-labelledby` attribute for accessibility.',
        );
      }
    }

    return wrapWithTooltip(
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        onKeyDown={(e) => {
          spanOnKeyDown?.(e);
          if (e.key === " ") {
            // No page scroll; activation waits for the key to come back up.
            e.preventDefault();
            if (!isDisabled && !e.repeat) spacePressedRef.current = true;
            return;
          }
          if (e.key === "Enter" && !isDisabled && !e.repeat) activateSpan(e);
        }}
        onKeyUp={(e) => {
          spanOnKeyUp?.(e);
          if (e.key !== " ") return;
          const pressed = spacePressedRef.current;
          spacePressedRef.current = false;
          if (pressed && !isDisabled) activateSpan(e);
        }}
        onBlur={(e) => {
          // Moving focus away mid-press cancels, as it does on a native button.
          spacePressedRef.current = false;
          spanOnBlur?.(e);
        }}
        className={combinedClassName || undefined}
        style={style}
        onClick={isDisabled ? undefined : (onClick as React.MouseEventHandler<HTMLSpanElement>)}
        {...dataProps}
        {...spanRest}
      >
        {content}
      </span>,
    );
  }

  const {
    type: buttonType,
    onClick,
    style,
    ...buttonRest
  } = rest as ButtonAsButtonProps;

  return wrapWithTooltip(
    <button
      ref={buttonRef}
      type={buttonType ?? "button"}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      className={combinedClassName || undefined}
      style={style}
      {...dataProps}
      {...buttonRest}
    >
      {content}
    </button>,
  );
});

Button.displayName = "Button";

export default Button;
