import {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useId,
  forwardRef,
  isValidElement,
  cloneElement,
} from "react";
import type { ReactElement, Ref } from "react";

type Naming = Partial<Record<"id" | "aria-label" | "aria-labelledby" | "aria-describedby", string>>;
import { createPortal } from "react-dom";
import { LAYERS } from "../../utils/layers.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { useControllableState } from "../../utils/useControllableState.js";
import type { TooltipProps } from "./utils/types.js";
import {
  shadowPresets,
  isPresetShadow,
  wordWrapStyles,
  DEFAULT_TOOLTIP_CLASSES,
  UNSTYLED_TOOLTIP_CLASSES,
  TOOLTIP_WRAPPER_CLASSES,
  TOOLTIP_FOCUS_RING,
  TRUNCATE_ALIGN,
  TRUNCATE_ALIGN_PREFIXED,
} from "./utils/constants.js";
import {
  mergeTooltipRefs,
  hasInteractiveChild,
  calculatePosition,
  getViewportSize,
  VIEWPORT_PADDING,
  isBlockLevelDisplay,
  type Position,
} from "./utils/helpers.js";
import { TooltipAsChildTrigger } from "./components/TooltipAsChildTrigger.js";
import { isBrowser, isRtl, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { useHydrated } from "../../utils/useHydrated.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
const INTERACTIVE_ELEMENT_TYPES = new Set([
  "button",
  "a",
  "input",
  "textarea",
  "select",
]);

const TOOLTIP_FOCUSABLE = "a[href],button,input,select,textarea,[tabindex]:not([tabindex='-1'])";

const isFocusVisible = (element: EventTarget): boolean => {
  try {
    return (element as Element).matches(":focus-visible");
  } catch {
    return true;
  }
};

/**
 * Every open tooltip, oldest first. Escape closes one tooltip per press — the
 * newest one the reader can see. Each open tooltip listens for Escape on window,
 * and `stopPropagation` does not stop sibling listeners on the same target, so
 * one press closed every open tooltip on the page, including a `defaultOpen`
 * one scrolled thousands of pixels away that the reader never saw.
 */
type OpenTooltip = { onScreen: () => boolean };
const openTooltips: OpenTooltip[] = [];
/** The Escape presses a tooltip already took, so a second one does not take it too. */
const takenEscapes = new WeakSet<Event>();

/**
 * Component: Tooltip
 *
 * Purpose: Accessible tooltip with configurable positioning, delays, rich content,
 * arrows, shadows, auto-truncation, and full dark mode support.
 *
 * AI Usage Guidelines:
 * - Wrap any element: `<Tooltip content="text"><button>...</button></Tooltip>`
 * - Use `side` for placement, `align` for alignment
 * - Use `asChild` to merge props onto the child instead of wrapping
 * - Use `truncate` for auto-ellipsis with tooltip on overflow
 *
 * Reference: TOOLTIP.ai.md (this directory), src/pages/demo/TooltipDemo.tsx
 */
const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      children,
      content,
      side = "top",
      align = "center",
      sideOffset = 6,
      alignOffset = 0,
      maxWidth = 300,
      wordWrap = "break-word",
      delayDuration = 200,
      hideDelayDuration = 100,
      hoverableContent = true,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      showArrow = true,
      arrowSize = 6,
      arrowColor,
      disabled = false,
      truncate = false,
      truncateWidth,
      shadow = "lg",
      zIndex = LAYERS.tooltip,
      portal = true,
      portalContainer,
      asChild = false,
      triggerDisplay = "inline-flex",
      className,
      style,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      classes: classesProp,
      unstyled = false,
      contentStyle,
      arrowStyle,
      baseArrowStyle,
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const tooltipId = `tooltip-${generatedId}`;

    const prefersReducedMotionForClasses = useReducedMotion();

    const baseClassesRaw = unstyled ? UNSTYLED_TOOLTIP_CLASSES : DEFAULT_TOOLTIP_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);
    const mergedClasses = useMemo(() => ({
      trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      arrow: mergeSlot(baseClasses.arrow, classesProp?.arrow),
      baseArrow: mergeSlot(baseClasses.arrow, classesProp?.arrow),
      wrapper: mergeSlot(
        isBlockLevelDisplay(triggerDisplay)
          ? unstyled ? TOOLTIP_WRAPPER_CLASSES.blockLevelUnstyled : TOOLTIP_WRAPPER_CLASSES.blockLevel
          : unstyled ? TOOLTIP_WRAPPER_CLASSES.unstyled : TOOLTIP_WRAPPER_CLASSES.default,
        classesProp?.trigger,
      ),
    }), [classesProp, baseClasses, unstyled, triggerDisplay]);

    const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const scrollRafRef = useRef<number | undefined>(undefined);

    const [isOpen, setOpenState] = useControllableState({
      value: controlledOpen,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    const [isTruncated, setIsTruncated] = useState(false);
    const [position, setPosition] = useState<Position>({ top: 0, inlineStart: 0 });
    const [isPositioned, setIsPositioned] = useState(false);
    /**
     * An open tooltip whose trigger is out of sight — scrolled off, or wholly
     * under a fixed header — is not drawn, and stays open. Under chumlab.com's
     * sticky header the `defaultOpen` Save tooltip flipped below its hidden
     * trigger and covered the next control, pointing at nothing. Opacity, not
     * visibility: a hidden focused link in the bubble would drop the focus.
     * Scrolling back shows it again. Read by the Escape owner through a ref,
     * so a tooltip the reader cannot see does not take the key.
     */
    const triggerHidden = isPositioned && position.triggerHidden === true;
    const triggerHiddenRef = useRef(false);
    useIsomorphicLayoutEffect(() => {
      triggerHiddenRef.current = triggerHidden;
    }, [triggerHidden]);
    const [viewportWidth, setViewportWidth] = useState(0);
    const hydrated = useHydrated();

    const childIsInteractiveElement = useMemo(() => {
      if (asChild || truncate) return false;
      if (isValidElement(children)) {
        const type = children.type;
        if (typeof type === "string" && INTERACTIVE_ELEMENT_TYPES.has(type)) {
          return true;
        }
        const childProps = children.props as Record<string, unknown>;
        if (
          childProps.role === "button" ||
          childProps.role === "link" ||
          childProps.role === "tab" ||
          childProps.role === "menuitem" ||
          typeof childProps.href === "string"
        ) {
          return true;
        }
        if (
          typeof childProps.tabIndex === "number" &&
          childProps.tabIndex >= 0
        ) {
          return true;
        }
      }
      return false;
    }, [children, asChild, truncate]);

    const triggerIsInteractive = useMemo(() => {
      if (childIsInteractiveElement) return true;
      if (triggerNode && !asChild) {
        return hasInteractiveChild(triggerNode);
      }
      return false;
    }, [childIsInteractiveElement, triggerNode, asChild]);

    /**
     * The wrapper's focus ring follows the corners of the one element it wraps.
     *
     * The span has no radius of its own, so its outline was drawn square, 2px
     * outside a rounded card or a round avatar — unlike the rounded ring on
     * every button trigger. The span paints nothing but that outline (no
     * background, no clip), so taking the child's radius changes nothing else.
     * A radius the consumer gave the span through `className`, `classes` or
     * `style` is theirs and is left alone.
     */
    const ringRadiusRef = useRef<string | null>(null);
    useIsomorphicLayoutEffect(() => {
      const span = triggerNode;
      if (!span || asChild || truncate || unstyled || triggerIsInteractive) return;
      const child = span.children.length === 1 ? span.children[0] : null;
      const radius = child ? getComputedStyle(child).borderRadius : "";
      const ours = ringRadiusRef.current !== null && span.style.borderRadius === ringRadiusRef.current;
      if (!ours && !/^(0px\s*)*$/.test(getComputedStyle(span).borderRadius.trim())) return;
      if (!radius || /^(0px\s*)*$/.test(radius.trim())) {
        if (ours) span.style.removeProperty("border-radius");
        ringRadiusRef.current = null;
        return;
      }
      span.style.setProperty("border-radius", radius);
      ringRadiusRef.current = span.style.borderRadius;
    }, [triggerNode, asChild, truncate, unstyled, triggerIsInteractive, children]);

    const setOpen = useCallback(
      (value: boolean) => {
        setOpenState(value);
      },
      [setOpenState],
    );

    const checkTruncation = useCallback(() => {
      if (truncate && textRef.current) {
        const el = textRef.current;
        setIsTruncated(el.scrollWidth > el.clientWidth);
      }
    }, [truncate]);

    useEffect(() => {
      if (!isBrowser) return;
      checkTruncation();
      window.addEventListener("resize", checkTruncation);
      return () => window.removeEventListener("resize", checkTruncation);
    }, [checkTruncation, children, content]);

    const updatePosition = useCallback(() => {
      if (isOpen && triggerNode && tooltipRef.current) {
        const tooltip = tooltipRef.current;
        const triggerRect = triggerNode.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        // `sideOffset` is the gap between the trigger and the nearest thing the
        // tooltip paints, so a visible arrow's reach is added to it. The arrow
        // was drawn inside the gap instead: at `sideOffset={0}` it cut 5px into
        // the trigger's border, a 10px arrow overlapped the trigger by 3px at the
        // default offset, and the default 6/6 left about 1px between the tip and
        // the trigger. The arrow starts inside the bubble's border (its offsets
        // are from the padding box), so its reach past the bubble is its height
        // less that border.
        const arrowReach = showArrow ? Math.max(0, arrowSize - tooltip.clientTop) : 0;
        const newPosition = calculatePosition(
          triggerRect,
          tooltipRect,
          side,
          align,
          sideOffset + arrowReach,
          alignOffset,
          isRtl(triggerNode),
          isRtl(tooltip),
        );
        setPosition({
          ...newPosition,
          arrowLeft: newPosition.arrowLeft === undefined ? undefined : newPosition.arrowLeft - tooltip.clientLeft,
          arrowTop: newPosition.arrowTop === undefined ? undefined : newPosition.arrowTop - tooltip.clientTop,
        });
        setViewportWidth(getViewportSize().width);
        setIsPositioned(true);
      } else {
        setIsPositioned(false);
      }
    }, [isOpen, triggerNode, side, align, sideOffset, alignOffset, showArrow, arrowSize]);

    useIsomorphicLayoutEffect(() => {
      updatePosition();
    }, [updatePosition]);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;

      const handleScrollOrResize = () => {
        if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = requestAnimationFrame(() => {
          updatePosition();
        });
      };

      window.addEventListener("scroll", handleScrollOrResize, true);
      window.addEventListener("resize", handleScrollOrResize);

      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", handleScrollOrResize);
        window.visualViewport.addEventListener("scroll", handleScrollOrResize);
      }

      let resizeObserver: ResizeObserver | undefined;
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(handleScrollOrResize);
        if (triggerNode) {
          resizeObserver.observe(triggerNode);
        }
        if (tooltipRef.current) {
          resizeObserver.observe(tooltipRef.current);
        }
      }

      return () => {
        window.removeEventListener("scroll", handleScrollOrResize, true);
        window.removeEventListener("resize", handleScrollOrResize);
        if (window.visualViewport) {
          window.visualViewport.removeEventListener(
            "resize",
            handleScrollOrResize,
          );
          window.visualViewport.removeEventListener(
            "scroll",
            handleScrollOrResize,
          );
        }
        resizeObserver?.disconnect();
        if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      };
    }, [isOpen, updatePosition, triggerNode]);

    useEffect(() => {
      return () => {
        if (delayTimeoutRef.current) clearTimeout(delayTimeoutRef.current);
        if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      };
    }, []);

    const handleMouseEnter = useCallback(() => {
      if (disabled) return;
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
      if (delayDuration > 0) {
        delayTimeoutRef.current = setTimeout(() => {
          setOpen(true);
        }, delayDuration);
      } else {
        setOpen(true);
      }
    }, [disabled, delayDuration, setOpen]);

    const focusIsInBubble = useCallback(
      () => !!tooltipRef.current?.contains(tooltipRef.current.ownerDocument.activeElement),
      [],
    );

    const handOffFocus = useRef(false);

    const triggerControl = useCallback(
      () => triggerNode?.querySelector<HTMLElement>(TOOLTIP_FOCUSABLE) ?? triggerNode,
      [triggerNode],
    );

    const focusTrigger = useCallback(() => {
      handOffFocus.current = true;
      triggerControl()?.focus();
    }, [triggerControl]);

    const handleMouseLeave = useCallback(() => {
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }

      hideTimeoutRef.current = setTimeout(() => {
        if (!focusIsInBubble()) setOpen(false);
      }, hideDelayDuration);
    }, [setOpen, hideDelayDuration, focusIsInBubble]);

    const touchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // A tap on the trigger of an open tooltip closes it. Before, only a tap
    // elsewhere did: the tap's emulated mouseenter had opened it, and a second
    // tap fires no mouseenter on an element that is already hovered.
    const handleTouchStart = useCallback(() => {
      if (disabled) return;
      if (isOpen) {
        if (delayTimeoutRef.current) {
          clearTimeout(delayTimeoutRef.current);
          delayTimeoutRef.current = null;
        }
        setOpen(false);
        return;
      }
      touchTimeoutRef.current = setTimeout(() => {
        setOpen(true);
      }, 500);
    }, [disabled, isOpen, setOpen]);

    const handleTouchEnd = useCallback(() => {
      if (touchTimeoutRef.current) {
        clearTimeout(touchTimeoutRef.current);
        touchTimeoutRef.current = null;
      }
    }, []);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;

      const handleTouchOutside = (e: TouchEvent) => {
        const target = e.target as Node;
        if (
          tooltipRef.current?.contains(target) ||
          triggerNode?.contains(target)
        )
          return;
        setOpen(false);
      };

      document.addEventListener("touchstart", handleTouchOutside, {
        passive: true,
      });
      return () =>
        document.removeEventListener("touchstart", handleTouchOutside);
    }, [isOpen, setOpen, triggerNode]);

    useEffect(() => {
      return () => {
        if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
      };
    }, []);

    const handleTooltipMouseEnter = useCallback(() => {
      if (!hoverableContent) return;
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
    }, [hoverableContent]);

    const handleTooltipMouseLeave = useCallback(() => {
      if (!focusIsInBubble()) setOpen(false);
    }, [setOpen, focusIsInBubble]);

    const handleTooltipKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "Tab") return;
        const items = event.currentTarget.querySelectorAll<HTMLElement>(TOOLTIP_FOCUSABLE);
        const edge = items[event.shiftKey ? 0 : items.length - 1];
        if (edge && event.currentTarget.ownerDocument.activeElement !== edge) return;
        focusTrigger();
        if (event.shiftKey) event.preventDefault();
      },
      [focusTrigger],
    );

    // Focus opens the tip only when the browser would draw a focus ring for
    // it. A click, a tap, or focus a closing dialog hands back to its trigger
    // is not a request for the tip, and `:focus-visible` is the browser's own
    // answer to which one this was — the same one every ring in the library
    // is painted from. An engine without the selector keeps opening on focus.
    const handleFocus = useCallback(
      (event: React.FocusEvent) => {
        if (disabled) return;
        if (handOffFocus.current) {
          handOffFocus.current = false;
          return;
        }
        if (!isFocusVisible(event.target)) return;
        setOpen(true);
      },
      [disabled, setOpen],
    );

    const handleBlur = useCallback(
      (event: React.FocusEvent) => {
        const to = event.relatedTarget as Node | null;
        if (hoverableContent && to && tooltipRef.current?.contains(to)) return;
        setOpen(false);
      },
      [hoverableContent, setOpen],
    );

    const handleTooltipBlur = useCallback(
      (event: React.FocusEvent) => {
        const to = event.relatedTarget as Node | null;
        if (to && (tooltipRef.current?.contains(to) || triggerNode?.contains(to))) return;
        setOpen(false);
      },
      [setOpen, triggerNode],
    );

    // Escape dismisses an open tooltip wherever focus is (WCAG 1.4.13), and only
    // the tooltip. This was a handler on the trigger, so a tooltip opened by hover
    // with focus anywhere else ignored the key, and inside an open Modal the
    // Modal's capture listener on document closed the dialog first. Listening on
    // window in the capture phase runs ahead of every document listener, and
    // stopping the key there keeps the Modal or Drawer under the tooltip, and a
    // toast under that, from seeing it. Only while open: a closed tooltip lets
    // Escape through to whatever is underneath.
    useEffect(() => {
      if (!isOpen || !isBrowser) return;
      const self: OpenTooltip = {
        onScreen: () => {
          if (triggerHiddenRef.current) return false;
          const rect = tooltipRef.current?.getBoundingClientRect();
          // Not laid out (no rect yet, or an environment with no layout): it
          // counts as seen rather than letting the key through.
          if (!rect || (rect.width === 0 && rect.height === 0)) return true;
          return rect.bottom > 0 && rect.right > 0 &&
            rect.top < window.innerHeight && rect.left < window.innerWidth;
        },
      };
      openTooltips.push(self);
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || takenEscapes.has(event)) return;
        const owner = [...openTooltips].reverse().find((entry) => entry.onScreen());
        if (owner !== self) return;
        takenEscapes.add(event);
        event.preventDefault();
        event.stopPropagation();
        if (focusIsInBubble()) focusTrigger();
        setOpen(false);
      };
      const handlePress = (event: MouseEvent) => {
        if (!focusIsInBubble() || tooltipRef.current?.contains(event.target as Node)) return;
        returnFocusAfterOutsidePress(triggerControl(), event);
      };
      window.addEventListener("keydown", handleEscape, true);
      window.addEventListener("mousedown", handlePress, true);
      return () => {
        const index = openTooltips.indexOf(self);
        if (index !== -1) openTooltips.splice(index, 1);
        window.removeEventListener("keydown", handleEscape, true);
        window.removeEventListener("mousedown", handlePress, true);
      };
    }, [isOpen, setOpen, focusIsInBubble, focusTrigger, triggerControl]);

    // A number is capped to the viewport less its padding on each side: a
    // 400px tooltip on a 390px phone was clamped to x=8 and shrink-wrapped to
    // the 382px left, so it sat flush against the right edge of the screen.
    const computedMaxWidth =
      typeof maxWidth === "number"
        ? `${viewportWidth > 0 ? Math.min(maxWidth, viewportWidth - VIEWPORT_PADDING * 2) : maxWidth}px`
        : maxWidth;
    const shouldShowTooltip = !disabled && (!truncate || isTruncated);

    const truncateStyle: React.CSSProperties | undefined =
      truncate && truncateWidth !== undefined
        ? {
            maxWidth:
              typeof truncateWidth === "number" ? truncateWidth : truncateWidth,
          }
        : undefined;

    const triggerContent = truncate ? (
      // `dir="auto"` takes the text's own direction for the line, so an ellipsis
      // cuts the end of the text: an English label on an RTL page showed its
      // last words behind a leading ellipsis, the least useful part of it.
      // `dir` also moves where `text-align: start` points, so without
      // `match-parent` every English value in an RTL table sat at the left of its
      // cell under right-aligned headers. `match-parent` resolves the alignment
      // against the container's direction; `dir` still picks the ellipsis end.
      // A consumer's own `text-*` alignment still wins: it sorts later in the CSS.
      // Chromium only knows the prefixed value and Firefox only the plain one, so
      // both ship; the prefixed one sits outside `cn`, whose merge keeps only the
      // last `[text-align:...]`.
      <span
        ref={textRef}
        className={`${TRUNCATE_ALIGN_PREFIXED} ${cn(mergedClasses.trigger, TRUNCATE_ALIGN)}`}
        style={truncateStyle}
        dir="auto"
      >
        {children}
      </span>
    ) : (
      children
    );

    if (!shouldShowTooltip) {
      return truncate ? (
        <span
          id={id}
          className={className || undefined}
          style={style}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
        >
          {triggerContent}
        </span>
      ) : (
        <>{children}</>
      );
    }

    const shadowValue = isPresetShadow(shadow) ? shadowPresets[shadow] : shadow;
    const shadowStyle = { boxShadow: shadowValue };

    const finalContentClassName = mergedClasses.content;

    const resolvedSide = position.resolvedSide ?? side;
    const svgWidth = arrowSize * 2;
    const svgHeight = arrowSize;

    /**
     * The rotation moves the arrow's footprint, so the rotated sides need it
     * back.
     *
     * The SVG's layout box is `svgWidth x svgHeight` (12x6 at the default
     * size) whatever the side, and `rotate(90deg)` spins it about its own
     * centre: the painted triangle ends up 6 wide and 12 tall, but the box the
     * offsets are measured from did not change. On `left` and `right` that put
     * only about 3px of the 6px arrow outside the bubble and left the other 3
     * lying ON it — where both stroked edges are visible against the card, so
     * the arrow read as a closed diamond overlapping the bubble instead of a
     * point growing out of it. Measured before this: a right-placed arrow sat
     * at dx -2 where top/bottom sit 5 to 6px clear.
     *
     * Half the difference between the two dimensions is exactly the shift.
     */
    const rotationInset = (svgWidth - svgHeight) / 2;

    const getArrowPosition = (): React.CSSProperties => {
      const style: React.CSSProperties = {
        position: "absolute",
        transform: `rotate(${position.arrowRotation}deg)`,
      };

      switch (resolvedSide) {
        case "top":
          style.bottom = -svgHeight;
          style.left =
            position.arrowLeft !== undefined
              ? position.arrowLeft - svgHeight
              : "50%";
          if (position.arrowLeft === undefined)
            style.transform += " translateX(-50%)";
          break;
        case "bottom":
          style.top = -svgHeight;
          style.left =
            position.arrowLeft !== undefined
              ? position.arrowLeft - svgHeight
              : "50%";
          if (position.arrowLeft === undefined)
            style.transform += " translateX(-50%)";
          break;
        case "left":
          style.right = -svgHeight - rotationInset;
          style.top =
            position.arrowTop !== undefined
              ? position.arrowTop - svgHeight / 2
              : "50%";
          if (position.arrowTop === undefined)
            style.transform += " translateY(-50%)";
          break;
        case "right":
          style.left = -svgHeight - rotationInset;
          style.top =
            position.arrowTop !== undefined
              ? position.arrowTop - svgHeight / 2
              : "50%";
          if (position.arrowTop === undefined)
            style.transform += " translateY(-50%)";
          break;
      }

      return style;
    };

    const arrowElement = showArrow ? (
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        aria-hidden="true"
        className={cn(mergedClasses.baseArrow, mergedClasses.arrow)}
        style={{
          overflow: "visible",
          ...baseArrowStyle,
          ...getArrowPosition(),
          ...arrowStyle,
          ...(arrowColor ? { fill: arrowColor } : {}),
        }}
      >
        {/* Path is intentionally unclosed: the two angled segments are
            stroked (so the arrow has a visible outline matching the
            tooltip border), while SVG's implicit fill rule still closes
            the triangle for the fill. The bottom edge — which sits flush
            against the tooltip card — has no stroke, so the outline
            blends seamlessly into the card border. */}
        <path
          d={`M0 ${svgHeight}L${svgHeight} 0L${svgWidth} ${svgHeight}`}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    ) : null;

    // Until hydration the target is null, which renders the tip inline — the
    // same tree the server sent. It moves to the portal on the render after.
    // Nothing reported this one: React deletes an unmatched trailing node
    // without a recoverable error, so the server shipped a tooltip inside
    // `<main>` and the client silently relocated it.
    const portalTarget = portalContainer ?? (hydrated ? document.body : null);

    const tooltipElement = isOpen && (
      <div
        ref={tooltipRef}
        id={tooltipId}
        role="tooltip"
        data-state="open"
        data-side={resolvedSide}
        className={finalContentClassName}
        style={{
          position: "fixed",
          top: position.top,
          insetInlineStart: position.inlineStart,
          maxWidth: computedMaxWidth,
          ...wordWrapStyles[wordWrap],
          visibility: isPositioned ? "visible" : "hidden",
          opacity: isPositioned && !triggerHidden ? 1 : 0,
          pointerEvents: isPositioned && !triggerHidden ? "auto" : "none",
          zIndex,
          ...shadowStyle,
          ...contentStyle,
        }}
        tabIndex={hoverableContent ? -1 : undefined}
        onMouseEnter={handleTooltipMouseEnter}
        onMouseLeave={handleTooltipMouseLeave}
        onBlur={hoverableContent ? handleTooltipBlur : undefined}
        onKeyDown={hoverableContent ? handleTooltipKeyDown : undefined}
      >
        {truncate ? children : content}
        {arrowElement}
      </div>
    );

    // Nothing at all until the portal target exists, rather than falling back
    // to rendering inline: a server has no target, so the fallback shipped the
    // tip inside `<main>` and the client moved it to the body on hydration. No
    // hydration error was reported — React deletes an unmatched trailing node
    // silently — which is why this one was found by comparing the HTML on disk
    // with the DOM afterwards rather than by the error channel.
    const tooltipContent = portal
      ? portalTarget && tooltipElement
        ? createPortal(tooltipElement, portalTarget)
        : null
      : tooltipElement;

    const naming = (own: Naming): Naming => ({
      id: id ?? own.id,
      "aria-label": ariaLabel ?? own["aria-label"],
      "aria-labelledby": ariaLabelledBy ?? own["aria-labelledby"],
      "aria-describedby":
        [own["aria-describedby"], ariaDescribedBy, isOpen && tooltipId].filter(Boolean).join(" ") || undefined,
    });

    if (asChild && isValidElement(children)) {
      return (
        <TooltipAsChildTrigger
          child={children as ReactElement<Record<string, unknown>>}
          setTriggerNode={setTriggerNode}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          naming={naming((children as ReactElement<Naming>).props)}
          // Only the consumer's `classes.trigger`: the element is the
          // consumer's own, and the default's `block truncate` forced
          // display:block and overflow:hidden onto it — an inline-flex button
          // stretched to its row, and the clip cut its touch-area ::after and
          // focus ring. The truncating span is the library's, and keeps them.
          triggerClassName={classesProp?.trigger || undefined}
          dataState={isOpen ? "open" : "closed"}
          tooltipContent={tooltipContent}
        />
      );
    }

    const onChild = triggerIsInteractive && !truncate && isValidElement(children);

    return (
      <>
        <span
          ref={mergeTooltipRefs(
            setTriggerNode,
            forwardedRef as Ref<HTMLElement>,
          )}
          className={cn(
            triggerIsInteractive || unstyled ? undefined : TOOLTIP_FOCUS_RING,
            truncate ? mergedClasses.trigger : mergedClasses.wrapper,
            className,
          ) || undefined}
          data-state={isOpen ? "open" : "closed"}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          tabIndex={triggerIsInteractive ? undefined : 0}
          style={{ display: triggerDisplay, ...style }}
          {...(onChild ? {} : naming({}))}
        >
          {onChild
            ? cloneElement(children as ReactElement<Naming>, naming((children as ReactElement<Naming>).props))
            : triggerContent}
        </span>
        {tooltipContent}
      </>
    );
  },
);

Tooltip.displayName = "Tooltip";

export default Tooltip;
