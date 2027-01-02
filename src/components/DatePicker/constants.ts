import type { DatePickerClasses } from "./utils/types.js";
import { structuralOnly } from "../../utils/classLayers.js";

export const DEFAULT_DATEPICKER_CLASSES: Required<DatePickerClasses> = {
  root: "",
  trigger: "flex items-center gap-2 w-full px-3 py-2.5 border border-cl-border-input rounded-cl-md bg-cl-bg-panel hover:border-cl-border-input-hover focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent cursor-pointer transition-all text-sm text-cl-text data-[loading]:opacity-50 data-[loading]:pointer-events-none data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[placeholder]:text-cl-text-tertiary",
  input: "flex-1 text-start truncate",
  triggerActions: "flex items-center gap-1",
  icon: "w-5 h-5 shrink-0 text-cl-text-tertiary",
  // On a touch screen the 32px button answers a 44px press: the box stays, so
  // the field keeps its height, and the press area around it is an ::after.
  clearTrigger: "absolute end-1.5 top-1/2 -translate-y-1/2 p-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 rounded-full hover:bg-cl-bg-hover text-cl-text-tertiary hover:text-cl-text-secondary transition-colors shrink-0 cursor-pointer",
  label: "block text-sm font-medium text-cl-text-chrome mb-1.5",
  message: "text-sm data-[invalid]:text-cl-error mt-1.5 data-[valid]:text-cl-success",
  description: "text-xs text-cl-text-tertiary mb-1.5",
  content: "bg-cl-bg-panel border border-cl-border rounded-cl-lg shadow-xl p-1.5 sm:p-4",
  header: "flex items-center justify-between mb-4",
  row: "flex flex-wrap items-center justify-center gap-1 min-w-0",
  // A touch screen gets 28px arrows with a 44px-tall press area. Not 44px
  // wide: four arrows and the month and year have to share a phone's header,
  // and « and ‹ sit side by side, so a wider press area would take taps meant
  // for its neighbour.
  navTrigger: "relative p-1 sm:p-1.5 pointer-coarse:p-1.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2 rounded-cl-md hover:bg-cl-bg-hover transition-colors text-cl-text-chrome-quiet hover:text-cl-text cursor-pointer data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-chrome-quiet",
  listRow: "flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-center md:gap-6",
  list: "not-first:border-t not-first:border-cl-border not-first:pt-4 md:not-first:border-t-0 md:not-first:pt-0 md:not-first:border-s md:not-first:ps-6",
  listHeader: "grid grid-cols-7 mb-2",
  weekday: "text-xs font-semibold text-cl-text-tertiary text-center py-2 uppercase tracking-wide",
  item: "relative w-8 h-8 sm:w-10 sm:h-10 pointer-coarse:w-10 pointer-coarse:h-10 flex items-center justify-center text-sm font-medium rounded-full cursor-pointer transition-all data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:line-through data-[disabled]:data-[today]:[text-decoration-line:underline_line-through] text-cl-text hover:bg-cl-bg-hover focus:outline-none not-in-data-[pointer-opened]:focus-visible:ring-2 focus-visible:ring-cl-accent not-in-data-[pointer-opened]:focus-visible:ring-offset-1 focus-visible:ring-offset-cl-bg data-[outside]:text-cl-text-tertiary data-[range=middle]:rounded-none [&[data-range]:not([data-range=end]:not([data-selected])):has(+[data-range]:not([data-range=end]:not([data-selected])))]:rounded-e-none [[data-range]:not([data-range=end]:not([data-selected]))+&[data-range]:not([data-range=end]:not([data-selected]))]:rounded-s-none data-[range=middle]:bg-cl-accent-bg data-[range=middle]:hover:bg-cl-accent-bg-hover data-[range=middle]:text-cl-accent data-[range=end]:not-data-[selected]:ring-2 data-[range=end]:not-data-[selected]:ring-inset data-[range=end]:not-data-[selected]:ring-cl-accent data-[range=end]:not-data-[selected]:text-cl-accent data-[selected]:bg-cl-accent data-[selected]:text-cl-on-accent data-[selected]:hover:bg-cl-accent-hover data-[today]:underline data-[today]:decoration-2 data-[today]:underline-offset-4",
  // 20px on a phone: 24px, beside seven 40px touch-size days and the padding,
  // made the panel 2px wider than a phone-width field.
  weekNumber: "w-5 sm:w-8 text-xs text-cl-text-tertiary flex items-center justify-center",
  presetGroup: "flex flex-wrap gap-2 pb-4 mb-4 border-b border-cl-border",
  // 36px on a touch screen, with a press area reaching halfway into the 8px
  // gap on either side: 44px, and no overlap with the row below.
  presetTrigger: "relative px-3 py-1.5 pointer-coarse:min-h-9 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1 text-xs font-semibold rounded-full bg-cl-bg-hover text-cl-text-chrome hover:bg-cl-bg-item-hover transition-all cursor-pointer data-[active]:bg-cl-accent data-[active]:text-cl-on-accent data-[active]:hover:bg-cl-accent-hover",
  footer: "flex justify-center pt-4 mt-4 border-t border-cl-border",
  todayTrigger: "flex items-center gap-2 px-4 py-2 text-sm font-semibold text-cl-accent hover:bg-cl-accent-bg-hover hover:text-cl-accent-hover rounded-cl-md transition-all cursor-pointer",
  markerIndicator: "w-1 h-1 rounded-full bg-cl-accent absolute bottom-1 left-1/2 -translate-x-1/2",
  // Each entry is an inline block, so a line breaks between entries (at the
  // separators) and never inside one unless that entry alone is too long.
  markerList: "w-0 min-w-full mt-2 text-xs text-start text-cl-text-secondary [&>[data-marker-entry]]:inline-block",
  // The month and year buttons are 32px tall; on a touch screen an ::after
  // makes the press area 44px without making the header taller.
  // Same defect as Slider's value tooltip: white text on the panel token, which
  // is white in the light theme.
  monthSelect: "relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 flex items-center gap-1 px-1 sm:px-2 py-1.5 text-sm font-semibold bg-transparent border-0 cursor-pointer text-cl-text hover:bg-cl-bg-hover rounded-cl-md transition-colors",
  yearSelect: "relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 flex items-center gap-1 px-1 sm:px-2 py-1.5 text-sm font-semibold bg-transparent border-0 cursor-pointer text-cl-text hover:bg-cl-bg-hover rounded-cl-md transition-colors",
  subContent: "absolute z-[60] mt-1 max-h-60 overflow-auto rounded-cl-md bg-cl-bg-panel shadow-lg border border-cl-border py-1 min-w-[120px] sm:min-w-[140px]",
  subItem: "flex items-center justify-between w-full px-3 py-2 text-sm text-start text-cl-text hover:bg-cl-bg-hover cursor-pointer",
};

export const UNSTYLED_DATEPICKER_CLASSES: Required<DatePickerClasses> =
  structuralOnly(DEFAULT_DATEPICKER_CLASSES);
