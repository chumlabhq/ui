import type { CSSProperties } from "react";
import type { AvatarSize, AvatarColors, AvatarStatus, CornerPosition, BadgeSize, BadgeOverlap, BadgeOffset } from "./types.js";
import { inlineSigned } from "../../../utils/isBrowser.js";
import {
  SIZE_MAP,
  FONT_SIZE_MAP,
  STATUS_SIZE_MAP,
  DEFAULT_BACKGROUND_COLORS,
  DEFAULT_DARK_BACKGROUND_COLORS,
  DEFAULT_BORDER_COLORS,
  DEFAULT_DARK_BORDER_COLORS,
  DEFAULT_TEXT_COLORS,
  DEFAULT_DARK_TEXT_COLORS,
  DEFAULT_STATUS_COLORS,
  SHAPE_RADIUS_MAP,
} from "./constants.js";

/**
 * The first letter or digit of a word, or `undefined` when it has none.
 *
 * Taking `word[0]` blindly put punctuation in the circle: a name written as
 * `accent (default)` drew `A(`, which a right-to-left page then mirrored to
 * `)A`. Brackets, quotes and dashes are not anybody's initial.
 */
const INITIAL_CHAR = /[\p{L}\p{N}]/u;

const firstInitial = (word: string): string | undefined =>
  Array.from(word).find((char) => INITIAL_CHAR.test(char));

export const getInitials = (name?: string, maxInitials: number = 2): string => {
  if (!name) return "";

  const cleanName = name.trim().toUpperCase();
  if (cleanName.length === 0) return "";

  const words = cleanName.split(/\s+/).filter((word) => word.length > 0);

  if (words.length > 1) {
    return words
      .map(firstInitial)
      .filter((char): char is string => char !== undefined)
      .join("")
      .slice(0, maxInitials);
  }

  // A name with nothing initial-like in it (`?`, `—`) still shows something
  // rather than an empty disc: its own first character, as it always did.
  return firstInitial(cleanName) ?? Array.from(cleanName)[0];
};

export const getNumericSize = (size: AvatarSize): number => {
  if (typeof size === "number") return size;
  return SIZE_MAP[size] ?? SIZE_MAP.md;
};

export const getFontSize = (size: AvatarSize): number => {
  if (typeof size === "number") {
    return Math.max(10, Math.floor(size * 0.35));
  }
  return FONT_SIZE_MAP[size] ?? FONT_SIZE_MAP.md;
};

export const getStatusSize = (size: AvatarSize): number => {
  if (typeof size === "number") {
    return Math.max(8, Math.floor(size * 0.25));
  }
  return STATUS_SIZE_MAP[size] ?? STATUS_SIZE_MAP.md;
};

export const getBorderRadius = (shape: string): string => {
  return SHAPE_RADIUS_MAP[shape] ?? SHAPE_RADIUS_MAP.circle;
};

const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

export const generateColors = (
  name: string | undefined,
  colors?: AvatarColors
): { background: string; border: string; text: string; darkBackground: string; darkBorder: string; darkText: string } => {
  if (!name) {
    return {
      background: DEFAULT_BACKGROUND_COLORS[0],
      border: DEFAULT_BORDER_COLORS[0],
      text: DEFAULT_TEXT_COLORS[0],
      darkBackground: DEFAULT_DARK_BACKGROUND_COLORS[0],
      darkBorder: DEFAULT_DARK_BORDER_COLORS[0],
      darkText: DEFAULT_DARK_TEXT_COLORS[0],
    };
  }

  const backgrounds = colors?.backgrounds?.length
    ? colors.backgrounds
    : DEFAULT_BACKGROUND_COLORS;

  const borders = colors?.borders?.length
    ? colors.borders
    : DEFAULT_BORDER_COLORS;

  const textColors = colors?.text?.length
    ? colors.text
    : DEFAULT_TEXT_COLORS;

  const hash = hashString(name.toLowerCase().trim());

  const index = hash % Math.max(backgrounds.length, borders.length, textColors.length);

  const pick = (pool: string[] | undefined): string | undefined =>
    pool?.length ? pool[index % pool.length] : undefined;

  const background = backgrounds[index % backgrounds.length];
  const text = textColors[index % textColors.length];

  // A caller who supplied a palette chose each fill and its text as a pair.
  // Reaching into the default arrays for anything they left out split that
  // pair: the dark values came from DEFAULT_DARK_* at the same index, so brand
  // blue with white text turned indigo with tinted text in dark, and a border
  // from the 12-entry default array landed on a different hue from the fill
  // whenever the palette had another length (a yellow disc, a green ring).
  const customFill = Boolean(colors?.backgrounds?.length || colors?.text?.length);

  // No border pool of their own: the palette's text colour is the saturated
  // shade of the same hue, which is what a default border is to its fill.
  const border =
    pick(colors?.borders) ??
    (customFill ? text : DEFAULT_BORDER_COLORS[index % DEFAULT_BORDER_COLORS.length]);

  // In dark, an explicit dark pool wins; otherwise a custom palette keeps its
  // own colours, and only the default palette switches to its dark twin.
  const darkBackground =
    pick(colors?.darkBackgrounds) ??
    (customFill
      ? background
      : DEFAULT_DARK_BACKGROUND_COLORS[index % DEFAULT_DARK_BACKGROUND_COLORS.length]);
  const darkText =
    pick(colors?.darkText) ??
    (customFill ? text : DEFAULT_DARK_TEXT_COLORS[index % DEFAULT_DARK_TEXT_COLORS.length]);
  const darkBorder =
    pick(colors?.darkBorders) ??
    (colors?.borders?.length
      ? border
      : customFill
        ? darkText
        : DEFAULT_DARK_BORDER_COLORS[index % DEFAULT_DARK_BORDER_COLORS.length]);

  return { background, border, text, darkBackground, darkBorder, darkText };
};

export const getStatusColor = (status: AvatarStatus, customColor?: string): string => {
  return customColor ?? DEFAULT_STATUS_COLORS[status];
};

export const getStatusPosition = (
  position: CornerPosition,
  statusSize: number
): CSSProperties => {
  const offset = Math.floor(statusSize * 0.15);
  const positions: Record<CornerPosition, CSSProperties> = {
    "top-end": { top: offset, insetInlineEnd: offset },
    "top-start": { top: offset, insetInlineStart: offset },
    "bottom-end": { bottom: offset, insetInlineEnd: offset },
    "bottom-start": { bottom: offset, insetInlineStart: offset },
  };
  return positions[position];
};

export const getBadgePosition = (
  position: CornerPosition,
  overlap: BadgeOverlap = "circular",
  offset?: BadgeOffset
): CSSProperties => {
  const baseOffset = overlap === "rectangular" ? "0%" : "14.6%";
  const offsetX = offset?.x ?? 0;
  const offsetY = offset?.y ?? 0;

  const positions: Record<CornerPosition, CSSProperties> = {
    "top-end": {
      top: `calc(${baseOffset} + ${offsetY}px)`,
      insetInlineEnd: `calc(${baseOffset} + ${offsetX}px)`,
      transform: `translate(${inlineSigned("50%")}, -50%)`,
    },
    "top-start": {
      top: `calc(${baseOffset} + ${offsetY}px)`,
      insetInlineStart: `calc(${baseOffset} - ${offsetX}px)`,
      transform: `translate(${inlineSigned("-50%")}, -50%)`,
    },
    "bottom-end": {
      bottom: `calc(${baseOffset} - ${offsetY}px)`,
      insetInlineEnd: `calc(${baseOffset} + ${offsetX}px)`,
      transform: `translate(${inlineSigned("50%")}, 50%)`,
    },
    "bottom-start": {
      bottom: `calc(${baseOffset} - ${offsetY}px)`,
      insetInlineStart: `calc(${baseOffset} - ${offsetX}px)`,
      transform: `translate(${inlineSigned("-50%")}, 50%)`,
    },
  };
  return positions[position];
};

export const getBadgeSizeClasses = (
  size: BadgeSize | undefined,
  dot: boolean
): { minWidth: string; height: string; fontSize?: string; lineHeight?: number } => {
  if (dot) {
    const dotSizes: Record<BadgeSize, { size: string }> = {
      xs: { size: "6px" },
      sm: { size: "8px" },
      md: { size: "10px" },
      lg: { size: "12px" },
    };
    const s = dotSizes[size || "md"];
    return { minWidth: s.size, height: s.size };
  }

  // Badge dimensions plus an explicit fontSize so the count inside the
  // bubble doesn't inherit the parent Avatar's larger initial font size.
  // The font scales roughly to 0.55 × badge height.
  const countSizes: Record<
    BadgeSize,
    { minWidth: string; height: string; fontSize: string }
  > = {
    xs: { minWidth: "14px", height: "14px", fontSize: "8px" },
    sm: { minWidth: "18px", height: "18px", fontSize: "10px" },
    md: { minWidth: "20px", height: "20px", fontSize: "11px" },
    lg: { minWidth: "24px", height: "24px", fontSize: "12px" },
  };
  const s = countSizes[size || "md"];
  return { minWidth: s.minWidth, height: s.height, fontSize: s.fontSize, lineHeight: 1 };
};

export const parseBorder = (
  bordered: boolean | string | undefined,
  generatedBorderColor?: string
): string | undefined => {
  if (!bordered) return undefined;
  if (typeof bordered === "string") return bordered;
  return `2px solid ${generatedBorderColor || "var(--cl-bg)"}`;
};
