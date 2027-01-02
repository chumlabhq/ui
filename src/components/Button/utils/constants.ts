import type { IconAnimation, ButtonClasses, ButtonSize } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const BASE_TRANSITION = "transition-transform duration-200";

export const HOVER_ANIMATION_MAP: Record<IconAnimation, string> = {
  none: "",
  slideEnd: `${BASE_TRANSITION} group-hover:translate-x-1 rtl:group-hover:-translate-x-1`,
  slideStart: `${BASE_TRANSITION} group-hover:-translate-x-1 rtl:group-hover:translate-x-1`,
  slideUp: `${BASE_TRANSITION} group-hover:-translate-y-1`,
  slideDown: `${BASE_TRANSITION} group-hover:translate-y-1`,
  bounce: `${BASE_TRANSITION} group-hover:animate-bounce`,
  pulse: `${BASE_TRANSITION} group-hover:animate-pulse`,
  spin: `${BASE_TRANSITION} group-hover:animate-spin`,
};

export const CONTINUOUS_ANIMATION_MAP: Record<IconAnimation, string> = {
  none: "",
  slideEnd: `${BASE_TRANSITION} animate-slide-right rtl:animate-slide-left`,
  slideStart: `${BASE_TRANSITION} animate-slide-left rtl:animate-slide-right`,
  slideUp: `${BASE_TRANSITION} animate-slide-up`,
  slideDown: `${BASE_TRANSITION} animate-slide-down`,
  bounce: "animate-bounce",
  pulse: "animate-pulse",
  spin: "animate-spin",
};

export const DEFAULT_BUTTON_SIZE: ButtonSize = "md";

/**
 * What `size` paints. It used to paint nothing: the prop emitted `data-size`,
 * the schema called that a decision, and sm, md and lg rendered at one height.
 *
 * `md` is the button as it was — `px-4 py-2.5 text-sm gap-2` — so nothing moves
 * for anyone who never passed the prop. The horizontal padding, type and icon
 * steps are Accordion's scale unchanged (12/16/24, 12/14/16, 12/16/20); the
 * vertical padding is Button's own, since an accordion trigger is a row and a
 * button is not. That puts the three at 28, 40 and 52px tall — 52 is what an
 * Accordion md trigger already measures, and 28 leaves 4px over the 24px
 * target floor, which `e2e/target-size.spec.ts` holds for all three.
 *
 * HEIGHT IS PADDING PLUS LINE-HEIGHT, never `h-*` or `min-h-*`. A `min-h-10`
 * here would sit in a different tailwind-merge group from a consumer's `h-12`,
 * so both would survive the merge and the library's would win — which is the
 * `border-none` defect one layer up. Every token below is in the same group as
 * the utility a consumer would reach for, so theirs replaces it.
 *
 * sm carries its line-height as a length (`text-xs/4`, 16px). text-xs's own is
 * `calc(1 / 0.75)`: it computes to 16px, but WebKit lays the inline-flex label
 * box out at 15 and the button stood 27px tall on iOS. The `/4` is still the font-size
 * group, so a consumer's `text-sm` replaces it whole.
 */
export const BUTTON_SIZE_CLASSES: Record<ButtonSize, { root: string; itemText: string; icon: string }> = {
  sm: { root: "px-3 py-1.5 text-xs/4", itemText: "gap-1.5", icon: "h-3 w-3" },
  md: { root: "px-4 py-2.5 text-sm", itemText: "gap-2", icon: "h-4 w-4" },
  lg: { root: "px-6 py-3.5 text-base", itemText: "gap-2.5", icon: "h-5 w-5" },
};

/** The loader follows the icon column. An explicit `loaderSize` still wins. */
export const BUTTON_LOADER_SIZE: Record<ButtonSize, number> = { sm: 12, md: 16, lg: 20 };

// `disabled:` only matches a form control. A disabled `as="a"`, `as="span"` or
// `asChild` root carries `aria-disabled` and nothing else, so without the
// `aria-disabled:not-disabled:` trio it painted, pointed and hovered exactly
// like its enabled twin. `not-disabled` keeps the trio off native buttons,
// where a consumer's own `disabled:opacity-*` stays the only rule that applies.
//
// The touch target. On a coarse pointer the root's `::after` reaches out from
// the painted box toward Apple's 44pt minimum (WCAG 2.5.5). It paints nothing
// and moves no pixel of layout, so the size contract above (28/40/52) holds;
// what grows is where a finger lands.
//
// Vertically it reaches the full 44px: 8px above and below sm, 2px for md,
// nothing for lg. Sideways it reaches at most 2px, so a 40px icon-only button
// is 44x44 but a row of narrow buttons never reaches into its neighbour: two
// buttons `gap-1` (4px) apart have boxes that meet and do not cross. Without
// that cap, Table's 28px row actions at gap-1 each lost their inner 4px to the
// next button — a tap on Edit's edge pressed Delete. A button stacked closer
// than 8px under an sm button still cedes that overlap to the later one.
//
// It is all position and inset, so `unstyled` keeps it, as Breadcrumb's crumbs
// do. An ancestor's `overflow: hidden` clips it, which is why Button clears
// Tooltip's `truncate` from its own trigger (Button.tsx, wrapWithTooltip).
export const BUTTON_TOUCH_TARGET =
  "relative pointer-coarse:after:absolute pointer-coarse:after:inset-y-[min(0px,calc(50%-1.375rem))] pointer-coarse:after:inset-x-[clamp(-0.125rem,calc(50%-1.375rem),0px)]";

export const DEFAULT_BUTTON_CLASSES: Required<ButtonClasses> = {
  root: `${BUTTON_TOUCH_TARGET} cursor-pointer font-medium rounded-cl-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none aria-disabled:not-disabled:opacity-50 aria-disabled:not-disabled:cursor-not-allowed aria-disabled:not-disabled:pointer-events-none`,
  // align-top: on the text baseline an icon-led box stood taller than the size.
  // min-h-lh: the box is at least one line of the button's type, so a lone icon
  // is centred on the line. Without it an icon-only box was the icon's height
  // at the top of the line, and the glyph sat 2px above the button's centre.
  itemText: "inline-flex items-center justify-center align-top min-h-lh",
  icon: "inline-flex shrink-0",
  // A flex box like `icon`, so the loader sits on no text line.
  loading: "inline-flex shrink-0",
};

export const UNSTYLED_BUTTON_CLASSES: Required<ButtonClasses> =
  structuralOnly(DEFAULT_BUTTON_CLASSES);
