import {
  useCallback,
  useMemo,
  useId,
  forwardRef,
  useRef,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import type {
  InternationalPhoneInputProps,
  InternationalPhoneInputClasses,
  CountryOption,
  PhoneNumberValue,
  PhoneNumberData,
} from "./utils/types.js";
import {
  DEFAULT_COUNTRIES,
  DEFAULT_PREFERRED_COUNTRIES,
  DEFAULT_COUNTRY,
  DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES,
  UNSTYLED_INTERNATIONAL_PHONE_INPUT_CLASSES,
} from "./constants.js";
import {
  findCountryByCode,
  formatPhoneNumber,
  validatePhoneNumber,
  sortCountryOptions,
  getDigitsOnly,
  parseInternationalNumber,
  formatForCopy,
  computeCursorPosition,
  getMaxNationalDigits,
} from "./utils.js";
import { CountryFlag } from "../CountryFlag/index.js";
import { CircularLoader } from "../Loader/index.js";
import { SearchableDropdown } from "../SearchableDropdown/index.js";
import type { SearchableDropdownOption } from "../SearchableDropdown/index.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { FormValue, MessageRegionsContext, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { cn, composeClasses } from "../../utils/scopedCn.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import { mergeRefs } from "../../utils/mergeRefs.js";

import { motionSafe, motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { mergeSlot } from "../../utils/mergeSlot.js";

/**
 * The clear button had no class at all: a 14px-wide glyph with the browser's
 * focus outline, and no hover. It is not a slot (that would grow the classes
 * API for one button), so `unstyled` keeps only its layout.
 */
const CLEAR_BUTTON_CLASS =
  "inline-flex items-center justify-center shrink-0 size-10 rounded-cl-md cursor-pointer text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-item-hover outline-none focus-visible:ring-2 focus-visible:ring-cl-accent transition-colors duration-150";
const CLEAR_BUTTON_CLASS_UNSTYLED = "inline-flex items-center justify-center shrink-0";

/** Shown when a pasted international number's code matches no country in the list. */
const UNKNOWN_COUNTRY_CODE_MESSAGE =
  "That country code is not in the list, so the number was not pasted";

/**
 * Whether a mouse or pen button is held, and when the last touch lifted.
 *
 * Blur validation inserts the error line under the field. When the blur came
 * from pressing a button below it — Submit, most often — the button moved down
 * by that line between mousedown and mouseup, the mouseup landed off it, and
 * the click never fired: the first Submit was lost. So a blur that happens
 * mid-press shows its error only once the press is over (after the click), and
 * one that follows a tap waits a task, past the tap's synthesized click.
 * Installed once, lazily, from the first focus — never during render or SSR.
 */
const pointerState = { down: false, lastTouchUp: -Infinity, installed: false };
const trackPointer = () => {
  if (pointerState.installed || typeof document === "undefined") return;
  pointerState.installed = true;
  document.addEventListener("pointerdown", () => { pointerState.down = true; }, true);
  const up = (e: PointerEvent) => {
    pointerState.down = false;
    if (e.pointerType === "touch") pointerState.lastTouchUp = performance.now();
  };
  document.addEventListener("pointerup", up, true);
  document.addEventListener("pointercancel", up, true);
};
const afterPointerInteraction = (apply: () => void) => {
  if (pointerState.down) {
    const onUp = () => {
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onUp, true);
      setTimeout(apply, 0);
    };
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onUp, true);
  } else if (performance.now() - pointerState.lastTouchUp < 400) {
    setTimeout(apply, 0);
  } else {
    apply();
  }
};

function resolveInitialCountry(
  value: PhoneNumberValue | undefined,
  defaultValue: PhoneNumberValue | undefined,
  defaultCountry: string,
  countries: CountryOption[],
): string {
  const code = value?.countryCode || defaultValue?.countryCode;
  if (code) {
    const found = findCountryByCode(code, countries);
    return found?.value || defaultCountry.toUpperCase();
  }
  const found = findCountryByCode(defaultCountry, countries);
  return found?.value || "US";
}

function resolveInitialPhone(
  value: PhoneNumberValue | undefined,
  defaultValue: PhoneNumberValue | undefined,
  defaultCountry: string,
  countries: CountryOption[],
): string {
  const src = value || defaultValue;
  if (src?.phoneNumber) {
    const country = findCountryByCode(
      src.countryCode || defaultCountry,
      countries,
    );
    return formatPhoneNumber(src.phoneNumber, country);
  }
  return "";
}

/**
 * Component: InternationalPhoneInput
 *
 * Purpose:
 * Phone number input with integrated country code selector, automatic formatting,
 * paste detection, copy format control, and extensible validation.
 *
 * AI Usage Guidelines:
 * - Use for any phone number entry requiring country selection
 * - Minimum: `<InternationalPhoneInput label="Phone" onValueChange={handler} />`
 * - Pair `value` with `onValueChange` for controlled mode
 * - Set `pasteDetection` for international number paste handling
 *
 * Behavior:
 * - Auto-formats numbers per country-specific patterns
 * - Validates phone length on blur (configurable via `validateOnBlur`)
 * - Country dropdown rendered via portal (never clipped by overflow)
 * - Auto-flips dropdown position when insufficient viewport space (`forceDropdownSide` holds the side unless it cannot fit the search row and two options)
 * - Copies in E.164, international, or national format
 *
 * Reference:
 * - INTERNATIONALPHONEINPUT.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/InternationalPhoneInputDemo.tsx — live demo
 */
const InternationalPhoneInput = forwardRef<
  HTMLInputElement,
  InternationalPhoneInputProps
>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onCountryChange,
      defaultCountry = DEFAULT_COUNTRY,
      countries = DEFAULT_COUNTRIES,
      preferredCountries = DEFAULT_PREFERRED_COUNTRIES,
      id,
      name,
      label,
      description,
      loading = false,
      clearable = false,
      onClear,
      required = false,
      disabled = false,
      readOnly = false,
      error = false,
      errorMessage,
      success = false,
      successMessage,
      placeholder = "Enter phone number",
      fullWidth = false,
      validateOnBlur = true,
      validationMessage,
      validate,
      pasteDetection = false,
      copyFormat = "e164",
      onPasteDetect,
      countryDropdownPlaceholder = "Country",
      countrySearchPlaceholder = "Search countries...",
      countryDropdownAriaLabel = "Select country",
      numberAriaLabel = "Number",
      selectedIcon,
      flagSize = 22,
      renderCountryOption,
      renderSelectedCountry,
      formatPatterns,
      lengthRules,
      className,
      style,
      classes: classesProp,
      unstyled = false,
      dropdownSide,
      forceDropdownSide,
      dropdownZIndex,
      dropdownOffset,
      portalContainer,
      lockScroll,
      onFocus,
      onBlur,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": groupDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion();
    const baseClassesRaw = unstyled
      ? UNSTYLED_INTERNATIONAL_PHONE_INPUT_CLASSES
      : DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    const mergedClasses: Required<InternationalPhoneInputClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        input: mergeSlot(baseClasses.input, classesProp?.input),
        message: mergeSlot(baseClasses.message, classesProp?.message),
        countrySelect: composeClasses(baseClasses.countrySelect, classesProp?.countrySelect),
        itemRow: mergeSlot(baseClasses.itemRow, classesProp?.itemRow),
        itemIcon: mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
        itemText: mergeSlot(baseClasses.itemText, classesProp?.itemText),
        triggerRow: mergeSlot(baseClasses.triggerRow, classesProp?.triggerRow),
        flag: mergeSlot(baseClasses.flag, classesProp?.flag),
        value: mergeSlot(baseClasses.value, classesProp?.value),
      }),
      [classesProp, baseClasses],
    );

    const generatedId = useId();
    const inputId = id || generatedId;
    const labelId = `${inputId}-label`;

    // The phone field is a textbox with a placeholder and, without `label`, no
    // name — the placeholder is not one. The group around it carries a hardcoded
    // "Phone number input", which names the group and not the control.
    useAccessibleNameWarning("InternationalPhoneInput", {
      label,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    });
    const descriptionId = `${inputId}-description`;
    const errorId = `${inputId}-error`;
    const successId = `${inputId}-success`;

    const sortedCountries = useMemo(
      () => sortCountryOptions(countries, preferredCountries),
      [countries, preferredCountries],
    );

    const [initialCountry] = useState(() =>
      resolveInitialCountry(value, defaultValue, defaultCountry, sortedCountries),
    );
    const [initialPhone] = useState(() =>
      resolveInitialPhone(value, defaultValue, defaultCountry, sortedCountries),
    );

    const [selectedCountryCode, setSelectedCountryCode, resetCountryCode] =
      useControllableState<string>({
        value: value?.countryCode
          ? findCountryByCode(value.countryCode, sortedCountries)?.value
          : undefined,
        defaultValue: initialCountry,
      });

    const [phoneInput, setPhoneInput, resetPhoneInput] = useControllableState<string>({
      value: value
        ? formatPhoneNumber(
            value.phoneNumber,
            findCountryByCode(
              value.countryCode || defaultCountry,
              sortedCountries,
            ),
            formatPatterns,
          )
        : undefined,
      defaultValue: initialPhone,
    });

    const [hasValidationError, setHasValidationError] = useState(false);
    const [validationErrorMessage, setValidationErrorMessage] = useState<
      string | undefined
    >(undefined);

    // No live region of its own: SearchableDropdown's polite region already
    // says "Selected: …" whenever the country changes — picked from the list or
    // detected from a paste — and a second region read every change out twice.

    // A controlled value set from outside (Set, Clear) makes an earlier blur
    // verdict meaningless; so does going back to uncontrolled (value undefined),
    // which also puts the country back to its default rather than whatever
    // was last chosen.
    const valueKey = value ? `${value.countryCode ?? ""}|${getDigitsOnly(value.phoneNumber ?? "")}` : null;
    const [prevValueKey, setPrevValueKey] = useState(valueKey);
    // The number an over-long paste was flagged for. Its own echo through a
    // controlled `value` is not a value set from outside and keeps the error.
    const [overLongKey, setOverLongKey] = useState<string | null>(null);
    if (prevValueKey !== valueKey) {
      setPrevValueKey(valueKey);
      if (hasValidationError && (valueKey === null || valueKey !== overLongKey)) {
        setHasValidationError(false);
      }
    }

    const internalInputRef = useRef<HTMLInputElement>(null);
    const pendingCursorRef = useRef<number | null>(null);
    const validationTokenRef = useRef(0);
    // True while the error on show is a refused paste's. It describes the
    // paste, not the number still in the field, so blur judges that number
    // afresh instead of leaving the refusal up on a valid value.
    const pasteRefusedRef = useRef(false);

    const mergedInputRef = useMemo(() => mergeRefs(internalInputRef, ref), [ref]);

    useIsomorphicLayoutEffect(() => {
      if (pendingCursorRef.current !== null && internalInputRef.current) {
        const pos = pendingCursorRef.current;
        internalInputRef.current.setSelectionRange(pos, pos);
        pendingCursorRef.current = null;
      }
    });

    const phoneInputRef = useRef(phoneInput);
    useEffect(() => {
      phoneInputRef.current = phoneInput;
    });

    const wasControlledRef = useRef(value !== undefined);
    useEffect(() => {
      const controlled = value !== undefined;
      if (wasControlledRef.current && !controlled) {
        const country = resolveInitialCountry(undefined, defaultValue, defaultCountry, sortedCountries);
        setSelectedCountryCode(country);
        setPhoneInput(
          formatPhoneNumber(
            defaultValue?.phoneNumber ?? "",
            findCountryByCode(country, sortedCountries),
            formatPatterns,
          ),
        );
      }
      wasControlledRef.current = controlled;
    });

    const selectedCountry = useMemo(
      () => findCountryByCode(selectedCountryCode, sortedCountries),
      [selectedCountryCode, sortedCountries],
    );

    /**
     * How many preferred countries lead the list. `sortCountryOptions` puts
     * them first, matched by flag code as it is here; a code that names no
     * country in the list is not counted.
     */
    const preferredCount = useMemo(() => {
      const preferred = new Set(preferredCountries.map((c) => c.toLowerCase()));
      return sortedCountries.filter((country) => preferred.has(country.flag.toLowerCase())).length;
    }, [sortedCountries, preferredCountries]);

    const dropdownOptions: SearchableDropdownOption[] = useMemo(
      () =>
        sortedCountries.map((country, index) => ({
          value: country.value,
          label: `${country.name} ${country.dialCode}`,
          // "GB" and "44" find the United Kingdom, neither shown nor announced.
          keywords: [country.value, country.dialCode.replace(/\D/g, "")],
          // A line between the preferred block and the rest, while no search
          // is typed.
          separatorBefore: preferredCount > 0 && index === preferredCount,
          content: renderCountryOption ? (
            renderCountryOption({
              country,
              isSelected: country.value === selectedCountryCode,
            })
          ) : (
            <div className={mergedClasses.itemRow || undefined}>
              <CountryFlag
                code={country.flag}
                size={flagSize}
                unstyled={unstyled}
                className={mergedClasses.itemIcon || undefined}
                style={{ height: Math.round((flagSize * 17) / 22) }}
              />
              <span className={mergedClasses.itemText || undefined}>
                {country.name} ({country.dialCode})
              </span>
            </div>
          ),
          selectedContent: renderSelectedCountry ? (
            renderSelectedCountry(country)
          ) : (
            <div className={mergedClasses.triggerRow || undefined}>
              <CountryFlag
                code={country.flag}
                size={flagSize}
                unstyled={unstyled}
                className={mergedClasses.flag || undefined}
                style={{ height: Math.round((flagSize * 17) / 22) }}
              />
              <span className={mergedClasses.value || undefined} dir="auto">{country.dialCode}</span>
            </div>
          ),
        })),
      [
        sortedCountries,
        preferredCount,
        renderCountryOption,
        renderSelectedCountry,
        selectedCountryCode,
        flagSize,
        unstyled,
        mergedClasses.itemRow,
        mergedClasses.itemIcon,
        mergedClasses.itemText,
        mergedClasses.triggerRow,
        mergedClasses.flag,
        mergedClasses.value,
      ],
    );

    const runValidate = useCallback(
      (data: PhoneNumberData): { isValid: boolean; message?: string } => {
        if (!validate) return { isValid: data.isValid };
        const result = validate(data);
        return typeof result === "boolean"
          ? { isValid: result }
          : { isValid: result.valid, message: result.message };
      },
      [validate],
    );

    // The most digits the field takes for a country. A custom `validate` owns
    // validity, so then only E.164's 15-digit ceiling applies. `floor` keeps a
    // number that is already longer (an over-long paste) from being cut while
    // it is edited: the user deletes digits, the field never drops them.
    const capDigits = useCallback(
      (digits: string, country: CountryOption | null, floor = 0) =>
        digits.slice(
          0,
          Math.max(floor, getMaxNationalDigits(digits, country, lengthRules, !validate)),
        ),
      [lengthRules, validate],
    );

    // A paste is not cut to the country's length: cutting "+44 20 7123 4567
    // 999" kept one of the extra digits and made a different, valid-looking
    // number. Its digits are kept (up to E.164's ceiling) and an over-long one
    // is shown invalid at once.
    const preparePaste = useCallback(
      (digits: string, country: CountryOption | null) => ({
        kept: digits.slice(0, getMaxNationalDigits(digits, country, lengthRules, false, false)),
        overLong:
          digits.length > getMaxNationalDigits(digits, country, lengthRules, !validate),
      }),
      [lengthRules, validate],
    );

    // `flagged`: the field shows this number invalid (an over-long paste), so
    // what is emitted says so too, whatever a custom pattern kept of it.
    const emitChange = useCallback(
      (digits: string, country: CountryOption | null, flagged = false) => {
        if (!onValueChange) return;
        const phoneData = validatePhoneNumber(
          digits,
          country,
          lengthRules,
          formatPatterns,
        );
        const { isValid } = runValidate(phoneData);
        onValueChange({ ...phoneData, isValid: isValid && !flagged });
      },
      [onValueChange, lengthRules, formatPatterns, runValidate],
    );

    const handleCountrySelect = useCallback(
      (countryValue: string | null) => {
        if (!countryValue || readOnly) return;
        const country = sortedCountries.find((c) => c.value === countryValue);
        if (!country) return;

        setSelectedCountryCode(countryValue);
        setHasValidationError(false);

        onCountryChange?.(country);

        const digits = getDigitsOnly(phoneInputRef.current);
        const formatted = formatPhoneNumber(digits, country, formatPatterns);
        validationTokenRef.current += 1;
        setPhoneInput(formatted);
        emitChange(getDigitsOnly(formatted), country);
      },
      [
        sortedCountries,
        onCountryChange,
        emitChange,
        readOnly,
        setSelectedCountryCode,
        setPhoneInput,
        formatPatterns,
      ],
    );

    const handlePhoneInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        if (readOnly) return;
        const input = e.target;
        const rawValue = input.value;
        const cursorPos = input.selectionStart ?? rawValue.length;

        const digits = getDigitsOnly(rawValue);
        // The country's length rule caps the number (and E.164 caps every
        // country), as does a pattern that cuts it (US stops at 10 digits).
        // What is emitted is what is shown: the displayed digits, never the raw
        // ones, so onValueChange, blur validation and FormValue agree.
        const formatted = formatPhoneNumber(
          capDigits(digits, selectedCountry, getDigitsOnly(phoneInput).length),
          selectedCountry,
          formatPatterns,
        );
        const shownDigits = getDigitsOnly(formatted);
        if (
          shownDigits.length < digits.length &&
          getDigitsOnly(phoneInput).length >= shownDigits.length
        ) {
          // The number was already full: a further digit (typed at the end or
          // inserted mid-number) would push a shown digit off. Refuse it and
          // keep the caret where it was.
          const caret = Math.max(0, cursorPos - (rawValue.length - phoneInput.length));
          input.value = phoneInput;
          input.setSelectionRange(caret, caret);
          return;
        }

        pendingCursorRef.current = computeCursorPosition(
          rawValue,
          formatted,
          cursorPos,
        );

        validationTokenRef.current += 1;
        setPhoneInput(formatted);
        setHasValidationError(false);
        emitChange(shownDigits, selectedCountry);
      },
      [selectedCountry, emitChange, readOnly, setPhoneInput, formatPatterns, phoneInput, capDigits],
    );

    const handleFocus = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        trackPointer();
        onFocus?.(e);
      },
      [onFocus],
    );

    const handleBlur = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        onBlur?.(e);

        if (pasteRefusedRef.current) {
          pasteRefusedRef.current = false;
          setHasValidationError(false);
          setValidationErrorMessage(undefined);
        }
        if (!validateOnBlur) return;

        const digits = getDigitsOnly(phoneInput);
        if (!digits) return;

        const phoneData = validatePhoneNumber(
          digits,
          selectedCountry,
          lengthRules,
          formatPatterns,
        );
        const { isValid, message } = runValidate(phoneData);
        if (!isValid) {
          const token = validationTokenRef.current;
          afterPointerInteraction(() => {
            // The user typed, picked a country, or the value was set from
            // outside since (a Clear button under the field): this verdict is stale.
            if (token !== validationTokenRef.current) return;
            if (getDigitsOnly(internalInputRef.current?.value ?? "") !== digits) return;
            setHasValidationError(true);
            setValidationErrorMessage(message);
          });
        }
      },
      [
        phoneInput,
        selectedCountry,
        validateOnBlur,
        onBlur,
        lengthRules,
        formatPatterns,
        runValidate,
      ],
    );

    const handlePaste = useCallback(
      (e: React.ClipboardEvent<HTMLInputElement>) => {
        if (!pasteDetection || readOnly) return;

        const pastedText = e.clipboardData.getData("text");
        if (!pastedText) return;

        const parsed = parseInternationalNumber(
          pastedText,
          sortedCountries,
          preferredCountries,
        );

        if (parsed.detectedCountry) {
          e.preventDefault();

          setSelectedCountryCode(parsed.detectedCountry.value);
          const { kept, overLong } = preparePaste(parsed.phoneNumber, parsed.detectedCountry);
          const formatted = formatPhoneNumber(kept, parsed.detectedCountry, formatPatterns);
          const shownDigits = getDigitsOnly(formatted);
          validationTokenRef.current += 1;
          setPhoneInput(formatted);
          pasteRefusedRef.current = false;
          setHasValidationError(overLong);
          setValidationErrorMessage(undefined);
          setOverLongKey(overLong ? `${parsed.detectedCountry.value}|${shownDigits}` : null);

          onCountryChange?.(parsed.detectedCountry);
          emitChange(shownDigits, parsed.detectedCountry, overLong);

          onPasteDetect?.({
            rawValue: pastedText,
            detectedCountry: parsed.detectedCountry,
            phoneNumber: shownDigits,
          });
        } else if (parsed.international) {
          // "+999 123": an international number whose code matches no country
          // in the list. Pouring its digits into the selected country's
          // national number ("+7 999123") makes a different, wrong number, so
          // the paste is refused and the field says why.
          e.preventDefault();
          validationTokenRef.current += 1;
          pasteRefusedRef.current = true;
          setHasValidationError(true);
          setValidationErrorMessage(UNKNOWN_COUNTRY_CODE_MESSAGE);

          onPasteDetect?.({
            rawValue: pastedText,
            detectedCountry: null,
            phoneNumber: "",
          });
        } else if (parsed.phoneNumber) {
          e.preventDefault();

          const { kept, overLong } = preparePaste(parsed.phoneNumber, selectedCountry);
          const formatted = formatPhoneNumber(kept, selectedCountry, formatPatterns);
          const shownDigits = getDigitsOnly(formatted);
          validationTokenRef.current += 1;
          setPhoneInput(formatted);
          pasteRefusedRef.current = false;
          setHasValidationError(overLong);
          setValidationErrorMessage(undefined);
          setOverLongKey(overLong ? `${selectedCountry?.value ?? ""}|${shownDigits}` : null);
          emitChange(shownDigits, selectedCountry, overLong);

          onPasteDetect?.({
            rawValue: pastedText,
            detectedCountry: null,
            phoneNumber: shownDigits,
          });
        }
      },
      [
        pasteDetection,
        readOnly,
        sortedCountries,
        preferredCountries,
        selectedCountry,
        onCountryChange,
        emitChange,
        onPasteDetect,
        setSelectedCountryCode,
        setPhoneInput,
        formatPatterns,
        preparePaste,
      ],
    );

    const handleCopy = useCallback(
      (e: React.ClipboardEvent<HTMLInputElement>) => {
        const digits = getDigitsOnly(phoneInput);
        if (!digits) return;
        // Only a copy of the whole number is reformatted. A partial selection
        // (the first three digits, say) copies what was selected, natively.
        const el = e.currentTarget;
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? phoneInput.length;
        if (start !== end && getDigitsOnly(phoneInput.slice(start, end)) !== digits) return;

        e.preventDefault();
        const formatted = formatForCopy(
          digits,
          selectedCountry,
          copyFormat,
          formatPatterns,
        );
        e.clipboardData.setData("text/plain", formatted);
      },
      [phoneInput, selectedCountry, copyFormat, formatPatterns],
    );

    const handleClear = useCallback(() => {
      validationTokenRef.current += 1;
      setPhoneInput("");
      setHasValidationError(false);
      emitChange("", selectedCountry);
      // The button unmounts with the number it cleared; focus goes back to the
      // field rather than falling to <body>.
      internalInputRef.current?.focus();
      onClear?.();
    }, [onClear, setPhoneInput, emitChange, selectedCountry]);

    const displayError = error || hasValidationError;
    const internalErrorMessage = hasValidationError
      ? (validationErrorMessage ??
        validationMessage ??
        "Please enter a valid phone number")
      : undefined;
    const displayErrorMessage = errorMessage || internalErrorMessage;
    const displaySuccess = success && !displayError;
    const displaySuccessMessage = displaySuccess ? successMessage : undefined;

    const describedByParts: string[] = [];
    if (description) describedByParts.push(descriptionId);
    if (displayError && displayErrorMessage) describedByParts.push(errorId);
    if (displaySuccess && displaySuccessMessage)
      describedByParts.push(successId);
    const ariaDescribedBy =
      describedByParts.length > 0 ? describedByParts.join(" ") : undefined;


    const rootClassName = cn(mergedClasses.root, className) || undefined;
    const rootStyle: CSSProperties = {
      ...(fullWidth ? { width: "100%" } : {}),
      ...style,
    };
    const hasRootStyle = Object.keys(rootStyle).length > 0;

    return (
      <div
        className={rootClassName}
        style={hasRootStyle ? rootStyle : undefined}
        data-slot="root"
        data-disabled={disabled || undefined}
        data-error={displayError || undefined}
        data-valid={displaySuccess || undefined}
        data-readonly={readOnly || undefined}
        data-full-width={fullWidth || undefined}
        data-loading={loading || undefined}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className={mergedClasses.label || undefined}
            data-slot="label"
          >
            {label}
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}

        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}><bdi>{description}</bdi></div>
        )}

        <div
          className={cn(mergedClasses.control) || undefined}
          data-slot="wrapper"
          data-disabled={disabled || undefined}
          data-loading={loading || undefined}
          aria-busy={loading || undefined}
          role="group"
          aria-labelledby={ariaLabelledBy ?? (label ? labelId : undefined)}
          aria-label={label ? undefined : ariaLabel || "Phone number input"}
          aria-describedby={groupDescribedBy}
        >
          {/* The picker never shows a message: the phone field's own regions speak for both. */}
          <MessageRegionsContext.Provider value={false}>
            <SearchableDropdown
              options={dropdownOptions}
              value={selectedCountryCode}
              onValueChange={handleCountrySelect}
              placeholder={countryDropdownPlaceholder}
              disabled={disabled || readOnly || loading}
              showSearch={true}
              searchPlaceholder={countrySearchPlaceholder}
              showChevron={true}
              selectedIcon={selectedIcon}
              aria-label={countryDropdownAriaLabel}
              dropdownSide={dropdownSide}
              forceDropdownSide={forceDropdownSide}
              dropdownZIndex={dropdownZIndex}
              dropdownOffset={dropdownOffset}
              portalContainer={portalContainer}
              lockScroll={lockScroll}
              // ADR 002 R6: the child's own bag, handed over whole. `unstyled`
              // travels the same path — baseClasses is already the unstyled set
              // when the prop is on, and structuralOnly recurses into this object.
              unstyled={unstyled}
              classes={mergedClasses.countrySelect}
            />
          </MessageRegionsContext.Provider>

          <input
            ref={mergedInputRef}
            id={inputId}
            type="tel"
            // Default off: browser autofill of a full international number would
            // corrupt this national-number field (and the country/number split).
            // Overridable via `...rest` (e.g. autoComplete="tel-national").
            autoComplete="off"
            value={phoneInput}
            onChange={handlePhoneInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPaste={handlePaste}
            onCopy={handleCopy}
            placeholder={placeholder}
            disabled={disabled || loading}
            readOnly={readOnly}
            required={required}
            aria-invalid={displayError || undefined}
            aria-describedby={ariaDescribedBy}
            aria-required={required || undefined}
            aria-label={numberAriaLabel}
            className={mergedClasses.input || undefined}
            data-slot="input"
            data-disabled={disabled || undefined}
            data-error={displayError || undefined}
            data-valid={displaySuccess || undefined}
            data-readonly={readOnly || undefined}
            {...rest}
          />
          {loading && (
            <CircularLoader size={16} thickness={2} unstyled={unstyled} style={{ alignSelf: "center" }} />
          )}
          {clearable && phoneInput && !disabled && !readOnly && !loading && (
            <button
              type="button"
              aria-label="Clear phone number"
              onClick={handleClear}
              className={cn(unstyled ? CLEAR_BUTTON_CLASS_UNSTYLED : motionSafe(CLEAR_BUTTON_CLASS, prefersReducedMotion)) || undefined}
              style={{ cursor: "pointer" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>

        {name && (
          <FormValue
            entries={[
              [`${name}_country`, selectedCountryCode],
              [
                name,
                selectedCountry
                  ? `${selectedCountry.dialCode}${getDigitsOnly(phoneInput)}`
                  : getDigitsOnly(phoneInput),
              ],
            ]}
            disabled={disabled}
            form={rest.form}
            onReset={() => {
              if (!resetCountryCode()) return;
              resetPhoneInput();
              setHasValidationError(false);
            }}
          />
        )}

        <ErrorAlert
          id={errorId}
          data-slot={displayError && displayErrorMessage ? "error" : undefined}
          className={mergedClasses.message || undefined}
          message={displayError && displayErrorMessage}
        />

        <SuccessStatus id={successId} data-slot={displaySuccess && displaySuccessMessage ? "success" : undefined} className={mergedClasses.message || undefined} message={displaySuccess ? displaySuccessMessage : undefined} />
      </div>
    );
  },
);

InternationalPhoneInput.displayName = "InternationalPhoneInput";

export default InternationalPhoneInput;
