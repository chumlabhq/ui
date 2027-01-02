import type { TextAreaClasses, TextAreaSize } from "./types.js";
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
 * It moves one thing visibly, and for the better: the browser draws a
 * textarea's resize grip at the TEXTAREA's corner, so with the padding on the
 * control the grip sat inset from the visible border with nothing under it.
 * `TextArea/labelled` moved 20 pixels and was re-recorded.
 *
 * The RIGHT padding does the same thing on the other axis, and it can only
 * move when nothing follows the textarea: a clear button or an end icon is a
 * sibling after it, and the corner belongs to them. So the control releases
 * `pr` exactly when the textarea is its last child and the textarea takes the
 * padding back in the same case. Measured before: the grip sat 15px in from
 * the border with the field's own background under it.
 *
 * `pointer-coarse:text-base` on sm and md, as Input has: iOS Safari zooms the
 * page when a focused field's text is under 16px, so on a touch screen the
 * type is 16px. md keeps text-sm's 20px line. sm does not keep text-xs's 16px:
 * 16px type on a 16px line is a line-height of 1, and in a multi-line field
 * one line's descenders touched the next line's ascenders. It takes the 20px
 * line and gives 2px of padding back on each side (`py-1`), so the box is
 * still 28px and the line centre the adornment offsets below are built on is
 * still 14px (4 + 10 against 6 + 8). A consumer's plain `text-*` or `py-*` in
 * `classes.input` replaces either.
 *
 * Plain utilities, never `min-h-*`: height here is padding plus line-height so
 * that every token is in the same tailwind-merge group as the utility a
 * consumer would reach for, and theirs REPLACES it. A `min-h-10` would sit in a
 * different group from their `h-12`, survive the merge and win — which is the
 * `border-none` defect one layer up.
 */
export const TEXTAREA_SIZE_CLASSES: Record<TextAreaSize, { control: string; input: string }> = {
  sm: {
    control: "px-3 [&:has(>textarea:last-child)]:pe-0",
    input: "py-1.5 text-xs pointer-coarse:py-1 pointer-coarse:text-base/5 last:pe-3",
  },
  md: {
    control: "px-3.5 [&:has(>textarea:last-child)]:pe-0",
    input: "py-2.5 text-sm pointer-coarse:text-base/5 last:pe-3.5",
  },
  lg: {
    control: "px-5 [&:has(>textarea:last-child)]:pe-0",
    input: "py-3.5 text-base last:pe-5",
  },
};

/**
 * Where the adornments sit, per size. Styled only: `unstyled` drops it whole,
 * so a bare field keeps its icons in flow beside the textarea as before.
 *
 * A textarea is not an input: its first line sits at the top, not in the
 * middle, and the wrapper is `items-start`. Before this the icons, the clear
 * button and the loader all hung from the top border (1px below it) while the
 * first line's centre was 12px lower, and a trailing button took the corner
 * from the textarea so the resize grip floated 41px in from the border.
 *
 * - LEADING adornments stay in flow and are centred on the first line: their
 *   top margin is the line's centre (padding + half the line height), and a
 *   -50% translate pulls them back up by half their own height, so any icon
 *   size lands on the line.
 * - TRAILING adornments (clear, end icon, loader) come out of flow and sit at
 *   the same line centre in the end corner. The textarea becomes the last box
 *   in flow, so the control releases its end padding in every case and the
 *   grip is at the control's real corner. The textarea reserves the space
 *   with end padding: one slot, two when two of clear, end icon and loader
 *   are there, and three when all of them are. The third slot's offset is
 *   one pseudo-class more specific than the second's, so it wins whatever
 *   order the two rules are emitted in.
 * - Buttons get a 24px box (WCAG 2.5.8) with a visible focus ring instead of
 *   the UA outline that landed on the control's border.
 *
 * The numbers: line centre = py + line-height / 2 (sm 6+8, md 10+10,
 * lg 14+12). A trailing 24px box sits (px - 4) from the border so a 16px icon
 * lines up with the text's inset; the second slot is 26px further in.
 */
const ADORNMENT_COMMON =
  "relative [&:has(>textarea)]:pe-0 " +
  "[&>*:has(~textarea)]:self-start [&>*:has(~textarea)]:-translate-y-1/2 " +
  "[&>textarea~*]:absolute [&>textarea~*]:-translate-y-1/2 " +
  "[&>button]:min-w-6 [&>button]:min-h-6 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-cl-md " +
  "[&>button]:outline-none [&>button]:focus-visible:ring-2 [&>button]:focus-visible:ring-cl-accent " +
  "[&>button:has(~textarea)]:-mx-1 [&>textarea~span]:min-w-6 [&>textarea~span]:justify-center";

export const TEXTAREA_ADORNMENT_CLASSES: Record<TextAreaSize, { control: string; input: string }> = {
  sm: {
    control: `${ADORNMENT_COMMON} [&>*:has(~textarea)]:mt-3.5 [&>textarea~*]:top-3.5 [&>textarea~*]:end-2 [&>textarea~*:not(:last-child)]:end-[34px] [&>textarea~*:not(:last-child):nth-last-child(3)]:end-[60px]`,
    input: "[&:nth-last-child(2)]:pe-9 [&:nth-last-child(3)]:pe-[62px] [&:nth-last-child(4)]:pe-[88px]",
  },
  md: {
    control: `${ADORNMENT_COMMON} [&>*:has(~textarea)]:mt-5 [&>textarea~*]:top-5 [&>textarea~*]:end-2.5 [&>textarea~*:not(:last-child)]:end-9 [&>textarea~*:not(:last-child):nth-last-child(3)]:end-[62px]`,
    input: "[&:nth-last-child(2)]:pe-9.5 [&:nth-last-child(3)]:pe-16 [&:nth-last-child(4)]:pe-[90px]",
  },
  lg: {
    control: `${ADORNMENT_COMMON} [&>*:has(~textarea)]:mt-6.5 [&>textarea~*]:top-6.5 [&>textarea~*]:end-4 [&>textarea~*:not(:last-child)]:end-[42px] [&>textarea~*:not(:last-child):nth-last-child(3)]:end-[68px]`,
    input: "[&:nth-last-child(2)]:pe-11.5 [&:nth-last-child(3)]:pe-18 [&:nth-last-child(4)]:pe-[98px]",
  },
};

export const DEFAULT_TEXTAREA_SIZE: TextAreaSize = "md";

/**
 * Loading dims what is in the field and not the loader. The loader is the
 * only sign that the field is busy, and with the whole root at 50% its accent
 * arc measured 2.5:1 in dark and 2.1:1 in light, under the 3:1 a non-text
 * indicator needs. It is always the control's last child while loading, and
 * the clear button is not rendered then, so `:not(:last-child)` is everything
 * else: the text, the placeholder and the icons.
 *
 * The count at the limit is emphasis, not an error: `maxLength` stops the
 * typing, nothing is wrong, and a red 200/200 beside a green "Looks great!"
 * said two opposite things about the same valid field.
 */
export const DEFAULT_TEXTAREA_CLASSES: Required<TextAreaClasses> = {
  root: "flex flex-col data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[loading]:[&_[data-slot=wrapper]>:not(:last-child)]:opacity-50 data-[loading]:pointer-events-none",
  control:
    "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] dark:shadow-none focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-cl-border-input-focus data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success has-[[data-readonly]]:border-dashed",
  label:
    "text-[13px] font-medium mb-1.5 block text-cl-text-chrome",
  description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
  input:
    "flex-1 min-w-0 w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
  message:
    "text-xs mt-1.5 flex items-center gap-1.5 data-[invalid]:text-cl-error data-[valid]:text-cl-success",
  count:
    "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
};

export const UNSTYLED_TEXTAREA_CLASSES: Required<TextAreaClasses> =
  structuralOnly(DEFAULT_TEXTAREA_CLASSES);
