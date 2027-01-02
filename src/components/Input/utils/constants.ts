import type { InputClasses, InputSize } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

/**
 * What `size` paints. It painted nothing until v1: the prop emitted `data-size`
 * and the schema called that a decision, so sm, md and lg rendered identically
 * — the same hole Button carried, in the same words, in three places.
 *
 * The scale is Button's: a 28, 40 and 52px CONTENT box, which a bordered field
 * renders at 30, 42 and 54 once its 1px border is counted on each side. `md` is
 * the field exactly as it was — `px-3.5 py-2.5` with a `text-sm` control — so
 * nothing moves for anyone who never passed the prop, and 42 is what it has
 * always measured. Horizontal padding steps 12/14/20 around today's 14; type
 * steps 12/14/16, which is Accordion's scale and Button's.
 *
 * The VERTICAL padding sits on the input, not on the control around it. Both
 * render the same height, but only one of them is a pointer target: with the
 * padding on the control, `sm` gave a 16px-tall `<input>` inside a 30px box,
 * and a click in that padding lands on the wrapper, not the field.
 * `e2e/target-size.spec.ts` failed it at 1206x16 against a 24px floor — the
 * gate caught it before the scale shipped. Inside, the target is the whole
 * inner box: 28, 40 and 52.
 *
 * Plain utilities, never `min-h-*`: height here is padding plus line-height so
 * that every token is in the same tailwind-merge group as the utility a
 * consumer would reach for, and theirs REPLACES it. A `min-h-10` would sit in a
 * different group from their `h-12`, survive the merge and win — which is the
 * `border-none` defect one layer up.
 */
export const INPUT_SIZE_CLASSES: Record<InputSize, { control: string; input: string; prefix: string; suffix: string }> = {
  sm: { control: "px-3", input: "py-1.5 text-xs pointer-coarse:text-base/4", prefix: "text-xs", suffix: "text-xs" },
  md: { control: "px-3.5", input: "py-2.5 text-sm pointer-coarse:text-base/5", prefix: "text-sm", suffix: "text-sm" },
  lg: { control: "px-5", input: "py-3.5 text-base", prefix: "text-base", suffix: "text-base" },
};

/*
 * `pointer-coarse:text-base` on sm and md: iOS Safari zooms the page when a
 * focused field's text is under 16px, so on a touch screen the control's type
 * is 16px. The line-height is pinned to the size's own (`/5` is text-sm's 20px,
 * `/4` text-xs's 16px). Measured 2027-01-02 on a coarse pointer: md holds 42
 * in Chromium and is 43 in WebKit, and sm is 35 in both, because an input's
 * content box does not shrink below the font's own line (about 21px at 16px).
 * Taller on touch is the better side to err on. A consumer's plain `text-*` in
 * `classes.input` replaces this with the rest of the group.
 *
 * `[unicode-bidi:plaintext]` on prefix and suffix: each takes its direction from
 * its own first strong character, so in RTL `https://` and `.com` stay in that
 * order instead of reordering to `//:https` and `com.`, and an Arabic addon
 * still reads right to left.
 *
 * `[&>button]` styles the in-field buttons FieldWrapper renders (clear, a
 * clickable start/end icon such as the password toggle), which take no class of
 * their own; TextArea does the same. They were 14px targets with the UA focus
 * outline. Now: a 24px box (WCAG 2.5.8), negative margins so the control keeps
 * its height and the icon its place, the library's focus ring, and on a coarse
 * pointer an ::after that grows the tap area to 32x40 (it stays inside the
 * 10px gap, so two adjacent buttons never overlap).
 */
const ADORNMENT_BUTTON =
  "[&>button]:relative [&>button]:min-w-6 [&>button]:min-h-6 [&>button]:-my-1 [&>button]:-mx-1 " +
  "[&>button]:items-center [&>button]:justify-center [&>button]:rounded-cl-md " +
  "[&>button]:outline-none [&>button]:focus-visible:ring-2 [&>button]:focus-visible:ring-cl-accent " +
  "[&>button]:pointer-coarse:after:absolute [&>button]:pointer-coarse:after:-inset-x-1 [&>button]:pointer-coarse:after:-inset-y-2";

/*
 * The typed text and the placeholder take their direction from their own first
 * strong character, as prefix and suffix do: in RTL an English `Search...` read
 * `...Search` and a typed `Hello.` read `.Hello`. `plaintext` alone also moved
 * the alignment, because `start` then follows the text's direction, so English
 * sat against the far edge of an RTL field, away from its icon; `match-parent`
 * resolves `start` against the control instead and keeps the field's side.
 * Chromium and WebKit parse only the `-webkit-` value, Firefox only the plain
 * one; the prefixed class is applied outside the merge (INPUT_TEXT_ALIGN_PREFIXED
 * in Input.tsx), because tailwind-merge would keep only one of the two.
 */
export const INPUT_TEXT_DIRECTION =
  "[unicode-bidi:plaintext] placeholder:[unicode-bidi:plaintext] [text-align:match-parent]";
export const INPUT_TEXT_ALIGN_PREFIXED = "[text-align:-webkit-match-parent]";

/*
 * The helper text and the error or success message, the same way: in RTL an
 * English `We'll never share your email.` read `.We'll never share your email`.
 * The description is a block, so it takes `match-parent` too and stays on the
 * field's side; the message is a flex row, whose items already start on the
 * field's side, so it needs only `plaintext`. The description's `-webkit-`
 * value is applied outside the merge, as the input's is.
 */
export const INPUT_DESCRIPTION_DIRECTION = "[unicode-bidi:plaintext] [text-align:match-parent]";
export const INPUT_MESSAGE_DIRECTION = "[unicode-bidi:plaintext]";

export const DEFAULT_INPUT_SIZE: InputSize = "md";

export const DEFAULT_INPUT_CLASSES: Required<InputClasses> = {
  root: "flex flex-col data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[loading]:opacity-50 data-[loading]:pointer-events-none",
  control:
    "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] dark:shadow-none focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-cl-border-input-focus data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success has-[[data-readonly]]:border-dashed " +
    ADORNMENT_BUTTON,
  label:
    "text-[13px] font-medium mb-1.5 block text-cl-text-chrome",
  description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary " + INPUT_DESCRIPTION_DIRECTION,
  input:
    "flex-1 min-w-0 w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary " +
    INPUT_TEXT_DIRECTION,
  prefix: "select-none text-cl-text-tertiary [unicode-bidi:plaintext]",
  suffix: "select-none text-cl-text-tertiary [unicode-bidi:plaintext]",
  message:
    "text-xs mt-1.5 flex items-center gap-1.5 data-[invalid]:text-cl-error data-[valid]:text-cl-success " +
    INPUT_MESSAGE_DIRECTION,
  count:
    "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
};

export const UNSTYLED_INPUT_CLASSES: Required<InputClasses> =
  structuralOnly(DEFAULT_INPUT_CLASSES);
