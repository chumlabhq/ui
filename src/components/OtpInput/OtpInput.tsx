import React, {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useMemo,
  useState,
} from "react";
import type { OtpInputProps, OtpInputClasses } from "./utils/types.js";
import { DEFAULT_OTPINPUT_CLASSES, UNSTYLED_OTPINPUT_CLASSES, OTPINPUT_FULL_WIDTH } from "./utils/constants.js";
import { OtpInputLabel } from "./components/OtpInputLabel.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";
export { OtpInputLabel };

/**
 * Component: OtpInput
 *
 * Purpose: One-time password input with per-character fields, paste support, and validation.
 *
 * AI Usage Guidelines:
 * - Use `length` to set number of digits (default 6)
 * - Use `inputPattern` for the accepted character set (default `"\\d*"`)
 * - Use `groups` for visual grouping (e.g., [3,3])
 * - Use `inputType="password"` for password-style dots
 *
 * Reference: OTPINPUT.ai.md (this directory), src/pages/demo/OtpInputDemo.tsx
 */
const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
  (
    {
      length = 6,
      value: controlledValue,
      defaultValue,
      onValueChange,
      onComplete,
      label,
      description,
      required = false,
      error = false,
      errorMessage,
      success = false,
      successMessage,
      loading = false,
      disabled = false,
      groups,
      separator,
      allowPaste = true,
      autoFocusFirst = false,
      inputType = "text",
      inputPattern = "\\d*",
      inputClassNames,
      fullWidth = false,
      renderInput,
      validate,
      inputAriaLabel,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      classes: classesProp,
      unstyled = false,
      id,
      name,
      className,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const successId = `${inputId}-success`;
    const descriptionId = `${inputId}-description`;
    const labelId = `${inputId}-label`;
    /**
     * A custom `validate` replaces the default digits-only pattern rather than
     * sitting beside it: a letters-only `validate` left `pattern="\d*"` on the
     * cells, so the browser flagged valid letters as a pattern mismatch and
     * phones offered a number pad. Any other `inputPattern` is kept.
     */
    const resolvedPattern = validate && inputPattern === "\\d*" ? undefined : inputPattern;
    // What a cell reads on focus: focus lands on the cells, never the group.
    const valid = !error && success;
    const cellDescribedBy =
      [description ? descriptionId : null, error && errorMessage ? errorId : null, success && !error && successMessage ? successId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const [value, setValue, resetValue] = useControllableState({
      value: controlledValue,
      defaultValue: defaultValue ?? "",
      onChange: onValueChange,
    });

    const fireChange = setValue;

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const firstCellRef = useRef<HTMLInputElement | null>(null);
    const lastCompletedRef = useRef<string>("");

    const mergedRef = useMemo(
      () =>
        mergeRefs(ref, (node: HTMLInputElement | null) => {
          inputRefs.current[0] = node;
          firstCellRef.current = node;
        }),
      [ref],
    );

    React.useEffect(() => {
      if (autoFocusFirst && inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    }, [autoFocusFirst]);

    const prefersReducedMotion = useReducedMotion();
    const baseClassesRaw = unstyled ? UNSTYLED_OTPINPUT_CLASSES : DEFAULT_OTPINPUT_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const mergedClasses: Required<OtpInputClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        group: mergeSlot(baseClasses.group, classesProp?.group),
        input: mergeSlot(baseClasses.input, classesProp?.input),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        message: mergeSlot(baseClasses.message, classesProp?.message),
        separator: mergeSlot(baseClasses.separator, classesProp?.separator),
        description: mergeSlot(baseClasses.description, classesProp?.description),
      }),
      [classesProp, baseClasses],
    );

    /**
     * `inputPattern` is the single source for what a slot accepts.
     *
     * It already set the `pattern` attribute, chose `inputMode` and named the
     * slots "Digit" or "Character" — but nothing filtered, because `pattern` is
     * form-validation metadata the browser does not apply to typing. A default
     * OtpInput therefore told the browser, the soft keyboard and the screen
     * reader that it wanted digits, and then accepted letters (E2E-TRIAGE.md).
     * Deriving `validate` from the same pattern makes the four agree.
     *
     * The pattern is a whole-value regex by HTML's definition, so it is
     * anchored and tested one character at a time.
     */
    const patternTest = useMemo(() => {
      if (!resolvedPattern) return null;
      try {
        const re = new RegExp(`^(?:${resolvedPattern})$`);
        return (char: string) => re.test(char);
      } catch {
        // An unparseable pattern still reaches the DOM attribute, where the
        // browser ignores it. Filtering on it would reject every keystroke.
        return null;
      }
    }, [resolvedPattern]);

    /** An explicit `validate` wins; otherwise the pattern is the rule. */
    const acceptsChar = validate ?? patternTest ?? undefined;

    /**
     * Asked of the resolved pattern rather than compared against the literal
     * `"\\d*"`, so `[0-9]` and `\\d` are recognised as numeric too.
     */
    const digitsOnly = useMemo(
      () =>
        inputType === "tel" ||
        (!!acceptsChar &&
          "0123456789".split("").every(acceptsChar) &&
          !acceptsChar("a")),
      [inputType, acceptsChar],
    );

    /**
     * Which cell holds which character. The emitted value is the characters
     * joined without gaps (the public contract), so it cannot say that the 5
     * typed into an empty cell 4 belongs in cell 4 — rebuilt from the value, it
     * slid to cell 1, and clearing a middle cell shifted every later digit left.
     * The slots remember positions for as long as they still agree with the
     * value; a value set from outside (Clear, a reset, a parent) wins.
     */
    const [slots, setSlots] = useState<string[] | null>(null);

    const valueArray = useMemo(() => {
      if (slots && slots.length === length && slots.join("") === value) return slots;
      const arr = value.split("").slice(0, length);
      while (arr.length < length) arr.push("");
      return arr;
    }, [slots, value, length]);

    const prevValueRef = useRef(value);
    if (prevValueRef.current !== value) {
      prevValueRef.current = value;
      if (value.length < length) lastCompletedRef.current = "";
    }

    const focusInput = useCallback(
      (index: number) => {
        if (index >= 0 && index < length) inputRefs.current[index]?.focus();
      },
      [length],
    );

    const handleComplete = useCallback(
      (newValue: string) => {
        if (lastCompletedRef.current !== newValue) {
          lastCompletedRef.current = newValue;
          onComplete?.(newValue);
        }
      },
      [onComplete],
    );

    /** Stores the slots, emits their joined value, and reports a full code. */
    const commit = useCallback(
      (newValueArray: string[]) => {
        setSlots(newValueArray);
        const newValue = newValueArray.join("");
        fireChange(newValue);
        if (newValueArray.every((c) => c !== "")) handleComplete(newValue);
      },
      [fireChange, handleComplete],
    );

    /** Returns false when the typed character was refused. */
    const handleChange = useCallback(
      (index: number, inputValue: string): boolean => {
        if (inputValue.length > 1) {
          const newValueArray = [...valueArray];
          let filledCount = 0;
          for (const char of inputValue) {
            if (filledCount >= length) break;
            if (acceptsChar && !acceptsChar(char)) continue;
            newValueArray[filledCount] = char;
            filledCount++;
          }
          commit(newValueArray);
          if (filledCount > 0) focusInput(Math.min(filledCount - 1, length - 1));
          return filledCount > 0;
        }

        const char = inputValue.slice(0, 1);
        if (char && acceptsChar && !acceptsChar(char)) return false;
        const newValueArray = [...valueArray];
        newValueArray[index] = char;
        commit(newValueArray);
        if (char && index < length - 1) focusInput(index + 1);
        return true;
      },
      [valueArray, commit, length, focusInput, acceptsChar],
    );

    const handleKeyDown = useCallback(
      (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        const { key } = e;
        /*
         * A filled cell takes the typed character itself. With `maxLength={1}`
         * the browser only replaces the digit while it is selected, and a
         * refused keystroke re-renders the cell and drops that selection, so
         * the next valid key was swallowed. Keys that are not one character,
         * shortcuts and IME composition keep the native path.
         */
        if (
          key.length === 1 &&
          valueArray[index] &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          !e.nativeEvent.isComposing
        ) {
          e.preventDefault();
          handleChange(index, key);
          return;
        }
        if (key === "Backspace") {
          e.preventDefault();
          const newValueArray = [...valueArray];
          if (valueArray[index]) {
            // Clear this cell and stay: the next key refills it.
            newValueArray[index] = "";
            commit(newValueArray);
          } else if (index > 0) {
            newValueArray[index - 1] = "";
            commit(newValueArray);
            focusInput(index - 1);
          }
          return;
        }
        if (key === "Delete") { e.preventDefault(); const arr = [...valueArray]; arr[index] = ""; commit(arr); return; }
        if (key === "ArrowLeft") { e.preventDefault(); focusInput(index - 1); return; }
        if (key === "ArrowRight") { e.preventDefault(); focusInput(index + 1); return; }
        if (key === "Home") { e.preventDefault(); focusInput(0); return; }
        if (key === "End") { e.preventDefault(); focusInput(length - 1); return; }
      },
      [valueArray, commit, focusInput, length, handleChange],
    );

    const handlePaste = useCallback(
      (e: React.ClipboardEvent<HTMLDivElement>) => {
        if (!allowPaste) return;
        const pastedData = e.clipboardData.getData("text").trim();
        if (!pastedData) return;
        e.preventDefault();
        const accepted = [...pastedData].filter((char) => !acceptsChar || acceptsChar(char)).slice(0, length);
        if (accepted.length === 0) return;
        /*
         * A paste that fits from the focused cell goes there, like typing; a
         * code too long for the cells that remain starts from the first cell.
         */
        const focusedIndex = Number(
          (e.target as HTMLElement).closest?.("[data-index]")?.getAttribute("data-index"),
        );
        const start =
          Number.isInteger(focusedIndex) && accepted.length <= length - focusedIndex ? focusedIndex : 0;
        const newValueArray = [...valueArray];
        accepted.forEach((char, i) => {
          newValueArray[start + i] = char;
        });
        commit(newValueArray);
        focusInput(start + accepted.length - 1);
      },
      [allowPaste, valueArray, commit, length, focusInput, acceptsChar],
    );

    const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => { e.target.select(); }, []);

    const createInputProps = useCallback(
      (index: number) => {
        const individualClassName = inputClassNames?.[index] || undefined;
        // Named for the generated data-attribute table, which quotes the condition.
        const filled = !!valueArray[index];
        // Each cell's own id, so a cell can list itself after the label in `aria-labelledby`.
        const cellId = index === 0 ? inputId : `${inputId}-${index}`;
        const resolvedInputMode = digitsOnly ? ("numeric" as const) : ("text" as const);

        return {
          ref:
            index === 0
              ? mergedRef
              : (el: HTMLInputElement | null) => {
                  inputRefs.current[index] = el;
                },
          id: label || index === 0 ? cellId : undefined,
          type: inputType,
          inputMode: resolvedInputMode,
          pattern: resolvedPattern,
          autoComplete: index === 0 ? "one-time-code" : "off",
          "aria-label": inputAriaLabel
            ? inputAriaLabel(index, length)
            : `${digitsOnly ? "Digit" : "Character"} ${index + 1} of ${length}`,
          // The visible label first, then the cell's own position, so the
          // name carries the words on screen (WCAG 2.5.3).
          "aria-labelledby": label ? `${labelId} ${cellId}` : undefined,
          "aria-invalid": error || undefined,
          "aria-required": required || undefined,
          "aria-describedby": cellDescribedBy,
          value: valueArray[index],
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            if (handleChange(index, e.target.value)) return;
            // React restores the refused cell after this handler and the
            // selection goes with it; select again so the next key replaces.
            const cell = e.target;
            setTimeout(() => {
              if (cell.ownerDocument.activeElement === cell) cell.select();
            }, 0);
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => handleKeyDown(index, e),
          onFocus: handleFocus,
          onMouseUp: (e: React.MouseEvent<HTMLInputElement>) => {
            if (e.currentTarget.value) e.preventDefault();
          },
          onPaste: allowPaste ? undefined : (e: React.ClipboardEvent<HTMLInputElement>) => e.preventDefault(),
          disabled: disabled || loading,
          maxLength: 1,
          /*
           * Through `mergeSlot`, like `classes.input`: a per-field
           * `border-cl-error` has to drop the default `hover:` and
           * `focus-visible:` border colours, which otherwise outrank it and
           * turned every coloured cell grey on hover and accent on focus.
           */
          className: mergeSlot(cn(mergedClasses.input, fullWidth && "flex-1 min-w-0"), individualClassName),
          "data-index": index,
          "data-disabled": disabled || undefined,
          "data-error": error || undefined,
          "data-valid": valid || undefined,
          "data-filled": filled || undefined,
        };
      },
      [inputClassNames, inputId, labelId, label, fullWidth, inputType, resolvedPattern, digitsOnly, length, error, valid, required, cellDescribedBy, valueArray, handleChange, handleKeyDown, handleFocus, disabled, loading, mergedClasses, inputAriaLabel, allowPaste, mergedRef],
    );

    const renderSingleInput = (index: number) => {
      const inputProps = createInputProps(index);
      if (renderInput) {
        return (
          <React.Fragment key={index}>
            {renderInput({ index, value: valueArray[index], disabled: disabled || loading, error, filled: !!valueArray[index], inputProps })}
          </React.Fragment>
        );
      }
      return <input key={index} {...inputProps} />;
    };

    const renderInputs = () => {
      if (groups && groups.length > 0) {
        let currentIndex = 0;
        const groupElements: React.ReactNode[] = [];
        groups.forEach((groupSize, groupIndex) => {
          const groupInputs: React.ReactNode[] = [];
          for (let i = 0; i < groupSize && currentIndex < length; i++) {
            groupInputs.push(renderSingleInput(currentIndex));
            currentIndex++;
          }
          groupElements.push(
            <div key={`group-${groupIndex}`} className={cn(mergedClasses.group, fullWidth && OTPINPUT_FULL_WIDTH.group) || undefined} data-group={groupIndex}>{groupInputs}</div>,
          );
          if (groupIndex < groups.length - 1 && separator) {
            groupElements.push(<span key={`sep-${groupIndex}`} className={mergedClasses.separator || undefined}>{separator}</span>);
          }
        });
        return groupElements;
      }
      return valueArray.map((_, index) => renderSingleInput(index));
    };

    return (
      <div
        className={cn(mergedClasses.root, fullWidth && "w-full", className) || undefined}
        data-disabled={disabled || undefined}
        data-error={error || undefined}
        data-loading={loading || undefined}
        data-valid={valid || undefined}
        {...rest}
      >
        {label && (
          <OtpInputLabel id={labelId} label={label} required={required} htmlFor={inputId} className={mergedClasses.label || undefined} />
        )}
        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}>{description}</div>
        )}
        <div
          className={cn(mergedClasses.control, fullWidth && OTPINPUT_FULL_WIDTH.control) || undefined}
          dir="ltr"
          onPaste={handlePaste}
          role="group"
          aria-busy={loading || undefined}
          aria-label={ariaLabel ?? (label || ariaLabelledBy ? undefined : "One-time password input")}
          aria-labelledby={ariaLabelledBy ?? (label && !ariaLabel ? labelId : undefined)}
          aria-describedby={ariaDescribedBy}
        >
          {renderInputs()}
        </div>
        {name && (
          <FormValue
            entries={[[name, value]]}
            required={required}
            disabled={disabled}
            onReset={resetValue}
            focusTarget={firstCellRef}
          />
        )}
        {loading && <span role="status" style={SR_ONLY_STYLE}>Loading</span>}
        <ErrorAlert id={errorId} className={mergedClasses.message || undefined} message={error && errorMessage} />
        <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && successMessage} />
      </div>
    );
  },
);

OtpInput.displayName = "OtpInput";

export default OtpInput;
