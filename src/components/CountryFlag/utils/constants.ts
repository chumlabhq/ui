import type { CountryFlagSize, CountryFlagClasses, CountryFlagGroupClasses , CountryFlagShimmerClasses} from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

// Opt-in CDN for consumers who would rather serve flags over the network than
// use the packaged SVGs: <CountryFlag basePath={CHUMLAB_FLAG_CDN} />. Not a
// default - by default nothing leaves the app.
export const CHUMLAB_FLAG_CDN = "https://chumflagscdn.s3.ap-south-1.amazonaws.com/flags";

export const DEFAULT_ASPECT_RATIO = 0.75;

export const SIZE_MAP: Record<CountryFlagSize, number> = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  "2xl": 40,
};

export const DEFAULT_COUNTRYFLAG_CLASSES: Required<CountryFlagClasses> = {
  // Hairline border around the flag so mostly-white or mostly-light flags
  // (e.g. British Indian Ocean Territory, Argentina, Cyprus) don't visually
  // dissolve into a light page background. The token is theme-aware, so
  // the border is barely-visible in dark mode and clearly defined in
  // light mode where the contrast issue actually exists.
  root: "inline-flex items-center justify-center shrink-0 overflow-hidden border border-cl-border",
  loading: { root: "inline-flex shrink-0 overflow-hidden bg-cl-bg-skeleton animate-pulse" },
  image: "w-full h-full object-cover",
  fallback: "",
};

/**
 * A grouped flag's hairline, moved from the root's border onto an overlay.
 *
 * The root's background is transparent and `overflow-hidden` clips the image
 * to the padding box, so a 1px border leaves a translucent strip round the
 * flag. Alone that is the point — it is the hairline. In a group the flags
 * overlap, and the flag underneath painted through the strip: a red-and-blue
 * UK sliver down Japan's start edge, a white Japan sliver down Germany's.
 *
 * So inside a group the root draws no border and the image fills the whole
 * tile; the hairline is an `::after` drawn over the image instead, with the
 * root's own border colour (`inherit`), so a consumer's colour still applies.
 * `relative` is the overlay's containing block. Only applied when the root
 * actually draws a `border` — a consumer who removed it keeps none.
 */
export const GROUP_ITEM_HAIRLINE_CLASS =
  "relative border-0 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-solid after:[border-color:inherit] after:content-['']";

export const UNSTYLED_COUNTRYFLAG_CLASSES: Required<CountryFlagClasses> =
  structuralOnly(DEFAULT_COUNTRYFLAG_CLASSES);

export const DEFAULT_COUNTRYFLAG_GROUP_CLASSES: Required<CountryFlagGroupClasses> = {
  root: "flex items-center -space-x-1.5",
  item: "",
  count:
    "shrink-0 inline-flex items-center justify-center rounded-cl-sm border border-cl-border bg-cl-bg-elevated text-cl-text-secondary text-[10px] font-medium tabular-nums select-none",
};

export const UNSTYLED_COUNTRYFLAG_GROUP_CLASSES: Required<CountryFlagGroupClasses> =
  structuralOnly(DEFAULT_COUNTRYFLAG_GROUP_CLASSES);

/** CountryFlagShimmer's own defaults, for the standalone render path. */
export const DEFAULT_COUNTRY_FLAG_SHIMMER_CLASSES: Required<CountryFlagShimmerClasses> = {
  root: "inline-flex shrink-0 overflow-hidden bg-cl-bg-skeleton animate-pulse",
};

export const UNSTYLED_COUNTRY_FLAG_SHIMMER_CLASSES: Required<CountryFlagShimmerClasses> =
  structuralOnly(DEFAULT_COUNTRY_FLAG_SHIMMER_CLASSES);

/**
 * Tooltip's trigger wrapper around a flag or surplus tile. A flag is not
 * interactive, so Tooltip wraps it in a focusable span — which showed the
 * browser's default focus outline instead of the library's ring.
 *
 * Offset by 2px with a transparent gap: a group draws its cut-out as a 2px
 * outline on each item and on the surplus tile, exactly where an unoffset ring
 * would sit, and the child's outline painted over it — the `+2` of a
 * `showCountTooltip` group showed four corner ticks of ring and nothing else.
 * Transparent, not a colour: the wrapper cannot know the surface it is on.
 *
 * Rounded 5px — the tiles' 3px corner plus the 2px offset — so the ring
 * follows the tile instead of drawing a square box around a rounded one.
 */
export const TOOLTIP_TRIGGER_CLASS =
  "focus-visible:outline-none focus-visible:rounded-[5px] focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";


/**
 * `CountryFlagGroupShimmer`'s internal parts — not a public slot map (it has
 * no `classes` bag). Each placeholder is an opaque tile holding a pulsing
 * fill, so the pulse never makes the overlap translucent.
 */
export const COUNTRY_FLAG_GROUP_SHIMMER_CLASSES = {
  root: "flex items-center -space-x-1.5",
  item: "relative shrink-0 inline-flex overflow-hidden",
  fill: "block w-full h-full bg-cl-bg-skeleton",
} as const;
