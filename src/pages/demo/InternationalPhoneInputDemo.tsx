import type { InternationalPhoneInputClasses } from "../../components/InternationalPhoneInput/index.js";
import {
  useState,
  useRef } from "react";
import {
  InternationalPhoneInput,
  type PhoneNumberData,
  type CountryOption,
  type PasteDetectedData,
  type PhoneFormatPattern,
  type PhoneLengthRule,
  } from "../../components/InternationalPhoneInput/index.js";
import { createLibphonenumberValidator } from "../../components/InternationalPhoneInput/validators/index.js";
import { CountryFlag } from "../../components/CountryFlag/index.js";
import { Input } from "../../components/Input/index.js";
import { Button } from "../../components/Button/index.js";
import { useTheme } from "./ThemeContext.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DemoLabel,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { FormDemo } from "./components/FormDemo.js";
import { PhoneFrame } from "./components/PhoneFrame.js";

// Opt-in real validation via @chumlab/ui/phone-validators (libphonenumber-js).
const anyValidPhoneValidator = createLibphonenumberValidator({
  message: "Enter a valid phone number for the selected country",
});
const possiblePhoneValidator = createLibphonenumberValidator({ mode: "isPossible" });
const mobilePhoneValidator = createLibphonenumberValidator({
  mobileOnly: true,
  message: "Enter a valid mobile number for the selected country",
});

// Pre-filled sample whose isValid is computed by the given validator, so each
// demo field shows the real verdict on mount without the viewer typing.
const phoneSample = (
  countryCode: string,
  dialCode: string,
  phoneNumber: string,
  validator: (d: PhoneNumberData) => { valid: boolean },
): PhoneNumberData => {
  const fullNumber = `${dialCode}${phoneNumber}`;
  return {
    countryCode,
    phoneNumber,
    fullNumber,
    isValid: validator({ countryCode, phoneNumber, fullNumber, isValid: false })
      .valid,
  };
};

const StarIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const CircleCheckIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
      clipRule="evenodd"
    />
  </svg>
);

const DotIcon = ({ className = "" }: { className?: string }) => (
  <span
    className={`inline-block w-2 h-2 rounded-full bg-current ${className}`}
  />
);

const CheckSmallIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const getClasses = () => ({
  phone: {
    root: "flex flex-col gap-1",
    label: `text-[13px] font-medium mb-1.5 block text-cl-text-secondary`,
    /* Replaces the library's input classes, so it restates their shrinking,
       error/valid borders, 16px touch text (no iOS zoom) and RTL alignment. */
    input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus data-[error]:border-cl-error data-[valid]:border-cl-success rtl:text-right dark:[color-scheme:dark]`,
    countrySelect: {
             trigger: `flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] border-cl-border-input bg-cl-bg-input hover:bg-cl-bg-hover text-cl-text-chrome`,
             content: `w-72 rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-text/10`,
             searchControl: `flex items-center gap-2 px-3 py-2 border-b border-cl-text/10`,
             searchInput: `flex-1 bg-transparent focus:outline-none text-sm text-cl-text placeholder:text-cl-text-tertiary`,
             list: "max-h-60 overflow-y-auto",
             item: `flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-bg-hover text-cl-text-chrome`,
             icon: "w-4 h-4 shrink-0 transition-transform duration-200",
             itemIndicator: `w-4 h-4 shrink-0 text-cl-accent`,
             searchIcon: `w-4 h-4 shrink-0 text-cl-text-tertiary`,
             empty: `px-3 py-4 text-sm text-center text-cl-text-tertiary`,
           },
  } satisfies InternationalPhoneInputClasses,
  phoneError: {
    input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border bg-cl-bg-input outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-error focus:ring-2 focus:ring-cl-error`,
                countrySelect: {
                  trigger: `flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] border-cl-error bg-cl-bg-input hover:bg-cl-bg-hover text-cl-text-chrome`,
                },
  },
  phoneSuccess: {
    input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border bg-cl-bg-input outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-success focus:ring-2 focus:ring-cl-success`,
                  countrySelect: {
                    trigger: `flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] border-cl-success bg-cl-bg-input text-cl-text-chrome`,
                  },
  },
  phoneDisabled: {
    /* No opacity here: the group already dims a disabled field to 0.5, and a
       second opacity-50 painted it at 0.25. */
    input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border bg-transparent outline-none text-sm pointer-coarse:text-base/5 cursor-not-allowed text-cl-text-secondary placeholder:text-cl-text-secondary border-cl-border bg-cl-bg-hover`,
                   countrySelect: {
                     trigger: `flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] cursor-not-allowed border-cl-border bg-cl-bg-hover text-cl-text-secondary`,
                   },
    label: `text-[13px] font-medium mb-1.5 block text-cl-text-tertiary`,
  },
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  code: `px-1.5 py-0.5 rounded-cl-md text-[11px] font-mono font-medium bg-cl-bg-elevated text-cl-text-secondary`,
  sectionLabel: `text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary`,
  btn: `px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer`,

  /* The checkout form's own fields, matched to the phone input standing
     beside them so the row reads as one form rather than two component
     styles. */
  checkoutField: {
    root: "flex flex-col gap-1",
    label: `text-[13px] font-medium mb-1.5 block text-cl-text-secondary`,
    control: `h-10 px-3 rounded-cl-md border transition-all duration-150 border-cl-border-input bg-cl-bg-input focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-cl-border-input-focus`,
    input: `text-sm pointer-coarse:text-base/5 text-cl-text placeholder:text-cl-text-tertiary`,
  },
  resultBox: `rounded-cl-md px-3 py-2 text-xs font-mono break-words bg-cl-bg-elevated text-cl-text-tertiary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

const EUROPEAN_COUNTRIES: CountryOption[] = [
  { value: "GB", label: "United Kingdom (+44)", flag: "gb", dialCode: "+44", name: "United Kingdom" },
  { value: "DE", label: "Germany (+49)", flag: "de", dialCode: "+49", name: "Germany" },
  { value: "FR", label: "France (+33)", flag: "fr", dialCode: "+33", name: "France" },
  { value: "IT", label: "Italy (+39)", flag: "it", dialCode: "+39", name: "Italy" },
  { value: "ES", label: "Spain (+34)", flag: "es", dialCode: "+34", name: "Spain" },
  { value: "NL", label: "Netherlands (+31)", flag: "nl", dialCode: "+31", name: "Netherlands" },
  { value: "SE", label: "Sweden (+46)", flag: "se", dialCode: "+46", name: "Sweden" },
];

const CUSTOM_FORMAT_PATTERNS: Record<string, PhoneFormatPattern> = {
  CUSTOM_SG: {
    pattern: (digits: string) => {
      if (digits.length <= 4) return digits;
      return `${digits.slice(0, 4)}-${digits.slice(4, 8)}`;
    },
    countries: ["sg"],
  },
};

// Custom validation for the kitchen-sink example: the built-in length check,
// plus a rule of the app's own — a number of one repeated digit is refused.
// A length failure returns plain false, so the field's validationMessage
// shows; the repeated-digit text is kept for the rule it describes.
const rejectRepeatedDigits = (data: PhoneNumberData) => {
  if (!data.isValid) return false;
  if (/^(\d)\1+$/.test(data.phoneNumber)) {
    return { valid: false, message: "Enter a real number: a run of one digit is not accepted" };
  }
  return true;
};

const CUSTOM_LENGTH_RULES: Record<string, PhoneLengthRule> = {
  SG: { min: 8, max: 8 },
};

const InternationalPhoneInputDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const inputRef = useRef<HTMLInputElement>(null);

  const [basicValue, setBasicValue] = useState<PhoneNumberData | undefined>();
  const [labelValue, setLabelValue] = useState<PhoneNumberData | undefined>();
  const [errorValue, setErrorValue] = useState<PhoneNumberData | undefined>();
  const [successValue, setSuccessValue] = useState<PhoneNumberData | undefined>();
  const [customValue, setCustomValue] = useState<PhoneNumberData | undefined>();
  const [copyPasteValue, setCopyPasteValue] = useState<PhoneNumberData | undefined>();
  const [lastPasteData, setLastPasteData] = useState<PasteDetectedData | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [formValue, setFormValue] = useState<PhoneNumberData | undefined>();
  const [refValue, setRefValue] = useState<PhoneNumberData | undefined>();

  const [customSelectedValue, setCustomSelectedValue] = useState<PhoneNumberData | undefined>();
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [refReadValue, setRefReadValue] = useState("not fired yet");
  const [checkoutSubmit, setCheckoutSubmit] = useState("not fired yet");
  const [customIconValue, setCustomIconValue] = useState<PhoneNumberData | undefined>();
  const [circleCheckIconValue, setCircleCheckIconValue] = useState<PhoneNumberData | undefined>();
  const [noIconValue, setNoIconValue] = useState<PhoneNumberData | undefined>();
  const [purpleFocusValue, setPurpleFocusValue] = useState<PhoneNumberData | undefined>();
  const [greenFocusValue, setGreenFocusValue] = useState<PhoneNumberData | undefined>();
  const [orangeFocusValue, setOrangeFocusValue] = useState<PhoneNumberData | undefined>();

  const [i18nValue, setI18nValue] = useState<PhoneNumberData | undefined>();
  const [noBlurValidationValue, setNoBlurValidationValue] = useState<PhoneNumberData | undefined>();
  const [libIsValidValue, setLibIsValidValue] = useState<PhoneNumberData | undefined>(
    () => phoneSample("US", "+1", "1111111111", anyValidPhoneValidator),
  );
  const [libIsPossibleValue, setLibIsPossibleValue] = useState<PhoneNumberData | undefined>(
    () => phoneSample("US", "+1", "1111111111", possiblePhoneValidator),
  );
  const [libMobileFixedValue, setLibMobileFixedValue] = useState<PhoneNumberData | undefined>(
    () => phoneSample("IN", "+91", "1234567890", mobilePhoneValidator),
  );
  const [libMobileMobileValue, setLibMobileMobileValue] = useState<PhoneNumberData | undefined>(
    () => phoneSample("IN", "+91", "9876543210", mobilePhoneValidator),
  );
  const [libMobileUsValue, setLibMobileUsValue] = useState<PhoneNumberData | undefined>(
    () => phoneSample("US", "+1", "4155550142", mobilePhoneValidator),
  );
  const [copyFormatE164, setCopyFormatE164] = useState<PhoneNumberData | undefined>();
  const [copyFormatIntl, setCopyFormatIntl] = useState<PhoneNumberData | undefined>();
  const [copyFormatNational, setCopyFormatNational] = useState<PhoneNumberData | undefined>();
  const [focusBlurValue, setFocusBlurValue] = useState<PhoneNumberData | undefined>();
  const [focusBlurLog, setFocusBlurLog] = useState<string[]>([]);
  const [renderCustomValue, setRenderCustomValue] = useState<PhoneNumberData | undefined>();
  const [customPatternValue, setCustomPatternValue] = useState<PhoneNumberData | undefined>();
  const [controlledResetValue, setControlledResetValue] = useState<PhoneNumberData | undefined>();
  const [checkoutPhone, setCheckoutPhone] = useState<PhoneNumberData | undefined>();
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [combinedValue, setCombinedValue] = useState<PhoneNumberData | undefined>();
  const [combinedCountry, setCombinedCountry] = useState<CountryOption | null>(null);
  const [combinedPaste, setCombinedPaste] = useState<PasteDetectedData | null>(null);
  const [descriptionValue, setDescriptionValue] = useState<PhoneNumberData | undefined>();
  const [loadingValue, setLoadingValue] = useState<PhoneNumberData | undefined>();
  const [posBotValue, setPosBotValue] = useState<PhoneNumberData | undefined>();
  const [posTopValue, setPosTopValue] = useState<PhoneNumberData | undefined>();
  const [forceBottomValue, setForceBottomValue] = useState<PhoneNumberData | undefined>();
  const [forceTopValue, setForceTopValue] = useState<PhoneNumberData | undefined>();
  const [forceLockScrollValue, setForceLockScrollValue] = useState<PhoneNumberData | undefined>();
  const [scrollLockValue, setScrollLockValue] = useState<PhoneNumberData | undefined>();

  const successOk = successValue?.isValid === true;

  return (
    <div className="space-y-10">
      <DocsHero
        title="International Phone Input"
        description="A phone number input with country code selection, automatic formatting, paste detection, copy formats, custom rendering, extensible validation, and complete styling control through the classes prop."
        code={`import { InternationalPhoneInput } from "@chumlab/ui/international-phone-input";
// Opt-in real validation (libphonenumber-js). Only needed if you use \`validate\`:
import { createLibphonenumberValidator } from "@chumlab/ui/phone-validators";`}
      />

      <SetupNote />

      <ComponentAnatomy name="InternationalPhoneInput" />

      <div className="space-y-8">
        <Section
          title="Basic Usage"
          description="Minimal usage with just an onValueChange handler."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              {/* Basic usage — works out-of-the-box with built-in styles */}
              <InternationalPhoneInput
                aria-label="Phone number"
                value={basicValue}
                onValueChange={setBasicValue}
                placeholder="Phone number"
              />
              <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono break-all bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
                {`onValueChange: ${basicValue ? JSON.stringify(basicValue) : "not fired yet"}`}
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Uncontrolled Mode"
          description="Use defaultValue for uncontrolled mode — no state management needed."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                defaultValue={{
                  countryCode: "GB",
                  phoneNumber: "2071234567",
                }}
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="With Label"
          description="Semantic label auto-associated via htmlFor."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                required
                value={labelValue}
                onValueChange={setLabelValue}
                placeholder="(555) 123-4567"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Validation States"
          description="Error and success feedback with proper ARIA attributes."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              <div>
                <span className={c.sectionLabel}>Error</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    label="Phone Number"
                    value={errorValue}
                    onValueChange={setErrorValue}
                    error
                    errorMessage="Please enter a valid phone number"
                    placeholder="Phone number"
                    classes={{
                      ...c.phone,
                      input: c.phoneError.input,
                               countrySelect: {
                                 trigger: c.phoneError.countrySelect.trigger,
                               },
                    }}
                  />
                </div>
              </div>
              <div>
                <span className={c.sectionLabel}>Success</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    label="Phone Number"
                    value={successValue}
                    onValueChange={setSuccessValue}
                    success={successOk}
                    successMessage={
                      successOk ? (
                        <>
                          <CheckSmallIcon /> Phone number is valid
                        </>
                      ) : undefined
                    }
                    placeholder="Enter a valid number"
                    classes={{
                      ...c.phone,
                      ...(successOk
                        ? {
                            input: c.phoneSuccess.input,
                            countrySelect: {
                              trigger: c.phoneSuccess.countrySelect.trigger,
                            },
                          }
                        : {}),
                    }}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Validation Message (i18n)"
          description="Override the built-in validation message for internationalization or custom text."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              <div>
                <span className={c.sectionLabel}>Spanish</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    label="Teléfono"
                    value={i18nValue}
                    onValueChange={setI18nValue}
                    validationMessage="Por favor ingrese un número válido"
                    placeholder="Ingrese número de teléfono"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span className={c.sectionLabel}>ReactNode message</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    label="Phone Number"
                    validationMessage={
                      <span className="flex items-center gap-1">
                        <span>⚠️</span> Invalid number — check length
                      </span>
                    }
                    placeholder="Phone number"
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Validate On Blur Disabled"
          description="Set validateOnBlur={false} to disable automatic validation on blur."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                validateOnBlur={false}
                value={noBlurValidationValue}
                onValueChange={setNoBlurValidationValue}
                placeholder="No validation on blur"
                classes={c.phone}
              />
              {noBlurValidationValue && (
                <div className={`mt-3 ${c.resultBox}`}>
                  {`Valid: ${noBlurValidationValue.isValid ? "Yes" : "No"} (check onValueChange only)`}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Real Validation (libphonenumber)"
          description="The built-in validation is length-only. For true per-country number validation, pass the opt-in validate callback from @chumlab/ui/phone-validators (libphonenumber-js /max). It is authoritative — its verdict drives both the emitted isValid and the blur error — and lives in a separate bundle so it only loads when you use it. Each field below is pre-filled to show the verdict; edit any of them to explore."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="flex flex-col gap-8 w-full">
              {/* isValid vs isPossible — same input, different verdict */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <DemoLabel isDarkMode={dark}>
                    isValid — real numbers only
                  </DemoLabel>
                  <InternationalPhoneInput
                    label="Phone Number"
                    validate={anyValidPhoneValidator}
                    value={libIsValidValue}
                    onValueChange={setLibIsValidValue}
                    classes={c.phone}
                  />
                  {libIsValidValue && (
                    <div className={`mt-3 ${c.resultBox}`}>
                      {`isValid: ${libIsValidValue.isValid ? "true" : "false"} · E.164: ${libIsValidValue.fullNumber || "—"}`}
                    </div>
                  )}
                </div>

                <div>
                  <DemoLabel isDarkMode={dark}>
                    isPossible — plausible length
                  </DemoLabel>
                  <InternationalPhoneInput
                    label="Phone Number"
                    validate={possiblePhoneValidator}
                    value={libIsPossibleValue}
                    onValueChange={setLibIsPossibleValue}
                    classes={c.phone}
                  />
                  {libIsPossibleValue && (
                    <div className={`mt-3 ${c.resultBox}`}>
                      {`isValid: ${libIsPossibleValue.isValid ? "true" : "false"} · E.164: ${libIsPossibleValue.fullNumber || "—"}`}
                    </div>
                  )}
                </div>
              </div>

              {/* mobileOnly — rejects confirmed landlines, keeps mobiles + ambiguous */}
              <div>
                <DemoLabel isDarkMode={dark}>
                  mobileOnly — rejects landlines
                </DemoLabel>
                <div className="grid gap-6 xl:grid-cols-3">
                  <div>
                    <InternationalPhoneInput
                      label="India landline"
                      validate={mobilePhoneValidator}
                      value={libMobileFixedValue}
                      onValueChange={setLibMobileFixedValue}
                      classes={c.phone}
                    />
                    {libMobileFixedValue && (
                      <div className={`mt-3 ${c.resultBox}`}>
                        {`isValid: ${libMobileFixedValue.isValid ? "true" : "false"} · E.164: ${libMobileFixedValue.fullNumber || "—"}`}
                      </div>
                    )}
                  </div>

                  <div>
                    <InternationalPhoneInput
                      label="India mobile"
                      validate={mobilePhoneValidator}
                      value={libMobileMobileValue}
                      onValueChange={setLibMobileMobileValue}
                      classes={c.phone}
                    />
                    {libMobileMobileValue && (
                      <div className={`mt-3 ${c.resultBox}`}>
                        {`isValid: ${libMobileMobileValue.isValid ? "true" : "false"} · E.164: ${libMobileMobileValue.fullNumber || "—"}`}
                      </div>
                    )}
                  </div>

                  <div>
                    <InternationalPhoneInput
                      label="US number"
                      validate={mobilePhoneValidator}
                      value={libMobileUsValue}
                      onValueChange={setLibMobileUsValue}
                      classes={c.phone}
                    />
                    {libMobileUsValue && (
                      <div className={`mt-3 ${c.resultBox}`}>
                        {`isValid: ${libMobileUsValue.isValid ? "true" : "false"} · E.164: ${libMobileUsValue.fullNumber || "—"}`}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="With Country Change Callback"
          description="Track country changes via onCountryChange."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                value={customValue}
                onValueChange={setCustomValue}
                onCountryChange={setSelectedCountry}
                placeholder="Phone number"
                classes={c.phone}
              />
              {selectedCountry && (
                <div className={`mt-3 ${c.resultBox}`}>
                  {`Country: ${selectedCountry.name} | Dial: ${selectedCountry.dialCode}`}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Copy & Paste Detection"
          description="Auto-detect country from pasted international numbers. Copy in E.164 format."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                value={copyPasteValue}
                onValueChange={setCopyPasteValue}
                pasteDetection
                copyFormat="e164"
                onPasteDetect={setLastPasteData}
                placeholder="Try pasting +44 20 7123 4567"
                classes={c.phone}
              />
              <div className="mt-3 space-y-2">
                <p dir="auto" className="text-sm text-cl-text-secondary">
                  <strong>Paste:</strong> Try{" "}
                  <code className={c.code}>+44 20 7123 4567</code> or{" "}
                  <code className={c.code}>+1 555 123 4567</code>
                </p>
                <p dir="auto" className="text-sm text-cl-text-secondary">
                  <strong>Copy:</strong> Select and Ctrl+C — copies in E.164
                  format.
                </p>
              </div>
              {lastPasteData && (
                <div className={`mt-3 ${c.resultBox}`}>
                  <p dir="auto">
                    {`Pasted: ${lastPasteData.rawValue} | Country: ${lastPasteData.detectedCountry?.name || "Not detected"} | Phone: ${lastPasteData.phoneNumber || "—"}`}
                  </p>
                </div>
              )}
              {copyPasteValue && (
                <div className={`mt-2 ${c.resultBox}`}>
                  {`E.164: ${copyPasteValue.fullNumber || "—"} | Valid: ${copyPasteValue.isValid ? "Yes" : "No"}`}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Copy Format Variants"
          description="Control the format used when the user copies the phone number."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="space-y-6 w-full sm:max-w-md">
              <div>
                <span id="phone-format-e164" className={c.sectionLabel}>E.164 — copies +15551234567</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-format-e164"
                    value={copyFormatE164}
                    onValueChange={setCopyFormatE164}
                    copyFormat="e164"
                    placeholder="(555) 123-4567"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span id="phone-format-international" className={c.sectionLabel}>International — copies +1 (555) 123-4567</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-format-international"
                    value={copyFormatIntl}
                    onValueChange={setCopyFormatIntl}
                    copyFormat="international"
                    placeholder="(555) 123-4567"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span id="phone-format-national" className={c.sectionLabel}>National — copies (555) 123-4567</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-format-national"
                    value={copyFormatNational}
                    onValueChange={setCopyFormatNational}
                    copyFormat="national"
                    placeholder="(555) 123-4567"
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Disabled State"
          description="Disable the entire component."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                disabled
                placeholder="Phone number"
                classes={{
                  ...c.phone,
                  ...c.phoneDisabled,
                }}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Read-Only State"
          description="Read-only allows selection and copy but prevents editing."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                readOnly
                defaultValue={{
                  countryCode: "US",
                  phoneNumber: "5551234567",
                }}
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Preferred Countries"
          description="Control which countries appear at the top of the list."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                preferredCountries={["gb", "de", "fr"]}
                defaultCountry="gb"
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Countries List"
          description="Pass a subset of countries via the countries prop."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                countries={EUROPEAN_COUNTRIES}
                preferredCountries={["gb"]}
                defaultCountry="gb"
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Default Country"
          description="Set the initially selected country without preferredCountries."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              <div>
                <span id="phone-default-japan" className={c.sectionLabel}>Japan</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-default-japan"
                    defaultCountry="jp"
                    preferredCountries={[]}
                    placeholder="Phone number"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span id="phone-default-india" className={c.sectionLabel}>India</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-default-india"
                    defaultCountry="in"
                    preferredCountries={[]}
                    placeholder="Phone number"
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Full Width"
          description="Spans the full container width."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <InternationalPhoneInput
              label="Phone Number"
              fullWidth
              placeholder="Phone number"
              classes={c.phone}
            />
          </DemoWrapper>
        </Section>

        <Section
          title="Form Semantics"
          description="Use the name prop for HTML form integration. Hidden inputs are rendered for country code and full number. The required prop only blocks an empty field, so the submit handler also checks isValid and refuses a number the field marks invalid."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark} layout="flex-col">
            <form
              className="w-full sm:max-w-md space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                // required only stops an empty field; the length rule is the app's to enforce.
                if (formValue && !formValue.isValid) {
                  setFormSubmit("not sent: the number is not valid");
                  return;
                }
                setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
              }}
            >
              <InternationalPhoneInput
                name="phone"
                label="Phone Number"
                required
                value={formValue}
                onValueChange={setFormValue}
                classes={c.phone}
              />
              <Button type="submit" className={c.btnPrimary}>
                Submit Form
              </Button>
            </form>
            <div className="w-full sm:max-w-md rounded-cl-md px-3 py-2 text-xs font-mono break-all bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              {`onSubmit: ${formSubmit}`}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Ref Forwarding"
          description="Access the native input for programmatic focus, selection, or value reads."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="space-y-4 w-full sm:max-w-md">
              <InternationalPhoneInput
                ref={inputRef}
                label="Phone Number"
                value={refValue}
                onValueChange={setRefValue}
                classes={c.phone}
              />
              <div className="flex gap-2 flex-wrap">
                {(["Focus", "Select All", "Get Value"] as const).map(
                  (lbl) => (
                    <Button
                      key={lbl}
                      size="sm"
                      onClick={() => {
                        if (lbl === "Focus") inputRef.current?.focus();
                        else if (lbl === "Select All") {
                          inputRef.current?.focus();
                          inputRef.current?.select();
                        } else if (lbl === "Get Value")
                          setRefReadValue(JSON.stringify(inputRef.current?.value));
                      }}
                      className="rounded-cl-md pointer-coarse:min-h-11 bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
                    >
                      {lbl}
                    </Button>
                  ),
                )}
              </div>
              <div className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
                {`ref.current.value: ${refReadValue}`}
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Focus & Blur Events"
          description="Track focus and blur events on the phone input."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md space-y-3">
              <InternationalPhoneInput
                label="Phone Number"
                value={focusBlurValue}
                onValueChange={setFocusBlurValue}
                onFocus={() =>
                  setFocusBlurLog((prev) => [
                    ...prev.slice(-4),
                    `focus @ ${new Date().toLocaleTimeString()}`,
                  ])
                }
                onBlur={() =>
                  setFocusBlurLog((prev) => [
                    ...prev.slice(-4),
                    `blur @ ${new Date().toLocaleTimeString()}`,
                  ])
                }
                classes={c.phone}
              />
              {focusBlurLog.length > 0 && (
                <div className={c.resultBox}>
                  {focusBlurLog.map((entry, i) => (
                    <div key={i}>{entry}</div>
                  ))}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Selected State Styling"
          description="Override selected option styles via the classes prop."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                aria-label="Phone number"
                value={customSelectedValue}
                onValueChange={setCustomSelectedValue}
                placeholder="Phone number"
                classes={{
                  ...c.phone,
                           countrySelect: {
                             itemIndicator: `w-4 h-4 shrink-0 text-cl-success`,
                           },
                }}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Selected Icon"
          description="Provide a custom icon element for the selected country via selectedIcon."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="flex flex-wrap gap-8">
              <div className="w-full sm:max-w-md">
                <span id="phone-icon-star" className={c.sectionLabel}>Star icon</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-icon-star"
                    value={customIconValue}
                    onValueChange={setCustomIconValue}
                    placeholder="Phone number"
                    selectedIcon={
                      <StarIcon className="w-4 h-4 shrink-0 text-cl-warning" />
                    }
                    classes={c.phone}
                  />
                </div>
              </div>
              <div className="w-full sm:max-w-md">
                <span id="phone-icon-circle" className={c.sectionLabel}>Circle check icon</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-icon-circle"
                    value={circleCheckIconValue}
                    onValueChange={setCircleCheckIconValue}
                    placeholder="Phone number"
                    selectedIcon={
                      <CircleCheckIcon className="w-4 h-4 shrink-0 text-cl-success" />
                    }
                    classes={c.phone}
                  />
                </div>
              </div>
              <div className="w-full sm:max-w-md">
                <span id="phone-icon-dot" className={c.sectionLabel}>Dot indicator</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-icon-dot"
                    value={noIconValue}
                    onValueChange={setNoIconValue}
                    placeholder="Phone number"
                    selectedIcon={
                      <DotIcon
                        className={"text-cl-accent"}
                      />
                    }
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Color Themes"
          description="Full visual control through the classes prop."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="flex flex-wrap gap-8">
              <div className="w-full sm:max-w-md">
                <span id="phone-theme-accent" className={c.sectionLabel}>Accent theme</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-theme-accent"
                    value={purpleFocusValue}
                    onValueChange={setPurpleFocusValue}
                    placeholder="Phone number"
                    classes={{
                      ...c.phone,
                      input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus`,
                               countrySelect: {
                                 item: `flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-accent/10 data-[highlighted]:bg-cl-accent/10 text-cl-text-chrome`,
                                 itemIndicator: `w-4 h-4 shrink-0 text-cl-accent`,
                               },
                    }}
                  />
                </div>
              </div>
              <div className="w-full sm:max-w-md">
                <span id="phone-theme-green" className={c.sectionLabel}>Green theme</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-theme-green"
                    value={greenFocusValue}
                    onValueChange={setGreenFocusValue}
                    placeholder="Phone number"
                    classes={{
                      ...c.phone,
                      input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-success focus:border-cl-success`,
                               countrySelect: {
                                 item: `flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-success-bg data-[highlighted]:bg-cl-success-bg text-cl-text-chrome`,
                                 itemIndicator: `w-4 h-4 shrink-0 text-cl-success`,
                               },
                    }}
                  />
                </div>
              </div>
              <div className="w-full sm:max-w-md">
                <span id="phone-theme-orange" className={c.sectionLabel}>Orange theme</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-theme-orange"
                    value={orangeFocusValue}
                    onValueChange={setOrangeFocusValue}
                    placeholder="Phone number"
                    classes={{
                      ...c.phone,
                      input: `flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-warning focus:border-cl-warning`,
                               countrySelect: {
                                 item: `flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-warning/15 data-[highlighted]:bg-cl-warning/15 text-cl-text-chrome`,
                                 itemIndicator: `w-4 h-4 shrink-0 text-cl-warning`,
                               },
                    }}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Country Rendering"
          description="Use renderCountryOption and renderSelectedCountry for full control over country rendering in the dropdown."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                value={renderCustomValue}
                onValueChange={setRenderCustomValue}
                placeholder="Phone number"
                renderCountryOption={({ country, isSelected }) => (
                  <div className="flex items-center gap-3 min-w-0">
                    <CountryFlag
                      code={country.flag}
                      size={22}
                      className="shrink-0 rounded-cl-sm"
                      style={{ height: 17 }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-medium ${isSelected ? ("text-cl-accent") : ""}`}>
                        {country.name}
                      </div>
                      {/* The code and dial code read left to right in an RTL page too,
                          but the line stays on the row's start edge beside the name. */}
                      <div className={`text-[11px] text-cl-text-tertiary text-start`}>
                        <span dir="ltr">{country.value} · {country.dialCode}</span>
                      </div>
                    </div>
                  </div>
                )}
                renderSelectedCountry={(country) => (
                  <div className="flex items-center gap-2">
                    <CountryFlag
                      code={country.flag}
                      size={22}
                      className="rounded-cl-sm"
                      style={{ height: 17 }}
                    />
                    <span className="text-xs font-medium">{country.value}</span>
                    <span dir="ltr" className={`text-xs text-cl-text-tertiary`}>
                      {country.dialCode}
                    </span>
                  </div>
                )}
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Flag Size"
          description="Use the flagSize prop to control the flag width (in pixels). Height auto-scales at the standard 22:17 aspect ratio. Defaults to 22."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 w-full sm:max-w-md xl:max-w-none">
              <div>
                <span id="phone-flag-small" className={c.sectionLabel}>Small (16px)</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-flag-small"
                    placeholder="Phone number"
                    flagSize={16}
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span id="phone-flag-default" className={c.sectionLabel}>Default (22px)</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-flag-default"
                    placeholder="Phone number"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span id="phone-flag-large" className={c.sectionLabel}>Large (32px)</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-labelledby="phone-flag-large"
                    placeholder="Phone number"
                    flagSize={32}
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Custom Format Patterns & Length Rules"
          description="Extend or override formatting and validation rules via formatPatterns and lengthRules."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Singapore number"
                defaultCountry="sg"
                preferredCountries={["sg"]}
                value={customPatternValue}
                onValueChange={setCustomPatternValue}
                formatPatterns={CUSTOM_FORMAT_PATTERNS}
                lengthRules={CUSTOM_LENGTH_RULES}
                placeholder="1234-5678"
                classes={c.phone}
              />
              {customPatternValue && (
                <div className={`mt-3 ${c.resultBox}`}>
                  {`Full: ${customPatternValue.fullNumber} | Valid: ${customPatternValue.isValid ? "Yes" : "No"} | National: ${customPatternValue.nationalNumber}`}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Controlled Mode Reset"
          description="Programmatically clear or reset the phone input value."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md space-y-4">
              <InternationalPhoneInput
                label="Phone Number"
                value={controlledResetValue}
                onValueChange={setControlledResetValue}
                classes={c.phone}
              />
              <div className="flex gap-2 flex-wrap">
                <Button
                  type="button"
                  className={c.btn}
                  onClick={() => setControlledResetValue(undefined)}
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  className={c.btn}
                  onClick={() =>
                    setControlledResetValue({
                      countryCode: "US",
                      phoneNumber: "5551234567",
                      fullNumber: "+15551234567",
                      isValid: true,
                    })
                  }
                >
                  Set US Number
                </Button>
                <Button
                  type="button"
                  className={c.btn}
                  onClick={() =>
                    setControlledResetValue({
                      countryCode: "GB",
                      phoneNumber: "2071234567",
                      fullNumber: "+442071234567",
                      isValid: true,
                    })
                  }
                >
                  Set UK Number
                </Button>
              </div>
              {controlledResetValue?.phoneNumber && (
                <div className={c.resultBox}>
                  {`${controlledResetValue.fullNumber} | ${controlledResetValue.isValid ? "Valid" : "Invalid"}`}
                </div>
              )}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="aria-label & aria-labelledby"
          description="Use aria-label or aria-labelledby when a visible label is not provided."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="space-y-6 w-full sm:max-w-md">
              <div>
                <span className={c.sectionLabel}>aria-label</span>
                <div className="mt-2">
                  <InternationalPhoneInput
                    aria-label="Mobile phone number"
                    placeholder="No visible label"
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <span className={c.sectionLabel}>aria-labelledby</span>
                <div className="mt-2">
                  <p
                    id="custom-label-id"
                    className={`text-sm mb-2 font-medium text-cl-text-secondary`}
                  >
                    External label element
                  </p>
                  <InternationalPhoneInput
                    aria-labelledby="custom-label-id"
                    placeholder="Labeled via aria-labelledby"
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Country Dropdown Customization"
          description="Customize the search placeholder and the accessible label of the country dropdown (open it to see both). countryDropdownPlaceholder is the trigger's fallback text: a country always resolves (defaultCountry, then US), so it only shows when the selected code is not in your countries list."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                countryDropdownPlaceholder="Select region"
                countrySearchPlaceholder="Type to filter..."
                countryDropdownAriaLabel="Choose your country or region"
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Checkout Form"
          description="Realistic checkout form with phone input alongside other fields. Like Form Semantics, the submit handler refuses a number the field marks invalid."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark} layout="flex-col">
            <form
              className="w-full sm:max-w-md space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                // required only stops an empty field; the length rule is the app's to enforce.
                if (checkoutPhone && !checkoutPhone.isValid) {
                  setCheckoutSubmit("not sent: the number is not valid");
                  return;
                }
                setCheckoutSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
              }}
            >
              <Input
                id="checkout-name"
                name="checkout_name"
                label="Full Name"
                required
                value={checkoutName}
                onValueChange={setCheckoutName}
                placeholder="John Doe"
                classes={c.checkoutField}
              />
              <Input
                id="checkout-email"
                name="checkout_email"
                type="email"
                label="Email"
                required
                value={checkoutEmail}
                onValueChange={setCheckoutEmail}
                placeholder="john@example.com"
                classes={c.checkoutField}
              />
              <InternationalPhoneInput
                name="checkout_phone"
                label="Phone Number"
                required
                value={checkoutPhone}
                onValueChange={setCheckoutPhone}
                pasteDetection
                classes={c.phone}
              />
              <Button type="submit" fullWidth className={c.btnPrimary}>
                Complete Checkout
              </Button>
            </form>
            <div className="w-full sm:max-w-md rounded-cl-md px-3 py-2 text-xs font-mono break-all bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              {`onSubmit: ${checkoutSubmit}`}
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Combined: All Features"
          description="Kitchen-sink example combining controlled state, callbacks, paste detection, copy format, custom validation (length, and no run of one repeated digit such as 5555555555), a clear button (clearable), and styling."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md space-y-3">
              <InternationalPhoneInput
                label="Phone Number"
                required
                value={combinedValue}
                onValueChange={setCombinedValue}
                onCountryChange={setCombinedCountry}
                pasteDetection
                onPasteDetect={setCombinedPaste}
                copyFormat="international"
                validateOnBlur
                validate={rejectRepeatedDigits}
                validationMessage="The phone number you entered is not valid"
                clearable
                countryDropdownAriaLabel="Select your country"
                preferredCountries={["us", "gb", "ca", "in"]}
                placeholder="Enter your phone number"
                classes={{
                  ...c.phone,
                  // Below 360px the clear button leaves the number too little room,
                  // so the country picker takes its own line.
                  control: "max-[359px]:flex-wrap max-[359px]:[&>:first-child]:basis-full max-[359px]:[&>:first-child>button]:w-full",
                }}
              />
              <div className={c.resultBox}>
                <div>
                  {`Country: ${combinedCountry ? `${combinedCountry.name} ${combinedCountry.dialCode}` : "United States +1"}`}
                </div>
                <div>
                  {`Number: ${combinedValue?.fullNumber || "—"} | Valid: ${combinedValue?.isValid ? "Yes" : "No"}`}
                </div>
                {combinedPaste && (
                  <div>
                    {`Last paste: ${combinedPaste.rawValue} → ${combinedPaste.detectedCountry?.name || "no country"}`}
                  </div>
                )}
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* ─── With Description ─────────────────────────────────────── */}
        <Section
          title="With Description"
          description="Use the description prop to display helper text below the label."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                description="We'll use this number for two-factor authentication."
                value={descriptionValue}
                onValueChange={setDescriptionValue}
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* ─── Scroll Lock ────────────────────────────────────────── */}
        <Section
          title="Scroll Lock"
          description="By default, the page remains scrollable when the country dropdown is open. Set lockScroll to lock body scroll while open."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <DemoLabel id="phone-scroll-default" isDarkMode={dark}>
                Default — page scrolls while open
              </DemoLabel>
              <InternationalPhoneInput
                aria-labelledby="phone-scroll-default"
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
            <div className="w-full sm:max-w-md">
              <DemoLabel id="phone-scroll-locked" isDarkMode={dark}>
                lockScroll — page stays put while open
              </DemoLabel>
              <InternationalPhoneInput
                aria-labelledby="phone-scroll-locked"
                value={scrollLockValue}
                onValueChange={setScrollLockValue}
                lockScroll
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* ─── Dropdown Position ──────────────────────────────────── */}
        <Section
          title="Dropdown Position"
          description="Control whether the country dropdown opens above or below the trigger. Auto-flips when there isn't enough space."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark} layout="flex-col">
            <div className="w-full space-y-8">
              <div>
                <DemoLabel id="phone-position-bottom" isDarkMode={dark}>
                  dropdownSide=&quot;bottom&quot; (default)
                </DemoLabel>
                <div className="w-full sm:max-w-md">
                  <InternationalPhoneInput
                    aria-labelledby="phone-position-bottom"
                    value={posBotValue}
                    onValueChange={setPosBotValue}
                    dropdownSide="bottom"
                    placeholder="Opens below..."
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <DemoLabel id="phone-position-top" isDarkMode={dark}>
                  dropdownSide=&quot;top&quot;
                </DemoLabel>
                <div className="w-full sm:max-w-md">
                  <InternationalPhoneInput
                    aria-labelledby="phone-position-top"
                    value={posTopValue}
                    onValueChange={setPosTopValue}
                    dropdownSide="top"
                    placeholder="Opens above..."
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
          <div className={c.note}>
            The country dropdown renders via a React Portal into document.body (or a
            custom container via portalContainer), so it is never clipped by
            overflow: hidden ancestors. Position updates react to window resize,
            scroll, and iOS Safari virtual keyboard changes (via visualViewport).
          </div>
          <DemoWrapper isDarkMode={dark} layout="flex-col">
            <div className="w-full space-y-8">
              <div>
                <DemoLabel id="phone-force-bottom" isDarkMode={dark}>
                  forceDropdownSide (forced bottom)
                </DemoLabel>
                <div className="w-full sm:max-w-md">
                  <InternationalPhoneInput
                    aria-labelledby="phone-force-bottom"
                    value={forceBottomValue}
                    onValueChange={setForceBottomValue}
                    dropdownSide="bottom"
                    forceDropdownSide
                    placeholder="Opens below..."
                    classes={c.phone}
                  />
                </div>
              </div>
              <div>
                <DemoLabel id="phone-force-top" isDarkMode={dark}>
                  forceDropdownSide (forced top)
                </DemoLabel>
                <div className="w-full sm:max-w-md">
                  <InternationalPhoneInput
                    aria-labelledby="phone-force-top"
                    value={forceTopValue}
                    onValueChange={setForceTopValue}
                    dropdownSide="top"
                    forceDropdownSide
                    placeholder="Opens above..."
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
          <div className={c.note}>
            When forceDropdownSide is true, the country dropdown opens in the specified
            direction and does not auto-flip. It opens on the other side only when the
            forced side has no room for the search field and two countries.
          </div>
          <DemoWrapper isDarkMode={dark} layout="flex-col">
            <div className="w-full space-y-8">
              <div>
                <DemoLabel id="phone-force-lock" isDarkMode={dark}>
                  forceDropdownSide + lockScroll
                </DemoLabel>
                <div className="w-full sm:max-w-md">
                  <InternationalPhoneInput
                    aria-labelledby="phone-force-lock"
                    value={forceLockScrollValue}
                    onValueChange={setForceLockScrollValue}
                    dropdownSide="bottom"
                    forceDropdownSide
                    lockScroll
                    placeholder="Phone number"
                    classes={c.phone}
                  />
                </div>
              </div>
            </div>
          </DemoWrapper>
          <div className={c.note}>
            Combining forceDropdownSide with lockScroll prevents the page from
            scrolling while the country dropdown is open, ensuring the menu stays anchored
            in place.
          </div>
        </Section>

        {/* ─── Loading State ────────────────────────────────────────── */}
        <Section
          title="Loading State"
          description="Use the loading prop to indicate an in-progress operation."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full sm:max-w-md">
              <InternationalPhoneInput
                label="Phone Number"
                loading
                value={loadingValue}
                onValueChange={setLoadingValue}
                placeholder="Phone number"
                classes={c.phone}
              />
            </div>
          </DemoWrapper>
        </Section>
      </div>

      {/* ─── In a form ───────────────────────────────────────────────────── */}
      <Section
        title="In a form"
        description="A real form: the field with name and required, Submit and Reset, and the FormData the browser built, read back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <FormDemo onEmpty="Submit with no number: the number field blocks the submit and the browser focuses it. It submits two entries, phone_country and phone.">
            <InternationalPhoneInput name="phone" label="Phone" required />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label and the description wrap; the country button and the number keep their row."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-sm">
            <InternationalPhoneInput
              label="Mobile number the courier can call on the day of delivery"
              description="Used only for this delivery, and deleted once the parcel has been signed for."
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/InternationalPhoneInput/phone"
          lookFor="The country button and the number share one row; the country list opens below them, inside the screen."
        />
      </Section>

      <ComponentDocs name="InternationalPhoneInput" />

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` with `onValueChange` for full E.164-style data, or `defaultValue` for uncontrolled. Country and national number should stay in sync with your validation library."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Porting and country rules change—validate on the server, not only in the client.",
          "Paste detection may need normalization for different locales.",
          "VOIP and short codes may not fit generic length rules—allow overrides.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide a visible `label` or `aria-label` / `aria-labelledby`.",
          "Mirror server validation errors with `error` and `errorMessage`.",
          "Test autofill and SMS OTP flows on mobile.",
        ]}
        donts={[
          "Do not store raw phone numbers in untrusted logs.",
          "Do not block paste unless required by policy.",
          "Do not assume one mask fits all countries.",
        ]}
      />

      <CopyPasteBlock name="InternationalPhoneInput" />
    </div>
  );
};

export default InternationalPhoneInputDemo;
