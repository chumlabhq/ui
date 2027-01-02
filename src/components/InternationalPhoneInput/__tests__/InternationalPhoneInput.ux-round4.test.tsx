import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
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

describe("length rules count the significant digits (V-16)", () => {
  it("UK: one digit past the number is invalid, with or without the trunk 0", () => {
    expect(validatePhoneNumber("020712345678", country("GB")).isValid).toBe(false);
    expect(validatePhoneNumber("20712345678", country("GB")).isValid).toBe(false);
    expect(validatePhoneNumber("02071234567", country("GB")).isValid).toBe(true);
    // 9 significant digits (0 + 9) are a UK number too.
    expect(validatePhoneNumber("0800123456", country("GB")).isValid).toBe(true);
  });

  it("Japan: 090 1234 5678 is valid, one more digit is not", () => {
    expect(validatePhoneNumber("09012345678", country("JP")).isValid).toBe(true);
    expect(validatePhoneNumber("090123456789", country("JP")).isValid).toBe(false);
    expect(validatePhoneNumber("0312345678", country("JP")).isValid).toBe(true);
  });

  it("the UK field stops at 11 typed digits when the first is a trunk 0", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" defaultCountry="gb" onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "020712345678");
    expect(input).toHaveValue("020 7123 4567");
    expect(lastCall(onValueChange).fullNumber).toBe("+442071234567");
    expect(lastCall(onValueChange).isValid).toBe(true);
    expect(getMaxNationalDigits("0207", country("GB"))).toBe(11);
  });
});

describe("an over-long paste is kept whole for patterns that used to cut it (V-17)", () => {
  it.each([
    ["+1 555 123 4567 89", "(555) 123-4567 89", "555123456789", "+1555123456789"],
    ["+91 98765 43210 77", "98765 43210 77", "987654321077", "+91987654321077"],
    ["+7 912 345 67 89 12", "912 345-67-89 12", "912345678912", "+7912345678912"],
  ])("%s keeps its digits, and the field and onValueChange both say invalid", (text, shown, digits, e164) => {
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, text);
    expect(input).toHaveValue(shown);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const data = lastCall(onValueChange);
    expect(data.phoneNumber).toBe(digits);
    expect(data.fullNumber).toBe(e164);
    expect(data.isValid).toBe(false);
  });

  it("a number that fits still formats as before", () => {
    expect(formatPhoneNumber("5551234567", country("US"))).toBe("(555) 123-4567");
    expect(formatPhoneNumber("9876543210", country("IN"))).toBe("98765 43210");
  });

  it("a custom pattern that cuts the paste still emits it invalid, as the field shows it", () => {
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput
        aria-label="Phone"
        pasteDetection
        formatPatterns={{ US_CANADA: { countries: ["us", "ca"], pattern: (d) => d.slice(0, 10) } }}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+1 555 123 4567 89");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(lastCall(onValueChange).isValid).toBe(false);
  });

  it("typing still stops at the US number's ten digits", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" defaultCountry="us" />);
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "555123456789");
    expect(input).toHaveValue("(555) 123-4567");
  });
});

describe("a custom validate keeps the single-length plans' typing cap (V-17)", () => {
  it("US typing stops at ten digits even with a validate that accepts anything", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" defaultCountry="us" validate={() => true} />);
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "555123456789");
    expect(input).toHaveValue("(555) 123-4567");
  });

  it("an over-long US paste is kept whole and flagged with a custom validate too", () => {
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" pasteDetection validate={() => true} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+1 555 123 4567 89");
    expect(input).toHaveValue("(555) 123-4567 89");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(lastCall(onValueChange).isValid).toBe(false);
  });

  it("other countries still cap at E.164 only with a custom validate", () => {
    expect(getMaxNationalDigits("1", country("JP"), undefined, false)).toBe(13);
    expect(getMaxNationalDigits("1", country("US"), undefined, false)).toBe(10);
    expect(getMaxNationalDigits("1", country("US"), undefined, false, false)).toBe(14);
  });
});

describe("the field groups a trunk-0 number as its international form (V-18)", () => {
  it.each([
    ["GB", "02071234567", "020 7123 4567", "+44 20 7123 4567"],
    ["GB", "07911123456", "07911 123456", "+44 7911 123456"],
    ["DE", "03012345678", "030 12345678", "+49 30 12345678"],
    ["CI", "0102030405", "01 02 03 04 05", "+225 01 02 03 04 05"],
    ["JP", "09012345678", "090-1234-5678", "+81 90-1234-5678"],
    ["JP", "0312345678", "03-1234-5678", "+81 3-1234-5678"],
  ])("%s %s", (code, digits, national, international) => {
    expect(formatPhoneNumber(digits, country(code))).toBe(national);
    expect(validatePhoneNumber(digits, country(code)).internationalNumber).toBe(international);
  });
});

describe("the country list's search terms and preferred block", () => {
  it("finds a country by its ISO code and by its dialling digits", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Number" />);
    await user.click(screen.getByRole("combobox"));
    const search = screen.getAllByRole("textbox").find((el) => el.getAttribute("aria-label") !== "Number")!;
    await user.type(search, "gb");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["United Kingdom (+44)"]);
    await user.clear(search);
    await user.type(search, "81");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toContain("Japan (+81)");
  });

  it("draws a line under the preferred countries, and none when none lead the list", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<InternationalPhoneInput aria-label="Number" preferredCountries={["jp", "de"]} />);
    await user.click(screen.getByRole("combobox"));
    const options = screen.getAllByRole("option");
    expect(options.slice(0, 2).map((o) => o.textContent)).toEqual(["Japan (+81)", "Germany (+49)"]);
    expect(options.filter((o) => o.hasAttribute("data-separator-before"))).toEqual([options[2]]);
    unmount();

    render(<InternationalPhoneInput aria-label="Number" preferredCountries={[]} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option").filter((o) => o.hasAttribute("data-separator-before"))).toHaveLength(0);
  });
});
