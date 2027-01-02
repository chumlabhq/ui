import type { DropdownClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_DROPDOWN_CLASSES: Required<DropdownClasses> = {
  root: "",
  control: "relative",
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start border rounded-cl-md transition-colors border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent cursor-pointer data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[placeholder]:text-cl-text-tertiary",
  value: "flex-1 text-start truncate",
  content:
    "flex flex-col rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
  // min-h-0: under a capped panel (a forced side with little room) the list
  // shrinks and scrolls rather than being clipped by the panel.
  list: "min-h-0 max-h-60 overflow-y-auto",
  item:
    "flex items-center justify-between px-3 py-2.5 cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-text hover:bg-cl-bg-hover first:rounded-t-cl-md last:rounded-b-cl-md data-[highlighted]:bg-cl-bg-hover",
  icon:
    "inline-flex w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  clearTrigger:
    "absolute end-8 top-1/2 -translate-y-1/2 inline-flex items-center justify-center p-2 pointer-coarse:size-11 rounded hover:bg-cl-bg-hover cursor-pointer text-cl-text-tertiary",
  empty:
    "px-3 py-4 text-sm text-center text-cl-text-tertiary",
  label:
    "block text-sm font-medium mb-1 text-cl-text-chrome",
  message: "text-sm mt-1 data-[invalid]:text-cl-error data-[valid]:text-cl-success",
  description: "text-xs mb-1 text-cl-text-tertiary",
  loading: "",
  loadingItem:
    "mx-2 my-1.5 h-4 rounded bg-cl-bg-skeleton animate-pulse",
};

/**
 * Added to the value slot while the clear button shows. The button is drawn
 * over the trigger's end, so without this a long label ran under the ×. It is
 * 44px wide on a touch screen, hence the larger room there.
 */
export const CLEARABLE_VALUE_SPACE = "pe-8 pointer-coarse:pe-11";

export const UNSTYLED_DROPDOWN_CLASSES: Required<DropdownClasses> =
  structuralOnly(DEFAULT_DROPDOWN_CLASSES);
