import type { SearchableDropdownClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_SEARCHABLEDROPDOWN_CLASSES: Required<SearchableDropdownClasses> =
  {
    root: "",
    control: "relative",
    trigger:
      "flex items-center justify-between gap-2 w-full px-3 py-2 pointer-coarse:min-h-11 text-start border rounded-cl-md transition-colors border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent cursor-pointer data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[placeholder]:text-cl-text-tertiary",
    value: "flex-1 truncate",
    content:
      "flex flex-col min-w-[var(--cl-anchor-width)] rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
    // 6.5 rows: a cap of whole rows ended cleanly under the sixth option, and
    // with overlay scrollbars nothing said more followed. 40 px rows, and the
    // item's 44 px touch rows under a coarse pointer — 16.25rem held 5.9 of
    // those, and the seventh showed 4 px.
    list:
      "min-h-0 max-h-[16.25rem] pointer-coarse:max-h-[17.875rem] overflow-y-auto",
    // The highlight also draws a 2 px accent bar at the row's start (a
    // pseudo-element, so a consumer's highlighted background still wins): the
    // hover tint alone was 1.09:1 on a light panel (1.2:1 dark), the only sign
    // of which option the arrow keys were on.
    item:
      "flex items-center justify-between px-3 py-2 pointer-coarse:min-h-11 cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-text hover:bg-cl-bg-hover first:rounded-t-cl-md last:rounded-b-cl-md data-[highlighted]:bg-cl-bg-hover relative before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:bg-cl-accent before:opacity-0 data-[highlighted]:before:opacity-100 data-[separator-before]:border-t data-[separator-before]:border-cl-border",
    icon:
      "inline-flex w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
    itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
    // The ring inside the box: the button sits 4 px from the chevron, and the
    // browser's own outline, drawn outside, met it.
    clearTrigger:
      "absolute end-8 top-1/2 -translate-y-1/2 inline-flex items-center justify-center p-2 pointer-coarse:size-11 rounded hover:bg-cl-bg-hover cursor-pointer text-cl-text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent",
    empty:
      "px-3 py-4 text-sm text-center text-cl-text-tertiary data-[error]:text-cl-error",
    label:
      "block text-sm font-medium mb-1 text-cl-text-chrome",
    message: "text-sm mt-1 data-[invalid]:text-cl-error data-[valid]:text-cl-success",
    description: "text-xs mb-1 text-cl-text-tertiary",
    searchControl:
      "shrink-0 flex items-center gap-2 px-3 py-2 border-b border-cl-border bg-cl-bg-recessed focus-within:shadow-[inset_0_-2px_0_0_var(--cl-accent)]",
    // Physical right in an RTL page (MultiSelectSearchableDropdown's rule): the
    // field takes its direction from what is typed, so `text-start` put a
    // Latin "Search..." at the far left of an RTL panel, 100-880 px from the
    // search icon at its start. `text-align: match-parent` would say it
    // logically, and Chromium does not support it.
    //
    // `w-0` with `flex-1`: the field still fills the row, but its intrinsic
    // width no longer counts toward the panel's. WebKit sized the panel by it,
    // 264 px under a 256 px trigger, past the trigger's end edge.
    searchInput:
      "flex-1 w-0 min-w-0 bg-transparent focus:outline-none text-cl-text placeholder:text-cl-text-tertiary rtl:text-right",
    searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
    loading: "",
    loadingItem:
      "mx-2 my-1.5 h-4 rounded bg-cl-bg-skeleton animate-pulse",
  };

export const UNSTYLED_SEARCHABLEDROPDOWN_CLASSES: Required<SearchableDropdownClasses> =
  structuralOnly(DEFAULT_SEARCHABLEDROPDOWN_CLASSES);

/** Room at the value's end for the clear button drawn over the trigger (Dropdown's rule). */
export const CLEARABLE_VALUE_SPACE = "pe-8 pointer-coarse:pe-11";

/** The trigger's width, set on the panel for the `content` slot's `min-w-*`. */
export const ANCHOR_WIDTH_VAR = "--cl-anchor-width";
