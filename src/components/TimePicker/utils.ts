import type { TimeFormat, TimeValue } from "./utils/types.js";

/** Zero-pads a number to two digits. Internal utility. */
export const pad = (n: number): string => n.toString().padStart(2, "0");

export function clampMinuteStep(minuteStep: number): number {
  const n = Math.floor(Number(minuteStep));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(60, n);
}

function minutesToTimeValue(total: number, format: TimeFormat): TimeValue {
  const hours24 = Math.floor(total / 60);
  const minutes = total % 60;
  if (format === "12h") {
    const period = hours24 >= 12 ? "PM" : "AM";
    const hours12 =
      hours24 === 0 ? 12 : hours24 > 12 ? hours24 - 12 : hours24;
    return { hours: hours12, minutes, period };
  }
  return { hours: hours24, minutes };
}

/**
 * The time a clock with no value starts on: now, snapped down to `minuteStep`
 * and moved inside `minTime`/`maxTime`. Unsnapped, OK committed 10:07 on a
 * 15-minute clock; unbounded, a 09:00-17:00 clock opened at 01:47 with OK
 * disabled and nothing to say why.
 */
export function getDefaultTimeValue(
  format: TimeFormat,
  minuteStep: number = 1,
  minTime?: string,
  maxTime?: string,
): TimeValue {
  const now = new Date();
  const step = clampMinuteStep(minuteStep);
  let total = now.getHours() * 60 + Math.floor(now.getMinutes() / step) * step;

  if (minTime || maxTime) {
    const min = minTime ? parseTimeToMinutes(minTime, format) : 0;
    const max = maxTime ? parseTimeToMinutes(maxTime, format) : 24 * 60 - 1;
    if (total < min) {
      const m = Math.ceil((min % 60) / step) * step;
      total = m >= 60 ? (Math.floor(min / 60) + 1) * 60 : Math.floor(min / 60) * 60 + m;
    }
    if (total > max) {
      total = Math.floor(max / 60) * 60 + Math.floor((max % 60) / step) * step;
    }
    // No step inside the range: the bound itself, which at least OK accepts.
    if (total < min || total > max) total = min;
  }

  return minutesToTimeValue(total, format);
}

export function generateTimeOptions(
  format: TimeFormat,
  minuteStep: number = 15,
  minTime?: string,
  maxTime?: string
): string[] {
  const options: string[] = [];
  const step = clampMinuteStep(minuteStep);
  const minMinutes = minTime ? parseTimeToMinutes(minTime, format) : 0;
  const maxMinutes = maxTime ? parseTimeToMinutes(maxTime, format) : 24 * 60 - 1;

  for (let totalMinutes = 0; totalMinutes < 24 * 60; totalMinutes += step) {
    if (totalMinutes < minMinutes || totalMinutes > maxMinutes) continue;

    const hours24 = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (format === "24h") {
      options.push(`${pad(hours24)}:${pad(minutes)}`);
    } else {
      const period = hours24 >= 12 ? "PM" : "AM";
      const hours12 = hours24 === 0 ? 12 : hours24 > 12 ? hours24 - 12 : hours24;
      options.push(`${pad(hours12)}:${pad(minutes)} ${period}`);
    }
  }

  return options;
}

export function parseTimeToMinutes(time: string, format: TimeFormat): number {
  const parsed = parseTimeInput(time, format);
  if (!parsed) return 0;

  let hours24 = parsed.hours;
  if (format === "12h" && parsed.period) {
    if (parsed.period === "PM" && parsed.hours !== 12) {
      hours24 = parsed.hours + 12;
    } else if (parsed.period === "AM" && parsed.hours === 12) {
      hours24 = 0;
    }
  }

  return hours24 * 60 + parsed.minutes;
}

export function parseTimeInput(raw: string, format: TimeFormat): TimeValue | null {
  if (!raw || !raw.trim()) return null;

  const cleaned = raw.trim().toUpperCase();

  let period: "AM" | "PM" | undefined;
  let timeStr = cleaned;

  // Read in both formats: a 24-hour field that dropped the marker turned
  // "4:45 p.m." into 04:45, twelve hours off and with nothing said.
  if (cleaned.includes("PM") || cleaned.includes("P")) {
    period = "PM";
    timeStr = cleaned.replace(/\s*(PM|P)\s*/gi, "").trim();
  } else if (cleaned.includes("AM") || cleaned.includes("A")) {
    period = "AM";
    timeStr = cleaned.replace(/\s*(AM|A)\s*/gi, "").trim();
  }

  const digitsOnly = timeStr.replace(/[^\d]/g, "");

  if (timeStr.includes(":")) {
    const [hStr, mStr] = timeStr.split(":");
    const hours = parseInt(hStr || "0", 10);
    const minutes = parseInt(mStr?.replace(/\D/g, "") || "0", 10);

    if (isNaN(hours) || isNaN(minutes)) return null;

    return validateAndNormalize(hours, minutes, period, format);
  }

  if (!digitsOnly) return null;

  const numericValue = parseInt(digitsOnly, 10);

  switch (digitsOnly.length) {
    case 1:
    case 2: {
      const hours = numericValue;
      return validateAndNormalize(hours, 0, period, format);
    }
    case 3: {
      const hours = parseInt(digitsOnly.slice(0, 1), 10);
      const minutes = parseInt(digitsOnly.slice(1), 10);
      return validateAndNormalize(hours, minutes, period, format);
    }
    case 4: {
      const hours = parseInt(digitsOnly.slice(0, 2), 10);
      const minutes = parseInt(digitsOnly.slice(2), 10);
      return validateAndNormalize(hours, minutes, period, format);
    }
    default:
      return null;
  }
}

function validateAndNormalize(
  hours: number,
  minutes: number,
  period: "AM" | "PM" | undefined,
  format: TimeFormat
): TimeValue | null {
  if (minutes < 0 || minutes > 59) return null;

  if (format === "24h") {
    if (hours < 0 || hours > 23) return null;
    if (!period) return { hours, minutes };
    // A period means a 12-hour reading: 4 PM is 16, 12 AM is 0. One that
    // contradicts the hour ("14:30 AM", "0 PM") is refused, not guessed at.
    if (hours > 12) return period === "PM" ? { hours, minutes } : null;
    if (hours === 0) return period === "AM" ? { hours, minutes } : null;
    if (period === "AM") return { hours: hours === 12 ? 0 : hours, minutes };
    return { hours: hours === 12 ? 12 : hours + 12, minutes };
  }

  if (hours < 0 || hours > 23) return null;

  // The same refusal as the 24h branch: "14:30 AM" kept 2 PM and dropped the
  // AM, and "0:30 PM" became 12:30 PM, noon for a time just after midnight.
  if (hours === 0) {
    return period === "PM" ? null : { hours: 12, minutes, period: "AM" };
  }

  if (hours > 12) {
    return period === "AM" ? null : { hours: hours - 12, minutes, period: "PM" };
  }

  if (hours === 12) {
    return { hours: 12, minutes, period: period || "PM" };
  }

  return { hours, minutes, period: period || "AM" };
}

/** What the field refuses to hold: anything but digits, ":", the a/m/p of a period, and spaces. */
export const TIME_INPUT_DISALLOWED = /[^0-9:aAmMpP\s]/g;

/**
 * A time at the start of pasted text: "9:30", "930a", "4:45 p.m.". A period
 * counts only as a word of its own, so the "a" of "09:30 apple" is not one.
 */
const LEADING_TIME = /^\s*(\d{1,4}(?::\d{0,2})?(?:\s*[ap]\.?(?:m\.?)?(?![a-z]))?)/i;

/**
 * The text a paste puts into the field: the time it starts with, when it
 * starts with one, or else what is left once the characters the field refuses
 * are gone. Cut first and "09:30 extra junk" became "09:30 extra", filtered to
 * "09:30 a": a stray 12-hour marker in place of the obvious time.
 */
export function pastedTimeText(pasted: string): string {
  const lead = LEADING_TIME.exec(pasted);
  if (lead) return lead[1].replace(TIME_INPUT_DISALLOWED, "");
  return pasted.replace(TIME_INPUT_DISALLOWED, "");
}

export function formatTimeValue(timeValue: TimeValue, format: TimeFormat): string {
  if (format === "24h") {
    let hours24 = timeValue.hours;
    if (timeValue.period === "PM" && timeValue.hours !== 12) {
      hours24 = timeValue.hours + 12;
    } else if (timeValue.period === "AM" && timeValue.hours === 12) {
      hours24 = 0;
    }
    return `${pad(hours24)}:${pad(timeValue.minutes)}`;
  }

  return `${pad(timeValue.hours)}:${pad(timeValue.minutes)} ${timeValue.period || "AM"}`;
}

export function convertTimeFormat(time: string, fromFormat: TimeFormat, toFormat: TimeFormat): string | null {
  const parsed = parseTimeInput(time, fromFormat);
  if (!parsed) return null;
  return formatTimeValue(parsed, toFormat);
}

/**
 * Convert a TimeValue to total minutes from midnight.
 * Useful for comparing against min/max bounds.
 */
export function timeValueToMinutes(tv: TimeValue, format: TimeFormat): number {
  let hours24 = tv.hours;
  if (format === "12h" && tv.period) {
    if (tv.period === "PM" && tv.hours !== 12) hours24 = tv.hours + 12;
    else if (tv.period === "AM" && tv.hours === 12) hours24 = 0;
  }
  return hours24 * 60 + tv.minutes;
}

/**
 * Check whether a total-minutes value falls within optional min/max bounds.
 */
export function isMinutesInRange(
  totalMinutes: number,
  format: TimeFormat,
  minTime?: string,
  maxTime?: string,
): boolean {
  if (!minTime && !maxTime) return true;
  const minMinutes = minTime ? parseTimeToMinutes(minTime, format) : 0;
  const maxMinutes = maxTime ? parseTimeToMinutes(maxTime, format) : 24 * 60 - 1;
  return totalMinutes >= minMinutes && totalMinutes <= maxMinutes;
}
