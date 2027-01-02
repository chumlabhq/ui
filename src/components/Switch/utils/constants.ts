import type { SwitchClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const CSS_VARS = {
  trackerChecked: "--switch-tracker-checked-bg",
  trackerUnchecked: "--switch-tracker-unchecked-bg",
  thumbBg: "--switch-thumb-bg",
  focusRing: "--switch-focus-ring",
  thumbSize: "--switch-thumb-size",
  trackerWidth: "--switch-tracker-width",
  trackerHeight: "--switch-tracker-height",
} as const;

export { CSS_VARS as SWITCH_CSS_VARS };

export const DEFAULT_SWITCH_CLASSES: Required<SwitchClasses> = {
  root: "flex flex-col",
  // `pointer-coarse:min-h-11`: a touch row is at least 44px, as a RadioButton
  // row is, so a Switch and a RadioGroup in one form get the same row height
  // on a phone. It is a minimum, not padding: a label that already wraps past
  // 44px does not grow further. The track's touch hit area is sized to fill it.
  row: "flex items-center gap-3 pointer-coarse:min-h-11",
  group: "flex flex-col",
  // A disabled row dims as a whole: the track alone at half opacity left the
  // label at full contrast, so the row did not read as disabled.
  // A loading row dims the same way: the track goes to half opacity and stops
  // taking clicks, so a full-contrast label with a pointer cursor promised a
  // toggle that `handleToggle` refuses.
  label: "text-sm font-medium text-cl-text cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[loading]:cursor-default data-[loading]:opacity-50",
  description: "text-xs text-cl-text-tertiary data-[disabled]:opacity-50 data-[loading]:opacity-50",
  // The track's colours and the thumb's travel, on `data-state` — the
  // replacement ADR 002 specified for `checkedTracker`, `uncheckedTracker` and
  // `checkedThumb`. All three were deleted in 6dd1925 and never re-applied, so
  // the track had no background at all and the thumb never moved: a checked
  // switch was pixel-identical to an unchecked one. `CSS_VARS` above named the
  // track colours the whole time and nothing read them.
  //
  // The off-track greys stay literal, and stay the library's one `dark:` pair
  // outside the declared six. The reason has not changed since it was first
  // written: an off-track needs a solid mid-grey and every neutral in the
  // palette is a surface or a low-alpha overlay, so there is nothing to point
  // at. `dark-variants.contract` carries it as a declared exception.
  //
  // The focus ring is an outline with a 2px `outline-offset`, so the gap
  // between it and the track is transparent and shows whatever surface the
  // switch sits on. A box-shadow ring needs a painted offset band: Tailwind's
  // #fff default drew a white halo on a dark page, and `ring-offset-cl-bg`
  // drew a near-black band on an elevated card. `outline-solid` is needed
  // because `focus:outline-none` also sets `--tw-outline-style` to none,
  // which `outline-2` reads. The colour is set in every state, not only on
  // focus: `transition-colors` covers `outline-color`, so a focus-only colour
  // faded in from `currentColor` (white in dark) over 200ms. An outline also
  // survives forced colours, where box-shadow is dropped. `data-[error]` rings the
  // track in the error colour, so the control itself shows the state and the
  // message is not the only cue. The checked track is `--cl-accent-fill`, not
  // `--cl-accent`: the white thumb on dark's #5b9bff accent was 2.77:1, under
  // the 3:1 a state indicator needs (3.68:1 now). The `before:` box is a hit area: 44x24 on a
  // mouse (WCAG 2.5.8's 24px), transparent and inside the 16px a stacked list
  // leaves between switches. On touch it is at least 44x44 at every track
  // size: each inset is `(100% - 2.75rem) / 2` of the track's own box, so a
  // 28x16, 36x20 or 48x28 track all reach 44px; `min()` keeps the 4px side
  // margin on a wide track and never shrinks the target inside a track taller
  // than 44px. The row's `pointer-coarse:min-h-11` keeps it inside the row, so
  // it never reaches a neighbouring switch.
  //
  // A loading switch dims as a whole with element opacity, so it dims
  // whatever colour the track has, a consumer's `bg-X` or
  // `data-[state=checked]:bg-X` included. Restating the track colour at /50
  // under `data-[loading]:data-[state=...]` beat a consumer's one-attribute
  // recolour at paint and turned every custom track half-strength accent blue.
  // It stays focusable, though, and opacity dims the focus outline with it:
  // #5b9bff at 0.5 on dark's surface was about 2.5:1, under the 3:1 a focus
  // indicator needs. So a focused loading switch goes back to full opacity;
  // the spinner and the dimmed label still show it is loading. A disabled
  // switch dims the same way; it leaves the tab order, so it never shows the
  // ring.
  control:
    "shrink-0 relative inline-flex items-center h-[var(--switch-tracker-height,1.25rem)] w-[var(--switch-tracker-width,2.25rem)] rounded-full transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 outline-[var(--switch-focus-ring,var(--cl-accent))] data-[error]:ring-2 data-[error]:ring-cl-error before:absolute before:-inset-x-1 before:-inset-y-0.5 pointer-coarse:before:inset-x-[min(-0.25rem,calc((100%-2.75rem)/2))] pointer-coarse:before:inset-y-[min(0px,calc((100%-2.75rem)/2))] cursor-pointer data-[state=checked]:bg-[var(--switch-tracker-checked-bg,var(--cl-accent-fill,var(--cl-accent)))] data-[state=unchecked]:bg-[var(--switch-tracker-unchecked-bg,var(--cl-border-input))] data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[loading]:opacity-50 data-[loading]:focus-visible:opacity-100 data-[loading]:pointer-events-none",
  // The thumb rests 2px in from the inline start (`ms-0.5`) and travels the
  // track's width less its own and both 2px insets, read from the same custom
  // properties that size them: a fixed 18px travel left the off thumb flush
  // against the track's end and overran or fell short of any other size.
  // `items-center` sets the vertical gap, so the thumb sits evenly inset only
  // when the track is 0.25rem taller than the thumb, as the defaults are.
  thumb:
    "inline-flex items-center justify-center transform h-[var(--switch-thumb-size,1rem)] w-[var(--switch-thumb-size,1rem)] rounded-full bg-[var(--switch-thumb-bg,white)] shadow-md transition-transform duration-200 motion-reduce:transition-none ms-0.5 data-[state=checked]:translate-x-[calc(var(--switch-tracker-width,2.25rem)-var(--switch-thumb-size,1rem)-0.25rem)] rtl:data-[state=checked]:-translate-x-[calc(var(--switch-tracker-width,2.25rem)-var(--switch-thumb-size,1rem)-0.25rem)]",
  message: "text-sm data-[invalid]:text-cl-error mt-2 data-[valid]:text-cl-success",
  loading: "animate-spin",
};

export const UNSTYLED_SWITCH_CLASSES: Required<SwitchClasses> =
  structuralOnly(DEFAULT_SWITCH_CLASSES);
