import type { Ref } from "react";
import { mergeRefs } from "../../../utils/mergeRefs.js";
import { INTERACTIVE_TAGS, INTERACTIVE_QUERY } from "./constants.js";
import { isBrowser, oppositeSide, readLayoutWidth, toInlineStart } from "../../../utils/isBrowser.js";

export function mergeTooltipRefs<T>(
  ...refs: (Ref<T> | undefined | null)[]
): ReturnType<typeof mergeRefs<T>> {
  return mergeRefs(...refs.filter((r): r is Ref<T> | undefined => r !== null));
}

export const hasInteractiveChild = (wrapper: HTMLElement): boolean => {
  for (let i = 0; i < wrapper.children.length; i++) {
    const child = wrapper.children[i] as HTMLElement;
    if (INTERACTIVE_TAGS.has(child.tagName.toLowerCase())) return true;
    if (
      child.hasAttribute("tabindex") &&
      child.getAttribute("tabindex") !== "-1"
    )
      return true;
    if (child.querySelector(INTERACTIVE_QUERY)) return true;
  }
  return false;
};

/**
 * Whether a `triggerDisplay` value lays the wrapper out as a block-level box —
 * `block`, `flex`, `grid`, `flow-root`, `list-item`, `table` — rather than an
 * inline-level one (`inline`, `inline-flex`, `inline-block`, `contents`, …).
 */
export const isBlockLevelDisplay = (display: unknown): boolean =>
  typeof display === "string" &&
  /^(block|flex|grid|flow-root|list-item|table)$/.test(display.trim());

export interface Position {
  top: number;
  inlineStart: number;
  arrowTop?: number;
  arrowLeft?: number;
  arrowRotation?: number;
  resolvedSide?: "top" | "right" | "bottom" | "left";
  /**
   * The trigger has a box and none of it is in the visible band: outside the
   * viewport, or wholly under a fixed header or footer.
   */
  triggerHidden?: boolean;
}

export const computeForSide = (
  triggerRect: DOMRect,
  tooltipRect: DOMRect,
  side: "top" | "right" | "bottom" | "left",
  align: "start" | "center" | "end",
  sideOffset: number,
  alignOffset: number,
  rtl = false,
): { top: number; x: number; arrowTop?: number; arrowLeft?: number; arrowRotation: number } => {
  let top = 0;
  let x = 0;
  let arrowTop: number | undefined;
  let arrowLeft: number | undefined;
  let arrowRotation = 0;

  switch (side) {
    case "top":
      top = triggerRect.top - tooltipRect.height - sideOffset;
      arrowRotation = 180;
      break;
    case "bottom":
      top = triggerRect.bottom + sideOffset;
      arrowRotation = 0;
      break;
    case "left":
      x = triggerRect.left - tooltipRect.width - sideOffset;
      arrowRotation = 90;
      break;
    case "right":
      x = triggerRect.right + sideOffset;
      arrowRotation = -90;
      break;
  }

  if (side === "top" || side === "bottom") {
    const offset = rtl ? -alignOffset : alignOffset;
    const startX = rtl ? triggerRect.right - tooltipRect.width : triggerRect.left;
    const endX = rtl ? triggerRect.left : triggerRect.right - tooltipRect.width;
    switch (align) {
      case "start":
        x = startX + offset;
        break;
      case "center":
        x =
          triggerRect.left +
          (triggerRect.width - tooltipRect.width) / 2 +
          offset;
        break;
      case "end":
        x = endX + offset;
        break;
    }
    arrowLeft = triggerRect.left + triggerRect.width / 2 - x;
  }

  if (side === "left" || side === "right") {
    switch (align) {
      case "start":
        top = triggerRect.top + alignOffset;
        break;
      case "center":
        top =
          triggerRect.top +
          (triggerRect.height - tooltipRect.height) / 2 +
          alignOffset;
        break;
      case "end":
        top = triggerRect.bottom - tooltipRect.height + alignOffset;
        break;
    }
    arrowTop = triggerRect.top + triggerRect.height / 2 - top;
  }

  return { top, x, arrowTop, arrowLeft, arrowRotation };
};

export const wouldOverflow = (
  top: number,
  left: number,
  tooltipRect: DOMRect,
  viewportWidth: number,
  viewportHeight: number,
  padding: number,
): boolean => {
  return (
    left < padding ||
    left + tooltipRect.width > viewportWidth - padding ||
    top < padding ||
    top + tooltipRect.height > viewportHeight - padding
  );
};

/**
 * Whether a placement runs out of room on its own side — the main axis only.
 *
 * The flip used to ask `wouldOverflow`, all four edges, of both sides. Near the
 * bottom of a phone screen a `left` tooltip did not fit and its `right` flip
 * poked a few pixels past the bottom edge, so the flip was refused: the tooltip
 * stayed on `left`, was clamped to x=8 and covered its own trigger with the
 * arrow pointing into the button. The cross axis is clamped afterwards anyway,
 * so only the axis the side points along can decide whether a side fits.
 */
export const overflowsMainAxis = (
  side: "top" | "right" | "bottom" | "left",
  top: number,
  left: number,
  tooltipRect: DOMRect,
  viewportWidth: number,
  viewportHeight: number,
  padding: number,
  insetTop = 0,
  insetBottom = 0,
): boolean => {
  // Both edges along that axis: against a trigger scrolled out of view, the
  // side nearest it lies off-screen too and is no better a fit.
  return side === "top" || side === "bottom"
    ? top < insetTop + padding || top + tooltipRect.height > viewportHeight - insetBottom - padding
    : left < padding || left + tooltipRect.width > viewportWidth - padding;
};

/** A root `scroll-padding` length in px; `auto` and anything unparsable is 0. */
const readInset = (value: string): number => Math.max(0, parseFloat(value) || 0);

/**
 * The viewport, with what a fixed header and footer cover: the root's
 * `scroll-padding-top` and `-bottom`, the inset `readViewport` gives every
 * surface positioned by useAnchoredPosition.
 */
export function getViewportSize(): { width: number; height: number; layoutWidth: number; insetTop: number; insetBottom: number } {
  if (!isBrowser) return { width: 0, height: 0, layoutWidth: 0, insetTop: 0, insetBottom: 0 };
  const vv = window.visualViewport;
  const layoutWidth = readLayoutWidth();
  const rootStyle = getComputedStyle(document.documentElement);
  const insetTop = readInset(rootStyle.scrollPaddingTop);
  const insetBottom = readInset(rootStyle.scrollPaddingBottom);
  if (vv) return { width: vv.width, height: vv.height, layoutWidth, insetTop, insetBottom };
  return { width: window.innerWidth, height: window.innerHeight, layoutWidth, insetTop, insetBottom };
}

/** The gap every clamped tooltip keeps from the viewport's edges. */
export const VIEWPORT_PADDING = 8;

export const calculatePosition = (
  triggerRect: DOMRect,
  tooltipRect: DOMRect,
  side: "top" | "right" | "bottom" | "left",
  align: "start" | "center" | "end",
  sideOffset: number,
  alignOffset: number,
  rtl = false,
  surfaceRtl = rtl,
): Position => {
  const { width: viewportWidth, height: viewportHeight, layoutWidth, insetTop, insetBottom } = getViewportSize();
  const padding = VIEWPORT_PADDING;

  let result = computeForSide(triggerRect, tooltipRect, side, align, sideOffset, alignOffset, rtl);
  let resolvedSide = side;

  // The band under a fixed header or footer is no room: a top tooltip placed
  // there was drawn over chumlab.com's navigation.
  if (overflowsMainAxis(side, result.top, result.x, tooltipRect, viewportWidth, viewportHeight, padding, insetTop, insetBottom)) {
    const flipped = oppositeSide(side);
    const flippedResult = computeForSide(triggerRect, tooltipRect, flipped, align, sideOffset, alignOffset, rtl);

    if (!overflowsMainAxis(flipped, flippedResult.top, flippedResult.x, tooltipRect, viewportWidth, viewportHeight, padding, insetTop, insetBottom)) {
      result = flippedResult;
      resolvedSide = flipped;
    }
  }

  let { top, x, arrowTop, arrowLeft } = result;
  const { arrowRotation } = result;

  // Clamped into the viewport only while the trigger is in it, as every
  // surface positioned by useAnchoredPosition is: against a trigger scrolled
  // out of view, a `defaultOpen` tooltip sat pinned to the viewport's edge
  // over unrelated content and followed the reader as they scrolled.
  // A trigger wholly under a fixed header counts as out of view: its tooltip
  // flipped below it, into the open, and floated over the next control
  // pointing at a button the reader could not see.
  const triggerVisible =
    triggerRect.bottom > insetTop && triggerRect.top < viewportHeight - insetBottom &&
    triggerRect.right > 0 && triggerRect.left < viewportWidth;
  // A trigger with no box (not laid out) says nothing about where it is.
  const triggerHidden = !triggerVisible && (triggerRect.width > 0 || triggerRect.height > 0);

  if (!triggerVisible) {
    // Left where its trigger puts it.
  } else if (x < padding) {
    const adjustment = padding - x;
    x = padding;
    if (arrowLeft !== undefined) arrowLeft -= adjustment;
  } else if (x + tooltipRect.width > viewportWidth - padding) {
    const adjustment =
      x + tooltipRect.width - (viewportWidth - padding);
    x = viewportWidth - padding - tooltipRect.width;
    if (arrowLeft !== undefined) arrowLeft += adjustment;
  }

  if (!triggerVisible) {
    // As above.
  } else if (top < insetTop + padding) {
    const adjustment = insetTop + padding - top;
    top = insetTop + padding;
    if (arrowTop !== undefined) arrowTop -= adjustment;
  } else if (top + tooltipRect.height > viewportHeight - insetBottom - padding) {
    const adjustment =
      top + tooltipRect.height - (viewportHeight - insetBottom - padding);
    top = viewportHeight - insetBottom - padding - tooltipRect.height;
    if (arrowTop !== undefined) arrowTop += adjustment;
  }

  if (arrowLeft !== undefined) {
    arrowLeft = Math.max(12, Math.min(tooltipRect.width - 12, arrowLeft));
  }
  if (arrowTop !== undefined) {
    arrowTop = Math.max(12, Math.min(tooltipRect.height - 12, arrowTop));
  }

  return { top, inlineStart: toInlineStart(x, tooltipRect.width, surfaceRtl, layoutWidth), arrowTop, arrowLeft, arrowRotation, resolvedSide, triggerHidden };
};
