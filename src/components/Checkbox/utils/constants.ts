import type { CheckboxSize, CheckboxShape, CheckboxClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const SIZE_MAP: Record<Exclude<CheckboxSize, number>, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export const ICON_SIZE_MAP: Record<Exclude<CheckboxSize, number>, number> = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 18,
  xl: 24,
};

export const SHAPE_CLASS_MAP: Record<CheckboxShape, string> = {
  square: "rounded-none",
  rounded: "rounded",
  circle: "rounded-full",
};

export const DEFAULT_CHECKBOX_CLASSES: Required<CheckboxClasses> = {
  // Loading dims only the label, not the root: the input stays focusable
  // while loading, and a 50% root faded its focus ring and spinner to about
  // 2.5:1 in dark. No `pointer-events-none` either — it let the pointer fall
  // through to the page, so the label's `cursor: progress` never showed;
  // `handleChange` already ignores a click while loading.
  //
  // Not the description either. It was `group` that dimmed, and 70% of the
  // 12px tertiary description measured 2.86:1 in light and 3.05:1 in dark —
  // and the description is where a consumer writes "Saving…", the status the
  // user is waiting to read. The label is `text-cl-text`, which keeps well
  // over 4.5:1 at 70%.
  root: "data-[disabled]:opacity-50",
  group: "flex flex-col",
  label: "text-sm font-medium text-cl-text data-[loading]:opacity-70",
  description: "text-xs text-cl-text-tertiary",
  // The checked, indeterminate, error and success fills are NOT here. They were
  // — as `data-[state=checked]:bg-cl-accent` and friends — and a consumer's
  // `classes={{ control: "bg-green-500" }}` lost to them: a plain `bg-*` and a
  // variant `bg-*` are different tailwind-merge groups, so both survived the
  // merge and the variant won at paint time. Measured on the checked fixture,
  // the consumer's class present in the DOM and the box still rgb(91,155,255).
  // The demo page's own "Green theme" and "Pink theme" rendered one blue box
  // each, which is how it was found. They are resolved in `CHECKBOX_STATE_CLASSES`
  // and merged ahead of the consumer's classes instead; `data-state` stays on
  // the element, as the hook ADR 002 specified.
  //
  // `bg-cl-bg-input` is the resting fill — white in light, a 4% wash in dark —
  // which is the single token that does what `bg-white dark:bg-cl-bg-elevated`
  // used to, without a seventh `dark:` variant.
  control:
    "shrink-0 inline-flex items-center justify-center border-2 transition-colors cursor-pointer bg-cl-bg-input border-cl-border-input data-[readonly]:border-dashed data-[disabled]:cursor-not-allowed has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-cl-accent has-[:focus-visible]:ring-offset-cl-bg",
  itemIndicator: "",
  // `ms-[var(--cl-checkbox-indent)]` starts the message under the label text
  // rather than under the box; the root sets the variable to box + gap only
  // when there is a label, so a bare box keeps its message flush. `text-xs
  // mt-1` matches the description, which was 12px beside a 14px message.
  message:
    "text-xs mt-1 ms-[var(--cl-checkbox-indent,0px)] data-[invalid]:text-cl-error data-[valid]:text-cl-success",
};

/**
 * What each state paints, applied as plain utilities so a consumer's own
 * `classes.control` replaces them rather than sitting beside them.
 *
 * `success` is new: the message went green and the box stayed accent, so a
 * validated field disagreed with itself. An empty box in either state colours
 * only its border; a filled one fills in the state's colour.
 */
export const CHECKBOX_STATE_CLASSES = {
  filled: "bg-cl-accent border-cl-border-input-focus text-cl-on-accent",
  filledSuccess: "bg-cl-success border-cl-success text-cl-on-accent",
  /**
   * A checked box in an error state fills in the error colour, as a checked
   * RadioButton does. It painted an accent fill inside an error border, so the
   * box read as a normal selection with a thin red edge.
   */
  filledError: "bg-cl-error border-cl-error text-cl-on-error",
  success: "border-cl-success",
  error: "border-cl-error",
  /**
   * Hover feedback for an empty, neutral, interactive box — hovering the box
   * OR its label text (the label is `group/checkbox`). Only in this state, so
   * it never repaints a filled, error or success border.
   */
  idle: "group-hover/checkbox:border-cl-border-input-hover",
} as const;

/**
 * Brings a labelled row to 44px on a touch screen, the iOS HIG target, where it
 * measured 20px — the same as RadioButton's root. On the label, so the padding
 * is part of what a tap toggles. Only with text: a bare box keeps its 24px
 * input hit area (Table grows its own selection boxes), and `unstyled` drops
 * it, as padding is decoration under ADR 001.
 */
export const CHECKBOX_TOUCH_ROW_CLASS = "pointer-coarse:py-3";

/** The spinner drawn in the box while `loading`. */
export const CHECKBOX_SPINNER_CLASS = "animate-spin";

export const UNSTYLED_CHECKBOX_CLASSES: Required<CheckboxClasses> =
  structuralOnly(DEFAULT_CHECKBOX_CLASSES);
