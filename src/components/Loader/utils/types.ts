import type { HTMLAttributes } from "react";

/** CSS class overrides for CircularLoader sub-elements. */
export interface CircularLoaderClasses {
  /** Root wrapper element. */
  root?: string;
  /** SVG element. */
  control?: string;
  /** Background track circle. */
  track?: string;
  /** Foreground arc circle. */
  range?: string;
}

/** CSS class overrides for LinearLoader sub-elements. */
export interface LinearLoaderClasses {
  /** Root wrapper element. */
  root?: string;
  /** Animated bar element. */
  range?: string;
}

/** CSS class overrides for DotLoader sub-elements. */
export interface DotLoaderClasses {
  /** Root wrapper element. */
  root?: string;
  /** Individual dot element. */
  range?: string;
}

/** CSS class overrides for PulseLoader sub-elements. */
export interface PulseLoaderClasses {
  /** Root wrapper element. */
  root?: string;
  /** The core dot and every ripple ring. */
  range?: string;
}

/**
 * Props for the CircularLoader component.
 *
 * @example
 * ```tsx
 * <CircularLoader size={24} className="text-cl-accent" />
 * ```
 */
export interface CircularLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Width and height in pixels. Default: 20 */
  size?: number;
  /** Stroke width of track and arc. Default: 2 */
  thickness?: number;
  /** One spin, in milliseconds (lower = faster). Default: 750 */
  animationDuration?: number;
  /**
   * Background track color, painted as given. Default: currentColor, which the
   * `track` slot fades to 20%; a passed colour is not faded, so pass one strong
   * enough to read as a track.
   */
  trackColor?: string;
  /** Controls motion preferences. `"auto"` respects the user's OS setting. */
  reduceMotion?: boolean | "auto";
  /** CSS class overrides for sub-elements. */
  classes?: CircularLoaderClasses;
  /** Removes all default styling. */
  unstyled?: boolean;
}

export interface LinearLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Height of the bar in pixels. Default: 4 */
  height?: number;
  /** Width of the bar as a CSS value; the bar fills its container by default. Default: "100%" */
  width?: string | number;
  /** One animation cycle, in milliseconds. Default: 1500 */
  animationDuration?: number;
  /** Background track color, painted on the track only, so the bar keeps full strength. Default: currentColor at 20%. */
  trackColor?: string;
  /** Border radius in pixels. Default: 9999 (pill) */
  borderRadius?: number;
  /** Controls motion preferences. `"auto"` respects the user's OS setting. */
  reduceMotion?: boolean | "auto";
  /** CSS class overrides for sub-elements. */
  classes?: LinearLoaderClasses;
  /** Removes all default styling. */
  unstyled?: boolean;
}

export interface DotLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Diameter of each dot in pixels. Default: 8 */
  size?: number;
  /** Gap between dots in pixels. Default: 4 */
  gap?: number;
  /** Number of dots. Default: 3 */
  count?: number;
  /** One full bounce cycle, in milliseconds. Default: 1400 */
  animationDuration?: number;
  /** Controls motion preferences. `"auto"` respects the user's OS setting. */
  reduceMotion?: boolean | "auto";
  /** CSS class overrides for sub-elements. */
  classes?: DotLoaderClasses;
  /** Removes all default styling. */
  unstyled?: boolean;
}

export interface PulseLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Diameter of the circle in pixels. Default: 40 */
  size?: number;
  /** One animation cycle, in milliseconds. Default: 1500 */
  animationDuration?: number;
  /** Number of ripple rings. Default: 2 */
  rings?: number;
  /** Controls motion preferences. `"auto"` respects the user's OS setting. */
  reduceMotion?: boolean | "auto";
  /** CSS class overrides for sub-elements. */
  classes?: PulseLoaderClasses;
  /** Removes all default styling. */
  unstyled?: boolean;
}
