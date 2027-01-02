import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InternationalPhoneInput } from "../index.js";
import type { PhoneNumberData } from "../utils/types.js";
import { DEFAULT_COUNTRIES, DEFAULT_PREFERRED_COUNTRIES } from "../constants.js";
import { getMaxNationalDigits, parseInternationalNumber } from "../utils.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const lastCall = (fn: ReturnType<typeof vi.fn>) =>
  fn.mock.calls[fn.mock.calls.length - 1][0] as PhoneNumberData;

const paste = (input: HTMLElement, text: string) => {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  act(() => {
    input.dispatchEvent(event);
  });
};

const country = (code: string) => DEFAULT_COUNTRIES.find((c) => c.value === code) ?? null;

describe("every country stops taking digits once the number is full (V-01)", () => {
  it.each([
    ["JP", "91-234-56789", "9123456789"],
    ["DE", "9123 4567890", "91234567890"],
  ])("%s caps at its length rule", async (code, shown, emitted) => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry={code} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" }) as HTMLInputElement;
    await user.type(input, "912345678901234567890");
    expect(input.value).toBe(shown);
    expect(lastCall(onValueChange).phoneNumber).toBe(emitted);
    expect(lastCall(onValueChange).isValid).toBe(true);
  });

  it("caps a country without a length rule at E.164's 15 digits, dial code included", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry="af" onValueChange={onValueChange} />,
    );
    await user.type(screen.getByRole("textbox", { name: "Number" }), "912345678901234567890");
    expect(lastCall(onValueChange).fullNumber).toBe("+939123456789012");
    expect(lastCall(onValueChange).fullNumber.length - 1).toBe(15);
  });

  it("allows one more digit for a typed trunk 0", () => {
    expect(getMaxNationalDigits("612345678", country("FR"))).toBe(9);
    expect(getMaxNationalDigits("0612345678", country("FR"))).toBe(10);
  });

  it("follows a custom lengthRules entry, and only E.164 with a custom validate", () => {
    expect(getMaxNationalDigits("1", country("JP"), { JP: { min: 4, max: 6 } })).toBe(6);
    expect(getMaxNationalDigits("1", country("JP"), undefined, false)).toBe(13);
  });

  it("caps a pasted number at E.164 only, and marks an over-long one invalid (V-12)", () => {
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />);
    paste(screen.getByRole("textbox", { name: "Number" }), "+49 91234567890123456");
    expect(lastCall(onValueChange).phoneNumber).toBe("9123456789012");
    expect(lastCall(onValueChange).isValid).toBe(false);
  });
});

describe("a trunk 0 after the country code is dropped (V-04)", () => {
  it("parses +44 020 7123 4567 and +44 (0)20 7123 4567 as +44 20 7123 4567", () => {
    for (const text of ["+44 020 7123 4567", "+44 (0)20 7123 4567"]) {
      const parsed = parseInternationalNumber(text, DEFAULT_COUNTRIES, DEFAULT_PREFERRED_COUNTRIES);
      expect(parsed.detectedCountry?.value).toBe("GB");
      expect(parsed.phoneNumber).toBe("2071234567");
    }
  });

  it("keeps Italy's leading 0, which belongs to the number", () => {
    const parsed = parseInternationalNumber("+39 06 1234 5678", DEFAULT_COUNTRIES, DEFAULT_PREFERRED_COUNTRIES);
    expect(parsed.phoneNumber).toBe("0612345678");
  });

  it("shows and emits the pasted UK number without the 0", () => {
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+44 020 7123 4567");
    expect(input).toHaveValue("20 7123 4567");
    expect(lastCall(onValueChange).fullNumber).toBe("+442071234567");
  });
});

describe("French grouping (V-03)", () => {
  it("shows a pasted French mobile as 6 12 34 56 78", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "tel:+33612345678");
    expect(input).toHaveValue("6 12 34 56 78");
  });
});
