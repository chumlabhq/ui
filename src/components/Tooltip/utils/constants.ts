import type { CSSProperties } from "react";
import type { TooltipShadowPreset, TooltipWordWrap, TooltipClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

// The 0.18–0.45 alpha range carries one shadow across both surfaces: an
// alpha tuned for a white background goes nearly invisible on the dark one.
export const shadowPresets: Record<TooltipShadowPreset, string> = {
  none: "none",
  sm: "0 1px 2px rgba(0, 0, 0, 0.18)",
  md: "0 3px 8px rgba(0, 0, 0, 0.24)",
  lg: "0 6px 16px rgba(0, 0, 0, 0.30)",
  xl: "0 12px 28px rgba(0, 0, 0, 0.36)",
  "2xl": "0 20px 40px rgba(0, 0, 0, 0.45)",
};

export const isPresetShadow = (shadow: string): shadow is TooltipShadowPreset => {
  return shadow in shadowPresets;
};

export const wordWrapStyles: Record<TooltipWordWrap, CSSProperties> = {
  normal: { overflowWrap: "normal", whiteSpace: "normal" },
  "break-word": {
    overflowWrap: "break-word",
    wordBreak: "normal",
    whiteSpace: "normal",
  },
  nowrap: { overflowWrap: "normal", whiteSpace: "nowrap" },
};

/**
 * Tooltip default surface — small, subtle, elevated. Sits on
 * bg-cl-bg-elevated (slightly lighter than the page in dark mode, slightly
 * off-white in light mode) so it reads as a floating layer without
 * competing with the content underneath. Border is `border-cl-border-strong`,
 * not the standard hairline: in dark, bg-cl-bg-elevated is the same #0a0d12 as
 * the card a tooltip usually floats over and a black shadow does not show on
 * near-black, so the 0.08 hairline was the only edge and the bubble barely read
 * as a layer. Text is one size below body. Arrow shares the surface fill AND
 * the same stroke as the card so the pointer reads as a continuous extension
 * of the tooltip in either theme.
 */
export const DEFAULT_TOOLTIP_CLASSES: Required<TooltipClasses> = {
  trigger: "block truncate",
  content:
    "rounded-cl-md bg-cl-bg-elevated border border-cl-border-strong px-2.5 py-1.5 text-[12px] leading-[1.4] text-cl-text shadow-cl-md",
  arrow: "fill-cl-bg-elevated stroke-cl-border-strong [stroke-width:1]",
};

export const UNSTYLED_TOOLTIP_CLASSES: Required<TooltipClasses> =
  structuralOnly(DEFAULT_TOOLTIP_CLASSES);

/**
 * The span a Tooltip puts around a child it does not truncate. It takes the
 * consumer's `classes.trigger` like the truncating span, but not the default's
 * `truncate`: that is `overflow: hidden`, and the clip erased the focus ring of
 * the button inside it (ring and offset are a box-shadow outside the button's
 * box) — a keyboard user saw no focus on any wrapped trigger. Avatar,
 * CountryFlag and Stepper each undid the clip for their own trigger. Without
 * the clip, a wrapper in a flex row no longer shrinks below its child either —
 * a TabPanel tab list at phone width had each tab cut by 3 or 4px; now the row
 * scrolls as it is built to. `whitespace-nowrap` keeps the label on one line.
 *
 * Only on an inline-level wrapper, though. `white-space` inherits, so on a
 * `triggerDisplay="block"` wrapper — a card or a paragraph that fills its row —
 * it stopped every line inside from wrapping: at 320px the block demo's text
 * ran through its own padding into the border. A block-level trigger is as
 * wide as its container, and its content wraps as it would without a tooltip.
 */
export const TOOLTIP_WRAPPER_CLASSES = {
  default: "block whitespace-nowrap",
  unstyled: structuralOnly({ trigger: "block whitespace-nowrap" }).trigger,
  blockLevel: "block",
  blockLevelUnstyled: structuralOnly({ trigger: "block" }).trigger,
};

/**
 * The focus ring of the span a Tooltip makes focusable itself — around a child
 * with nothing focusable in it (a flag, an avatar, plain or truncated text).
 * Before, that span showed only the browser's default 1px outline, so Avatar
 * and CountryFlag each drew their own ring. An outline, not a box-shadow: it is
 * outside the span's own `overflow` clip and survives forced colours. Applied
 * only while the span is the focus target — never to an interactive child,
 * which has its own ring — and placed before the consumer's classes, so a
 * consumer's `focus-visible:outline-none` plus its own ring still wins.
 */
export const TOOLTIP_FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-cl-accent";

/**
 * `text-align: match-parent` for the truncating span, which carries `dir="auto"`:
 * without it `start` follows the text's own direction, not the container's.
 * Chromium parses only the `-webkit-` value, Firefox only the plain one.
 */
export const TRUNCATE_ALIGN = "[text-align:match-parent]";
export const TRUNCATE_ALIGN_PREFIXED = "[text-align:-webkit-match-parent]";

export const INTERACTIVE_TAGS = new Set([
  "button",
  "a",
  "input",
  "textarea",
  "select",
]);

export const INTERACTIVE_QUERY =
  "a[href],button,input,textarea,select,[tabindex]:not([tabindex='-1'])";
