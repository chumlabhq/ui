import type { StepperClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_STEPPER_CLASSES: Required<StepperClasses> = {
  // The list's focus ring is drawn here, on the unmasked root, not on the list:
  // a list that scrolls sideways fades its edges with a mask, and a ring on
  // the masked box faded with them, so it was never a whole outline. The list
  // overhangs the root by its padding on every side, so the ring sits inside
  // that padding, clear of the steps.
  root: "rounded-cl-md has-[>ol:focus-visible]:ring-2 has-[>ol:focus-visible]:ring-cl-accent",
  // `p-1` is room for the trigger's focus ring and hover surface: the
  // horizontal list scrolls (`overflow-x-auto`), which makes it clip on both
  // axes, and the list was exactly as tall as a step, so a ring drawn outside
  // the step was cut to two brackets. `-m-1` gives the space back on all four
  // sides, so the first and last steps still line up with the content around
  // the stepper; `w-auto` replaces the horizontal list's `w-full`, which would
  // otherwise stop the negative inline margins from widening it. It matches
  // the trigger's `p-1.5`, so a trigger's overhang stays inside the clip. The
  // list takes focus while it scrolls sideways; its ring is on `root`.
  list: "list-none -m-1.5 p-1.5 w-auto rounded-cl-md focus-visible:outline-none",
  item: "shrink-0 flex flex-col items-center data-[orientation=vertical]:items-stretch",
  // `p-1.5 -m-1.5` pads the hover surface and the inset focus ring without
  // moving the step, and the list's own `p-1.5` keeps both inside its clip.
  // Both were missing: keyboard focus showed only the browser's outline, which
  // the list then clipped, and a hovered step did not change at all. `p-1`
  // left the 2 px ring 2 px from the number and the circle, cramped beside
  // every customised trigger. `gap-1` below `sm` is part of what lets a
  // four-step stepper fit a phone's card (see CONNECTOR_ITEM).
  trigger: "flex items-center text-start p-1.5 -m-1.5 rounded-cl-md gap-1 sm:gap-2 transition-colors motion-reduce:transition-none data-[clickable]:cursor-pointer data-[clickable]:hover:bg-cl-bg-item-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
  // Every step's status, folded onto the surviving keys as `data-state`
  // variants — the replacement ADR 002 specified for `indicatorActive`,
  // `labelActive`, `descriptionPending`, `connectorCompleted` and the rest.
  // 6dd1925 deleted all of them and applied none, so an active step, a
  // completed step and a pending step painted identically: same circle, same
  // label colour, same connector. The default-state gate found this one; it was
  // not in the list of defects reported by eye, which is the point of having it.
  //
  // Active and completed share the accent on purpose, distinguished by the
  // indicator's content — a number against a check — rather than by hue. A
  // separate green for completed reads as a clash beside the brand accent, and
  // that was the original reasoning, kept.
  //
  // A pending dot takes the track colour: `--cl-bg-hover` is 4% ink in the
  // light theme, so a 10 px dot on it showed only its 4 px centre. The extra
  // attribute outranks the shared pending background.
  itemIndicator:
    "shrink-0 rounded-full flex items-center justify-center transition-colors motion-reduce:transition-none data-[state=active]:bg-cl-accent data-[state=active]:text-cl-on-accent data-[state=completed]:bg-cl-accent data-[state=completed]:text-cl-on-accent not-data-[invalid]:data-[state=inactive]:bg-cl-bg-hover not-data-[invalid]:data-[variant=dot]:data-[state=inactive]:bg-cl-bg-track not-data-[invalid]:data-[state=inactive]:text-cl-text-secondary data-[invalid]:bg-cl-error data-[invalid]:text-cl-on-accent",
  // `after:inset-0` stretches the button's hit area over its whole step, the
  // label and description under it included: the step's `<li>` is the
  // positioned box it fills. Only the circle answered a click before.
  indicatorTrigger:
    "cursor-pointer rounded-full after:absolute after:inset-0 transition-shadow motion-reduce:transition-none hover:ring-4 hover:ring-cl-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
  itemIcon: "",
  // Under the indicator (`labelPosition="bottom"`) the text centres on it.
  row: "flex flex-col data-[align=bottom]:items-center data-[align=bottom]:text-center",
  itemText:
    "text-xs sm:text-sm font-medium leading-tight transition-colors motion-reduce:transition-none data-[state=active]:text-cl-accent data-[state=completed]:text-cl-text not-data-[invalid]:data-[state=inactive]:text-cl-text-tertiary data-[invalid]:text-cl-error",
  description:
    "text-[10px] sm:text-xs leading-tight transition-colors motion-reduce:transition-none data-[state=active]:text-cl-accent data-[state=completed]:text-cl-text-secondary not-data-[invalid]:data-[state=inactive]:text-cl-text-tertiary data-[invalid]:text-cl-error",
  // The connector's resting colour is `--cl-border-strong`. `--cl-border`, the
  // token the literal `bg-black/[0.08] dark:bg-white/15` pair was reaching
  // for, measured 1.2:1 against the card in both themes: the lines past the
  // current step read as missing rather than pending.
  separator:
    "data-[orientation=horizontal]:w-full data-[orientation=horizontal]:h-0.5 data-[disabled]:opacity-50 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:h-6 transition-colors motion-reduce:transition-none bg-cl-border-strong data-[state=active]:bg-cl-accent/30 data-[state=completed]:bg-cl-accent",
};

export const UNSTYLED_STEPPER_CLASSES: Required<StepperClasses> =
  structuralOnly(DEFAULT_STEPPER_CLASSES);

/**
 * Per-variant indicator sizing. Lives here rather than in Stepper.tsx so it
 * takes the same structural/decorative split as every other default — `w-7 h-7`
 * is layout and survives `unstyled`, `text-xs font-medium` is not and does not.
 */
export const INDICATOR_SIZE: Record<string, string> = {
  // The `after:` box grows the dot's hit area to 22 px, 24 from `sm` (WCAG
  // 2.5.8, with the connectors as the spacing) without growing the dot: a
  // pseudo-element is hit-tested as part of the button it sits in. 6 px is as
  // far as it can reach inside the list's padding without scrolling it. The
  // halo marks the current dot, which otherwise matched a completed one.
  dot: "w-2.5 h-2.5 sm:w-3 sm:h-3 relative after:absolute after:-inset-[6px] data-[state=active]:ring-[3px] data-[state=active]:ring-cl-accent/30",
  icon: "w-8 h-8 sm:w-10 sm:h-10",
  numbered: "w-7 h-7 text-xs sm:w-8 sm:h-8 sm:text-sm font-medium",
};

export const ICON_SIZE: Record<string, string> = {
  dot: "w-full h-full",
  icon: "w-4 h-4 sm:w-5 sm:h-5",
  numbered: "w-3.5 h-3.5 sm:w-4 sm:h-4",
};

export const INDICATOR_VAR: Record<string, string> = {
  dot: "[--cl-step:10px] sm:[--cl-step:12px]",
  icon: "[--cl-step:32px] sm:[--cl-step:40px]",
  numbered: "[--cl-step:28px] sm:[--cl-step:32px]",
};
