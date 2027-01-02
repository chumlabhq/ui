import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { isBrowser, isRtl } from "./isBrowser.js";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect.js";
import {
  computeAnchoredPosition,
  readViewport,
  type AnchoredPosition,
  type AnchoredPositionOptions,
} from "./anchoredPosition.js";

export type {
  AnchoredPosition,
  AnchoredPositionOptions,
  AnchoredSide,
} from "./anchoredPosition.js";

/**
 * Keeps a floating element positioned against its trigger.
 *
 * The one anchored-position implementation. Nine copies of this existed, in
 * eight different states, and the differences were not stylistic: five threw on
 * SSR, four clamped the right edge by the trigger's width so a wider menu hung
 * off screen, five never clamped a negative left at all, and none read the
 * `visualViewport` offsets.
 *
 * Measurement is deliberately in a layout effect and repeated on scroll and
 * resize. Reading the rect in a passive effect gives the browser a frame in
 * which the element is painted at its unpositioned coordinates, which is the
 * flicker the components with `useStablePositionAfterOpen` were hiding.
 */
/**
 * Either shape the call sites already hold the elements in. Three of the nine
 * keep the trigger as state (`triggerElement`) because it is set by a callback
 * ref in a different component; the rest keep a ref. Accepting both keeps the
 * conversion to the positioning itself.
 */
export type AnchorTarget = HTMLElement | null | RefObject<HTMLElement | null>;

const resolve = (target: AnchorTarget): HTMLElement | null =>
  target && "current" in target ? target.current : target;

/**
 * The height a capped surface hides: the most any of it, or a scroller in its
 * first two levels, holds past its box.
 *
 * Read rather than measured by lifting the cap. Lifting it lays the surface
 * out at full height, which clamps the scroll position of a list scrolled
 * inside it to 0, and a restored position fires a scroll event that measures
 * again, every frame.
 */
const hiddenHeight = (el: Element, depth = 0): number => {
  let hidden = Math.max(0, el.scrollHeight - el.clientHeight);
  if (depth < 2) for (const child of el.children) hidden = Math.max(hidden, hiddenHeight(child, depth + 1));
  return hidden;
};

export function useAnchoredPosition(
  trigger: AnchorTarget,
  floating: AnchorTarget,
  isOpen: boolean,
  options: Omit<AnchoredPositionOptions, "rtl" | "surfaceRtl"> = {},
): AnchoredPosition | null {
  const [position, setPosition] = useState<AnchoredPosition | null>(null);

  // `clampOnlyWhenTriggerVisible` is on by default here, where every floating
  // surface in the package is positioned: a surface whose trigger has left the
  // viewport goes with it. Clamped, a `defaultOpen` Dropdown, DatePicker or
  // CascadingDropdown far down chumlab.com's docs pages sat pinned to the
  // viewport's edge over unrelated content, and followed the reader's scroll.
  const {
    side,
    gap,
    margin,
    forceSide,
    clampOnlyWhenTriggerVisible = true,
    fit,
    belowWhenInlineFails,
  } = options;

  // Destructured rather than depending on `options`, which callers write as an
  // object literal: a fresh identity every render would re-subscribe the scroll
  // listener on each one.
  /** The surface width the last position was computed from. */
  const measuredWidthRef = useRef(0);
  /** Corrective measurements since the last one something else asked for. */
  const correctionsRef = useRef(0);
  /** The `maxHeight` the last position capped the surface to, under `fit`. */
  const cappedToRef = useRef<number | undefined>(undefined);
  const measure = useCallback(() => {
    const triggerEl = resolve(trigger);
    const floatingEl = resolve(floating);
    if (!triggerEl || !floatingEl) return;

    // The surface's own width, without the `minWidth` a previous position gave
    // it: measured with it, a submenu once widened to its row below that row
    // would carry the row's width into every later decision and never fit
    // beside it again.
    const heldMinWidth = floatingEl.style.minWidth;
    if (heldMinWidth) floatingEl.style.minWidth = "";
    let floatingRect: Pick<DOMRect, "top" | "left" | "width" | "height"> = floatingEl.getBoundingClientRect();
    if (heldMinWidth) floatingEl.style.minWidth = heldMinWidth;
    // The surface's own height, past the cap a previous position gave it.
    // Read at the cap, a menu that opened on its loading row (capped to the
    // 97 px below its trigger) and then grew to 200 px of options still
    // "fitted" below, and never flipped up to the room it needed (CD-05).
    const cappedTo = cappedToRef.current;
    if (cappedTo !== undefined && floatingRect.height >= cappedTo - 0.5) {
      const hidden = hiddenHeight(floatingEl);
      if (hidden > 0) {
        const { top, left, width, height } = floatingRect;
        floatingRect = { top, left, width, height: height + hidden };
      }
    }
    const next = computeAnchoredPosition(
      triggerEl.getBoundingClientRect(),
      floatingRect,
      readViewport(),
      { side, gap, margin, forceSide, clampOnlyWhenTriggerVisible, fit, belowWhenInlineFails, rtl: isRtl(triggerEl), surfaceRtl: isRtl(floatingEl) },
    );
    // The width the surface will have once this position applies.
    measuredWidthRef.current = Math.max(floatingRect.width, next.minWidth ?? 0);
    cappedToRef.current = next.maxHeight;
    setPosition(next);
  }, [trigger, floating, side, gap, margin, forceSide, clampOnlyWhenTriggerVisible, fit, belowWhenInlineFails]);

  // Coalesced to one frame. A capture-phase scroll listener fires for every
  // nested scroller on the way up, and Dropdown was the only copy that batched
  // — the rest recomputed the layout several times per scroll event.
  const frameRef = useRef<number | null>(null);
  const schedule = useCallback(() => {
    if (!isBrowser) return;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      correctionsRef.current = 0;
      // Committed here, not in React's next task. Surfaces measure in the
      // order they subscribed, so a menu commits its new position before the
      // submenu anchored to one of its rows reads that row. Left to React, the
      // submenu read the row where it was before the scroll, and stayed there
      // after its menu moved (CD-02, 74 px off its row). `measureNow` does the
      // same for resize.
      flushSync(measure);
    });
  }, [measure]);

  /**
   * A resize is measured where it is reported, and the position committed
   * before the frame paints.
   *
   * Through `schedule` the measurement waited for the next animation frame and
   * its state for React's next task, so the frame that showed the page at its
   * new width painted the surface where the old width put it: an RTL page
   * resized from 1024 to 360 showed Dropdown's surface at [-640..336] against
   * its [24..336] trigger, in Chromium, Firefox and WebKit, for one frame
   * locally (run K, runs/msafari-frames-tree*.log) and, on release-gates
   * 52952396185's Mobile Safari, for long enough that rtl-surfaces' two
   * equal reads two frames apart took the stale frame as settled. The resize
   * event runs in the rendering steps ahead of the frame's animation
   * callbacks and paint, so measuring there and flushing the commit leaves
   * no such frame. Scroll keeps the coalesced path (it fires many times per
   * frame), and so does the ResizeObserver: a measurement inside its callback
   * resizes the surface it observes, which the browser reports as a loop.
   */
  const measureNow = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    correctionsRef.current = 0;
    flushSync(measure);
  }, [measure]);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen) {
      cappedToRef.current = undefined;
      setPosition(null);
      return;
    }
    correctionsRef.current = 0;
    measure();
  }, [isOpen, measure]);

  /**
   * A position computed from a width the surface no longer has is measured
   * again before it paints.
   *
   * The surface takes its width from the position (the trigger's, under
   * `matchTriggerWidth`), so the first measurement after the trigger resizes
   * reads the old width. In an RTL page resized from 1024 to 360, Dropdown's
   * 976 px surface was clamped as if it were still that wide and painted
   * 16 px off its 312 px trigger, [40..352] against [24..336], until the
   * ResizeObserver's next frame measured it again. On release-gates
   * 52828800882's WebKit that frame never came: 39 surfaces in rtl-surfaces
   * stayed off. Corrected here, the check runs in the commit that applied the
   * width, so no frame is painted from the stale one and nothing waits on the
   * observer. Two corrections at most, for a width that answers its position.
   */
  useIsomorphicLayoutEffect(() => {
    const floatingEl = resolve(floating);
    // Not while closed (V-07): a kept-mounted surface is display:none then, so
    // its width reads 0 and never matches, and the correction measured it
    // anyway — a position computed from a zero-size box, applied to the closed
    // surface and carried into the next open (SearchableDropdown reopened near
    // the viewport's bottom as a 56px panel below its trigger).
    if (!isOpen || !position || !floatingEl || correctionsRef.current >= 2) return;
    if (Math.abs(floatingEl.getBoundingClientRect().width - measuredWidthRef.current) > 0.5) {
      correctionsRef.current += 1;
      measure();
    }
  }, [position, floating, measure, isOpen]);

  useEffect(() => {
    if (!isOpen || !isBrowser) return;

    // `true` for capture, so a scroll inside any ancestor moves the floating
    // element rather than only a scroll of the document.
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", measureNow);
    // The visual viewport moves independently of the layout one; without these
    // the element stays where the layout viewport put it while the keyboard is
    // up.
    // Optional on the method, not just the property: a `visualViewport` that
    // exists without `addEventListener` is a shape jsdom and older Safari both
    // produce, and Dropdown's copy guarded for it.
    window.visualViewport?.addEventListener?.("resize", measureNow);
    window.visualViewport?.addEventListener?.("scroll", schedule);

    // The floating element's own size decides where it is allowed to sit, so a
    // menu that grows after its first paint — options arriving from a loader —
    // has to re-anchor. Dropdown watched the trigger; watching both is what
    // makes the wider-than-trigger clamp hold as content changes.
    /**
     * A web font that lands after the surface opens moves the trigger without
     * resizing it, and the `ResizeObserver` below cannot see that: the crumb
     * text ahead of Breadcrumb's ellipsis got 0.55px narrower when Geist
     * replaced the fallback, the trigger slid left, and the menu stayed where
     * the stale rect had put it. It was caught as a visual baseline that could
     * not be reproduced — the recording had a cold font cache and every run
     * since had a warm one — and on a consumer's first paint it is every
     * floating surface in the package sitting beside its trigger rather than
     * against it.
     *
     * `loadingdone` rather than the `ready` promise alone: `ready` resolves
     * once, and a page that loads a second face later gets a second event.
     */
    const fonts: FontFaceSet | undefined = document.fonts;
    fonts?.addEventListener?.("loadingdone", schedule);
    // The one case the event misses: loading finished between the measurement
    // and this subscription.
    void fonts?.ready?.then(schedule);

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    const triggerEl = resolve(trigger);
    const floatingEl = resolve(floating);
    /**
     * The page's own box as well: content that lands above the trigger after
     * the surface opens moves the trigger without resizing it or scrolling.
     * On chumlab.com's docs pages a `defaultOpen` DatePicker and
     * CascadingDropdown far down the page opened while the lazy sections above
     * were still loading, and stayed where the short page had put their
     * triggers: calendars over the page intro, a menu over the Anatomy table.
     * A page that grows or shrinks above the trigger resizes the root element.
     */
    if (observer) {
      if (triggerEl) observer.observe(triggerEl);
      if (floatingEl) observer.observe(floatingEl);
      observer.observe(document.documentElement);
    }

    return () => {
      fonts?.removeEventListener?.("loadingdone", schedule);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", measureNow);
      window.visualViewport?.removeEventListener?.("resize", measureNow);
      window.visualViewport?.removeEventListener?.("scroll", schedule);
      observer?.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [isOpen, schedule, measureNow, trigger, floating]);

  return position;
}
