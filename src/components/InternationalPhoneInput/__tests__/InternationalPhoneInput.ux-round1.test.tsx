import { describe, it, expect, vi, beforeEach } from "vitest";
import { useState } from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InternationalPhoneInput } from "../index.js";
import type { PhoneNumberData } from "../utils/types.js";
import { DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES } from "../constants.js";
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
  return event;
};

describe("what is emitted is what is shown", () => {
  it("emits the displayed digits when typing past the country's format length", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "Number" }) as HTMLInputElement;
    await user.type(input, "30123456789012345678");
    expect(input.value).toBe("(301) 234-5678");
    const last = lastCall(onValueChange);
    expect(last.phoneNumber).toBe("3012345678");
    expect(last.fullNumber).toBe("+13012345678");
    expect(last.isValid).toBe(true);
  });

  it("refuses a digit inserted mid-number once the number is full, keeping the value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "Number" }) as HTMLInputElement;
    await user.type(input, "4155550142");
    const calls = onValueChange.mock.calls.length;
    input.setSelectionRange(2, 2);
    await user.keyboard("9");
    expect(input.value).toBe("(415) 555-0142");
    expect(onValueChange.mock.calls.length).toBe(calls);
    expect(lastCall(onValueChange).phoneNumber).toBe("4155550142");
  });

  it("submits the same digits it emits (FormValue and onValueChange agree)", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <InternationalPhoneInput name="phone" aria-label="Phone" onValueChange={onValueChange} />,
    );
    await user.type(screen.getByRole("textbox", { name: "Number" }), "415555014299");
    const hidden = container.querySelector('input[name="phone"]') as HTMLInputElement;
    expect(hidden.value).toBe(lastCall(onValueChange).fullNumber);
  });
});

describe("blur error during a press", () => {
  it("waits for the press to end before inserting the error line, so the pressed button does not move", async () => {
    const user = userEvent.setup();
    render(
      <>
        <InternationalPhoneInput aria-label="Phone" />
        <button type="button">Submit</button>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "12");
    const button = screen.getByRole("button", { name: "Submit" });
    fireEvent.pointerDown(button);
    fireEvent.blur(input);
    expect(screen.queryByText("Please enter a valid phone number")).not.toBeInTheDocument();
    fireEvent.pointerUp(button);
    expect(await screen.findByText("Please enter a valid phone number")).toBeInTheDocument();
  });
});

describe("error and valid states reach the country trigger", () => {
  it("the trigger carries ancestor-state border colours that survive a consumer's plain border", () => {
    expect(DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES.countrySelect.trigger).toContain("in-data-[error]:border-cl-error");
    render(
      <InternationalPhoneInput
        aria-label="Phone"
        error
        classes={{ countrySelect: { trigger: "border-cl-border-input" } }}
      />,
    );
    expect(screen.getByRole("combobox").className).toContain("in-data-[error]:border-cl-error");
  });
});

describe("controlled reset", () => {
  function Harness() {
    const [value, setValue] = useState<PhoneNumberData | undefined>();
    return (
      <>
        <InternationalPhoneInput aria-label="Phone" value={value} onValueChange={setValue} />
        <button type="button" onClick={() => setValue(undefined)}>Clear</button>
        <button
          type="button"
          onClick={() => setValue({ countryCode: "GB", phoneNumber: "2071234567", fullNumber: "+442071234567", isValid: true })}
        >
          Set UK
        </button>
      </>
    );
  }

  it("clears a blur error when the value is reset to undefined", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole("textbox", { name: "Number" });
    await user.type(input, "12");
    await user.tab();
    expect(screen.getByText("Please enter a valid phone number")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
    expect(screen.queryByText("Please enter a valid phone number")).not.toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("puts the country back to the default after a Clear, however it was chosen", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /Japan/ }));
    expect(trigger).toHaveTextContent("+81");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(trigger).toHaveTextContent("+1"));

    await user.click(screen.getByRole("button", { name: "Set UK" }));
    expect(trigger).toHaveTextContent("+44");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(trigger).toHaveTextContent("+1"));
  });
});

describe("paste detection edge cases", () => {
  it("detects a tel: link", () => {
    const onValueChange = vi.fn();
    render(<InternationalPhoneInput aria-label="Phone" pasteDetection onValueChange={onValueChange} />);
    paste(screen.getByRole("textbox", { name: "Number" }), "tel:+33612345678");
    expect(lastCall(onValueChange).fullNumber).toBe("+33612345678");
    expect(lastCall(onValueChange).countryCode).toBe("FR");
  });

  it("refuses an international number whose code matches no country instead of filing it under the selected one", () => {
    const onValueChange = vi.fn();
    render(
      <InternationalPhoneInput aria-label="Phone" pasteDetection defaultCountry="ru" onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Number" });
    const event = paste(input, "+999 123");
    expect(event.defaultPrevented).toBe(true);
    expect(input).toHaveValue("");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("leaves a partial-selection copy to the browser", async () => {
    const user = userEvent.setup();
    render(<InternationalPhoneInput aria-label="Phone" />);
    const input = screen.getByRole("textbox", { name: "Number" }) as HTMLInputElement;
    await user.type(input, "2025551234");
    input.setSelectionRange(0, 3);
    const event = new Event("copy", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { setData: vi.fn() } });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);

    input.setSelectionRange(0, input.value.length);
    const whole = new Event("copy", { bubbles: true, cancelable: true });
    const setData = vi.fn();
    Object.defineProperty(whole, "clipboardData", { value: { setData } });
    input.dispatchEvent(whole);
    expect(whole.defaultPrevented).toBe(true);
    expect(setData).toHaveBeenCalledWith("text/plain", "+12025551234");
  });
});

describe("announcements", () => {
  it("announces a pasted country once, through the picker's region only", () => {
    const { container } = render(<InternationalPhoneInput aria-label="Phone" pasteDetection />);
    const input = screen.getByRole("textbox", { name: "Number" });
    paste(input, "+49 30 1234567");
    const spoken = Array.from(container.querySelectorAll('[aria-live], [role="status"]'))
      .map((el) => el.textContent)
      .filter((text) => text && text.includes("Germany"));
    expect(spoken).toEqual(["Selected: Germany +49"]);
  });
});

describe("label and dimming", () => {
  it("separates the required asterisk from the label text", () => {
    render(<InternationalPhoneInput label="Phone" required />);
    expect(screen.getByText("Phone").textContent).toBe("Phone *");
  });

  it("dims a disabled field once: the input dims, the group does not", () => {
    expect(DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES.control).not.toMatch(/opacity/);
    expect(DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES.input).toContain("data-[disabled]:opacity-50");
  });

  it("marks the keyboard-highlighted row with more than a 4% tint", () => {
    const item = DEFAULT_INTERNATIONAL_PHONE_INPUT_CLASSES.countrySelect.item as string;
    expect(item).toContain("data-[highlighted]:bg-cl-accent-bg");
    expect(item).toContain("data-[highlighted]:shadow-");
  });
});
