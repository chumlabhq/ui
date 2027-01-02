import type { MultiSelectSearchableDropdownClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

/**
 * Lays a status line (loading, empty, error) out by its own text's direction,
 * so a message in the other script keeps its punctuation at the right end.
 */
export const MSSD_PLAINTEXT_BIDI = "[unicode-bidi:plaintext]";

/**
 * The error and success message, laid out by its own text's direction, so in
 * an RTL page an English `Pick at least one.` no longer reads `.Pick at least
 * one`. `plaintext` alone would also move an English line to the far edge of
 * an RTL field; `match-parent` resolves `start` against the field instead.
 * Chromium and WebKit parse only the `-webkit-` value, Firefox only the plain
 * one, so the prefixed class (MSSD_TEXT_ALIGN_PREFIXED) is applied outside the
 * merge, as Input does, because tailwind-merge would keep only one of the two.
 * Both sit outside the `message` slot, as MSSD_PLAINTEXT_BIDI does, and are
 * dropped under `unstyled`, which treats them as presentation.
 * Not a <bdi>: the live region has to hold the message text itself.
 */
export const MSSD_MESSAGE_DIRECTION = "[unicode-bidi:plaintext] [text-align:match-parent]";
export const MSSD_TEXT_ALIGN_PREFIXED = "[text-align:-webkit-match-parent]";

export const DEFAULT_MULTISELECTSEARCHABLEDROPDOWN_CLASSES: Required<MultiSelectSearchableDropdownClasses> =
  {
    root: "",
    control: "relative",
    trigger:
      "flex items-center justify-between gap-2 w-full px-3 py-2 text-start border rounded-cl-md transition-colors min-h-[42px] border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent cursor-pointer data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[placeholder]:text-cl-text-tertiary",
    value:
      "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
    content:
      "flex flex-col rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
    // min-h-0: under a capped popup (a forced side with little room) the list
    // shrinks and scrolls rather than being clipped by the popup.
    // overscroll-contain: a wheel or swipe past the list's end stays in the
    // list rather than scrolling the page behind it.
    list: "min-h-0 max-h-60 overflow-y-auto overscroll-contain",
    item:
      "flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-text first:rounded-t-cl-md last:rounded-b-cl-md data-[highlighted]:bg-cl-bg-hover",
    icon:
      "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
    itemControl:
      "w-4 h-4 shrink-0 border rounded flex items-center justify-center border-cl-border-input",
    itemIndicator: "w-full h-full",
    chip:
      "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-bg text-cl-accent-hover",
    chipRemoveTrigger:
      "relative inline-flex items-center justify-center min-w-6 min-h-6 -my-1 -me-1 shrink-0 cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2 hover:bg-cl-accent-bg-hover rounded-cl-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
    empty:
      "px-3 py-4 text-sm text-center text-cl-text-tertiary data-[error]:text-cl-error",
    // Over the trigger, beside the chevron, as SearchableDropdown's is. In
    // flow it fell under the field, on a line of its own. Its vertical
    // centring is MSSD_CLEAR_TRIGGER_CENTER, added on top of this slot.
    clearTrigger:
      "absolute end-8 inline-flex items-center justify-center min-w-6 min-h-6 pointer-coarse:size-11 shrink-0 rounded cursor-pointer text-cl-text-tertiary hover:bg-cl-bg-hover hover:text-cl-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent",
    loading:
      "px-3 py-4 text-sm text-center text-cl-text-tertiary",
    loadingItem:
      "mx-2 my-1.5 h-4 rounded bg-cl-bg-skeleton animate-pulse",
    label:
      "block text-sm font-medium mb-1 text-cl-text-chrome",
    message: "text-sm mt-1 data-[invalid]:text-cl-error data-[valid]:text-cl-success",
    description: "text-xs mb-1 text-cl-text-tertiary",
    searchControl:
      "flex items-center gap-2 shrink-0 px-3 py-2 border-b border-cl-border bg-cl-bg-recessed focus-within:shadow-[inset_0_-2px_0_0_var(--cl-accent)]",
    searchInput:
      "flex-1 min-w-0 bg-transparent focus:outline-none text-cl-text placeholder:text-cl-text-tertiary rtl:text-right",
    searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
    count:
      "inline-flex items-center px-2 py-0.5 text-xs rounded-cl-md shrink-0 bg-cl-bg-item-hover text-cl-text-secondary",
  };

export const UNSTYLED_MULTISELECTSEARCHABLEDROPDOWN_CLASSES: Required<MultiSelectSearchableDropdownClasses> =
  structuralOnly(DEFAULT_MULTISELECTSEARCHABLEDROPDOWN_CLASSES);

/**
 * Centres the clear button on the trigger's height. Outside the class slot
 * because `unstyled` kept `top-1/2` but stripped the negative translate, which
 * left the button half its height low (and hanging off a coarse-pointer field).
 */
export const MSSD_CLEAR_TRIGGER_CENTER = "top-1/2 -translate-y-1/2";

/** Keeps chips and text clear of the clear button that sits over the trigger. */
export const MSSD_CLEARABLE_VALUE_SPACE = "pe-8 pointer-coarse:pe-11";

/**
 * The room, in px, a forced `dropdownSide` needs for the search row and about
 * three options. Opening with less scrolls the page to make it.
 */
export const FORCED_SIDE_MIN_ROOM = 160;
