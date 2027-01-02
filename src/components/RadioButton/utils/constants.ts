import type { RadioButtonSize, RadioButtonClasses, RadioGroupClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const SIZE_MAP: Record<Exclude<RadioButtonSize, number>, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
};

export const ICON_SIZE_MAP: Record<Exclude<RadioButtonSize, number>, number> = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
};

export const DEFAULT_RADIO_CLASSES: Required<RadioButtonClasses> = {
  // `w-fit max-w-full`: a block-level flex label stretched across its
  // container, so a click ~1000px right of "Pro" selected it (Checkbox's label
  // already had this). `pointer-coarse:py-3` brings a touch row to 44px, the
  // iOS HIG target, where it measured 20px. `group/radio` lets hovering the text
  // light the circle's border (RADIO_IDLE_CLASS).
  root: "group/radio flex w-fit max-w-full items-start gap-2 pointer-coarse:py-3 cursor-pointer data-[disabled]:opacity-50 data-[loading]:opacity-50",
  label: "text-sm font-medium text-cl-text",
  description: "text-xs text-cl-text-tertiary",
  // Checked fill on `data-state`, matching Checkbox. `checked`/`unchecked` were
  // deleted in 6dd1925 without even a migration-table row, and nothing replaced
  // them: a selected radio painted a transparent circle with a white dot.
  // The state borders repeat under `data-[state=checked]`: at equal
  // specificity the checked accent border sorts after `data-[error]`, so a
  // checked radio in an error group drew a red fill inside a blue ring.
  control:
    "shrink-0 flex items-center justify-center rounded-full border-2 bg-cl-bg-input border-cl-border-input transition-colors data-[state=checked]:bg-cl-accent data-[state=checked]:border-cl-border-input-focus data-[state=checked]:text-cl-on-accent data-[error]:border-cl-error data-[valid]:border-cl-success data-[state=checked]:data-[error]:bg-cl-error data-[state=checked]:data-[valid]:bg-cl-success data-[state=checked]:data-[error]:border-cl-error data-[state=checked]:data-[valid]:border-cl-success has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-cl-accent has-[:focus-visible]:ring-offset-cl-bg",
  itemIndicator: "",
};

/**
 * A radio with no label or description (an icon-only picker, a size swatch):
 * `pointer-coarse:py-3` on the root grows only its height, so a 14px circle
 * left a 14x38 touch target — under WCAG 2.5.8's 24px width and the 44px the
 * library aims for. On touch it is at least 44x44, the circle centred in it.
 * Folded in before the consumer's `root` so their classes still win.
 */
export const RADIO_BARE_TOUCH_CLASS =
  "pointer-coarse:min-w-11 pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center";

/**
 * Hover feedback for an empty, neutral, interactive circle — hovering the
 * circle OR its label (the root is `group/radio`). Applied only in that state,
 * so it never repaints a checked, error or success border; matches Checkbox's
 * `CHECKBOX_STATE_CLASSES.idle`.
 */
export const RADIO_IDLE_CLASS = "group-hover/radio:border-cl-border-input-hover";

export const UNSTYLED_RADIO_CLASSES: Required<RadioButtonClasses> =
  structuralOnly(DEFAULT_RADIO_CLASSES);

export const DEFAULT_RADIO_GROUP_CLASSES: Required<RadioGroupClasses> = {
  root: "",
  label: "text-sm font-medium mb-2 block text-cl-text",
  // `block`: rendered as a <span>, so `mb-3` did nothing and the description
  // sat 3px above the first option — reading as part of it, not the group.
  description: "text-xs text-cl-text-tertiary mb-3 block",
  message: "text-xs data-[invalid]:text-cl-error mt-2 data-[valid]:text-cl-success",
};

/**
 * A loading group puts its spinner on the label's line: the row that holds the
 * two, and the nudge that centres the 16px ring on the label's 20px line.
 * `unstyled` keeps the row and drops the gap and the nudge.
 */
export const RADIO_GROUP_LOADING_ROW_CLASS = "flex items-start gap-2";
export const UNSTYLED_RADIO_GROUP_LOADING_ROW_CLASS = "flex items-start";
export const RADIO_GROUP_LOADER_CLASS = "mt-0.5";

export const UNSTYLED_RADIO_GROUP_CLASSES: Required<RadioGroupClasses> =
  structuralOnly(DEFAULT_RADIO_GROUP_CLASSES);
