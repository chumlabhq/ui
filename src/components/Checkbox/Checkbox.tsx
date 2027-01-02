import { forwardRef, useId, useEffect, useRef, useMemo, useCallback } from "react";
import type { CheckboxProps, CheckboxClasses } from "./utils/types.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import {
  SIZE_MAP,
  ICON_SIZE_MAP,
  SHAPE_CLASS_MAP,
  DEFAULT_CHECKBOX_CLASSES,
  UNSTYLED_CHECKBOX_CLASSES,
  CHECKBOX_STATE_CLASSES,
  CHECKBOX_SPINNER_CLASS,
  CHECKBOX_TOUCH_ROW_CLASS,
} from "./utils/constants.js";
import { CheckIcon as CheckIconDefault, IndeterminateIcon } from "./utils/icons.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useFormReset, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import { mergeRefs } from "../../utils/mergeRefs.js";

import { motionSafe, motionSafeClasses } from "../../utils/classLayers.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

/** WCAG 2.5.8's minimum target. The input's hit area is grown to it. */
const MIN_TARGET = 24;
/** The label's `gap-2`, between the box and the text. */
const LABEL_GAP = 8;
/**
 * Component: Checkbox
 *
 * Purpose:
 * Accessible checkbox with label, description, indeterminate state,
 * custom icons, sizes, shapes, and full form integration.
 *
 * AI Usage Guidelines:
 * - Use `checked` + `onCheckedChange` for controlled mode
 * - Use `indeterminate` for "select all" patterns (visual only)
 * - Use `shape` for square/rounded/circle variants
 * - Use `classes` for per-slot styling overrides
 *
 * Behavior:
 * - Native `<input type="checkbox">` inside implicit `<label>`
 * - `indeterminate` is set programmatically via ref
 * - Error/success messages use `role="alert"` for live announcements
 *
 * Reference:
 * - CHECKBOX.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/CheckboxDemo.tsx — live demo
 */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      id,
      name,
      label,
      description,
      checked: controlledChecked,
      defaultChecked = false,
      indeterminate = false,
      disabled = false,
      readOnly = false,
      required = false,
      onCheckedChange,
      onFocus,
      onBlur,
      error = false,
      errorMessage,
      success = false,
      successMessage,
      loading = false,
      size = "md",
      shape = "rounded",
      checkedIcon,
      uncheckedIcon,
      indeterminateIcon,
      classes: classesProp,
      unstyled = false,
      reduceMotion = "auto",
      className,
      style,
      "aria-describedby": ariaDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion(reduceMotion);

    const generatedId = useId();
    const checkboxId = id || generatedId;

    useAccessibleNameWarning("Checkbox", {
      label,
      "aria-label": (rest as Record<string, unknown>)["aria-label"],
      "aria-labelledby": (rest as Record<string, unknown>)["aria-labelledby"],
      title: (rest as Record<string, unknown>).title,
    });
    const errorId = `${checkboxId}-error`;
    const successId = `${checkboxId}-success`;
    const descriptionId = `${checkboxId}-description`;

    const internalRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMemo(() => mergeRefs(internalRef, ref), [ref]);

    const [isChecked, setIsChecked, resetChecked] = useControllableState({
      value: controlledChecked,
      defaultValue: defaultChecked,
      onChange: onCheckedChange,
    });
    useFormReset(internalRef, resetChecked, rest.form);

    useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    /**
     * The state paint, as plain utilities merged ahead of the consumer's
     * classes. As `data-[state=checked]:` variants inside the default string
     * they beat a consumer's `classes.control` — different merge groups, both
     * survive, the variant wins — which is why the demo's "Green theme" and
     * "Pink theme" both rendered blue. `data-state` is still on the element for
     * anyone targeting it in CSS.
     */
    const isFilled = isChecked || indeterminate;
    const isValid = !error && success;
    // ADR 001: `unstyled` is "no palette", and every state class is colour.
    // The check mark stays (it draws in `currentColor`), as do the `data-state`
    // hooks a consumer's own classes target.
    const stateClassName = unstyled ? "" : cn(
      isFilled && (error
        ? CHECKBOX_STATE_CLASSES.filledError
        : isValid ? CHECKBOX_STATE_CLASSES.filledSuccess : CHECKBOX_STATE_CLASSES.filled),
      !isFilled && isValid && CHECKBOX_STATE_CLASSES.success,
      !isFilled && error && CHECKBOX_STATE_CLASSES.error,
      !isFilled && !error && !isValid && !disabled && !readOnly && !loading && CHECKBOX_STATE_CLASSES.idle,
    );

    // A radius is decoration too. Merged ahead of `classes.control`, like the
    // state paint: joined after it, the default `rounded` dropped a consumer's
    // `rounded-[3px]` in the merge.
    const shapeClass = shape && !unstyled ? SHAPE_CLASS_MAP[shape] : "";

    const baseClassesRaw = unstyled ? UNSTYLED_CHECKBOX_CLASSES : DEFAULT_CHECKBOX_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const mergedClasses: Required<CheckboxClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        group: mergeSlot(baseClasses.group, classesProp?.group),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        control: mergeSlot(cn(baseClasses.control, stateClassName, shapeClass), classesProp?.control),
        itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
        message: mergeSlot(baseClasses.message, classesProp?.message),
      }),
      [classesProp, baseClasses, stateClassName, shapeClass],
    );

    const { boxSize, iconSize } = useMemo(() => {
      if (typeof size === "number") {
        return { boxSize: size, iconSize: Math.round(size * 0.6) };
      }
      return { boxSize: SIZE_MAP[size], iconSize: ICON_SIZE_MAP[size] };
    }, [size]);

    const sizeStyle = useMemo(() => {
      if (!boxSize) return undefined;
      return { width: boxSize, height: boxSize };
    }, [boxSize]);

    // A box under 24px (xs 14, sm 16, md 20) gets its invisible input grown
    // past the box edges to 24x24, so the tap target meets WCAG 2.5.8 without
    // changing what is drawn or the row's layout. The border is 2px and the
    // input sits inside it, hence the `- 2`.
    const hitInset = boxSize ? -(Math.max(0, (MIN_TARGET - boxSize) / 2) + 2) : 0;

    const hasText = Boolean(label || description);
    // 44px touch row, labelled and styled only (CHECKBOX_TOUCH_ROW_CLASS).
    const touchRowClass = hasText && !unstyled ? CHECKBOX_TOUCH_ROW_CLASS : undefined;
    const rootStyle = useMemo(
      () =>
        hasText && boxSize
          ? ({ "--cl-checkbox-indent": `${boxSize + LABEL_GAP}px`, ...style } as React.CSSProperties)
          : style,
      [hasText, boxSize, style],
    );


    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!disabled && !readOnly && !loading) {
          setIsChecked(event.target.checked);
        }
      },
      [disabled, readOnly, loading, setIsChecked],
    );

    // Motion is decorative (ADR 001): `unstyled` drops the spin, and so does
    // reduced motion. The arc stays, still marking the box as busy.
    const spinnerClass = unstyled ? "" : motionSafe(CHECKBOX_SPINNER_CLASS, prefersReducedMotion);

    const renderedIcon = useMemo(() => {
      if (loading) {
        return (
          <svg
            aria-hidden="true"
            // Written as a condition, although this branch only runs while
            // `loading`: the docs generator reads the attribute's own
            // expression, and a bare `""` was documented as always present.
            // `|| undefined`, like every other flag here: `loading ? "" :
            // undefined` documented the empty string as its one value, a blank
            // VALUES cell where every other value-less row shows "—".
            data-checkbox-spinner={loading || undefined}
            className={cn(spinnerClass, mergedClasses.itemIndicator) || undefined}
            // `animate-spin`'s transform makes the svg a stacking context that
            // paints above the absolutely positioned input, so without this it
            // was the hit target over the box centre and showed the control's
            // `cursor: pointer` in place of the input's `cursor: progress`.
            // Inline, so `unstyled` and consumer classes cannot drop it.
            style={{ width: iconSize, height: iconSize, pointerEvents: "none" }}
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      }
      if (indeterminate) {
        return indeterminateIcon || <IndeterminateIcon className={mergedClasses.itemIndicator || undefined} size={iconSize} />;
      }
      if (isChecked) {
        return checkedIcon || <CheckIconDefault className={mergedClasses.itemIndicator || undefined} size={iconSize} />;
      }
      return uncheckedIcon || null;
    }, [loading, indeterminate, isChecked, indeterminateIcon, checkedIcon, uncheckedIcon, mergedClasses.itemIndicator, iconSize, spinnerClass]);

    const describedBy = [
      ariaDescribedBy,
      description ? descriptionId : null,
      error && errorMessage ? errorId : null,
      success && !error && successMessage ? successId : null,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        className={cn(mergedClasses.root, className) || undefined}
        style={rootStyle}
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        data-error={error || undefined}
        data-checked={isChecked || undefined}
        data-indeterminate={indeterminate || undefined}
        // ADR 002 R4: state is one attribute with a value, which is what a
        // consumer targets after the checked/unchecked/indeterminate keys go.
        // Radix Checkbox spells it exactly this way.
        data-state={indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked"}
        data-size={typeof size === "string" ? size : undefined}
        data-shape={shape || undefined}
        data-reduce-motion={prefersReducedMotion || undefined}
        data-loading={loading || undefined}
        data-valid={(!error && success) || undefined}
      >
        {/* `w-fit`: a block-level flex label stretched across its container,
            so a click in the empty space right of the text toggled the box.
            `group/checkbox` lets hovering the text light the box's border. */}
        <label
          className={cn("group/checkbox flex w-fit max-w-full items-start gap-2", touchRowClass)}
          style={{ cursor: disabled ? "not-allowed" : loading ? "progress" : "pointer" }}
        >
          <span
            className={cn(mergedClasses.control) || undefined}
            style={{ ...sizeStyle, position: "relative" }}
            data-checked={isChecked || undefined}
            data-indeterminate={indeterminate || undefined}
            data-state={indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked"}
            data-disabled={disabled || undefined}
            data-readonly={readOnly || undefined}
            data-error={error || undefined}
            data-valid={isValid || undefined}
            data-loading={loading || undefined}
          >
            <input
              ref={mergedRef}
              type="checkbox"
              id={checkboxId}
              name={name}
              checked={isChecked}
              // Loading keeps the input focusable (so Tab does not skip it and
              // aria-busy is reachable) and blocks the change in handleChange.
              disabled={disabled}
              aria-disabled={(loading && !disabled) || undefined}
              aria-busy={loading || undefined}
              readOnly={readOnly}
              aria-readonly={readOnly || undefined}
              required={required}
              onChange={handleChange}
              onFocus={onFocus}
              onBlur={onBlur}
              aria-checked={indeterminate ? "mixed" : undefined}
              aria-invalid={error || undefined}
              aria-describedby={describedBy || undefined}
              aria-required={required || undefined}
              style={{
                position: "absolute",
                inset: hitInset,
                // Explicit, not `auto`: an absolutely positioned checkbox is a
                // replaced element, and WebKit sizes it at its intrinsic 12px
                // from `auto` however far the insets reach.
                width: `calc(100% + ${-2 * hitInset}px)`,
                height: `calc(100% + ${-2 * hitInset}px)`,
                opacity: 0,
                margin: 0,
                padding: 0,
                cursor: disabled ? "not-allowed" : loading ? "progress" : "pointer",
              }}
              {...rest}
            />
            {renderedIcon}
          </span>

          {(label || description) && (
            <span className={mergedClasses.group || undefined} data-loading={loading || undefined}>
              {label && (
                <span className={mergedClasses.label || undefined} data-loading={loading || undefined}>
                  {label}
                  {required && <span aria-hidden="true"> *</span>}
                </span>
              )}
              {description && (
                <span id={descriptionId} className={mergedClasses.description || undefined}>
                  {description}
                </span>
              )}
            </span>
          )}
        </label>

        {loading && <span role="status" style={SR_ONLY_STYLE}>Loading</span>}
        <ErrorAlert id={errorId} className={mergedClasses.message || undefined} message={error && errorMessage} />

        <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && successMessage} />
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
