import type { SliderClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_SLIDER_CLASSES: Required<SliderClasses> = {
  root: "flex flex-col gap-2",
  label: "text-sm font-medium text-cl-text",
  description: "text-xs text-cl-text-tertiary",
  /**
   * Loading pulses under a wait cursor. It was `opacity-50` with pointer
   * events off: the same look as disabled, and no cursor at all, so a save in
   * flight read as a switched-off control. The handlers already ignore input
   * while loading, so the pointer can stay on to show the wait. Same cue as
   * OtpInput's loading.
   *
   * Under reduced motion the pulse is gone, and on touch or from the keyboard
   * there is no cursor, so a loading slider looked idle while its keys did
   * nothing. `motion-reduce:opacity-70` is the static cue that survives: it
   * sits inside the pulse's own range and stays clear of disabled's 50.
   */
  control: "relative select-none touch-none cursor-pointer data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait data-[loading]:animate-pulse data-[loading]:motion-reduce:opacity-70",
  /**
   * The unfilled track needs to differ from the page, not from nothing.
   *
   * This was `bg-cl-bg-hover`, which in dark resolves to the same value as the
   * surface behind it — measured rgb(10, 13, 18) for both — so the track was
   * invisible and a slider had no visible width or thumb position at all. Every
   * demo that looked right was overriding it. `--cl-bg-track` is a surface step
   * that differs in both themes, which is what a groove has to do.
   */
  track: "rounded-full bg-cl-bg-track data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
  /**
   * A sibling of the track, not its child, so the track's disabled opacity
   * never reached it: a disabled slider dimmed its groove and thumb and kept
   * the fill at full accent.
   */
  range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error data-[disabled]:opacity-50",
  /**
   * The rim is the thumb's boundary. `bg-white` on a light card measured
   * 1.05:1 against it, with a 10%-black shadow as the only edge — under the
   * 3:1 a control's boundary needs (WCAG 1.4.11). The accent rim clears it in
   * both themes and turns to the error colour with the fill.
   */
  thumb:
    "absolute rounded-full bg-white dark:bg-cl-text border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:shadow-lg data-[dragging]:scale-125 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait",
  value:
    // `text-cl-text`, not `text-white`: the panel token is white in the light
    // theme, so a white label on it is a 1:1 tooltip. The border is the chip's
    // edge in dark, where the panel token equals the card it floats over and
    // a 10%-black shadow on near-black draws nothing.
    "absolute px-2 py-1 text-xs font-medium text-cl-text bg-cl-bg-panel border border-cl-border-strong rounded-cl-md shadow-sm whitespace-nowrap pointer-events-none",
  /**
   * The dot. It is clickable — the control jumps to a mark when you hit one —
   * so it says so.
   *
   * Inside the fill it is solid in the thumb's colour. It was a panel-filled
   * ring with an accent border: on the accent fill the border vanished and a
   * 6px dot left a 2px dark speck that read as a hole, not a tick. Outside the
   * fill it is a ring over the groove, not a panel-coloured hole in it.
   *
   * In light only a mark on the fill's start or end (`data-edge`) keeps the
   * thumb's accent rim. A rimless white dot was white on the near-white card
   * wherever it left the fill: the mark at the minimum, centred on the fill's
   * start, lost its outer half and the fill looked bitten. The rim turns to
   * the error colour with the fill. A mark wholly inside the fill has a
   * transparent border, so it is a full-size white dot like dark's solid one;
   * rimmed there, the rim merged with the fill and left a 2px pinprick.
   */
  mark: "rounded-full bg-transparent border-2 border-cl-border-input cursor-pointer data-[state=active]:border-transparent data-[state=active]:bg-white data-[state=active]:data-[edge]:border-cl-accent data-[state=active]:data-[edge]:data-[invalid]:border-cl-error dark:data-[state=active]:bg-cl-text dark:data-[state=active]:data-[edge]:border-cl-text data-[disabled]:cursor-not-allowed",
  /**
   * The label under the dot, which used to render with `mark`.
   *
   * One class was doing both jobs, so every mark label inherited
   * `rounded-full`, `bg-cl-bg-panel` and `border-2` and came out as a pill
   * chip around a number. Text under a tick is text; the chip was never a
   * decision, it was the dot's costume worn by the label.
   */
  markLabel: "text-xs text-cl-text-tertiary select-none",
  message: "text-sm data-[invalid]:text-cl-error mt-1 data-[valid]:text-cl-success",
};

export const UNSTYLED_SLIDER_CLASSES: Required<SliderClasses> =
  structuralOnly(DEFAULT_SLIDER_CLASSES);
