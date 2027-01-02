import type { TimePickerClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_TIMEPICKER_CLASSES: Required<TimePickerClasses> = {
  root: "inline-flex flex-col gap-1 max-w-full text-cl-text",
  /** `data-[disabled]`: a disabled field dims its label with its trigger, so it does not read half-enabled. */
  label:
    "block text-sm font-medium mb-1 text-cl-text-chrome data-[disabled]:opacity-50",
  control: "relative data-[loading]:opacity-50 data-[loading]:pointer-events-none",
  trigger:
    "flex items-center gap-2 w-56 max-w-full px-3 py-2 border rounded-cl-md transition-colors border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent data-[error]:focus-within:ring-cl-error cursor-pointer data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success",
  /** `rtl:text-right`: the input is `dir="ltr"` so a time reads in order, and still sits at the start of a right-to-left field. */
  input:
    "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text rtl:text-right",
  icon:
    "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
  /** `p-1 -m-1`: a 24px target (WCAG 2.5.8) around the 16px icon, without moving the field's layout. */
  clearTrigger:
    "shrink-0 p-1 -m-1 rounded-cl-sm cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary dark:hover:text-cl-text outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  content:
    "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border",
  list: "max-h-60 overflow-y-auto",
  item:
    "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  empty:
    "px-3 py-4 text-sm text-center text-cl-text-tertiary",
  message: "text-sm mt-1 data-[invalid]:text-cl-error data-[valid]:text-cl-success",
  description: "text-xs mb-1 text-cl-text-tertiary",
  clockContent:
    "p-3 sm:p-4 border rounded-cl-lg shadow-lg bg-cl-bg-panel border-cl-border",
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours:
    "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  clockMinutes:
    "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  clockSeparator:
    "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
  /**
   * You pick an hour by clicking the face, so the face says so.
   * `max-*-[calc(100dvh-10.5rem)]`: on a viewport too short for the whole clock
   * (a landscape phone), the face shrinks, staying round, so OK stays in view.
   */
  clockFace:
    "relative w-44 h-44 sm:w-52 sm:h-52 max-w-[calc(100dvh-10.5rem)] max-h-[calc(100dvh-10.5rem)] mx-auto rounded-full bg-cl-bg-hover cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-accent",
  /** Large enough to sit behind the selected number, which turns `on-accent` over it. */
  clockHandDot:
    "w-7 h-7 rounded-full bg-cl-accent",
  clockNumber:
    "absolute font-medium cursor-pointer select-none transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed hover:text-cl-text text-xs text-cl-text-tertiary data-[selected]:text-cl-on-accent data-[selected]:hover:text-cl-on-accent",
  clockCenter: "fill-cl-accent",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  /**
   * The dialog's buttons take the accent ring the field and the dial take, not
   * the browser's outline. OK's is offset from its accent fill, which an
   * accent ring touching it would not show against. `pointer-coarse:min-h-11`:
   * a 44px touch target on a phone.
   */
  cancelTrigger:
    "px-3 py-2 pointer-coarse:min-h-11 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-item-hover cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  confirmTrigger:
    "px-3 py-2 pointer-coarse:min-h-11 min-w-11 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg-panel",
  row: "flex flex-col gap-1 ms-3",
  /**
   * `min-h-6`: a 24px target (WCAG 2.5.8) without the spacing exception.
   * On a touch screen each reaches 8px further out, AM up and PM down, where
   * nothing else is to be pressed.
   */
  periodTrigger:
    "relative min-h-6 min-w-11 px-2 py-1 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:first:after:-top-2 pointer-coarse:first:after:bottom-0 pointer-coarse:last:after:top-0 pointer-coarse:last:after:-bottom-2 outline-none focus-visible:ring-2 focus-visible:ring-cl-accent text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-item-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
};

/** The spinner drawn in the icon slot while `loading`. Dropped under `unstyled` and for a reduced-motion reader. */
export const TIMEPICKER_SPINNER_CLASS = "animate-spin";

export const UNSTYLED_TIMEPICKER_CLASSES: Required<TimePickerClasses> =
  structuralOnly(DEFAULT_TIMEPICKER_CLASSES);
