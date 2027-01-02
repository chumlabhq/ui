import type {
  CountryOption,
  PhoneNumberData,
  PhoneFormatPattern,
  PhoneLengthRule,
} from "./utils/types.js";
import { PHONE_FORMATTING_PATTERNS, PHONE_LENGTH_RULES } from "./constants.js";

export const findCountryByCode = (
  code: string,
  countries: CountryOption[],
): CountryOption | null => {
  if (!code) return null;
  const normalizedCode = code.toLowerCase();
  return (
    countries.find(
      (country) =>
        country.value.toLowerCase() === normalizedCode ||
        country.flag.toLowerCase() === normalizedCode,
    ) || null
  );
};

const DIAL_CODE_PRIMARY: Record<string, string> = { "1": "US", "7": "RU" };

export const findCountryByDialCode = (
  dialCode: string,
  countries: CountryOption[],
): CountryOption | null => {
  if (!dialCode) return null;
  return countries.find((country) => country.dialCode === dialCode) || null;
};

export const formatPhoneNumber = (
  phone: string,
  country: CountryOption | null,
  customPatterns?: Record<string, PhoneFormatPattern>,
): string => {
  if (!phone) return "";

  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";

  const patterns = customPatterns
    ? { ...PHONE_FORMATTING_PATTERNS, ...customPatterns }
    : PHONE_FORMATTING_PATTERNS;

  if (!country) {
    const defaultPattern =
      patterns.DEFAULT || PHONE_FORMATTING_PATTERNS.DEFAULT;
    return defaultPattern.pattern(digits);
  }

  const countryFlag = country.flag.toLowerCase();

  for (const pattern of Object.values(patterns)) {
    if (pattern.countries.includes(countryFlag)) {
      return pattern.pattern(digits);
    }
  }

  const defaultPattern = patterns.DEFAULT || PHONE_FORMATTING_PATTERNS.DEFAULT;
  return defaultPattern.pattern(digits);
};

/**
 * Countries whose leading 0 is part of the number in international form too
 * (Italy's landlines, +39 06…; Côte d'Ivoire since 2021), not a trunk prefix.
 */
const LEADING_ZERO_KEPT = new Set(["IT", "SM", "VA", "CI"]);

/**
 * "+44 020 7123 4567" and "+44 (0)20 7123 4567" carry the national trunk 0
 * after the country code. It is dialled only from inside the country, so the
 * number is +44 20 7123 4567; keeping it made +4402071234567, which is no
 * number at all.
 */
const stripTrunkPrefix = (national: string, country: CountryOption): string =>
  national.startsWith("0") && !LEADING_ZERO_KEPT.has(country.value.toUpperCase())
    ? national.slice(1)
    : national;

export const validatePhoneNumber = (
  phone: string,
  country: CountryOption | null,
  customRules?: Record<string, PhoneLengthRule>,
  customPatterns?: Record<string, PhoneFormatPattern>,
): PhoneNumberData => {
  const emptyResult: PhoneNumberData = {
    countryCode: country?.value || "",
    phoneNumber: "",
    fullNumber: "",
    isValid: false,
  };

  if (!phone) return emptyResult;

  const digits = phone.replace(/\D/g, "");

  if (!digits) return emptyResult;

  const allRules = customRules
    ? { ...PHONE_LENGTH_RULES, ...customRules }
    : PHONE_LENGTH_RULES;

  if (!country) {
    const defaultRule = allRules.DEFAULT || PHONE_LENGTH_RULES.DEFAULT;
    return {
      countryCode: "",
      phoneNumber: digits,
      fullNumber: digits,
      isValid: digits.length >= defaultRule.min && digits.length <= defaultRule.max,
    };
  }

  const rules = allRules[country.value] || allRules.DEFAULT || PHONE_LENGTH_RULES.DEFAULT;
  // A typed trunk 0 ("020 7123 4567") is dialled only from inside the
  // country: the number is +44 20 7123 4567, and its length rule counts the
  // digits after the dial code. phoneNumber keeps what was typed, so the
  // field shows what the user entered.
  const significant = stripTrunkPrefix(digits, country);
  const isValidLength =
    significant.length >= rules.min && significant.length <= rules.max;

  const fullNumber = `${country.dialCode}${significant}`;

  return {
    countryCode: country.value,
    phoneNumber: digits,
    fullNumber,
    nationalNumber: digits,
    internationalNumber: significant
      ? `${country.dialCode} ${formatPhoneNumber(significant, country, customPatterns)}`
      : country.dialCode,
    isValid: isValidLength,
  };
};

/**
 * Numbering plans whose national numbers all have one length. Their patterns
 * used to cut the number there, which also stopped typing with a custom
 * `validate`; the patterns now group extra digits (so an over-long paste is
 * not silently cut) and this keeps typing stopping at the plan's length.
 */
const FIXED_PLAN_LENGTH: Record<string, number> = { US: 10, CA: 10, IN: 10, RU: 10, KZ: 10 };

/** E.164 caps a whole number, country code included, at 15 digits. */
const E164_MAX_DIGITS = 15;

/**
 * The most national digits the field accepts for `country`: the country's
 * length rule, never past what E.164 allows after its dial code. A leading
 * trunk 0 ("020 7123 4567") is one digit on top. Without this only the
 * countries whose pattern cuts the number (US, India) stopped accepting
 * digits; every other country grew its last group without end.
 *
 * `useRules: false` (a custom `validate` owns validity) caps at E.164, and at
 * the length of a numbering plan that has only one (NANP, India, Russia and
 * Kazakhstan: 10) unless `planLength` is false too, as for a paste, which is
 * kept whole and shown invalid rather than cut.
 */
export const getMaxNationalDigits = (
  digits: string,
  country: CountryOption | null,
  customRules?: Record<string, PhoneLengthRule>,
  useRules = true,
  planLength = true,
): number => {
  // Only a 0 that is dropped from the international form is one more digit;
  // Italy's leading 0 is part of the number and its rule already counts it.
  const trunk = country && stripTrunkPrefix(digits, country) !== digits ? 1 : 0;
  const dialLength = country ? getDigitsOnly(country.dialCode).length : 0;
  const e164Max = E164_MAX_DIGITS - dialLength;
  if (!useRules) {
    const plan = planLength && country ? FIXED_PLAN_LENGTH[country.value.toUpperCase()] : undefined;
    return Math.min(e164Max, plan ?? e164Max) + trunk;
  }
  const allRules = customRules
    ? { ...PHONE_LENGTH_RULES, ...customRules }
    : PHONE_LENGTH_RULES;
  const rule =
    (country && allRules[country.value]) || allRules.DEFAULT || PHONE_LENGTH_RULES.DEFAULT;
  return Math.min(rule.max, e164Max) + trunk;
};

export const sortCountryOptions = (
  countries: CountryOption[],
  preferredCountries: string[] = [],
): CountryOption[] => {
  if (!preferredCountries.length) {
    return [...countries].sort((a, b) => a.name.localeCompare(b.name));
  }

  // Preferred countries keep the order they were listed in — ["us", "gb"]
  // puts the United States first — and the rest follow alphabetically.
  const preferredRank = new Map<string, number>();
  preferredCountries.forEach((c, i) => {
    const key = c.toLowerCase();
    if (!preferredRank.has(key)) preferredRank.set(key, i);
  });

  return [...countries].sort((a, b) => {
    const aRank = preferredRank.get(a.flag.toLowerCase());
    const bRank = preferredRank.get(b.flag.toLowerCase());

    if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
    if (aRank !== undefined) return -1;
    if (bRank !== undefined) return 1;

    return a.name.localeCompare(b.name);
  });
};

export const getDigitsOnly = (value: string): string => {
  return value.replace(/\D/g, "");
};

export const isEmptyPhoneNumber = (
  phone: string | null | undefined,
): boolean => {
  return !phone || phone.trim() === "" || getDigitsOnly(phone) === "";
};

export interface ParsedPhoneNumber {
  dialCode: string | null;
  phoneNumber: string;
  detectedCountry: CountryOption | null;
  /**
   * Whether the text was written as an international number (`+…`, `00…` or
   * `tel:+…`). True with a null `detectedCountry` means the country code
   * matched no country in the list.
   */
  international?: boolean;
}

export const parseInternationalNumber = (
  value: string,
  countries: CountryOption[],
  preferredCountries: string[] = [],
): ParsedPhoneNumber => {
  // A copied link keeps its scheme: "tel:+33612345678".
  let normalized = value.trim().replace(/^tel:/i, "").trim();

  if (normalized.startsWith("00")) {
    normalized = "+" + normalized.slice(2);
  }

  if (!normalized.startsWith("+")) {
    return {
      dialCode: null,
      phoneNumber: getDigitsOnly(normalized),
      detectedCountry: null,
      international: false,
    };
  }

  const digits = getDigitsOnly(normalized);

  const sortedByLength = [...countries].sort(
    (a, b) => b.dialCode.length - a.dialCode.length,
  );

  const matches: CountryOption[] = [];
  let matchedDialDigits = "";

  for (const country of sortedByLength) {
    const dialDigits = getDigitsOnly(country.dialCode);
    if (digits.startsWith(dialDigits)) {
      if (!matchedDialDigits) {
        matchedDialDigits = dialDigits;
      }
      if (dialDigits === matchedDialDigits) {
        matches.push(country);
      }
    }
  }

  if (matches.length === 0) {
    return {
      dialCode: null,
      phoneNumber: digits,
      detectedCountry: null,
      international: true,
    };
  }

  if (matches.length === 1) {
    return {
      dialCode: matches[0].dialCode,
      phoneNumber: stripTrunkPrefix(digits.slice(matchedDialDigits.length), matches[0]),
      detectedCountry: matches[0],
      international: true,
    };
  }

  const preferredMatch = preferredCountries
    .map((code) => matches.find((c) => c.flag.toLowerCase() === code.toLowerCase()))
    .find(Boolean);

  const primaryMatch = matches.find((c) => c.value === DIAL_CODE_PRIMARY[matchedDialDigits]);
  const winner = preferredMatch || primaryMatch || matches[0];
  return {
    dialCode: winner.dialCode,
    phoneNumber: stripTrunkPrefix(digits.slice(matchedDialDigits.length), winner),
    detectedCountry: winner,
    international: true,
  };
};

export const formatForCopy = (
  phoneNumber: string,
  country: CountryOption | null,
  format: "e164" | "international" | "national",
  customPatterns?: Record<string, PhoneFormatPattern>,
): string => {
  const digits = getDigitsOnly(phoneNumber);
  if (!digits) return "";

  if (!country) {
    return digits;
  }

  // The international forms drop a typed trunk 0, as validatePhoneNumber does.
  const significant = stripTrunkPrefix(digits, country);

  switch (format) {
    case "e164":
      return `${country.dialCode}${significant}`.replace(/\s/g, "");
    case "international":
      return `${country.dialCode} ${formatPhoneNumber(significant, country, customPatterns)}`;
    case "national":
      return formatPhoneNumber(digits, country, customPatterns);
    default:
      return `${country.dialCode}${significant}`.replace(/\s/g, "");
  }
};

export const computeCursorPosition = (
  oldValue: string,
  newValue: string,
  oldCursorPos: number,
): number => {
  const digitsBeforeCursor = oldValue
    .slice(0, oldCursorPos)
    .replace(/\D/g, "").length;

  if (digitsBeforeCursor === 0) return 0;

  let digitCount = 0;
  for (let i = 0; i < newValue.length; i++) {
    if (/\d/.test(newValue[i])) {
      digitCount++;
      if (digitCount === digitsBeforeCursor) {
        return i + 1;
      }
    }
  }
  return newValue.length;
};
