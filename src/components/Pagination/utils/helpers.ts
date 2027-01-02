export function getVisiblePages(
  totalPages: number,
  currentPage: number,
  siblingCount: number = 1
): (number | "ellipsis")[] {
  if (totalPages <= 0) return [];
  if (totalPages === 1) return [1];

  const clampedPage = Math.max(1, Math.min(currentPage, totalPages));
  const totalSlots = siblingCount * 2 + 5;

  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(clampedPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(clampedPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSiblingIndex > 2;
  const showRightEllipsis = rightSiblingIndex < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightCount },
      (_, i) => totalPages - rightCount + i + 1
    );
    return [1, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSiblingIndex - leftSiblingIndex + 1 },
    (_, i) => leftSiblingIndex + i
  );
  // An ellipsis standing in for a single page hides it for no space saved:
  // the page's own button takes the same slot. Show the number instead, so
  // page 5 of 30 at siblingCount 2 reads "1 2 3 4 5 6 7 … 30", not
  // "1 … 3 4 5 6 7 … 30". The item count is unchanged either way.
  const start = leftSiblingIndex === 3 ? 2 : "ellipsis";
  const end = rightSiblingIndex === totalPages - 2 ? totalPages - 1 : "ellipsis";
  return [1, start, ...middleRange, end, totalPages];
}

/** Which ends of a sideways-scrolling list have pages scrolled past them. */
export type ListOverflow = { start: boolean; end: boolean };
export const NO_LIST_OVERFLOW: ListOverflow = { start: false, end: false };

/** How wide the fade is at an edge of the page list when it scrolls. */
export const LIST_EDGE_FADE = 24;

/**
 * Reads which ends of `list` hide content. RTL scrolls from 0 to negative in
 * every current engine, so the distance from the start is the magnitude.
 */
export function readListOverflow(list: HTMLElement, rtl: boolean): ListOverflow {
  const max = list.scrollWidth - list.clientWidth;
  if (max <= 1) return NO_LIST_OVERFLOW;
  const fromStart = rtl ? -list.scrollLeft : list.scrollLeft;
  return { start: fromStart > 1, end: fromStart < max - 1 };
}

/**
 * A mask that fades whichever physical edges have pages scrolled past them:
 * the list's scroll cue, since a page cut at the edge otherwise reads as a
 * broken button. The same shape as Stepper's.
 */
export function listEdgeMask({ start, end }: ListOverflow, rtl: boolean): string | undefined {
  if (!start && !end) return undefined;
  const left = rtl ? end : start;
  const right = rtl ? start : end;
  const fade = `${LIST_EDGE_FADE}px`;
  return `linear-gradient(to right, ${left ? LIST_EDGE_FLOOR : "#000"}, #000 ${left ? fade : "0px"}, #000 calc(100% - ${right ? fade : "0px"}), ${right ? LIST_EDGE_FLOOR : "#000"})`;
}

/**
 * How much of a page stays showing at the very edge of the fade. Faded to
 * nothing, a page cut at the edge vanished: "10" beside Next left a blank gap
 * that read as a missing page rather than one scrolled past. Dimmed, its
 * sliver stays visible as the cue.
 */
const LIST_EDGE_FLOOR = "rgb(0 0 0 / 0.3)";

/**
 * The geometry of the scrolling page list and one item in it, all logical
 * (measured from the inline start, so RTL reads the same as LTR): `max` is the
 * scroll range, `width` the list's visible width, `itemStart`/`itemEnd` the
 * item's edges in the scrolled content, and `at` a scroll offset.
 */
export type ListScrollGeometry = { max: number; width: number; itemStart: number; itemEnd: number; at: number };

/** Whether the item shows whole at scroll offset `at`, clear of the edge fades drawn there. */
function clearOfFade({ max, width, itemStart, itemEnd }: ListScrollGeometry, at: number): boolean {
  const lead = at > 1 ? LIST_EDGE_FADE : 0;
  const trail = at < max - 1 ? LIST_EDGE_FADE : 0;
  return itemStart >= at + lead - 0.5 && itemEnd <= at + width - trail + 0.5;
}

/**
 * Where to scroll the list to show the current page: centred on it, but
 * settled on an end when centring leaves only a few pixels hidden there (a
 * first page losing 2 px looked clipped, not scrolled), and never where the
 * current page sits cut or under a fade. Snapping always to the start when the
 * whole range was under the fade width left a last page at the far end hidden.
 * `at` is the centred offset.
 */
export function settleListScroll(geometry: ListScrollGeometry): number {
  const { max } = geometry;
  const range = Math.max(max, 0);
  const centred = Math.min(Math.max(geometry.at, 0), range);
  if (centred < LIST_EDGE_FADE && clearOfFade(geometry, 0)) return 0;
  if (range - centred < LIST_EDGE_FADE && clearOfFade(geometry, range)) return range;
  if (clearOfFade(geometry, centred)) return centred;
  if (clearOfFade(geometry, 0)) return 0;
  if (clearOfFade(geometry, range)) return range;
  return centred;
}

/**
 * The least scroll from `at` that brings an item (a focused page) out from
 * under the edge fades; `at` itself when it already shows. The browser's own
 * focus scroll stops as soon as any of it is in view, which left a focused
 * page, ring and all, under the fade.
 */
export function revealInList(geometry: ListScrollGeometry): number {
  const { max, width, itemStart, itemEnd, at } = geometry;
  if (clearOfFade(geometry, at)) return at;
  const range = Math.max(max, 0);
  const target = itemStart < at + LIST_EDGE_FADE ? itemStart - LIST_EDGE_FADE : itemEnd - width + LIST_EDGE_FADE;
  const next = Math.min(Math.max(target, 0), range);
  // Within the fade width of an end, go to the end, where no fade is drawn.
  if (next < LIST_EDGE_FADE && clearOfFade(geometry, 0)) return 0;
  if (range - next < LIST_EDGE_FADE && clearOfFade(geometry, range)) return range;
  return next;
}
