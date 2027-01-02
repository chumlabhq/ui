import { describe, it, expect, vi, beforeEach } from "vitest";
import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OtpInput } from "../index.js";
// Internal, not exported from the package: imported from the module it lives in.
import { OtpInputLabel } from "../OtpInput.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("OtpInput", () => {
  describe("Rendering", () => {
    it("renders 6 inputs by default", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs).toHaveLength(6);
    });

    it("renders custom number of inputs when length specified", () => {
      render(<OtpInput length={4} />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs).toHaveLength(4);
    });

    it("renders label when provided", () => {
      render(<OtpInput label="Verification Code" />);

      expect(screen.getByText("Verification Code")).toBeInTheDocument();
    });

    it("renders required indicator when required", () => {
      render(<OtpInput label="Code" required />);

      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("associates label with first input via htmlFor", () => {
      render(<OtpInput label="Code" id="otp-input" />);

      const label = screen.getByText("Code");
      expect(label).toHaveAttribute("for", "otp-input");
    });

    it("generates id when only name is provided", () => {
      render(<OtpInput label="Code" name="verification-code" />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveAttribute("id");
      expect(inputs[0].id).toBeTruthy();
    });

    it("applies fullWidth class when fullWidth=true", () => {
      render(<OtpInput fullWidth classes={{ root: "test-container" }} />);

      const container = document.querySelector(".test-container");
      expect(container).toHaveClass("w-full");
    });
  });

  describe("Validity after a render", () => {
    it("marks the inputs valid when `success` turns on with nothing else changing", () => {
      const { rerender, container } = render(<OtpInput length={4} />);
      const inputs = () => [...container.querySelectorAll("input[data-index]")];
      expect(inputs()).toHaveLength(4);
      expect(inputs().filter((i) => i.hasAttribute("data-valid"))).toHaveLength(0);
      rerender(<OtpInput length={4} success />);
      expect(inputs().filter((i) => i.hasAttribute("data-valid"))).toHaveLength(4);
    });
  });

  describe("Grouped Inputs", () => {
    it("renders inputs in groups when groups prop provided", () => {
      render(<OtpInput groups={[3, 3]} classes={{ group: "otp-group" }} />);

      const groups = document.querySelectorAll(".otp-group");
      expect(groups).toHaveLength(2);
    });

    it("renders separator between groups", () => {
      render(
        <OtpInput
          groups={[3, 3]}
          separator={<span data-testid="separator">-</span>}
        />
      );

      expect(screen.getByTestId("separator")).toBeInTheDocument();
    });

    it("renders correct number of inputs across groups", () => {
      render(<OtpInput groups={[2, 2, 2]} />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs).toHaveLength(6);
    });

    it("applies group data attribute", () => {
      render(<OtpInput groups={[3, 3]} classes={{ group: "otp-group" }} />);

      const groups = document.querySelectorAll(".otp-group");
      expect(groups[0]).toHaveAttribute("data-group", "0");
      expect(groups[1]).toHaveAttribute("data-group", "1");
    });
  });

  describe("Controlled Input", () => {
    it("displays value prop across inputs", () => {
      render(<OtpInput value="123456" onValueChange={() => {}} />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveValue("1");
      expect(inputs[1]).toHaveValue("2");
      expect(inputs[2]).toHaveValue("3");
      expect(inputs[3]).toHaveValue("4");
      expect(inputs[4]).toHaveValue("5");
      expect(inputs[5]).toHaveValue("6");
    });

    it("calls onValueChange when user types a digit", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "1");

      expect(onValueChange).toHaveBeenCalledWith("1");
    });

    it("calls onComplete when all digits are filled via paste", async () => {
      const user = userEvent.setup();
      const onComplete = vi.fn();

      render(
        <OtpInput
          length={4}
          onValueChange={() => {}}
          onComplete={onComplete}
          autoFocusFirst={false}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      const clipboardData = { getData: () => "1234" };
      const pasteEvent = new Event("paste", { bubbles: true });
      Object.defineProperty(pasteEvent, "clipboardData", { value: clipboardData });
      wrapper.dispatchEvent(pasteEvent);

      expect(onComplete).toHaveBeenCalledWith("1234");
    });
  });

  describe("Digit Input Behavior", () => {
    it("rejects a non-digit under the default pattern", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "a");

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("accepts a digit under the default pattern", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "7");

      expect(onValueChange).toHaveBeenCalledWith("7");
    });

    it("accepts letters when the pattern allows them", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <OtpInput
          inputPattern="[A-Za-z0-9]"
          onValueChange={onValueChange}
          autoFocusFirst={false}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "a");

      expect(onValueChange).toHaveBeenCalledWith("a");
    });

    it("falls back to accepting everything when the pattern will not compile", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      // The browser ignores an unparseable `pattern`; filtering on it would
      // reject every keystroke instead.
      render(
        <OtpInput
          inputPattern="[unclosed"
          onValueChange={onValueChange}
          autoFocusFirst={false}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "a");

      expect(onValueChange).toHaveBeenCalledWith("a");
    });

    it("accepts only single digit per input", () => {
      render(<OtpInput value="5" onValueChange={() => {}} />);

      const inputs = screen.getAllByRole("textbox");
      
      expect(inputs[0]).toHaveAttribute("maxLength", "1");
      expect(inputs[1]).toHaveAttribute("maxLength", "1");
    });

    it("sets a digits-only pattern by default", () => {
      render(<OtpInput />);

      expect(screen.getAllByRole("textbox")[0]).toHaveAttribute(
        "pattern",
        "\\d*"
      );
    });

    it("widens inputMode to text when the pattern is overridden", () => {
      render(<OtpInput inputPattern="[A-Za-z0-9]" />);

      const first = screen.getAllByRole("textbox")[0];
      expect(first).toHaveAttribute("pattern", "[A-Za-z0-9]");
      expect(first).toHaveAttribute("inputMode", "text");
    });

    it("sets inputMode to numeric", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveAttribute("inputMode", "numeric");
    });

    it("renders password type when inputType=password", () => {
      render(<OtpInput inputType="password" />);

      const inputs = document.querySelectorAll("input");
      inputs.forEach((input) => {
        expect(input).toHaveAttribute("type", "password");
      });
    });
  });

  describe("Keyboard Navigation", () => {
    it("moves focus to next input after typing digit", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "1");

      expect(inputs[1]).toHaveFocus();
    });

    it("moves focus to previous input on Backspace when current is empty", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput value="1" onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[1]);
      await user.keyboard("{Backspace}");

      expect(inputs[0]).toHaveFocus();
    });

    it("clears current input on Backspace when filled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput value="12" onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[1]);
      await user.keyboard("{Backspace}");

      expect(onValueChange).toHaveBeenCalledWith("1");
    });

    it("clears current input on Delete without moving focus", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput value="123" onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[1]);
      await user.keyboard("{Delete}");

      expect(onValueChange).toHaveBeenCalledWith("1 3".replace(" ", ""));
      expect(inputs[1]).toHaveFocus();
    });

    it("moves focus left on ArrowLeft", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[2]);
      await user.keyboard("{ArrowLeft}");

      expect(inputs[1]).toHaveFocus();
    });

    it("keeps a left-to-right digit row in a right-to-left page, so ArrowLeft is still the previous box", async () => {
      const user = userEvent.setup();

      render(<div dir="rtl"><OtpInput value="123" onValueChange={() => {}} autoFocusFirst={false} /></div>);

      expect(screen.getByRole("group")).toHaveAttribute("dir", "ltr");
      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[2]);
      await user.keyboard("{ArrowLeft}");
      expect(inputs[1]).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(inputs[3]).toHaveFocus();
    });

    it("moves focus right on ArrowRight", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.keyboard("{ArrowRight}");

      expect(inputs[1]).toHaveFocus();
    });

    it("moves focus to first input on Home", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[3]);
      await user.keyboard("{Home}");

      expect(inputs[0]).toHaveFocus();
    });

    it("moves focus to last input on End", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.keyboard("{End}");

      expect(inputs[5]).toHaveFocus();
    });

    it("does not move past first input on ArrowLeft", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="1" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.keyboard("{ArrowLeft}");

      expect(inputs[0]).toHaveFocus();
    });

    it("does not move past last input on ArrowRight", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123456" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[5]);
      await user.keyboard("{ArrowRight}");

      expect(inputs[5]).toHaveFocus();
    });
  });

  describe("Paste Handling", () => {
    const simulatePaste = (element: HTMLElement, text: string) => {
      const clipboardData = {
        getData: () => text,
      };
      const pasteEvent = new Event("paste", { bubbles: true });
      Object.defineProperty(pasteEvent, "clipboardData", {
        value: clipboardData,
      });
      element.dispatchEvent(pasteEvent);
    };

    it("fills multiple inputs on paste", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      simulatePaste(wrapper, "123456");

      expect(onValueChange).toHaveBeenCalledWith("123456");
    });

    it("drops non-digits from a paste under the default pattern", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      simulatePaste(wrapper, "1a2b3c");

      expect(onValueChange).toHaveBeenCalledWith("123");
    });

    it("does not handle paste when allowPaste=false", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput onValueChange={onValueChange} allowPaste={false} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      simulatePaste(wrapper, "123456");

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("calls onComplete when paste fills all inputs", async () => {
      const user = userEvent.setup();
      const onComplete = vi.fn();

      render(
        <OtpInput
          length={4}
          onValueChange={() => {}}
          onComplete={onComplete}
          autoFocusFirst={false}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      simulatePaste(wrapper, "1234");

      expect(onComplete).toHaveBeenCalledWith("1234");
    });

    it("truncates paste to length", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<OtpInput length={4} onValueChange={onValueChange} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      simulatePaste(wrapper, "123456789");

      expect(onValueChange).toHaveBeenCalledWith("1234");
    });
  });

  describe("Disabled State", () => {
    it("disables all inputs when disabled=true", () => {
      render(<OtpInput disabled />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toBeDisabled();
      });
    });

    it("sets data-disabled attribute on container", () => {
      render(<OtpInput disabled classes={{ root: "test-container" }} />);

      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-disabled", "true");
    });

    it("sets data-disabled attribute on each input", () => {
      render(<OtpInput disabled />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toHaveAttribute("data-disabled", "true");
      });
    });
  });

  describe("Error State", () => {
    it("sets aria-invalid on all inputs when error=true", () => {
      render(<OtpInput error />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toHaveAttribute("aria-invalid", "true");
      });
    });

    it("renders error message when error and errorMessage provided", () => {
      render(<OtpInput error errorMessage="Invalid code" />);

      expect(screen.getByRole("alert")).toHaveTextContent("Invalid code");
    });

    it("renders no error message when error=false: its alert region is present and empty", () => {
      render(<OtpInput error={false} errorMessage="Invalid code" />);

      // The region is there before any error (S6, run H), so the message is announced when it arrives.
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("sets aria-describedby linking to error element", () => {
      render(<OtpInput id="otp" error errorMessage="Invalid code" />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveAttribute("aria-describedby", "otp-error");
    });

    it("sets data-error attribute on container", () => {
      render(<OtpInput error classes={{ root: "test-container" }} />);

      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-error", "true");
    });
  });

  describe("Accessibility", () => {
    it("sets aria-label on each input", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input, index) => {
        expect(input).toHaveAttribute("aria-label", `Digit ${index + 1} of 6`);
      });
    });

    it("sets aria-required on inputs when required", () => {
      render(<OtpInput required />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toHaveAttribute("aria-required", "true");
      });
    });

    it("hides required asterisk from screen readers", () => {
      render(<OtpInput label="Code" required />);

      const asterisk = screen.getByText("*");
      expect(asterisk).toHaveAttribute("aria-hidden", "true");
    });

    it("sets autocomplete=one-time-code on first input", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveAttribute("autoComplete", "one-time-code");
    });

    it("sets autocomplete=off on subsequent inputs", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      for (let i = 1; i < inputs.length; i++) {
        expect(inputs[i]).toHaveAttribute("autoComplete", "off");
      }
    });

    it("wrapper has role=group with aria-label", () => {
      render(<OtpInput />);

      const wrapper = screen.getByRole("group", { name: "One-time password input" });
      expect(wrapper).toBeInTheDocument();
    });

    it("wrapper has aria-label", () => {
      render(<OtpInput />);

      const wrapper = screen.getByRole("group");
      expect(wrapper).toHaveAttribute("aria-label", "One-time password input");
    });
  });

  describe("Auto Focus", () => {
    it("auto-focuses first input when autoFocusFirst=true", () => {
      render(<OtpInput autoFocusFirst />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveFocus();
    });

    it("does not auto-focus when autoFocusFirst=false", () => {
      render(<OtpInput autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).not.toHaveFocus();
    });
  });

  describe("Focus Behavior", () => {
    it("selects input content on focus", async () => {
      const user = userEvent.setup();

      render(<OtpInput value="123456" onValueChange={() => {}} autoFocusFirst={false} />);

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[2]);

      expect(inputs[2]).toHaveFocus();
    });
  });

  describe("Custom Render", () => {
    it("uses renderInput when provided", () => {
      render(
        <OtpInput
          renderInput={({ index, inputProps }) => (
            <div key={index} data-testid={`custom-input-${index}`}>
              <input {...inputProps} />
            </div>
          )}
        />
      );

      expect(screen.getByTestId("custom-input-0")).toBeInTheDocument();
      expect(screen.getByTestId("custom-input-5")).toBeInTheDocument();
    });

    it("passes correct props to renderInput", () => {
      const renderInput = vi.fn(({ inputProps }) => <input {...inputProps} />);

      render(
        <OtpInput
          value="123"
          disabled
          error
          renderInput={renderInput}
          autoFocusFirst={false}
        />
      );

      expect(renderInput).toHaveBeenCalledTimes(6);

      const firstCall = renderInput.mock.calls[0][0];
      expect(firstCall.index).toBe(0);
      expect(firstCall.value).toBe("1");
      expect(firstCall.disabled).toBe(true);
      expect(firstCall.error).toBe(true);
      expect(firstCall.filled).toBe(true);
    });
  });

  describe("Data Attributes", () => {
    it("sets data-index on each input", () => {
      render(<OtpInput />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input, index) => {
        expect(input).toHaveAttribute("data-index", String(index));
      });
    });

    it("sets data-filled on inputs with value", () => {
      render(<OtpInput value="123" onValueChange={() => {}} />);

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveAttribute("data-filled", "true");
      expect(inputs[1]).toHaveAttribute("data-filled", "true");
      expect(inputs[2]).toHaveAttribute("data-filled", "true");
      expect(inputs[3]).not.toHaveAttribute("data-filled");
    });

    it("sets data-error on inputs when error", () => {
      render(<OtpInput error />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toHaveAttribute("data-error", "true");
      });
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to first input element", () => {
      const ref = vi.fn();
      render(<OtpInput ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
    });

    it("ref provides access to input element", () => {
      let inputRef: HTMLInputElement | null = null;

      render(
        <OtpInput
          ref={(el) => {
            inputRef = el;
          }}
        />
      );

      expect(inputRef).not.toBeNull();
      expect(inputRef!.tagName).toBe("INPUT");
    });
  });

  describe("Custom Styling", () => {
    it("applies classes.root to container", () => {
      render(<OtpInput classes={{ root: "custom-container" }} />);

      expect(document.querySelector(".custom-container")).toBeInTheDocument();
    });

    it("applies classes.wrapper to wrapper", () => {
      render(<OtpInput classes={{ control: "custom-wrapper" }} />);

      expect(document.querySelector(".custom-wrapper")).toBeInTheDocument();
    });

    it("applies classes.input to all inputs", () => {
      render(<OtpInput classes={{ input: "custom-input" }} />);

      const inputs = screen.getAllByRole("textbox");
      inputs.forEach((input) => {
        expect(input).toHaveClass("custom-input");
      });
    });

    it("applies individual inputClassNames per index", () => {
      render(
        <OtpInput
          length={3}
          inputClassNames={["first-class", "second-class", "third-class"]}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveClass("first-class");
      expect(inputs[1]).toHaveClass("second-class");
      expect(inputs[2]).toHaveClass("third-class");
    });

    it("applies classes.label to label", () => {
      render(<OtpInput label="Code" classes={{ label: "custom-label" }} />);

      expect(screen.getByText("Code")).toHaveClass("custom-label");
    });

    it("applies errorClassName to error message", () => {
      render(
        <OtpInput error errorMessage="Error" classes={{ message: "custom-error" }} />
      );

      expect(screen.getByRole("alert")).toHaveClass("custom-error");
    });

    // `inputFocused` is deleted, and this test asserted the bug that justified
    // it (remediation-plan ADR002-T2.1): the key was applied to EVERY slot
    // unconditionally, so it never expressed focus. OtpInput tracks no focused
    // index, so there is no state to assert — a `focus:` variant on `input` is
    // the replacement.

    it("applies classes.separator to separator", () => {
      render(
        <OtpInput
          groups={[3, 3]}
          separator={<span>-</span>}
          classes={{ separator: "custom-separator" }}
        />
      );

      expect(document.querySelector(".custom-separator")).toBeInTheDocument();
    });
  });

  describe("Validate Prop", () => {
    it("rejects invalid characters when validate is provided", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const validate = (char: string) => /^\d$/.test(char);

      render(
        <OtpInput onValueChange={onValueChange} validate={validate} autoFocusFirst={false} />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "a");

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("accepts valid characters when validate is provided", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const validate = (char: string) => /^\d$/.test(char);

      render(
        <OtpInput onValueChange={onValueChange} validate={validate} autoFocusFirst={false} />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "5");

      expect(onValueChange).toHaveBeenCalledWith("5");
    });

    it("filters invalid characters from paste when validate is provided", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const validate = (char: string) => /^\d$/.test(char);

      render(
        <OtpInput onValueChange={onValueChange} validate={validate} autoFocusFirst={false} />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);

      const wrapper = inputs[0].parentElement!;
      const clipboardData = { getData: () => "1a2b3c" };
      const pasteEvent = new Event("paste", { bubbles: true });
      Object.defineProperty(pasteEvent, "clipboardData", { value: clipboardData });
      wrapper.dispatchEvent(pasteEvent);

      expect(onValueChange).toHaveBeenCalledWith("123");
    });

    it("an explicit validate overrides the pattern-derived default", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      // The default pattern is digits-only; this `validate` is letters-only,
      // and it is the one that must apply.
      render(
        <OtpInput
          onValueChange={onValueChange}
          validate={(char) => /^[a-z]$/.test(char)}
          autoFocusFirst={false}
        />
      );

      const inputs = screen.getAllByRole("textbox");
      await user.click(inputs[0]);
      await user.type(inputs[0], "5");
      expect(onValueChange).not.toHaveBeenCalled();

      await user.type(inputs[0], "a");
      expect(onValueChange).toHaveBeenCalledWith("a");
    });
  });

  describe("className Prop", () => {
    it("applies className to root container", () => {
      render(<OtpInput className="custom-root" />);

      const container = document.querySelector(".custom-root");
      expect(container).toBeInTheDocument();
    });

    it("className applies after classes.root for override", () => {
      render(
        <OtpInput
          classes={{ root: "bg-red-500" }}
          className="bg-blue-500"
        />
      );

      const container = document.querySelector(".bg-blue-500");
      expect(container).toBeInTheDocument();
    });
  });

  describe("Form Integration", () => {
    it("renders hidden input with name and value for form submission", () => {
      render(<OtpInput name="otp-code" value="1234" length={4} />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toBeInTheDocument();
      expect(hidden).toHaveAttribute("name", "otp-code");
      expect(hidden).toHaveAttribute("value", "1234");
    });

    it("does not render hidden input when name is not provided", () => {
      render(<OtpInput value="1234" length={4} />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).not.toBeInTheDocument();
    });

    it("hidden input is disabled when OtpInput is disabled", () => {
      render(<OtpInput name="otp-code" value="1234" length={4} disabled />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toBeInTheDocument();
      expect(hidden).toBeDisabled();
    });

    it("hidden input value updates when OtpInput value changes", () => {
      const { rerender } = render(
        <OtpInput name="otp-code" value="12" length={4} />
      );

      expect(document.querySelector('input[aria-hidden="true"]')).toHaveAttribute("value", "12");

      rerender(<OtpInput name="otp-code" value="1234" length={4} />);

      expect(document.querySelector('input[aria-hidden="true"]')).toHaveAttribute("value", "1234");
    });
  });
});

describe("OtpInput - Multi-character Input Handling", () => {
  it("handles multi-character value in onChange (auto-fill scenario)", async () => {
    const onValueChange = vi.fn();

    render(
      <OtpInput
        length={4}
        onValueChange={onValueChange}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(inputs[0], { target: { value: "1234" } });

    expect(onValueChange).toHaveBeenCalledWith("1234");
  });

  it("calls onComplete when multi-char input fills all slots", async () => {
    const onComplete = vi.fn();
    const onValueChange = vi.fn();

    render(
      <OtpInput
        length={4}
        onValueChange={onValueChange}
        onComplete={onComplete}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(inputs[0], { target: { value: "1234" } });

    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("filters invalid chars in multi-char input when validate is provided", async () => {
    const onValueChange = vi.fn();
    const validate = (char: string) => /^\d$/.test(char);

    render(
      <OtpInput
        length={4}
        onValueChange={onValueChange}
        validate={validate}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    const { fireEvent } = await import("@testing-library/react");
    // "1a2b" — only digits pass, so "12" fills positions 0 and 1
    fireEvent.change(inputs[0], { target: { value: "1a2b" } });

    expect(onValueChange).toHaveBeenCalledWith("12  ".replace(/ /g, ""));
  });

  it("focuses last filled position after multi-char input", async () => {
    const onValueChange = vi.fn();

    render(
      <OtpInput
        length={6}
        onValueChange={onValueChange}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(inputs[0], { target: { value: "123" } });

    expect(inputs[2]).toHaveFocus();
  });
});

describe("OtpInput - Individual Input Paste Prevention", () => {
  it("prevents paste on individual input when allowPaste=false", async () => {
    const onValueChange = vi.fn();

    render(
      <OtpInput
        onValueChange={onValueChange}
        allowPaste={false}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    const clipboardData = { getData: () => "123456" };
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEvent, "clipboardData", { value: clipboardData });

    inputs[0].dispatchEvent(pasteEvent);

    // With allowPaste=false, individual input onPaste calls e.preventDefault()
    expect(pasteEvent.defaultPrevented).toBe(true);
    // onValueChange should NOT be called since paste is prevented
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does not add per-input paste handler when allowPaste=true", () => {
    render(
      <OtpInput
        allowPaste={true}
        autoFocusFirst={false}
      />
    );

    const inputs = screen.getAllByRole("textbox");

    // With allowPaste=true, individual inputs have onPaste=undefined.
    // The React onPaste prop would not be set, so the attribute is not on the DOM element.
    // We can verify there's no 'onpaste' attribute on the element.
    expect(inputs[0]).not.toHaveAttribute("onpaste");
    expect(inputs).toHaveLength(6);
  });
});

describe("OtpInputLabel", () => {
  it("renders label text", () => {
    render(<OtpInputLabel label="Verification Code" htmlFor="otp" />);

    expect(screen.getByText("Verification Code")).toBeInTheDocument();
  });

  it("renders required indicator when required", () => {
    render(<OtpInputLabel label="Code" htmlFor="otp" required />);

    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("associates with input via htmlFor", () => {
    render(<OtpInputLabel label="Code" htmlFor="my-otp" />);

    expect(screen.getByText("Code")).toHaveAttribute("for", "my-otp");
  });

  it("applies className", () => {
    render(
      <OtpInputLabel label="Code" htmlFor="otp" className="custom-label" />
    );

    expect(screen.getByText("Code")).toHaveClass("custom-label");
  });

  it("renders ReactNode as label", () => {
    render(
      <OtpInputLabel
        label={<span data-testid="custom-label">Custom Label</span>}
        htmlFor="otp"
      />
    );

    expect(screen.getByTestId("custom-label")).toBeInTheDocument();
  });
});

describe("OtpInput docs-page QA fixes", () => {
  const cells = () => screen.getAllByRole("textbox") as HTMLInputElement[];
  const shown = () => cells().map((el) => el.value || "_").join("");
  const paste = (element: HTMLElement, text: string) => {
    const pasteEvent = new Event("paste", { bubbles: true });
    Object.defineProperty(pasteEvent, "clipboardData", { value: { getData: () => text } });
    act(() => {
      element.dispatchEvent(pasteEvent);
    });
  };

  it("keeps a character typed into an empty cell in that cell", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<OtpInput onValueChange={onValueChange} />);

    await user.click(cells()[3]);
    await user.keyboard("5");

    expect(shown()).toBe("___5__");
    expect(onValueChange).toHaveBeenLastCalledWith("5");
    expect(cells()[4]).toHaveFocus();
  });

  it("keeps positions in controlled mode when the parent echoes the value", async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [v, setV] = useState("42");
      return <OtpInput value={v} onValueChange={setV} />;
    };
    render(<Controlled />);

    await user.click(cells()[4]);
    await user.keyboard("7");

    expect(shown()).toBe("42__7_");
    expect(cells()[5]).toHaveFocus();
  });

  it("Delete and Backspace clear only the cell, without shifting later digits", async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="123456" />);

    await user.click(cells()[2]);
    await user.keyboard("{Delete}");
    expect(shown()).toBe("12_456");

    await user.click(cells()[3]);
    await user.keyboard("{Backspace}");
    expect(shown()).toBe("12__56");
  });

  it("a value set from outside replaces the remembered positions", () => {
    const { rerender } = render(<OtpInput value="" onValueChange={() => {}} />);
    rerender(<OtpInput value="123456" onValueChange={() => {}} />);
    expect(shown()).toBe("123456");
    rerender(<OtpInput value="" onValueChange={() => {}} />);
    expect(shown()).toBe("______");
  });

  it("overwrites a filled cell after a refused keystroke", async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="123456" />);

    await user.click(cells()[3]);
    await user.keyboard("x7");

    expect(shown()).toBe("123756");
    expect(cells()[4]).toHaveFocus();
  });

  it("Backspace on a filled cell keeps focus there, so the next key replaces it", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpInput onComplete={onComplete} />);

    await user.click(cells()[0]);
    await user.keyboard("123456");
    expect(cells()[5]).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(cells()[5]).toHaveFocus();
    await user.keyboard("7");

    expect(shown()).toBe("123457");
    expect(onComplete).toHaveBeenLastCalledWith("123457");
  });

  it("a letters-only validate drops the default digits pattern, keyboard and name", () => {
    render(<OtpInput length={4} validate={(char) => /[a-zA-Z]/.test(char)} />);

    const first = cells()[0];
    expect(first).not.toHaveAttribute("pattern");
    expect(first).toHaveAttribute("inputMode", "text");
    expect(first).toHaveAttribute("aria-label", "Character 1 of 4");
  });

  it("a digits-only validate keeps the numeric keyboard", () => {
    render(<OtpInput validate={(char) => /\d/.test(char)} />);
    expect(cells()[0]).toHaveAttribute("inputMode", "numeric");
  });

  it("fullWidth stretches the row and its cells", () => {
    render(<OtpInput fullWidth groups={[3, 3]} />);

    expect(screen.getByRole("group")).toHaveClass("w-full");
    expect(screen.getByRole("group")).not.toHaveClass("w-fit");
    expect(cells()[0]).toHaveClass("flex-1");
    expect(document.querySelector("[data-group]")).toHaveClass("flex-1");
  });

  it("the visible label names the group and every cell", () => {
    render(<OtpInput label="Verification Code" length={4} />);

    expect(screen.getByRole("group", { name: "Verification Code" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Verification Code Digit 1 of 4" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Verification Code Digit 4 of 4" })).toBeInTheDocument();
  });

  it("an explicit aria-label still names the group when there is a label", () => {
    render(<OtpInput label="Code" aria-label="Verification code entry" />);
    expect(screen.getByRole("group", { name: "Verification code entry" })).toBeInTheDocument();
  });

  it("renderInput is told the cells are disabled while loading", () => {
    const seen: boolean[] = [];
    render(
      <OtpInput
        loading
        length={2}
        renderInput={({ inputProps, disabled }) => {
          seen.push(disabled);
          return <input {...inputProps} />;
        }}
      />,
    );
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
  });

  it("a short paste goes into the focused cell", async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="123456" />);

    await user.click(cells()[3]);
    paste(cells()[3], "9");

    expect(shown()).toBe("123956");
  });

  it("a full-length paste from a later cell still fills from the first", async () => {
    const user = userEvent.setup();
    render(<OtpInput />);

    await user.click(cells()[3]);
    paste(cells()[3], " 65 43-21 ");

    expect(shown()).toBe("654321");
  });

  it("the required asterisk is spaced from the label text", () => {
    render(<OtpInputLabel label="Code" required htmlFor="otp" />);
    expect(screen.getByText("Code").querySelector("[aria-hidden]")?.textContent).toBe(" *");
  });
});

describe("OtpInput disabled and loading cues", () => {
  it("a disabled cell holds its rest border on hover", () => {
    render(<OtpInput disabled />);
    const cell = screen.getAllByRole("textbox")[0];
    // `hover:` brightened the border of a cell that cannot be used; the
    // disabled reset sits after it in Tailwind's variant order and wins.
    expect(cell.className).toContain("hover:border-cl-border-input-hover");
    expect(cell.className).toContain("disabled:border-cl-border-input");
  });

  it("loading keeps a static cue when motion is reduced", () => {
    setReducedMotion(true);
    const { container } = render(<OtpInput loading />);
    const cell = screen.getAllByRole("textbox")[0];
    const group = container.querySelector('[role="group"]') as HTMLElement;
    // The pulse is stripped under reduced motion, which left loading
    // identical to disabled; the dashed border is not motion.
    expect(group.className).not.toContain("animate-pulse");
    expect(cell.className).toContain("in-data-[loading]:border-dashed");
    expect(cell.className).toContain("in-data-[loading]:disabled:cursor-wait");
  });
});

describe("OtpInput final regression pass", () => {
  it("lets a per-field border colour replace the default hover and focus border colours", () => {
    render(
      <OtpInput
        length={2}
        inputClassNames={["border-cl-error focus-visible:border-cl-error", undefined as unknown as string]}
      />,
    );
    const [coloured, plain] = screen.getAllByRole("textbox");
    const tokens = coloured.className.split(/\s+/);
    // The default variant colours outrank a plain consumer colour at paint time.
    expect(tokens).not.toContain("hover:border-cl-border-input-hover");
    expect(tokens).not.toContain("focus-visible:border-cl-border-input-focus");
    expect(tokens).toContain("border-cl-error");
    expect(tokens).toContain("focus-visible:border-cl-error");
    // Non-colour defaults stay, and a cell without its own classes keeps every default.
    expect(tokens).toContain("focus-visible:ring-2");
    expect(plain.className.split(/\s+/)).toContain("hover:border-cl-border-input-hover");
  });

  it("lets the row narrow to its container instead of overflowing it", () => {
    render(<OtpInput groups={[3, 3]} label="Code" />);
    const control = screen.getByRole("group", { name: "Code" });
    expect(control.className.split(/\s+/)).toContain("max-w-full");
    for (const group of control.querySelectorAll("[data-group]")) {
      expect(group.className.split(/\s+/)).toContain("min-w-0");
    }
    for (const cell of screen.getAllByRole("textbox")) {
      expect(cell.className.split(/\s+/)).toContain("min-w-0");
    }
  });
});
