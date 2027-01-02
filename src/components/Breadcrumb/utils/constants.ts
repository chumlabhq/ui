import type { BreadcrumbClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

// `item` carries its own inert-state guards: `hover:` has no disabled or
// current-page condition, so the disabled crumb lit up to full colour and the
// current page took the hover fill as if it could be pressed.
//
// The `pointer-coarse:after:` box widens a 28px crumb to a 44px touch target
// without moving a pixel of the layout; the ellipsis does the same from 40px.
// That box reaches 8px above and below the crumb, so the list's row gap is
// 16px on a coarse pointer: at the 4px default, a wrapped trail's second-row
// box painted over the bottom of the first row's crumbs, and a tap on a
// crumb's lower edge opened the crumb beneath it. A single-row trail is
// unchanged. A consumer's plain `gap-*` on `list` replaces this (mergeSlot),
// so a consumer that overrides the gap and wraps should add its own
// `pointer-coarse:gap-y-4`.
export const DEFAULT_BREADCRUMB_CLASSES: Required<BreadcrumbClasses> = {
  root: "",
  list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
  item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border-0 text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-1 focus-visible:ring-offset-cl-bg data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2",
  link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-1 focus-visible:ring-offset-cl-bg data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default",
  separator: "text-cl-text-tertiary dark:text-cl-text-secondary",
  itemIcon: "shrink-0",
  ellipsis: "",
  ellipsisTrigger: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-0.5 flex items-center justify-center w-10 h-10 rounded-cl-md transition-colors cursor-pointer bg-cl-bg-hover hover:bg-cl-bg-item-hover text-cl-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-1 focus-visible:ring-offset-cl-bg",
  // `flex flex-col` so the menu items stack vertically even when each item
  // is wrapped in a Tooltip (Tooltip's default `triggerDisplay: "inline-flex"`
  // would otherwise lay them out in a row).
  content: "flex flex-col min-w-40 rounded-cl-md shadow-lg py-1 bg-cl-bg-panel border border-cl-border",
  // first:/last: variants so the hover bg respects the dropdown's
  // rounded corners on the top and bottom items.
  collapsedItem: "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer w-full text-start data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed bg-transparent border-0 text-cl-text hover:bg-cl-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent first:rounded-t-cl-md last:rounded-b-cl-md",
};

export const UNSTYLED_BREADCRUMB_CLASSES: Required<BreadcrumbClasses> =
  structuralOnly(DEFAULT_BREADCRUMB_CLASSES);

/**
 * Keeps the focus ring of a tooltip-wrapped crumb inside the wrapper.
 *
 * Tooltip's trigger wrapper is `truncate`, so `overflow: hidden`, and the
 * crumb's ring (1px offset + 2px ring, drawn outside the crumb) was clipped to a
 * few corner pixels. The padding gives the ring room inside the clip and the
 * negative margin takes the room back out of the layout. The ring classes are
 * for the wrapper itself: around a current-page crumb it is the tab stop, and it
 * showed the browser's default outline instead of the library's ring.
 */
export const BREADCRUMB_TOOLTIP_WRAPPER = "p-1 -m-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-1 focus-visible:ring-offset-cl-bg";
