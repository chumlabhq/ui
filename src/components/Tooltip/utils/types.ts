import type { ReactNode, CSSProperties } from "react";

export type TooltipShadowPreset = "none" | "sm" | "md" | "lg" | "xl" | "2xl";
export type TooltipShadow = TooltipShadowPreset | (string & {});

export type TooltipWordWrap = "normal" | "break-word" | "nowrap";

export interface TooltipClasses {
  /** Trigger wrapper element */
  trigger?: string;
  /** Tooltip content container */
  content?: string;
  /** Arrow SVG element */
  arrow?: string;
}

/**
 * Props for the Tooltip component.
 *
 * @example
 * ```tsx
 * <Tooltip content="Help text" side="top"><button>Hover</button></Tooltip>
 * ```
 */
export interface TooltipBaseProps {
  children: ReactNode;
  /** Tooltip content (string or ReactNode). Not `title` or `text`. */
  content?: ReactNode;
  /** Tooltip position relative to trigger. Not `placement` or `position`. */
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  /** Gap in px between the trigger and the tooltip — from the arrow's tip when `showArrow` is on. Default: 6. */
  sideOffset?: number;
  alignOffset?: number;
  maxWidth?: string | number;
  wordWrap?: TooltipWordWrap;
  /** Delay in ms before the tooltip appears. Default: 200. */
  delayDuration?: number;
  hideDelayDuration?: number;
  /** Keeps the tooltip open while the pointer moves onto it (WCAG 1.4.13). `false` closes it as soon as the pointer leaves the trigger. Default: `true`. */
  hoverableContent?: boolean;
  /** Controlled open state. Use with `onOpenChange`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Callback when open state changes. Not `onVisibleChange`. */
  onOpenChange?: (open: boolean) => void;
  /** Show a small arrow pointing at the trigger. Default: true. */
  showArrow?: boolean;
  /** Height of the arrow in px; it is twice as wide. Default: 6. */
  arrowSize?: number;
  arrowColor?: string;
  disabled?: boolean;
  truncate?: boolean;
  truncateWidth?: number | string;
  shadow?: TooltipShadow;
  /** Stacking order of the tooltip. Default: 11000 (`LAYERS.tooltip`). */
  zIndex?: number;
  asChild?: boolean;
  triggerDisplay?: CSSProperties["display"];
  className?: string;
  style?: CSSProperties;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  classes?: TooltipClasses;
  unstyled?: boolean;
  contentStyle?: CSSProperties;
  arrowStyle?: CSSProperties;
  baseArrowStyle?: CSSProperties;
}

/**
 * `portalContainer` is read only on the portalled branch (`portal && portalTarget`),
 * so passing it with `portal={false}` typechecked and chose nothing.
 */
export type TooltipPortalTarget =
  | { portal?: true; portalContainer?: HTMLElement | null }
  | { portal: false; portalContainer?: never };

export type TooltipProps = TooltipBaseProps & TooltipPortalTarget;

