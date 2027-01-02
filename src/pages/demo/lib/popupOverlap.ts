import { useEffect, useState, type RefObject } from "react";

/**
 * Expanded popup triggers: `[aria-haspopup]` for menus and dialogs, and
 * `[role=combobox]` because a combobox implies its listbox and need not say so.
 */
const EXPANDED_TRIGGER =
  '[aria-haspopup][aria-expanded="true"]:not([aria-haspopup="false"]),[role="combobox"][aria-expanded="true"]';

/** Room around the pill, so a panel that ends a few pixels short still counts. */
const MARGIN = 8;

/**
 * The box a reader sees for the popup a trigger controls: the controlled
 * element, or the fixed-position surface it sits in. A listbox is often only
 * part of its panel (a search box above it, a footer below), and the panel is
 * what the pill would draw through.
 */
function surfaceRect(trigger: Element, doc: Document): DOMRect | null {
  const id = trigger.getAttribute("aria-controls");
  const controlled = id ? doc.getElementById(id) : null;
  if (!controlled) return null;
  let surface: Element = controlled;
  for (let el: Element | null = controlled; el && el !== doc.body; el = el.parentElement) {
    if (doc.defaultView?.getComputedStyle(el).position === "fixed") {
      surface = el;
      break;
    }
  }
  const rect = surface.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : null;
}

/** An open tooltip bubble: the library's Tooltip marks it `data-state="open"`. */
const OPEN_TOOLTIP = '[role="tooltip"][data-state="open"]';

/** A painted, non-empty rect for `el`, or null. */
function paintedRect(el: Element | null): DOMRect | null {
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : null;
}

/**
 * The boxes an open tooltip takes on screen: its bubble, and the element it
 * describes, which a reader is hovering or focusing to keep it open. A pill
 * over either covers something in use — TooltipDemo's defaultOpen bubble
 * scrolled under it.
 */
function tooltipRects(doc: Document): DOMRect[] {
  const rects: DOMRect[] = [];
  for (const tip of doc.querySelectorAll(OPEN_TOOLTIP)) {
    const bubble = paintedRect(tip);
    if (!bubble) continue;
    rects.push(bubble);
    if (!tip.id) continue;
    for (const owner of doc.querySelectorAll("[aria-describedby]")) {
      if (!(owner.getAttribute("aria-describedby") ?? "").split(/\s+/).includes(tip.id)) continue;
      const box = paintedRect(owner);
      if (box) rects.push(box);
    }
  }
  return rects;
}

/**
 * Whether an open popup on the page overlaps `target` on screen.
 *
 * Geometry rather than "is anything open": several pages have a demo that
 * starts open, thousands of pixels below the fold, and hiding the pill for as
 * long as that one is on the page would leave those pages with no menu.
 */
export function overlapsOpenPopup(target: Element, doc: Document = document): boolean {
  const box = target.getBoundingClientRect();
  if (box.width === 0 && box.height === 0) return false;
  const near = (rect: DOMRect | null) =>
    !!rect &&
    rect.left < box.right + MARGIN &&
    rect.right > box.left - MARGIN &&
    rect.top < box.bottom + MARGIN &&
    rect.bottom > box.top - MARGIN;
  for (const trigger of doc.querySelectorAll(EXPANDED_TRIGGER)) {
    if (target.contains(trigger)) continue;
    if (near(surfaceRect(trigger, doc))) return true;
  }
  return tooltipRects(doc).some(near);
}

/** How long to keep re-measuring after a change: a surface places itself over a few frames after it opens. */
const SETTLE_MS = 400;

/**
 * True while an open popup overlaps the element in `ref`.
 *
 * For the docs' floating menu pill: on a phone a TimePicker clock or a
 * two-month DatePicker reaches the bottom corner, and the pill drawn through
 * the panel, or peeking out beside it, reads as part of it. Re-measured on
 * scroll, resize and on any DOM change (a popup opening, closing or moving),
 * at most once a frame.
 */
export function useOverlapsOpenPopup(ref: RefObject<Element | null>): boolean {
  const [overlaps, setOverlaps] = useState(false);

  useEffect(() => {
    let frame = 0;
    let settleUntil = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      setOverlaps(el ? overlapsOpenPopup(el) : false);
      if (performance.now() < settleUntil) frame = requestAnimationFrame(measure);
    };
    const schedule = () => {
      settleUntil = performance.now() + SETTLE_MS;
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-expanded", "data-state"],
    });
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);

  return overlaps;
}

/** Clear space left between a focused control and the pill above it. */
const FOCUS_GAP = 12;

/**
 * How far to scroll so `focused` clears `cover`, or 0 when it already does.
 * Only for a control that sits under the cover on screen; one beside it or
 * above it needs nothing. Nor does one too tall to fit above the cover at
 * all: "Skip to content" focuses the whole `<main>`, thousands of pixels
 * tall, whose bottom is always under the pill, and clearing it scrolled the
 * reader to the end of the page.
 */
export function scrollToClear(focused: DOMRect, cover: DOMRect): number {
  if (cover.width === 0 && cover.height === 0) return 0;
  if (focused.height + FOCUS_GAP > cover.top) return 0;
  const overlaps =
    focused.left < cover.right &&
    focused.right > cover.left &&
    focused.top < cover.bottom &&
    focused.bottom > cover.top;
  return overlaps ? focused.bottom - cover.top + FOCUS_GAP : 0;
}

/**
 * Scrolls a keyboard-focused control out from under the element in `ref`
 * (WCAG 2.4.11, focus not obscured).
 *
 * Root `scroll-padding` would do this and cannot be used here: the library
 * reads it as a fixed footer and shortens every popup by it. `scroll-margin`
 * does not help either, because a browser leaves a control that is already
 * in the viewport where it is, under the pill or not.
 */
export function useKeepFocusClearOf(ref: RefObject<Element | null>): void {
  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const cover = ref.current;
      const target = event.target;
      if (!cover || !(target instanceof Element) || cover.contains(target)) return;
      if (!target.closest("main")) return;
      // Keyboard focus only: a tap lands on the pill, not on what it covers.
      try {
        if (!target.matches(":focus-visible")) return;
      } catch {
        return;
      }
      const by = scrollToClear(target.getBoundingClientRect(), cover.getBoundingClientRect());
      if (by > 0) window.scrollBy({ top: by });
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [ref]);
}
