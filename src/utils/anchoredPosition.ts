import { isBrowser, oppositeSide, readLayoutWidth, toInlineStart, type PhysicalSide } from "./isBrowser.js";

export type AnchoredSide = PhysicalSide;

/** A rectangle, as `getBoundingClientRect` reports one. */
export interface AnchoredRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface AnchoredViewport {
  width: number;
  height: number;
  /**
   * `visualViewport` offsets. Non-zero when the visual viewport is displaced
   * from the layout viewport — pinch-zoom, and the iOS keyboard, which slides
   * the visual viewport up while `getBoundingClientRect` keeps reporting layout
   * coordinates. Every copy of the positioning code read `visualViewport.width`
   * and `height` and none read the offsets, so a menu opened with the keyboard
   * up was placed against a viewport that had moved.
   */
  offsetTop: number;
  offsetLeft: number;
  layoutWidth?: number;
  /**
   * How far the page can still scroll up and down. A surface taller than the
   * room on both sides of its trigger opens on a side whose overflow scrolling
   * can bring into view. Absent, or zero, the page is taken not to scroll.
   */
  scrollUp?: number;
  scrollDown?: number;
  /**
   * What a fixed header and footer cover, from the root's `scroll-padding-top`
   * and `-bottom`: the surface treats them as the viewport's edges, so it is
   * neither placed nor capped under them.
   */
  insetTop?: number;
  insetBottom?: number;
}

export interface AnchoredPositionOptions {
  /** Preferred side. Flips to the opposite side when that side cannot hold it. */
  side?: AnchoredSide;
  /** Distance between trigger and floating element. */
  gap?: number;
  /** Smallest distance kept between the floating element and a viewport edge. */
  margin?: number;
  /** Pins the side, disabling the flip. */
  forceSide?: boolean;
  /**
   * Skips the cross-axis clamp while the trigger is outside the viewport.
   *
   * Off by default in this function and on by default in
   * `useAnchoredPosition`, so every surface in the package has it.
   *
   * Carried over from DatePicker, which is the only copy that had it: clamping
   * against an off-screen trigger detaches the floating element and parks it at
   * the viewport edge, so a picker scrolled far down the page reappears pinned
   * near the top over unrelated content.
   */
  clampOnlyWhenTriggerVisible?: boolean;
  /**
   * Caps the floating element to the space on the side it opens toward.
   *
   * For a surface that can be taller than the viewport — a long menu. Without
   * it a 960px menu that fits neither side is pinned to the top margin, over
   * its own trigger, with its end below the viewport and nothing to scroll.
   * With it, the side with more room is used when neither fits, and
   * `maxHeight` says how tall the element may be; the caller scrolls inside.
   */
  fit?: boolean;
  /**
   * For a surface opened beside a row of the menu it belongs to — a submenu.
   * When it fits on neither inline side, the clamp pulled it back over the
   * row that opened it: at 320 px CascadingDropdown's submenu covered its
   * own anchor and three quarters of its menu. With this it opens below the
   * row instead, its inline-start edge on the row's like any surface opened
   * below its trigger, so the row stays in sight. Below the row it is at least
   * the row's width (`minWidth`): at its own 220 px under a 270 px row, the
   * sibling row it covered showed its chevron beside it (run K).
   */
  belowWhenInlineFails?: boolean;
  rtl?: boolean;
  surfaceRtl?: boolean;
}

export interface AnchoredPosition {
  top: number;
  inlineStart: number;
  /** The trigger's width, for callers that size the floating element to it. */
  width: number;
  /** The side actually used, after any flip. */
  side: AnchoredSide;
  /** With `fit`: the height available on that side, inside the margin. */
  maxHeight?: number;
  maxWidth: number;
  /** With `belowWhenInlineFails`, when it applied: the width the surface must reach, its anchor's, inside the margin. */
  minWidth?: number;
}

const SCROLL_LOCKED = /^(hidden|clip)$/;

/** A root `scroll-padding` length in px; `auto` and anything unparsable is 0. */
const readInset = (value: string): number => Math.max(0, parseFloat(value) || 0);

/** Reads the viewport, including the offsets no existing copy read. */
export function readViewport(): AnchoredViewport {
  if (!isBrowser) {
    // The SSR fallback three of the nine copies already used. The numbers are
    // arbitrary but must be finite: they only decide whether a flip happens on
    // a server render that is corrected on the first client measurement.
    return { width: 1024, height: 768, offsetTop: 0, offsetLeft: 0, layoutWidth: 1024 };
  }
  const vv = window.visualViewport;
  const root = document.documentElement;
  const rootStyle = getComputedStyle(root);
  const bodyStyle = document.body ? getComputedStyle(document.body) : null;
  // A scroll lock (Modal, Drawer) hides the overflow: the page has height
  // left to scroll through, and no way to scroll it.
  // The longhand, or the shorthand where an engine (jsdom) reports only that.
  const overflowY = (style: CSSStyleDeclaration) => style.overflowY || style.overflow;
  const locked = SCROLL_LOCKED.test(overflowY(rootStyle)) || (bodyStyle !== null && SCROLL_LOCKED.test(overflowY(bodyStyle)));
  const scroller = document.scrollingElement ?? root;
  const scrollUp = locked ? 0 : Math.max(0, scroller.scrollTop);
  const scrollDown = locked ? 0 : Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
  return {
    width: vv?.width ?? window.innerWidth,
    height: vv?.height ?? window.innerHeight,
    offsetTop: vv?.offsetTop ?? 0,
    offsetLeft: vv?.offsetLeft ?? 0,
    layoutWidth: readLayoutWidth(),
    scrollUp,
    scrollDown,
    insetTop: readInset(rootStyle.scrollPaddingTop),
    insetBottom: readInset(rootStyle.scrollPaddingBottom),
  };
}

/**
 * The share of a surface taller than both sides that must show below its
 * trigger for it to open there. Below that, the trigger sits so low that the
 * surface would open almost wholly off screen and read as not having opened.
 */
const MIN_SHOWN_BELOW = 0.25;

/**
 * Whether any part of the trigger is inside the viewport, between the fixed
 * header and footer. A trigger wholly under the header counted as visible:
 * its surface was clamped to the header's edge, tens of px off the trigger,
 * and jumped when the trigger left the viewport (MultiSelectDropdown MSD-7,
 * TimePicker TP-1 on chumlab.com).
 */
const isVisible = (trigger: AnchoredRect, viewport: AnchoredViewport): boolean =>
  trigger.top + trigger.height > (viewport.insetTop ?? 0) &&
  trigger.top < viewport.height - (viewport.insetBottom ?? 0) &&
  trigger.left + trigger.width > 0 &&
  trigger.left < viewport.width;

const fits = (
  side: AnchoredSide,
  trigger: AnchoredRect,
  floating: Pick<AnchoredRect, "width" | "height">,
  viewport: AnchoredViewport,
  gap: number,
  margin: number,
): boolean => {
  // The vertical sides keep the margin that `maxHeight` and the clamp keep.
  // Without it a surface reaching into the margin "fitted", stayed, and was
  // capped a few px short of its content, scrolling, with the other side free
  // (CascadingDropdown V-3). The inline sides are left as they were.
  switch (side) {
    case "top":
      return trigger.top - gap - floating.height >= (viewport.insetTop ?? 0) + margin;
    case "bottom":
      return trigger.top + trigger.height + gap + floating.height <= viewport.height - (viewport.insetBottom ?? 0) - margin;
    case "left":
      return trigger.left - gap - floating.width >= 0;
    case "right":
      return trigger.left + trigger.width + gap + floating.width <= viewport.width;
  }
};

/**
 * Where to put a floating element so it sits beside its trigger and stays on
 * screen.
 *
 * Pure, and separate from the hook, because this is the half jsdom can check.
 * jsdom reports every rect as zero, so the browser tier is the only place the
 * wiring can be proved — but the arithmetic is decidable from numbers alone and
 * belongs in a test that runs in milliseconds.
 *
 * Replaces nine hand-written copies that had drifted into eight different
 * behaviours. This carries the union of what each got right: the SSR guard from
 * Dropdown, the `max(trigger, floating)` width from SearchableDropdown, the
 * margin-based clamp on both axes from Pagination and Breadcrumb, the
 * off-screen-trigger exception from DatePicker, the space-comparing flip from
 * CascadingDropdown, and the `visualViewport` offsets none of them had.
 */
export function computeAnchoredPosition(
  trigger: AnchoredRect,
  measured: AnchoredRect,
  viewport: AnchoredViewport,
  options: AnchoredPositionOptions = {},
): AnchoredPosition {
  const {
    side: preferred = "bottom",
    gap = 0,
    margin = 8,
    forceSide = false,
    clampOnlyWhenTriggerVisible = false,
    fit = false,
    belowWhenInlineFails = false,
    rtl = false,
    surfaceRtl = rtl,
  } = options;

  const maxWidth = Math.max(0, viewport.width - 2 * margin);
  const floating = {
    width: Math.min(measured.width, maxWidth),
    height: measured.height,
  };

  const insetTop = viewport.insetTop ?? 0;
  const insetBottom = viewport.insetBottom ?? 0;
  const space = (s: AnchoredSide): number =>
    s === "top"
      ? trigger.top - gap - insetTop
      : s === "bottom"
        ? viewport.height - insetBottom - trigger.top - trigger.height - gap
        : viewport.height - margin;

  /**
   * Whether scrolling the page can bring all of a surface opened on `s` into
   * view. The surface follows its trigger, so each pixel scrolled is a pixel
   * more room on the side the page scrolls away from; the answer therefore
   * does not change as the reader scrolls, and the side does not flip under them.
   */
  const revealable = (s: "top" | "bottom"): boolean =>
    floating.height - (space(s) - margin) <= (s === "top" ? viewport.scrollUp ?? 0 : viewport.scrollDown ?? 0);

  // Flip only when the preferred side cannot hold the element AND the opposite
  // one can. Flipping into a side that is just as short trades one clipped edge
  // for another, which is what the space-comparing copies avoided.
  let side = preferred;
  if (!forceSide && !fits(preferred, trigger, floating, viewport, gap, margin)) {
    const opposite = oppositeSide(preferred);
    const roomier = space(opposite) > space(preferred) ? opposite : preferred;
    if (fits(opposite, trigger, floating, viewport, gap, margin)) {
      side = opposite;
    } else if (fit) {
      // Capped to the room on its side, it scrolls inside: the roomier side
      // shows the most of it.
      side = roomier;
    } else if (preferred === "top" || preferred === "bottom") {
      // Taller than the room on both sides, and unable to scroll inside. It
      // runs past one viewport edge, and below is the better edge to run
      // past: its start — a calendar's month and its navigation — stays in
      // view, and the reader reaches the rest by scrolling down, the way
      // pages are read. Opened above, the overflow is its start, and the
      // 375 x 812 two-month DatePicker showed its days without the months
      // they belonged to. Above is taken only when the page cannot scroll
      // far enough to reveal it below, or when the trigger sits so low that
      // almost nothing would show below it; failing both, the roomier side.
      if (revealable("bottom") && space("bottom") - margin >= floating.height * MIN_SHOWN_BELOW) side = "bottom";
      else if (revealable(roomier as "top" | "bottom")) side = roomier;
      else if (revealable(oppositeSide(roomier) as "top" | "bottom")) side = oppositeSide(roomier);
      else side = roomier;
    }
  }

  // Neither inline side holds it: below the row, aligned to its start edge.
  const inlineFallback =
    belowWhenInlineFails && (side === "left" || side === "right") && !fits(side, trigger, floating, viewport, gap, margin);
  if (inlineFallback) {
    side = "bottom";
    // As wide as the row it opened from, never wider than the viewport allows.
    floating.width = Math.min(Math.max(floating.width, trigger.width), maxWidth);
  }

  const maxHeight = fit ? Math.max(0, space(side) - margin) : undefined;
  const height = Math.min(floating.height, maxHeight ?? Infinity);

  // The floating element can be wider than its trigger — a menu with longer
  // labels than the control that opens it. Clamping by the trigger's width, as
  // most copies did, leaves the overhang off screen.
  const width = side === "left" || side === "right" || inlineFallback ? floating.width : Math.max(trigger.width, floating.width);

  let top: number;
  let left: number;
  switch (side) {
    case "top":
      top = trigger.top - height - gap;
      left = rtl ? trigger.left + trigger.width - width : trigger.left;
      break;
    case "bottom":
      top = trigger.top + trigger.height + gap;
      left = rtl ? trigger.left + trigger.width - width : trigger.left;
      break;
    case "left":
      top = trigger.top;
      left = trigger.left - floating.width - gap;
      break;
    case "right":
      top = trigger.top;
      left = trigger.left + trigger.width + gap;
      break;
  }

  const clampAxis = (value: number, size: number, extent: number, pinEnd = false, start = 0, end = 0) => {
    const low = start + margin;
    const limit = extent - end - size - margin;
    // When the element is larger than the viewport, `limit` falls below
    // `margin`; pinning to `margin` keeps its start edge visible rather than
    // its end, which is where the content begins.
    return limit <= low ? (pinEnd ? limit : low) : Math.max(low, Math.min(value, limit));
  };

  const clamp = !clampOnlyWhenTriggerVisible || isVisible(trigger, viewport);
  if (clamp) {
    left = clampAxis(left, width, viewport.width, rtl);
    top = clampAxis(top, height, viewport.height, false, insetTop, insetBottom);
    // Never back over the trigger: a surface that fits neither above nor below
    // stays on its side and runs past the viewport's edge, where scrolling
    // reaches it. Pushed into view, it lay on the control that opened it
    // (chumlab.com's date pickers, 10-80 px over their own field). A trigger
    // out of view has nothing to cover, and keeps the plain clamp.
    if (isVisible(trigger, viewport)) {
      if (side === "bottom") top = Math.max(top, trigger.top + trigger.height + gap);
      if (side === "top") top = Math.min(top, trigger.top - height - gap);
    }
  }

  // Applied last, to coordinates that are already viewport-relative. The
  // floating element is positioned in layout coordinates, and these two are the
  // difference between the visual viewport and the layout one.
  const surfaceLeft = (rtl ? left + width - floating.width : left) + viewport.offsetLeft;
  return {
    top: top + viewport.offsetTop,
    inlineStart: toInlineStart(surfaceLeft, floating.width, surfaceRtl, viewport.layoutWidth ?? viewport.width),
    width: trigger.width,
    side,
    maxHeight,
    maxWidth,
    ...(inlineFallback ? { minWidth: floating.width } : {}),
  };
}
