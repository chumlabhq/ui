import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InternationalPhoneInput } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const paste = (input: HTMLElement, text: string) => {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  act(() => {
    input.dispatchEvent(event);
  });
};

describe("a refused paste (IPI-1)", () => {
  it("says the country code is unknown, not that the number is too short", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+999 123");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/country code is not in the list/i)).toBeInTheDocument();
    expect(screen.queryByText("Please enter a valid phone number")).toBeNull();
  });

  it("the refusal does not outlive the field's focus when the number kept is valid", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    act(() => input.focus());
    paste(input, "+44 20 7123 4567");
    expect(input).toHaveValue("20 7123 4567");
    paste(input, "+999 123");
    expect(input).toHaveValue("20 7123 4567");
    expect(input).toHaveAttribute("aria-invalid", "true");

    fireEvent.blur(input);
    expect(input).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByText(/country code is not in the list/i)).toBeNull();
  });

  it("an empty field loses the refusal on blur too", () => {
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+999 123");
    fireEvent.blur(input);
    expect(input).not.toHaveAttribute("aria-invalid", "true");
  });

  it("blur still judges an invalid number kept under a refusal", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection defaultCountry="us" />);
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "555");
    paste(input, "+999 123");
    fireEvent.blur(input);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Please enter a valid phone number")).toBeInTheDocument();
  });

  it("a refused paste leaves onValueChange alone", () => {
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+44 20 7123 4567");
    const calls = onValueChange.mock.calls.length;
    paste(input, "+999 123");
    expect(onValueChange).toHaveBeenCalledTimes(calls);
  });
});

describe("the description keeps its own direction (IPI-10)", () => {
  it("is isolated so an English sentence in a right-to-left page keeps its period at the end", () => {
    render(<InternationalPhoneInput label="Phone" description="Used for delivery." />);
    const description = screen.getByText("Used for delivery.");
    expect(description.tagName).toBe("BDI");
  });
});

describe("the clear button (IPI-13)", () => {
  it("is styled by default: a 40px target with a focus ring, not a bare glyph", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" clearable />);
    await user.type(screen.getByRole("textbox", { name: "Number" }), "2025551234");
    const clear = screen.getByRole("button", { name: "Clear phone number" });
    expect(clear.className).toContain("size-10");
    expect(clear.className).toContain("focus-visible:ring-2");
  });

  it("keeps only its layout when unstyled", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" clearable unstyled />);
    await user.type(screen.getByRole("textbox", { name: "Number" }), "2025551234");
    const clear = screen.getByRole("button", { name: "Clear phone number" });
    expect(clear.className).not.toContain("size-10");
    expect(clear.className).toContain("inline-flex");
  });

  it("hands focus back to the field once the button is gone", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" clearable />);
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "2025551234");
    await user.click(screen.getByRole("button", { name: "Clear phone number" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });
});
