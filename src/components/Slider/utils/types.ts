import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * One tick on the track.
 */
export interface SliderMark {
  /** Where on the track the mark sits, in the slider's own units. */
  value: number;
  /** What is drawn under it. Omit for a tick with no text. */
  label?: ReactNode;
}

export interface SliderClasses {
  /** Root container */
  root?: string;
  /** Label above the slider */
  label?: string;
  /** Description below the label */
  description?: string;
  /** Horizontal/vertical wrapper around track + thumbs */
  control?: string;
  /** Full-length track background */
  track?: string;
  /** Filled portion of the track */
  range?: string;
  /** Draggable thumb(s) */
  thumb?: string;
  /** Value tooltip above the thumb */
  value?: string;
  /** Mark tick container */
  mark?: string;
  /** The text under a mark's dot, when `showMarkLabels` is set. */
  markLabel?: string;
  /** The error or success message under the control */
  message?: string;
}

export type SliderValue = number | [number, number];

export interface SliderMarkRenderProps {
  value: number;
  label?: ReactNode;
  isActive: boolean;
  isDisabled: boolean;
  percent: number;
}

export interface SliderThumbRenderProps {
  value: number;
  index: number;
  isDragging: boolean;
  isDisabled: boolean;
}

/**
 * Props for the Slider component.
 *
 * @example Single value
 * ```tsx
 * <Slider value={50} onValueChange={setValue} />
 * ```
 *
 * @example Range
 * ```tsx
 * <Slider value={[20, 80]} onValueChange={setRange} />
 * ```
 */
export interface SliderProps
  extends Omit<
    ComponentPropsWithoutRef<"div">,
    "defaultValue" | "onChange" | "value"
  > {
  /** Current value (number for single, [min, max] tuple for range). For range mode, pass a tuple. There is no separate `range` prop. Not `currentValue`. */
  value?: SliderValue;
  /** Default uncontrolled value. */
  defaultValue?: SliderValue;
  /** Fires when the value changes. Not `onChange`. */
  onValueChange?: (value: SliderValue) => void;
  /** Fires with the final value when a drag ends or a key moves a thumb, and only if the value changed. */
  onValueCommit?: (value: SliderValue) => void;

  /** Minimum value. Default: 0 */
  min?: number;
  /** Maximum value. Default: 100 */
  max?: number;
  /** Step increment. Default: 1 */
  step?: number;

  /** Minimum distance between range thumbs. Default: 0 */
  minStepsBetweenThumbs?: number;

  /** Orientation. Default: "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Reverse the direction. Default: false */
  inverted?: boolean;

  /** Show value tooltip on hover/drag. Default: false */
  showTooltip?: boolean;
  /** Always show tooltip (not just on hover/drag). Default: false */
  tooltipAlways?: boolean;
  /** Format the tooltip display value. */
  formatTooltip?: (value: number) => string;

  /** Marks/ticks on the track. */
  marks?: SliderMark[];
  /** Show mark labels. Default: true when marks are provided */
  showMarkLabels?: boolean;

  /** Custom thumb content renderer. It renders inside the `role="slider"` element, so mark decorative content `aria-hidden` or a screen reader announces it with the value. */
  renderThumb?: (props: SliderThumbRenderProps) => ReactNode;
  /** Custom mark dot renderer. Return null to hide the default dot. */
  renderMark?: (props: SliderMarkRenderProps) => ReactNode;
  /** Size of mark dots in pixels. Default: 6 */
  markDotSize?: number;

  /**
   * Duration in ms of the click-to-jump animation when the user clicks a
   * mark or any point on the track. Set to 0 to disable animation. The
   * animation is automatically suppressed during an active drag so the
   * thumb tracks the cursor 1:1. Default: 200
   */
  animationDuration?: number;

  id?: string;
  name?: string;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  /** Error state flag. Pass message via `errorMessage`, not as a string here. */
  error?: boolean;
  errorMessage?: ReactNode;
  success?: boolean;
  successMessage?: ReactNode;
  loading?: boolean;

  classes?: SliderClasses;
  unstyled?: boolean;

  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Lands on the thumbs, joined with the description and the error message. */
  "aria-describedby"?: string;
  "aria-valuetext"?: string;
}
