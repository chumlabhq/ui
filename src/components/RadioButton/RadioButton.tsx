import { forwardRef, createContext, useContext, useId, useMemo, useCallback, useRef } from "react";
import type { KeyboardEvent } from "react";
import type {
  RadioButtonProps,
  RadioButtonClasses,
  RadioGroupProps,
  RadioGroupClasses,
  RadioButtonSize,
} from "./utils/types.js";
import type { FocusEvent } from "react";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { isRtl } from "../../utils/isBrowser.js";
import { CircularLoader } from "../Loader/index.js";
import {
  SIZE_MAP,
  ICON_SIZE_MAP,
  DEFAULT_RADIO_CLASSES,
  UNSTYLED_RADIO_CLASSES,
  DEFAULT_RADIO_GROUP_CLASSES,
  UNSTYLED_RADIO_GROUP_CLASSES,
  RADIO_IDLE_CLASS,
  RADIO_BARE_TOUCH_CLASS,
  RADIO_GROUP_LOADING_ROW_CLASS,
  UNSTYLED_RADIO_GROUP_LOADING_ROW_CLASS,
  RADIO_GROUP_LOADER_CLASS,
} from "./utils/constants.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useFormReset, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";

import { motionSafeClasses } from "../../utils/classLayers.js";

interface RadioGroupContextValue {
  name: string;
  required?: boolean;
  selectedValue: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: boolean;
  /** `success` without `error`: the one validity state an item paints. */
  valid?: boolean;
  size?: RadioButtonSize;
  unstyled?: boolean;
  reduceMotion?: boolean;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
}

const ARROW_STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

function useRadioGroupContext() {
  const ctx = useContext(RadioGroupContext);
  if (!ctx) {
    throw new Error("RadioButton must be used within a RadioGroup.");
  }
  return ctx;
}

/**
 * Component: RadioGroup + RadioButton
 *
 * Purpose: Radio button group with labels, descriptions, custom icons, sizes, and validation.
 * Uses native <input type="radio"> for full browser keyboard support.
 *
 * Reference: RADIOBUTTON.ai.md (this directory), src/pages/demo/RadioButtonDemo.tsx
 */
const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      value: controlledValue,
      defaultValue = "",
      onValueChange,
      onFocus,
      onBlur,
      label,
      description,
      name,
      required = false,
      disabled = false,
      error = false,
      errorMessage,
      success = false,
      successMessage,
      loading = false,
      size = "md",
      orientation = "vertical",
      classes: classesProp,
      unstyled = false,
      reduceMotion = "auto",
      children,
      className,
      "aria-describedby": ariaDescribedBy,
      onKeyDown: onKeyDownProp,
      ...rest
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion(reduceMotion);

    const generatedId = useId();
    const groupId = rest.id || generatedId;
    const labelId = `${groupId}-label`;

    // `radiogroup` takes no name from the radios inside it, so a group without
    // `label` is announced as "group" and nothing else. The library cannot
    // supply the name; it can say that one is missing.
    useAccessibleNameWarning("RadioGroup", {
      label,
      // Read off `rest` rather than destructured: both attributes are spread
      // onto the group element and neither has its own prop.
      "aria-label": (rest as Record<string, unknown>)["aria-label"],
      "aria-labelledby": (rest as Record<string, unknown>)["aria-labelledby"],
    });
    const descriptionId = `${groupId}-description`;
    const errorId = `${groupId}-error`;
    const successId = `${groupId}-success`;

    const [selectedValue, setSelectedValue, resetSelected] = useControllableState({
      value: controlledValue,
      defaultValue,
      onChange: onValueChange,
    });
    const groupRef = useRef<HTMLDivElement>(null);
    const mergedGroupRef = useMemo(() => mergeRefs(groupRef, ref), [ref]);
    useFormReset(groupRef, resetSelected);

    const handleSelect = useCallback(
      (value: string) => {
        if (!disabled) {
          setSelectedValue(value);
        }
      },
      [disabled, setSelectedValue],
    );

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDownProp?.(event);
        const step = ARROW_STEP[event.key];
        const radio = event.target as HTMLInputElement;
        if (!step || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || radio.type !== "radio") return;
        const radios = [...event.currentTarget.querySelectorAll<HTMLInputElement>("input:enabled")].filter((r) => r.name === radio.name);
        const inline = event.key === "ArrowLeft" || event.key === "ArrowRight";
        const next = radios[(radios.indexOf(radio) + (inline && isRtl(radio) ? -step : step) + radios.length) % radios.length];
        event.preventDefault();
        next.focus();
        next.click();
      },
      [onKeyDownProp],
    );

    const baseClassesRaw = unstyled ? UNSTYLED_RADIO_GROUP_CLASSES : DEFAULT_RADIO_GROUP_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    // `groupClasses`, not `mergedClasses`: RadioButton below has its own
    // `mergedClasses`, and the docs generator follows a slot by the variable's
    // name across the file, so one name credited the group's root with the
    // item's <label> and the item's root with the group's <div>.
    const groupClasses: Required<RadioGroupClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        message: mergeSlot(baseClasses.message, classesProp?.message),
      }),
      [classesProp, baseClasses],
    );

    const describedBy = [
      ariaDescribedBy,
      description ? descriptionId : null,
      error && errorMessage ? errorId : null,
      success && !error && successMessage ? successId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const ctxValue = useMemo<RadioGroupContextValue>(
      () => ({
        name: name || generatedId,
        required,
        selectedValue,
        onSelect: handleSelect,
        // A loading group disables its radios so they can't be operated by
        // keyboard mid-flight, not just visually dimmed.
        disabled: disabled || loading,
        loading,
        error,
        valid: !error && success,
        size,
        unstyled,
        reduceMotion: prefersReducedMotion,
        onFocus,
        onBlur,
      }),
      [name, generatedId, required, selectedValue, handleSelect, disabled, loading, error, success, size, unstyled, prefersReducedMotion, onFocus, onBlur],
    );

    const groupLabel = (
      <span id={labelId} className={groupClasses.label || undefined}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
    );
    const groupLoader = (
      <CircularLoader
        size={16}
        thickness={2}
        reduceMotion={reduceMotion}
        unstyled={unstyled}
        className={unstyled ? undefined : RADIO_GROUP_LOADER_CLASS}
      />
    );

    return (
      <RadioGroupContext.Provider value={ctxValue}>
        <div
          ref={mergedGroupRef}
          role="radiogroup"
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={describedBy || undefined}
          aria-required={required || undefined}
          aria-invalid={error || undefined}
          aria-busy={loading || undefined}
          className={cn(groupClasses.root, className) || undefined}
          data-disabled={disabled || undefined}
          data-error={error || undefined}
          data-orientation={orientation}
          data-reduce-motion={prefersReducedMotion || undefined}
          data-loading={loading || undefined}
          data-valid={(!error && success) || undefined}
          onKeyDown={handleKeyDown}
          {...rest}
        >
          {label && !loading && groupLabel}
          {/* Loading puts the spinner beside the group's label, not as a row
              under the options: a bare 16px ring left-aligned under the
              circles read as one more, broken radio rather than the group
              being busy. Outside the label span, so the group's name stays
              the label and does not gain the loader's "Loading". */}
          {label && loading && (
            <div className={unstyled ? UNSTYLED_RADIO_GROUP_LOADING_ROW_CLASS : RADIO_GROUP_LOADING_ROW_CLASS}>
              {groupLabel}
              {groupLoader}
            </div>
          )}

          {description && (
            <span id={descriptionId} className={groupClasses.description || undefined}>
              {description}
            </span>
          )}

          <div className={cn(
            "flex",
            orientation === "horizontal" ? "flex-row flex-wrap gap-4" : "flex-col gap-2",
          ) || undefined}>
            {children}
            {loading && !label && groupLoader}
          </div>

          <ErrorAlert id={errorId} className={groupClasses.message || undefined} message={error && errorMessage} />

          <SuccessStatus id={successId} className={groupClasses.message || undefined} message={success && !error && successMessage} />
        </div>
      </RadioGroupContext.Provider>
    );
  },
);

RadioGroup.displayName = "RadioGroup";

const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(
  (
    {
      value,
      label,
      description,
      disabled: disabledProp = false,
      size: sizeProp,
      checkedIcon,
      uncheckedIcon,
      classes: classesProp,
      className,
      id: idProp,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const ctx = useRadioGroupContext();

    const isDisabled = disabledProp || ctx.disabled;
    const isChecked = ctx.selectedValue === value;
    const size = sizeProp ?? ctx.size;
    const unstyled = ctx.unstyled;

    const generatedId = useId();
    const radioId = idProp || generatedId;

    const baseClassesRaw = unstyled ? UNSTYLED_RADIO_CLASSES : DEFAULT_RADIO_CLASSES;
    const baseClasses = motionSafeClasses(
      baseClassesRaw,
      // The group already resolved prop-vs-query into `ctx.reduceMotion`; the
      // classes read that rather than the query on its own.
      ctx.reduceMotion === true,
    );
    // Hover lights only an empty, neutral, operable circle. Folded in before
    // the consumer's `control` so their own border classes still win.
    const isIdle = !unstyled && !isChecked && !isDisabled && !ctx.error && !ctx.valid;
    // No visible text: the circle alone is the touch target (RADIO_BARE_TOUCH_CLASS).
    const isBare = !unstyled && !label && !description;
    const mergedClasses: Required<RadioButtonClasses> = useMemo(
      () => ({
        root: mergeSlot(cn(baseClasses.root, isBare && RADIO_BARE_TOUCH_CLASS), classesProp?.root),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        control: mergeSlot(cn(baseClasses.control, isIdle && RADIO_IDLE_CLASS), classesProp?.control),
        itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
      }),
      [classesProp, baseClasses, isIdle, isBare],
    );

    const { boxSize, iconSize } = useMemo(() => {
      if (size === undefined) {
        return { boxSize: undefined, iconSize: undefined };
      }
      if (typeof size === "number") {
        return { boxSize: size, iconSize: Math.round(size * 0.5) };
      }
      return { boxSize: SIZE_MAP[size], iconSize: ICON_SIZE_MAP[size] };
    }, [size]);

    const sizeStyle = useMemo(() => {
      if (!boxSize) return undefined;
      return { width: boxSize, height: boxSize };
    }, [boxSize]);

    const handleChange = useCallback(() => {
      if (!isDisabled) {
        ctx.onSelect(value);
      }
    }, [isDisabled, ctx, value]);

    const renderedIcon = useMemo(() => {
      if (isChecked) {
        return (
          checkedIcon || (
            <span
              className={mergedClasses.itemIndicator || undefined}
              style={{
                width: iconSize ?? 10,
                height: iconSize ?? 10,
                borderRadius: "50%",
                // `currentColor`: the checked control sets `text-cl-on-accent`,
                // the token made for marks on an accent fill. `--cl-text` (the
                // previous value) is its inverse — 2.41:1 on the dark accent,
                // under the 3:1 a graphic needs — and painted a white dot in
                // dark but a black one in light. A consumer who recolours the
                // fill sets the dot with `text-*` on `control`.
                backgroundColor: "currentColor",
                display: "block",
              }}
            />
          )
        );
      }
      return uncheckedIcon || null;
    }, [isChecked, checkedIcon, uncheckedIcon, mergedClasses.itemIndicator, iconSize]);

    return (
      <label
        htmlFor={radioId}
        className={cn(mergedClasses.root, className) || undefined}
        style={{ cursor: ctx.loading ? "progress" : isDisabled ? "not-allowed" : "pointer" }}
        data-checked={isChecked || undefined}
        data-state={isChecked ? "checked" : "unchecked"}
        data-disabled={isDisabled || undefined}
        data-loading={ctx.loading || undefined}
        data-value={value}
        {...rest}
      >
        <span
          className={mergedClasses.control || undefined}
          style={{ ...sizeStyle, position: "relative" }}
          data-checked={isChecked || undefined}
          data-state={isChecked ? "checked" : "unchecked"}
          data-disabled={isDisabled || undefined}
          data-error={ctx.error || undefined}
          data-valid={ctx.valid || undefined}
        >
          <input
            ref={ref}
            type="radio"
            id={radioId}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            name={ctx.name}
            value={value}
            required={ctx.required || undefined}
            checked={isChecked}
            disabled={isDisabled}
            onChange={handleChange}
            onFocus={ctx.onFocus}
            onBlur={ctx.onBlur}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: 0,
              margin: 0,
              padding: 0,
              cursor: ctx.loading ? "progress" : isDisabled ? "not-allowed" : "pointer",
            }}
          />
          {renderedIcon}
        </span>

        {(label || description) && (
          <span className="flex flex-col">
            {label && (
              <span className={mergedClasses.label || undefined}>{label}</span>
            )}
            {description && (
              <span className={mergedClasses.description || undefined}>{description}</span>
            )}
          </span>
        )}
      </label>
    );
  },
);

RadioButton.displayName = "RadioButton";

export default RadioGroup;
export { RadioButton };
