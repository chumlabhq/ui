import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { InternationalPhoneInput } from "../index.js";
import type { PhoneNumberData } from "../utils/types.js";
import { DEFAULT_COUNTRIES } from "../constants.js";
import { formatPhoneNumber, getMaxNationalDigits, validatePhoneNumber } from "../utils.js";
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

describe("a typed trunk 0 is dropped from the international forms (V-11)", () => {
  it("UK: 02071234567 emits +442071234567, valid, and keeps what was typed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry="gb" onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "02071234567");
    expect(input).toHaveValue("020 7123 4567");
    const data = lastCall(onValueChange);
    expect(data.phoneNumber).toBe("02071234567");
    expect(data.fullNumber).toBe("+442071234567");
    expect(data.internationalNumber).toBe("+44 20 7123 4567");
    expect(data.isValid).toBe(true);
  });

  it("France: 0612345678 emits +33612345678 and is valid", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry="fr" onValueChange={onValueChange} />,
    );
    await user.type(screen.getByRole("textbox", { name: "Number" }), "0612345678");
    expect(lastCall(onValueChange).fullNumber).toBe("+33612345678");
    expect(lastCall(onValueChange).isValid).toBe(true);
  });

  it("keeps Italy's leading 0 in the E.164 form", () => {
    const data = validatePhoneNumber("0612345678", country("IT"));
    expect(data.fullNumber).toBe("+390612345678");
    expect(data.isValid).toBe(true);
  });

  it("a lone trunk 0 is not a number", () => {
    const data = validatePhoneNumber("0", country("GB"));
    expect(data.fullNumber).toBe("+44");
    expect(data.internationalNumber).toBe("+44");
    expect(data.isValid).toBe(false);
  });
});

describe("an over-long paste keeps its digits and is shown invalid (V-12)", () => {
  it("+44 20 7123 4567 999 is not cut to a different, valid number", () => {
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+44 20 7123 4567 999");
    expect(lastCall(onValueChange).phoneNumber).toBe("2071234567999");
    expect(lastCall(onValueChange).isValid).toBe(false);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Please enter a valid phone number")).toBeInTheDocument();
  });

  it("stays flagged when the value is controlled and echoes back", () => {
    function Controlled() {
      const [value, setValue] = useState<PhoneNumberData | undefined>(undefined);
      return (
        <InternationalPhoneInput aria-label="Phone" pasteDetection value={value} onValueChange={setValue} />
      );
    }
    render(<Controlled />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+44 20 7123 4567 999");
    expect(input).toHaveValue("20 7123 4567999");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("a paste that fits is not flagged", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+44 20 7123 4567");
    expect(input).not.toHaveAttribute("aria-invalid", "true");
  });

  it("the over-long number can be shortened with Backspace but not lengthened", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" }) as HTMLInputElement;
    paste(input, "+44 20 7123 4567 999");
    input.setSelectionRange(input.value.length, input.value.length);
    await user.type(input, "5");
    expect(lastCall(onValueChange).phoneNumber).toBe("2071234567999");
    await user.type(input, "{Backspace}{Backspace}{Backspace}");
    expect(lastCall(onValueChange).phoneNumber).toBe("2071234567");
    expect(lastCall(onValueChange).isValid).toBe(true);
  });
});

describe("Italy (V-15)", () => {
  it("does not add a trunk digit to Italy's cap: 11 digits, 0 included", () => {
    expect(getMaxNationalDigits("0612345678999999", country("IT"))).toBe(11);
    expect(getMaxNationalDigits("0612345678", country("GB"))).toBe(11);
  });

  it("stops typing at Italy's 11-digit maximum", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry="it" onValueChange={onValueChange} />,
    );
    await user.type(screen.getByRole("textbox", { name: "Number" }), "0612345678999999");
    expect(lastCall(onValueChange).phoneNumber).toBe("06123456789");
  });

  it("groups Italian landlines with their 0 and mobiles 3-3-4", () => {
    expect(formatPhoneNumber("0612345678", country("IT"))).toBe("06 1234 5678");
    expect(formatPhoneNumber("0212345678", country("IT"))).toBe("02 1234 5678");
    expect(formatPhoneNumber("0111234567", country("IT"))).toBe("011 123 4567");
    expect(formatPhoneNumber("3123456789", country("IT"))).toBe("312 345 6789");
  });

  it("shows a pasted +39 06 1234 5678 as 06 1234 5678", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+39 06 1234 5678");
    expect(input).toHaveValue("06 1234 5678");
  });
});
