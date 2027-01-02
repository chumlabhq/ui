import { useEffect, useRef, useState } from "react";

/**
 * Which inline edges of a horizontal scroller have content past them:
 * `"end"`, `"start"`, `"start end"`, or `undefined` when nothing overflows.
 *
 * For the docs' wide tables. At 768px a props table is cut off at its
 * Description column with nothing to say more is there; `.edge-fade` in
 * index.css reads this off `data-fade` and fades the edge that hides content.
 * A mask, not an overlay, so it works on the card and on the page alike.
 *
 * `overflows` also decides the tab stop: a region that scrolls has to be
 * reachable by keyboard (axe `scrollable-region-focusable`), and one that
 * does not scroll should not cost a Tab press.
 *
 * Position is read as `|scrollLeft|`, which is what the start distance is in
 * either direction: an RTL scroller counts scrollLeft down from 0.
 */
export function useEdgeFade<T extends HTMLElement>(contentKey?: unknown) {
  const ref = useRef<T>(null);
  const [fade, setFade] = useState<string | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 1) {
        setFade(undefined);
        return;
      }
      const pos = Math.abs(el.scrollLeft);
      const edges = [pos > 1 ? "start" : "", pos < max - 1 ? "end" : ""].filter(Boolean).join(" ");
      setFade(edges || undefined);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [contentKey]);

  return { ref, fade, overflows: fade !== undefined };
}
