import type { TabPanelClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_TABPANEL_CLASSES: Required<TabPanelClasses> = {
  root: "w-full",
  // `data-overflow` (set by TabPanel) fades the edge a scrolled row continues
  // past, in the reading direction — the only sign it scrolls under overlay
  // scrollbars. The fade is 4rem, twice the widest gap (`sm:gap-8`, 2rem).
  // At 1.5rem, the same as the phone gap, a gap could land exactly on the clip
  // edge: the last whole tab ended before the fade and the next one sat
  // entirely inside its transparent end, so a row at 360px showed four clean
  // tabs and hid the fifth with no cue at all. 4rem always puts at least 2rem
  // of some label inside the fade, and the fade drops to 20% by its midpoint,
  // so that label visibly dissolves into the edge instead of dimming slightly.
  // `scroll-px-16` matches it: a tab that focus or arrowing scrolls into view
  // stops clear of the fade instead of half-faded at the edge.
  list:
    "flex items-center gap-6 sm:gap-8 overflow-x-auto scroll-px-16 border-b border-cl-border data-[overflow=end]:[mask-image:linear-gradient(to_right,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)] data-[overflow=start]:[mask-image:linear-gradient(to_left,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)] rtl:data-[overflow=end]:[mask-image:linear-gradient(to_left,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)] rtl:data-[overflow=start]:[mask-image:linear-gradient(to_right,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)] data-[overflow=both]:[mask-image:linear-gradient(to_right,transparent,#0003_2rem,#000_4rem,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)]",
  // `inline-flex items-center gap-2`, without which `iconPosition` has never
  // worked in either direction. The icon and the label are sibling spans in a
  // button with no layout, so they stacked: measured at the same x, 21px apart
  // vertically. `left` and `right` changed the DOM order and nothing else.
  // The active/inactive/disabled colours, folded onto `item` as `data-state`
  // variants. 6dd1925 deleted `tabActive`, `tabInactive` and `tabDisabled` and
  // applied none of them, so an active tab and an inactive one painted the same
  // colour — the only thing distinguishing them was the indicator bar.
  // The focus ring is inset: the list scrolls (`overflow-x-auto` computes
  // overflow-y to auto too) and the tabs sit flush with its edges, so an
  // outside ring or the browser outline lost its top and bottom to the clip.
  // `min-h-11` keeps the tab 44px tall (touch target); at `text-xs` below
  // `sm` it measured 35px.
  item:
    "relative shrink-0 inline-flex items-center gap-2 min-h-11 px-1 py-2.5 sm:py-3 text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
  itemText: "",
  itemIcon: "",
  count: "px-2 py-0.5 text-xs font-semibold rounded-full bg-cl-accent-bg text-cl-accent-hover",
  indicator:
    "absolute bottom-0 start-0 end-0 h-0.5 bg-cl-accent",
  content: "p-4",
};

export const UNSTYLED_TABPANEL_CLASSES: Required<TabPanelClasses> =
  structuralOnly(DEFAULT_TABPANEL_CLASSES);
