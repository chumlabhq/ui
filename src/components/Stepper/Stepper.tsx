import {
  forwardRef,
  Fragment,
  memo,
  useId,
  useCallback,
  useRef,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type KeyboardEvent,
  type FocusEvent,
  type CSSProperties,
} from "react";
import type {
  StepperProps,
  StepStatus,
  StepTooltipConfig,
  StepperTooltipDefaults,
  StepperClasses,
  StepRenderProps,
  Step,
} from "./utils/types.js";
import { CheckIcon, ErrorIcon, DotIcon } from "./utils/icons.js";
import { Tooltip } from "../Tooltip/index.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { isTooltipConfig } from "../../utils/isTooltipConfig.js";
import { isRtl } from "../../utils/isBrowser.js";
import {
  DEFAULT_STEPPER_CLASSES,
  UNSTYLED_STEPPER_CLASSES,
  INDICATOR_SIZE,
  ICON_SIZE,
  INDICATOR_VAR,
} from "./utils/constants.js";
import { structuralOnly, motionSafeClasses } from "../../utils/classLayers.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

const EMPTY_TOOLTIP_DEFAULTS: StepperTooltipDefaults = {};

const defaultGetStepStatus = (
  _stepId: string | number,
  index: number,
  activeIndex: number,
): StepStatus => {
  if (activeIndex === -1) return "pending";
  if (index < activeIndex) return "completed";
  if (index === activeIndex) return "active";
  return "pending";
};

const defaultIsStepClickable = (
  _stepId: string | number,
  status: StepStatus,
): boolean => status === "completed" || status === "active";

const CONNECTOR_OFFSET = "calc(var(--cl-step) / 2 - 1px)";

/**
 * The horizontal connector's `<li>`. The first string is the one the flex-shrink
 * gate keys its exclusion on; the second raises the minimum so a line is left
 * once the padding is taken out. `min-w-2 px-1` and `sm:min-w-4 sm:px-2` left
 * exactly 0 px of line, so every stepper whose root sized to its content (any
 * flex row, which is where the docs put them) drew no connectors at all.
 * Below `sm` the minimum is 12 px with 2 px of padding, an 8 px line: 16 px
 * with 4 px of padding, the same line, left a four-step stepper 13 px wider
 * than its card on a 390 px phone, so the last label was cut under the fade.
 * The start side, where a label ends, keeps 4 px (`ps-1`): at 2 px the line
 * touched the word ("Details—"). The minimum line is 6 px there, so the
 * stepper is no wider.
 */
const CONNECTOR_ITEM = cn("flex-1 min-w-2 px-1 sm:min-w-4 sm:px-2", "min-w-3 px-0.5 ps-1 sm:min-w-10");

/** The box a step trigger's stretched hit area fills, so the label and description under the circle take the click too. */
const STEP_ITEM_POSITION = "relative";

/** The list never grows past its container; a long one scrolls inside it instead. */
const ROOT_MAX_WIDTH = "max-w-full";

/** How wide the fade is at an edge of a list that scrolls sideways. */
const EDGE_FADE_PX = 24;
const EDGE_FADE = `${EDGE_FADE_PX}px`;

/**
 * Scrolls a sideways list just far enough that `el` is clear of the faded
 * edges. Only the list moves, never the page, and the browser clamps a scroll
 * past either end, so a step already at the unfaded start stays put. Works in
 * RTL too: a smaller `scrollLeft` reveals what is on the left in both.
 */
const revealInList = (list: HTMLElement, el: Element) => {
  const l = list.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  // Nothing laid out (hidden, or not rendered yet): nothing to measure against.
  if (!l.width || !r.width) return;
  if (r.left < l.left + EDGE_FADE_PX) list.scrollLeft -= l.left + EDGE_FADE_PX - r.left;
  else if (r.right > l.right - EDGE_FADE_PX) list.scrollLeft += r.right - (l.right - EDGE_FADE_PX);
};

type Overflow = { start: boolean; end: boolean };
const NO_OVERFLOW: Overflow = { start: false, end: false };

/** A mask that fades whichever physical edges have steps scrolled past them. */
const edgeMask = ({ start, end }: Overflow, rtl: boolean): string | undefined => {
  if (!start && !end) return undefined;
  const left = rtl ? end : start;
  const right = rtl ? start : end;
  return `linear-gradient(to right, ${left ? "transparent" : "#000"}, #000 ${left ? EDGE_FADE : "0px"}, #000 calc(100% - ${right ? EDGE_FADE : "0px"}), ${right ? "transparent" : "#000"})`;
};

interface StepItemInternalProps {
  step: Step;
  index: number;
  totalSteps: number;
  status: StepStatus;
  isClickable: boolean;
  isDisabled: boolean;
  isTabbable: boolean;
  isLast: boolean;
  variant: "numbered" | "icon" | "dot";
  orientation: "horizontal" | "vertical";
  labelPosition: "bottom" | "end";
  showLabels: boolean;
  showDescriptions: boolean;
  showConnectors: boolean;
  completedIcon?: ReactNode;
  errorIcon?: ReactNode;
  onStepClick: (stepId: string | number) => void;
  onStepKeyDown: (e: KeyboardEvent<HTMLElement>, index: number) => void;
  setStepRef: (index: number, el: HTMLElement | null) => void;
  showTooltips: boolean;
  tooltipDefaults: StepperTooltipDefaults;
  classes: Required<StepperClasses>;
  /** Variant sizing, already split by `unstyled` at the parent. */
  sizeClasses: { indicator: string; icon: string };
  nextStepStatus?: StepStatus;
  /** The whole stepper is disabled, so the connectors dim with the steps. */
  rootDisabled: boolean;
}

/**
 * `data-status` is this component's own enum
 * (completed | active | pending | error). `data-state` is the library-wide one,
 * and `error` is not a position in it — an errored step is still active or
 * pending — so it carries `data-invalid` alongside rather than replacing the
 * state.
 */
const stateAttrsFor = (status: string) =>
  ({
    "data-state":
      status === "completed" ? "completed" : status === "active" ? "active" : "inactive",
    "data-invalid": status === "error" ? true : undefined,
  }) as const;

const StepItem = memo(function StepItem({
  step,
  index,
  totalSteps,
  status,
  isClickable,
  isDisabled,
  isTabbable,
  isLast,
  variant,
  orientation,
  labelPosition,
  showLabels,
  showDescriptions,
  showConnectors,
  completedIcon,
  errorIcon,
  onStepClick,
  onStepKeyDown,
  setStepRef,
  showTooltips,
  tooltipDefaults,
  classes,
  sizeClasses,
  nextStepStatus,
  rootDisabled,
}: StepItemInternalProps) {
  const isHorizontal = orientation === "horizontal";
  const isLabelBottom = labelPosition === "bottom";
  const isInteractive = isClickable;

  const indicatorSizeClass = sizeClasses.indicator;
  const iconSizeClass = sizeClasses.icon;

  const iconClassName = cn(iconSizeClass, classes.itemIcon);

  const getIndicatorContent = (): ReactNode => {
    if (status === "completed") {
      const icon = step.completedIcon || completedIcon;
      if (icon) return icon;
      // A completed dot is solid; the active one keeps the centre. Both drew
      // the same ring, so three done-or-current dots could not be told apart.
      if (variant === "dot") return null;
      return <CheckIcon className={iconClassName} />;
    }
    if (status === "error") {
      const icon = step.errorIcon || errorIcon;
      if (icon) return icon;
      return <ErrorIcon className={iconClassName} />;
    }
    if (variant === "icon" && step.icon) {
      return step.icon;
    }
    if (variant === "dot") {
      return <DotIcon className={iconClassName} />;
    }
    return <span aria-hidden="true">{index + 1}</span>;
  };

  const handleClick = () => onStepClick(step.id);
  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    onStepKeyDown(e, index);
  };

  const needsAriaLabel = !showLabels || (variant === "dot" && !step.label);
  const stepLabelText = typeof step.label === "string"
    ? step.label
    : `Step ${index + 1} of ${totalSteps}`;
  const statusSuffix = status === "completed" ? ", completed"
    : status === "error" ? ", error"
    : status === "active" ? ", current"
    : "";
  const stepAriaLabel = needsAriaLabel
    ? `${stepLabelText}${statusSuffix}`
    : undefined;
  const statusText = !needsAriaLabel && status !== "active" && statusSuffix ? (
    <span style={SR_ONLY_STYLE}>{statusSuffix}</span>
  ) : null;

  const wrapWithTooltip = (content: ReactNode): ReactNode => {
    if (!showTooltips || !step.tooltip) return content;
    const stepTooltip = step.tooltip;
    const config = isTooltipConfig<StepTooltipConfig>(stepTooltip)
      ? stepTooltip
      : { content: stepTooltip };

    return (
      <Tooltip
        content={config.content}
        side={config.side ?? tooltipDefaults.side ?? "top"}
        align={config.align ?? tooltipDefaults.align ?? "center"}
        sideOffset={config.sideOffset ?? tooltipDefaults.sideOffset ?? 6}
        alignOffset={config.alignOffset ?? tooltipDefaults.alignOffset ?? 0}
        maxWidth={config.maxWidth ?? tooltipDefaults.maxWidth ?? 300}
        delayDuration={
          config.delayDuration ?? tooltipDefaults.delayDuration ?? 200
        }
        showArrow={config.showArrow ?? tooltipDefaults.showArrow ?? true}
        arrowColor={config.arrowColor ?? tooltipDefaults.arrowColor}
        shadow={config.shadow ?? tooltipDefaults.shadow ?? "lg"}
        classes={{
          content: config.contentClassName ?? tooltipDefaults.contentClassName,
          arrow: config.arrowClassName ?? tooltipDefaults.arrowClassName,
        }}
        contentStyle={config.contentStyle ?? tooltipDefaults.contentStyle}
        arrowStyle={config.arrowStyle ?? tooltipDefaults.arrowStyle}
      >
        {content}
      </Tooltip>
    );
  };
  const indicatorStatusClass = undefined;

  const indicator = (
    <div
      className={cn(
        indicatorSizeClass,
        classes.itemIndicator,
        indicatorStatusClass,
      )}
      data-status={status}
      {...stateAttrsFor(status)}
      data-variant={variant}
      aria-hidden="true"
    >
      {getIndicatorContent()}
    </div>
  );

  const labelContent =
    (showLabels || showDescriptions) && (step.label || step.description) ? (
      <div
        className={cn(
          classes.row,
        )}
        data-align={isLabelBottom ? "bottom" : undefined}
      >
        {showLabels && step.label && (
          <span
            className={cn(
              classes.itemText,
            )}
            data-status={status}
      {...stateAttrsFor(status)}
          >
            {step.label}
          </span>
        )}
        {showDescriptions && step.description && (
          <span
            className={cn(
              classes.description,
            )}
            data-status={status}
      {...stateAttrsFor(status)}
          >
            {step.description}
          </span>
        )}
      </div>
    ) : null;

  const sharedAriaLabel =
    stepAriaLabel ||
    (showLabels ? (statusSuffix ? `${stepLabelText}${statusSuffix}` : undefined) : undefined);

  if (!isHorizontal) {
    const verticalConnector =
      showConnectors && !isLast ? (
        <div
          className={cn(
            classes.separator,
          )}
          style={{ marginInlineStart: CONNECTOR_OFFSET }}
          data-orientation={orientation}
          data-disabled={rootDisabled || undefined}
          data-status={status}
      {...stateAttrsFor(status)}
          data-next-status={nextStepStatus}
          aria-hidden="true"
        />
      ) : null;

    const stepContent = isInteractive ? (
      <button
        ref={(el) => setStepRef(index, el)}
        type="button"
        tabIndex={isTabbable ? 0 : -1}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        aria-current={status === "active" ? "step" : undefined}
        aria-label={sharedAriaLabel}
        className={classes.trigger}
        data-status={status}
      {...stateAttrsFor(status)}
        data-clickable="true"
      >
        {indicator}
        {labelContent}
      </button>
    ) : (
      <div
        ref={(el) => setStepRef(index, el)}
        role="group"
        aria-current={status === "active" ? "step" : undefined}
        aria-disabled={isDisabled || undefined}
        aria-label={sharedAriaLabel}
        className={classes.trigger}
        data-status={status}
      {...stateAttrsFor(status)}
        data-disabled={isDisabled || undefined}
      >
        {indicator}
        {labelContent}
      </div>
    );

    return (
      <li
        className={classes.item}
        data-status={status}
      {...stateAttrsFor(status)}
        data-orientation={orientation}
        // ADR 002 R4: the states stepDisabled and stepInteractive named. Clickable
        // is not the inverse of disabled — a step ahead of the current one is
        // neither clickable nor disabled.
        data-disabled={isDisabled || undefined}
        data-clickable={isClickable || undefined}
      >
        {wrapWithTooltip(stepContent)}
        {verticalConnector}
      </li>
    );
  }

  if (isLabelBottom) {
    // Button wraps only the indicator for clean connector alignment
    const bottomAriaLabel = `${stepLabelText}${statusSuffix}`;

    const indicatorEl = isInteractive ? (
      <button
        ref={(el) => setStepRef(index, el)}
        type="button"
        tabIndex={isTabbable ? 0 : -1}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        aria-current={status === "active" ? "step" : undefined}
        aria-label={bottomAriaLabel}
        className={classes.indicatorTrigger}
        data-status={status}
      {...stateAttrsFor(status)}
        data-clickable="true"
      >
        {indicator}
      </button>
    ) : (
      <div
        ref={(el) => setStepRef(index, el)}
        role="group"
        aria-current={status === "active" ? "step" : undefined}
        aria-disabled={isDisabled || undefined}
        aria-label={bottomAriaLabel}
        
        data-status={status}
      {...stateAttrsFor(status)}
        data-disabled={isDisabled || undefined}
      >
        {indicator}
      </div>
    );

    return (
      <li
        className={cn(
          STEP_ITEM_POSITION,
          classes.item,
        )}
        data-status={status}
      {...stateAttrsFor(status)}
        data-disabled={isDisabled || undefined}
        data-clickable={isClickable || undefined}
        data-orientation={orientation}
      >
        {wrapWithTooltip(indicatorEl)}
        {labelContent && (
          <div className="mt-2">
            {labelContent}
          </div>
        )}
      </li>
    );
  }

  const stepContent = isInteractive ? (
    <button
      ref={(el) => setStepRef(index, el)}
      type="button"
      tabIndex={isTabbable ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-current={status === "active" ? "step" : undefined}
      aria-label={stepAriaLabel}
      className={classes.trigger}
      data-status={status}
      {...stateAttrsFor(status)}
      data-clickable="true"
    >
      {indicator}
      {labelContent}
      {statusText}
    </button>
  ) : (
    <div
      ref={(el) => setStepRef(index, el)}
      role="group"
      aria-current={status === "active" ? "step" : undefined}
      aria-disabled={isDisabled || undefined}
      aria-label={stepAriaLabel}
      className={classes.trigger}
      data-status={status}
      {...stateAttrsFor(status)}
      data-disabled={isDisabled || undefined}
    >
      {indicator}
      {labelContent}
      {statusText}
    </div>
  );

  return (
    <li
      className={classes.item}
      data-status={status}
      {...stateAttrsFor(status)}
      data-orientation={orientation}
      data-disabled={isDisabled || undefined}
      data-clickable={isClickable || undefined}
    >
      {wrapWithTooltip(stepContent)}
    </li>
  );
});

/**
 * Component: Stepper
 *
 * Purpose: Step progress indicator with numbered/icon variants, horizontal/vertical
 * layouts, clickable steps, and keyboard navigation.
 *
 * AI Usage Guidelines:
 * - Pass `steps` array with `id` and `label`
 * - Use `value` + `onValueChange` for controlled active step
 * - Use `isStepClickable` to control which steps are interactive
 * - Use `variant="icon"` for icon-based indicators
 *
 * Reference: STEPPER.ai.md (this directory), src/pages/demo/StepperDemo.tsx
 */
const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      steps = [],
      value: valueProp,
      defaultValue,
      onValueChange,
      orientation = "horizontal",
      variant = "numbered",
      activationMode = "manual",
      isStepClickable,
      getStepStatus,
      showLabels = true,
      showDescriptions = false,
      showConnectors = true,
      labelPosition = "end",
      completedIcon,
      errorIcon,
      fullWidth = false,
      "aria-label": ariaLabel = "Progress",
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      showTooltips = false,
      tooltipDefaults = EMPTY_TOOLTIP_DEFAULTS,
      indicatorSize: indicatorSizeProp,
      classes: classesProp,
      unstyled = false,
      className,
      style,
      id: idProp,
      disabled = false,
      loop = false,
      reduceMotion = "auto",
      renderStep,
      beforeStepChange,
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion(reduceMotion);
    const baseClassesRaw = unstyled
      ? UNSTYLED_STEPPER_CLASSES
      : DEFAULT_STEPPER_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    // Variant sizing is a default class set like any other, so it takes the
    // same ADR 001 split: `w-7 h-7` survives `unstyled`, `text-xs font-medium`
    // does not. Resolved here because `variant` is a Stepper-level prop.
    const variantSizeClasses = useMemo(() => {
      const raw = {
        indicator: INDICATOR_SIZE[variant] ?? INDICATOR_SIZE.numbered,
        icon: ICON_SIZE[variant] ?? ICON_SIZE.numbered,
      };
      return unstyled ? structuralOnly(raw) : raw;
    }, [variant, unstyled]);

    const mergedClasses: Required<StepperClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        list: mergeSlot(baseClasses.list, classesProp?.list),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
        itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
        indicatorTrigger:
          mergeSlot(baseClasses.indicatorTrigger, classesProp?.indicatorTrigger),
        itemIcon:
          mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
        row: mergeSlot(baseClasses.row, classesProp?.row),
        itemText: mergeSlot(baseClasses.itemText, classesProp?.itemText),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        separator: mergeSlot(baseClasses.separator, classesProp?.separator),
      }),
      [classesProp, baseClasses],
    );

    const generatedId = useId();
    const stepperId = idProp || generatedId;

    const [activeValue, setActiveValue] = useControllableState<
      string | number
    >({
      value: valueProp,
      defaultValue: defaultValue ?? steps[0]?.id ?? "",
      onChange: onValueChange,
      component: "Stepper",
    });

    const activeStepExists = steps.some((s) => s.id === activeValue);
    const resolvedValue = activeStepExists
      ? activeValue
      : (steps[0]?.id ?? "");

    useEffect(() => {
      if (valueProp !== undefined) return;
      if (!activeStepExists && steps.length > 0) {
        setActiveValue(steps[0].id);
      }
    }, [steps, activeStepExists, valueProp, setActiveValue]);

    const activeIndex = steps.findIndex((step) => step.id === resolvedValue);
    const getStatus = getStepStatus || defaultGetStepStatus;
    const checkClickable = isStepClickable || defaultIsStepClickable;

    const stepRefs = useRef<(HTMLElement | null)[]>([]);
    const getStatusRef = useRef(getStatus);
    const checkClickableRef = useRef(checkClickable);
    const beforeStepChangeRef = useRef(beforeStepChange);
    const resolvedValueRef = useRef(resolvedValue);
    const lastFocusedStepRef = useRef(-1);
    /** The element that had focus, to tell "it was unmounted" from "focus moved away". */
    const lastFocusedElRef = useRef<HTMLElement | null>(null);
    const blurCheckRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
      getStatusRef.current = getStatus;
      checkClickableRef.current = checkClickable;
      beforeStepChangeRef.current = beforeStepChange;
      resolvedValueRef.current = resolvedValue;
    });

    useEffect(() => {
      stepRefs.current = stepRefs.current.slice(0, steps.length);
    }, [steps.length]);

    const setStepRef = useCallback(
      (index: number, el: HTMLElement | null) => {
        stepRefs.current[index] = el;
      },
      [],
    );

    const handleStepClick = useCallback(
      (stepId: string | number) => {
        if (
          beforeStepChangeRef.current &&
          !beforeStepChangeRef.current(stepId, resolvedValueRef.current)
        ) {
          return;
        }
        setActiveValue(stepId);
      },
      [setActiveValue],
    );

    const handleStepKeyDown = useCallback(
      (e: KeyboardEvent<HTMLElement>, index: number) => {
        const isHorizontal = orientation === "horizontal";
        const isRTL = isRtl(e.currentTarget);

        let forwardKey: string;
        let backwardKey: string;

        if (isHorizontal) {
          forwardKey = isRTL ? "ArrowLeft" : "ArrowRight";
          backwardKey = isRTL ? "ArrowRight" : "ArrowLeft";
        } else {
          forwardKey = "ArrowDown";
          backwardKey = "ArrowUp";
        }

        const currentGetStatus = getStatusRef.current;
        const currentCheckClickable = checkClickableRef.current;

        // Only steps that rendered a button can take focus: `renderStep` can
        // replace one with markup of its own, and landing on it swallowed the
        // key, so arrows could never cross it.
        const interactiveEntries = steps
          .map((step, idx) => ({ step, idx }))
          .filter(({ step, idx }) => {
            if (step.disabled || disabled) return false;
            if (stepRefs.current[idx]?.tagName !== "BUTTON") return false;
            const status = currentGetStatus(step.id, idx, activeIndex);
            return currentCheckClickable(step.id, status);
          });

        const currentInteractiveIndex = interactiveEntries.findIndex(
          ({ idx }) => idx === index,
        );

        if (currentInteractiveIndex < 0) return;

        let nextEntry: (typeof interactiveEntries)[0] | undefined;

        switch (e.key) {
          case forwardKey:
            e.preventDefault();
            if (loop) {
              nextEntry =
                interactiveEntries[
                  (currentInteractiveIndex + 1) % interactiveEntries.length
                ];
            } else {
              const nextIdx = Math.min(
                currentInteractiveIndex + 1,
                interactiveEntries.length - 1,
              );
              if (nextIdx === currentInteractiveIndex) return;
              nextEntry = interactiveEntries[nextIdx];
            }
            break;
          case backwardKey:
            e.preventDefault();
            if (loop) {
              nextEntry =
                interactiveEntries[
                  (currentInteractiveIndex - 1 + interactiveEntries.length) %
                    interactiveEntries.length
                ];
            } else {
              const prevIdx = Math.max(currentInteractiveIndex - 1, 0);
              if (prevIdx === currentInteractiveIndex) return;
              nextEntry = interactiveEntries[prevIdx];
            }
            break;
          case "Home":
            e.preventDefault();
            nextEntry = interactiveEntries[0];
            break;
          case "End":
            e.preventDefault();
            nextEntry = interactiveEntries[interactiveEntries.length - 1];
            break;
          default:
            return;
        }

        if (nextEntry) {
          stepRefs.current[nextEntry.idx]?.focus();
          if (activationMode === "automatic") {
            handleStepClick(nextEntry.step.id);
          }
        }
      },
      [
        steps,
        orientation,
        loop,
        disabled,
        activeIndex,
        activationMode,
        handleStepClick,
      ],
    );

    const tabbableIndex = (() => {
      const activeInteractiveIdx = steps.findIndex((step, idx) => {
        if (step.disabled || disabled) return false;
        const status = getStatus(step.id, idx, activeIndex);
        return idx === activeIndex && checkClickable(step.id, status);
      });
      if (activeInteractiveIdx >= 0) return activeInteractiveIdx;

      return steps.findIndex((step, idx) => {
        if (step.disabled || disabled) return false;
        const status = getStatus(step.id, idx, activeIndex);
        return checkClickable(step.id, status);
      });
    })();

    /*
     * `renderStep` can swap a step for markup of its own, so the step the roving
     * tabindex picked may have no element to focus. It was the active step in
     * the docs' example, every other step was tabIndex -1, and the stepper
     * dropped out of the tab order. Once committed, a missing ref hands the
     * stop to the nearest navigable step that did render.
     */
    const [fallbackTabbable, setFallbackTabbable] = useState(-1);
    useEffect(() => {
      let next = -1;
      if (tabbableIndex >= 0 && !stepRefs.current[tabbableIndex]) {
        let best = Infinity;
        steps.forEach((step, idx) => {
          if (step.disabled || disabled) return;
          if (!stepRefs.current[idx] || stepRefs.current[idx]?.tagName !== "BUTTON") return;
          const distance = Math.abs(idx - tabbableIndex);
          if (distance < best) {
            best = distance;
            next = idx;
          }
        });
      }
      // Reads the committed DOM, which only an effect can; settles in one pass.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFallbackTabbable((prev) => (prev === next ? prev : next));
    }, [tabbableIndex, steps, disabled, renderStep]);
    const effectiveTabbable = fallbackTabbable >= 0 ? fallbackTabbable : tabbableIndex;

    /*
     * A horizontal list that scrolls sideways said so in no way: steps past
     * the edge were cut mid-circle, with no fade and no scrollbar on touch, and
     * a keyboard user could reach none of them when they were not navigable.
     * While it overflows, the list fades the edges that have steps beyond them,
     * joins the tab order so arrow keys scroll it, and keeps the active step
     * in view.
     */
    const listRef = useRef<HTMLOListElement>(null);
    const [overflow, setOverflow] = useState<Overflow>(NO_OVERFLOW);
    const [listRtl, setListRtl] = useState(false);
    const isHorizontalList = orientation === "horizontal";
    useEffect(() => {
      const list = listRef.current;
      if (!list || !isHorizontalList) return;
      const measure = () => {
        const max = list.scrollWidth - list.clientWidth;
        const rtl = isRtl(list);
        // RTL scrolls from 0 to negative in every current engine.
        const fromStart = rtl ? -list.scrollLeft : list.scrollLeft;
        const next = max > 1
          ? { start: fromStart > 1, end: fromStart < max - 1 }
          : NO_OVERFLOW;
        setListRtl(rtl);
        setOverflow((prev) =>
          prev.start === next.start && prev.end === next.end ? prev : next,
        );
      };
      measure();
      list.addEventListener("scroll", measure, { passive: true });
      const observer =
        typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
      observer?.observe(list);
      for (const child of list.children) observer?.observe(child);
      return () => {
        list.removeEventListener("scroll", measure);
        observer?.disconnect();
      };
    }, [isHorizontalList, steps.length]);

    const isOverflowing = isHorizontalList && (overflow.start || overflow.end);
    useEffect(() => {
      const list = listRef.current;
      if (!list || !isHorizontalList || !isOverflowing || activeIndex < 0) return;
      const item = list.querySelectorAll<HTMLElement>(":scope > li:not([role=presentation])")[activeIndex];
      if (!item) return;
      revealInList(list, item);
    }, [activeIndex, isHorizontalList, isOverflowing]);

    const isOverflowingRef = useRef(isOverflowing);
    useEffect(() => {
      isOverflowingRef.current = isOverflowing;
    });

    /*
     * A step focused while part of it sat under a faded edge stayed there: the
     * browser only scrolls a focused element that is out of view, and a step
     * under the fade is in view, with its number and the ring's edge faded
     * out. So focus reveals it past the fade as well.
     */
    const handleListFocus = useCallback(
      (e: FocusEvent<HTMLOListElement>) => {
        const target = e.target as HTMLElement;
        const index = stepRefs.current.findIndex(
          (el) => el === target || el?.contains(target),
        );
        if (index >= 0) {
          lastFocusedStepRef.current = index;
          lastFocusedElRef.current = stepRefs.current[index];
        }
        if (target !== e.currentTarget && isOverflowingRef.current) {
          revealInList(e.currentTarget, target);
        }
      },
      [],
    );

    /**
     * Home and End on the focused list jump to its ends. The browser scrolls a
     * focused scroller with the arrow keys but gives Home and End to the page,
     * so the last of many steps was fifteen ArrowRight presses away and End
     * scrolled the stepper off-screen. Keys pressed on a step are the step's.
     */
    const handleListKeyDown = useCallback(
      (e: KeyboardEvent<HTMLOListElement>) => {
        if (e.target !== e.currentTarget) return;
        if (e.key !== "Home" && e.key !== "End") return;
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const list = e.currentTarget;
        const max = list.scrollWidth - list.clientWidth;
        // RTL scrolls from 0 to negative in every current engine.
        const end = isRtl(list) ? -max : max;
        list.scrollLeft = e.key === "Home" ? 0 : end;
      },
      [],
    );

    const forgetFocusedStep = useCallback(() => {
      lastFocusedStepRef.current = -1;
      lastFocusedElRef.current = null;
    }, []);

    /*
     * Focus leaving for another element forgets the step at once. Leaving for
     * nowhere (no relatedTarget) is also what removing the focused step looks
     * like in Chromium, which fires focusout from inside React's commit, so
     * that case is settled after the commit's effects have had their turn.
     */
    const handleListBlur = useCallback(
      (e: FocusEvent<HTMLOListElement>) => {
        const next = e.relatedTarget as Node | null;
        if (next && e.currentTarget.contains(next)) return;
        if (next) {
          forgetFocusedStep();
          return;
        }
        clearTimeout(blurCheckRef.current);
        blurCheckRef.current = setTimeout(() => {
          const el = lastFocusedElRef.current;
          if (el?.isConnected && !el.contains(document.activeElement)) forgetFocusedStep();
        });
      },
      [forgetFocusedStep],
    );
    useEffect(() => () => clearTimeout(blurCheckRef.current), []);

    /*
     * Activating a step can unmount the element that has focus: a step that
     * stops being clickable swaps its button for a group, and `renderStep` can
     * swap the active step for markup of its own, which the docs' example does
     * on every change. Focus fell to <body> and the next arrow key did nothing.
     * When the focused step's element is gone and focus went nowhere, it moves
     * to the roving step if that rendered a button, else to the nearest one.
     */
    useEffect(() => {
      const idx = lastFocusedStepRef.current;
      const el = lastFocusedElRef.current;
      if (idx < 0 || !el || el.isConnected) return;
      forgetFocusedStep();

      const active = document.activeElement;
      if (active && active !== document.body && active.isConnected) return;

      const focusable = (i: number) => {
        const node = stepRefs.current[i];
        return !!node && node.tagName === "BUTTON" && !steps[i]?.disabled && !disabled;
      };
      // `tabbableIndex`, not `effectiveTabbable`: the fallback is state, a render behind.
      let target = focusable(tabbableIndex) ? tabbableIndex : -1;
      if (target < 0) {
        let best = Infinity;
        steps.forEach((_, i) => {
          const distance = Math.abs(i - idx);
          if (focusable(i) && distance < best) {
            best = distance;
            target = i;
          }
        });
      }
      if (target >= 0) stepRefs.current[target]?.focus();
    });

    const edgeFade = unstyled || !isHorizontalList ? undefined : edgeMask(overflow, listRtl);
    const listStyle: CSSProperties | undefined =
      indicatorSizeProp === undefined && !edgeFade
        ? undefined
        : ({
            ...(indicatorSizeProp === undefined ? null : { "--cl-step": `${indicatorSizeProp}px` }),
            ...(edgeFade ? { maskImage: edgeFade, WebkitMaskImage: edgeFade } : null),
          } as CSSProperties);

    return (
      <div
        ref={ref}
        id={stepperId}
        role="navigation"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className={cn(ROOT_MAX_WIDTH, fullWidth && "w-full", mergedClasses.root, className)}
        style={style}
        data-orientation={orientation}
        data-variant={variant}
        data-disabled={disabled || undefined}
        data-reduce-motion={prefersReducedMotion || undefined}
      >
        <ol
          ref={listRef}
          tabIndex={isOverflowing ? 0 : undefined}
          className={cn(
            orientation === "horizontal"
              ? `flex w-full overflow-x-auto ${labelPosition === "bottom" ? "items-start" : "items-center"}`
              : "flex flex-col",
            indicatorSizeProp === undefined && INDICATOR_VAR[variant],
            mergedClasses.list,
          )}
          style={listStyle}
          data-orientation={orientation}
          onFocus={handleListFocus}
          onBlur={handleListBlur}
          onKeyDown={isOverflowing ? handleListKeyDown : undefined}
        >
          {steps.map((step, index) => {
            const status = getStatus(step.id, index, activeIndex);
            const isDisabled = step.disabled || disabled;
            const clickable = !isDisabled && checkClickable(step.id, status);
            const isTabbable = index === effectiveTabbable;
            const isLast = index === steps.length - 1;
            const nextStatus =
              !isLast
                ? getStatus(steps[index + 1].id, index + 1, activeIndex)
                : undefined;

            const itemProps: StepItemInternalProps = {
              step,
              index,
              totalSteps: steps.length,
              status,
              isClickable: clickable,
              isDisabled,
              isTabbable,
              isLast,
              variant,
              sizeClasses: variantSizeClasses,
              orientation,
              labelPosition,
              showLabels,
              showDescriptions,
              showConnectors,
              completedIcon,
              errorIcon,
              onStepClick: handleStepClick,
              onStepKeyDown: handleStepKeyDown,
              setStepRef,
              showTooltips,
              tooltipDefaults,
              classes: mergedClasses,
              nextStepStatus: nextStatus,
              rootDisabled: disabled,
            };

            const stepElement = renderStep
              ? (() => {
                  const renderProps: StepRenderProps = {
                    step,
                    index,
                    status,
                    isClickable: clickable,
                    isDisabled,
                    nextStepStatus: nextStatus,
                  };
                  return (
                    <Fragment key={step.id}>
                      {renderStep(
                        renderProps,
                        (<StepItem {...itemProps} />) as React.ReactElement,
                      )}
                    </Fragment>
                  );
                })()
              : <StepItem key={step.id} {...itemProps} />;

            // For horizontal mode, render connector between steps (not inside them).
            // The connector is a separate flex item in the <ol> that fills space.
            // For labelPosition="bottom" + items-start, offset the connector to
            // align with indicator center.
            if (orientation === "horizontal" && showConnectors && !isLast) {
              const connectorStyle = labelPosition === "bottom"
                ? { marginTop: CONNECTOR_OFFSET }
                : undefined;

              return (
                <Fragment key={step.id}>
                  {stepElement}
                  <li
                    role="presentation"
                    aria-hidden="true"
                    className={CONNECTOR_ITEM}
                  >
                    <div
                      className={cn(
                        mergedClasses.separator,
                      )}
                      style={connectorStyle}
                      data-orientation={orientation}
                      data-disabled={disabled || undefined}
                      data-status={status}
      {...stateAttrsFor(status)}
                      data-next-status={nextStatus}
                    />
                  </li>
                </Fragment>
              );
            }

            return stepElement;
          })}
        </ol>
      </div>
    );
  },
);

Stepper.displayName = "Stepper";

export default Stepper;
