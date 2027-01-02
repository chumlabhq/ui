import type { AvatarSize, AvatarStatus, AvatarClasses , AvatarShimmerClasses} from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const AVATAR_ACTION = "cursor-pointer";

/**
 * The Tooltip trigger around an avatar, when the trigger is the Tab stop. The
 * span Tooltip wraps a non-truncating child in has no overflow clip (it once
 * was `truncate`, which cut this ring to four corner arcs).
 */
export const AVATAR_TOOLTIP_TRIGGER =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";
/**
 * A focusable group item's ring. Items stack in descending z-index, so the
 * earlier sibling painted over the left arc of a later item's ring. A focused
 * item rises to one above the top of the stack (`--cl-group-item-top`, set per
 * group) — high enough to show its whole ring, not so high it climbs over the
 * page's own overlays. The `!` is needed to beat the inline z-index the stack
 * order is written in.
 */
export const AVATAR_GROUP_ITEM_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg focus-visible:z-(--cl-group-item-top)!";
export const DEFAULT_SIZE: AvatarSize = "md";
export const DEFAULT_SHAPE = "circle" as const;
export const DEFAULT_SPACING = -8;

export const DEFAULT_AVATAR_CLASSES: Required<AvatarClasses> = {
  // A neutral disc of its own. Without one, an avatar with no `autoColor` and
  // no image painted bare initials beside a name — `AL Ada Lovelace` read as a
  // stray abbreviation — and a fallback glyph floated with no shape around it.
  // The same fill and text the group surplus uses, so the two match in a stack.
  // `autoColor` and a caller's `style` set the colours inline and still win.
  root: "shrink-0 flex items-center justify-center font-medium select-none bg-cl-border-strong text-cl-text-secondary",
  loading: { root: "shrink-0 bg-cl-bg-skeleton animate-pulse" },
  control: "absolute inset-0 overflow-hidden flex items-center justify-center",
  image: "w-full h-full object-cover",
  fallback: "",
  // The page-coloured ring the badge wears, for the same reason: without it a
  // busy red dot sank into a dark red or purple avatar with no edge at all.
  status: "absolute block rounded-full ring-2 ring-cl-bg",
};

export const UNSTYLED_AVATAR_CLASSES: Required<AvatarClasses> =
  structuralOnly(DEFAULT_AVATAR_CLASSES);

export const SIZE_MAP: Record<Exclude<AvatarSize, number>, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

export const FONT_SIZE_MAP: Record<Exclude<AvatarSize, number>, number> = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
};

export const STATUS_SIZE_MAP: Record<Exclude<AvatarSize, number>, number> = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 14,
  xl: 16,
};

export const SHAPE_RADIUS_MAP: Record<string, string> = {
  circle: "9999px",
  square: "0px",
  rounded: "6px",
};

export const DEFAULT_STATUS_COLORS: Record<AvatarStatus, string> = {
  online: "#22c55e",
  offline: "#9ca3af",
  away: "#f59e0b",
  busy: "#ef4444",
};

export const DEFAULT_BACKGROUND_COLORS = [
  "#e0e7ff",
  "#ede9fe",
  "#cffafe",
  "#d1fae5",
  "#fef3c7",
  "#fee2e2",
  "#fce7f3",
  "#e0e7ff",
  "#ccfbf1",
  "#ffedd5",
  "#ecfccb",
  "#e0f2fe",
];

export const DEFAULT_DARK_BACKGROUND_COLORS = [
  "#312e81",
  "#3b0764",
  "#164e63",
  "#064e3b",
  "#713f12",
  "#7f1d1d",
  "#831843",
  "#312e81",
  "#134e4a",
  "#7c2d12",
  "#365314",
  "#0c4a6e",
];

export const DEFAULT_BORDER_COLORS = [
  "#a5b4fc",
  "#c4b5fd",
  "#67e8f9",
  "#6ee7b7",
  "#fcd34d",
  "#fca5a5",
  "#f9a8d4",
  "#a5b4fc",
  "#5eead4",
  "#fdba74",
  "#bef264",
  "#7dd3fc",
];

export const DEFAULT_DARK_BORDER_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#22d3ee",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#f472b6",
  "#6366f1",
  "#2dd4bf",
  "#fb923c",
  "#a3e635",
  "#38bdf8",
];

/**
 * The light-mode text colour for each generated avatar, paired by index with
 * `DEFAULT_BACKGROUND_COLORS`.
 *
 * Nine of the twelve pairs used to fail AA against their own background — from
 * 2.64:1 (yellow) to 3.95:1 (red) — while all twelve dark pairs passed at 5.28
 * and up. Initials are TEXT, so 4.5 is the floor, and each failing entry was
 * stepped down the Tailwind ramp to the first shade that clears it: cyan 4.79,
 * emerald 4.84, yellow 6.15 (700 was still 4.42), red 5.30, pink 5.14, teal
 * 4.86, orange 4.52, lime 4.60, sky 5.17.
 *
 * The fixture sweep could not have found this and did not: `autoColor` picks
 * the index from a hash of the NAME, so the handful of names in the fixtures
 * only ever landed on a few entries. It took a demo page rendering many names
 * and `e2e/demo-contrast.spec.ts` pointed at it.
 */
export const DEFAULT_TEXT_COLORS = [
  "#4f46e5",
  "#7c3aed",
  "#0e7490",
  "#047857",
  "#854d0e",
  "#b91c1c",
  "#be185d",
  "#4f46e5",
  "#0f766e",
  "#c2410c",
  "#4d7c0f",
  "#0369a1",
];

export const DEFAULT_DARK_TEXT_COLORS = [
  "#a5b4fc",
  "#c4b5fd",
  "#67e8f9",
  "#6ee7b7",
  "#fcd34d",
  "#fca5a5",
  "#f9a8d4",
  "#a5b4fc",
  "#5eead4",
  "#fdba74",
  "#bef264",
  "#7dd3fc",
];

/** AvatarShimmer's own defaults, for the standalone render path. */
export const DEFAULT_AVATAR_SHIMMER_CLASSES: Required<AvatarShimmerClasses> = {
  root: "shrink-0 bg-cl-bg-skeleton animate-pulse",
};

export const UNSTYLED_AVATAR_SHIMMER_CLASSES: Required<AvatarShimmerClasses> =
  structuralOnly(DEFAULT_AVATAR_SHIMMER_CLASSES);

/**
 * `AvatarGroupShimmer`'s internal parts. It exposes no `classes` bag, so these
 * are not a public slot map — they live here because a class string at a call
 * site is a class string wherever it is, and the group shimmer needs two
 * elements per placeholder: the ring must not inherit the fill's pulse.
 */
export const AVATAR_GROUP_SHIMMER_CLASSES = {
  root: "flex items-center",
  item: "shrink-0",
  fill: "w-full h-full bg-cl-bg-skeleton",
} as const;
