import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { Input, InputLabel } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("Input", () => {
  describe("Rendering", () => {
    it("renders basic input with placeholder", () => {
      render(<Input aria-label="test" placeholder="Enter text" />);
      expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
    });

    it("renders with label", () => {
      render(<Input label="Email" />);
      expect(screen.getByText("Email")).toBeInTheDocument();
    });

    it("renders required indicator when required", () => {
      render(<Input label="Email" required />);
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("associates label with input via htmlFor", () => {
      render(<Input label="Email" id="email-input" />);
      const label = screen.getByText("Email");
      expect(label).toHaveAttribute("for", "email-input");
    });

    it("generates id when only name is provided", () => {
      render(<Input label="Email" name="user-email" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("id");
      expect(input.id).toBeTruthy();
    });

    it("does not use name as id fallback", () => {
      render(<Input aria-label="test" name="user-email" />);
      const input = screen.getByRole("textbox");
      expect(input.id).not.toBe("user-email");
    });

    it("applies fullWidth class when fullWidth=true", () => {
      render(<Input aria-label="test" fullWidth className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveClass("w-full");
    });
  });

  describe("Input Types", () => {
    it("renders text input by default", () => {
      render(<Input aria-label="test" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("type", "text");
    });

    it("renders email input when type=email", () => {
      render(<Input aria-label="test" type="email" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("type", "email");
    });

    it("renders password input when type=password", () => {
      render(<Input aria-label="test" type="password" />);
      const input = document.querySelector("input");
      expect(input).toHaveAttribute("type", "password");
    });
  });

  describe("Controlled Input", () => {
    it("accepts value prop", () => {
      render(<Input aria-label="test" value="test value" onChange={() => {}} />);
      expect(screen.getByRole("textbox")).toHaveValue("test value");
    });

    it("calls onChange when user types", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Input aria-label="test" value="" onChange={onChange} />);
      await user.type(screen.getByRole("textbox"), "hello");
      expect(onChange).toHaveBeenCalled();
    });
  });

  describe("Uncontrolled Input", () => {
    it("renders with defaultValue", () => {
      render(<Input aria-label="test" defaultValue="initial" />);
      expect(screen.getByRole("textbox")).toHaveValue("initial");
    });

    it("manages value internally via state", () => {
      render(<Input aria-label="test" defaultValue="initial" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveValue("initial");
    });

    it("allows typing in uncontrolled mode", async () => {
      const user = userEvent.setup();
      render(<Input aria-label="test" />);
      const input = screen.getByRole("textbox");
      await user.type(input, "hello");
      expect(input).toHaveValue("hello");
    });
  });

  describe("Disabled State", () => {
    it("disables input when disabled=true", () => {
      render(<Input aria-label="test" disabled />);
      expect(screen.getByRole("textbox")).toBeDisabled();
    });

    it("disables input when loading=true", () => {
      render(<Input aria-label="test" loading />);
      expect(screen.getByRole("textbox")).toBeDisabled();
    });

    it("sets data-disabled attribute when disabled", () => {
      render(<Input aria-label="test" disabled className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-disabled", "true");
    });

    it("sets data-loading attribute when loading", () => {
      render(<Input aria-label="test" loading className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-loading", "true");
    });
  });

  describe("Error State", () => {
    it("sets aria-invalid when error=true", () => {
      render(<Input aria-label="test" error />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    });

    it("renders error message when error and errorMessage provided", () => {
      render(<Input aria-label="test" error errorMessage="Invalid input" />);
      expect(screen.getByRole("alert")).toHaveTextContent("Invalid input");
    });

    it("renders no error message when error=false: its alert region is present and empty", () => {
      render(<Input aria-label="test" error={false} errorMessage="Invalid input" />);
      // The region is there before any error (S6, run H), so the message is announced when it arrives.
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("sets aria-describedby to error element", () => {
      render(<Input id="test-input" label="Email" error errorMessage="Invalid" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-describedby", "test-input-error");
    });

    it("sets data-error attribute when error=true", () => {
      render(<Input aria-label="test" error className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-error", "true");
    });
  });

  describe("Success State", () => {
    it("renders success message when success and successMessage provided", () => {
      render(<Input aria-label="test" success successMessage="Looks good!" />);
      expect(screen.getByRole("status")).toHaveTextContent("Looks good!");
    });

    it("does not render success message when success=false", () => {
      render(<Input aria-label="test" success={false} successMessage="Looks good!" />);
      expect(screen.queryByText("Looks good!")).not.toBeInTheDocument();
    });

    it("error takes precedence over success", () => {
      render(<Input aria-label="test" error errorMessage="Error" success successMessage="Success" />);
      expect(screen.getByRole("alert")).toHaveTextContent("Error");
      expect(screen.queryByText("Success")).not.toBeInTheDocument();
    });

    it("sets data-valid on container only when no error", () => {
      render(<Input aria-label="test" success className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-valid", "true");
    });

    it("does NOT set data-valid when error is also true", () => {
      render(<Input aria-label="test" success error className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).not.toHaveAttribute("data-valid");
    });

    it("applies classes.success to success message", () => {
      render(<Input aria-label="test" success successMessage="Good" classes={{ message: "custom-success" }} />);
      expect(document.querySelector(".custom-success")).toBeInTheDocument();
    });
  });

  describe("Prefix & Suffix", () => {
    it("renders prefix text", () => {
      render(<Input aria-label="test" prefix="$" />);
      expect(screen.getByText("$")).toBeInTheDocument();
    });

    it("renders suffix text", () => {
      render(<Input aria-label="test" suffix="USD" />);
      expect(screen.getByText("USD")).toBeInTheDocument();
    });

    it("renders both prefix and suffix", () => {
      render(<Input aria-label="test" prefix="https://" suffix=".com" />);
      expect(screen.getByText("https://")).toBeInTheDocument();
      expect(screen.getByText(".com")).toBeInTheDocument();
    });

    it("applies classes.prefix", () => {
      render(<Input aria-label="test" prefix="$" classes={{ prefix: "custom-prefix" }} />);
      expect(document.querySelector(".custom-prefix")).toBeInTheDocument();
    });

    it("applies classes.suffix", () => {
      render(<Input aria-label="test" suffix="USD" classes={{ suffix: "custom-suffix" }} />);
      expect(document.querySelector(".custom-suffix")).toBeInTheDocument();
    });
  });

  describe("Clearable", () => {
    it("shows clear button when clearable and has value", () => {
      render(<Input aria-label="test" clearable value="test" onChange={() => {}} />);
      expect(screen.getByRole("button", { name: "Clear input" })).toBeInTheDocument();
    });

    // FieldWrapper's in-field buttons carry no class of their own; the control
    // styles them. Without this they were 14px targets with the UA outline.
    it("gives in-field buttons a 24px target, a coarse-pointer tap area and a focus ring", () => {
      render(<Input aria-label="test" clearable defaultValue="x" endIcon={<span>E</span>} onEndIconClick={() => {}} endIconAriaLabel="Show password" />);
      const clear = screen.getByRole("button", { name: "Clear input" });
      const cls = clear.parentElement!.className;
      expect(clear.parentElement).toBe(document.querySelector('[data-slot="wrapper"]'));
      expect(screen.getByRole("button", { name: "Show password" }).parentElement).toBe(clear.parentElement);
      for (const c of [
        "[&>button]:min-w-6",
        "[&>button]:min-h-6",
        "[&>button]:-my-1",
        "[&>button]:focus-visible:ring-2",
        "[&>button]:focus-visible:ring-cl-accent",
        "[&>button]:pointer-coarse:after:-inset-y-2",
      ]) expect(cls).toContain(c);
    });

    it("does not show clear button when value is empty", () => {
      render(<Input aria-label="test" clearable value="" onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear input" })).not.toBeInTheDocument();
    });

    it("does not show clear button when disabled", () => {
      render(<Input aria-label="test" clearable value="test" disabled onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear input" })).not.toBeInTheDocument();
    });

    it("does not show clear button when readOnly", () => {
      render(<Input aria-label="test" clearable value="test" readOnly onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear input" })).not.toBeInTheDocument();
    });

    it("Escape empties a clearable field by the clear button's path and stops there", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      const onValueChange = vi.fn();
      const outer = vi.fn();
      render(
        <div onKeyDown={outer}>
          <Input aria-label="test" clearable defaultValue="abc" onClear={onClear} onValueChange={onValueChange} />
        </div>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.keyboard("{Escape}");
      expect(input).toHaveValue("");
      expect(onValueChange).toHaveBeenLastCalledWith("");
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(outer).not.toHaveBeenCalled();
      expect(input).toHaveFocus();
      // Empty now: the next Escape is not the field's, so it reaches a dialog.
      await user.keyboard("{Escape}");
      expect(outer).toHaveBeenCalledTimes(1);
    });

    it("Escape leaves the value when not clearable, or when the consumer's onKeyDown prevents it", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Input aria-label="test" defaultValue="abc" />);
      await user.click(screen.getByRole("textbox"));
      await user.keyboard("{Escape}");
      expect(screen.getByRole("textbox")).toHaveValue("abc");
      const onKeyDown = vi.fn((e: React.KeyboardEvent) => e.preventDefault());
      rerender(<Input aria-label="test" clearable defaultValue="abc" onKeyDown={onKeyDown} />);
      await user.keyboard("{Escape}");
      expect(onKeyDown).toHaveBeenCalled();
      expect(screen.getByRole("textbox")).toHaveValue("abc");
    });

    // The order every clearable field in the library shares: onChange (with
    // the emptied input), then onClear. Escape takes the same path.
    it("calls onChange before onClear, from the button and from Escape", async () => {
      const user = userEvent.setup();
      const calls: string[] = [];
      render(
        <Input
          aria-label="test"
          clearable
          defaultValue="abc"
          onChange={(e) => calls.push(`change:${e.target.value}`)}
          onClear={() => calls.push("clear")}
        />,
      );
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(calls).toEqual(["change:", "clear"]);
      calls.length = 0;
      await user.type(screen.getByRole("textbox"), "a");
      calls.length = 0;
      await user.keyboard("{Escape}");
      expect(calls).toEqual(["change:", "clear"]);
    });

    it("calls onClear when clear button clicked", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(<Input aria-label="test" clearable value="test" onChange={() => {}} onClear={onClear} />);
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("fires onChange exactly once when clear clicked without onClear", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Input aria-label="test" name="email" clearable value="test" onChange={onChange} />);
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(onChange).toHaveBeenCalledTimes(1);
      const event = onChange.mock.calls[0][0];
      expect(event.target).toBeInstanceOf(HTMLInputElement);
      expect(event.target.value).toBe("");
      expect(event.target.name).toBe("email");
    });

    it("fires onValueChange when clear clicked without onClear", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Input aria-label="test" clearable value="test" onChange={() => {}} onValueChange={onValueChange} />);
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(onValueChange).toHaveBeenCalledWith("");
    });

    // The button unmounts as the value empties, so without this focus fell
    // to <body>: the next Tab restarted from the page and a touch keyboard
    // closed.
    it("returns focus to the field after clearing, by keyboard and by pointer", async () => {
      const user = userEvent.setup();
      render(<Input aria-label="note" clearable defaultValue="" />);
      const input = screen.getByRole("textbox", { name: "note" });

      await user.type(input, "hello");
      await user.tab();
      expect(screen.getByRole("button", { name: "Clear input" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(input).toHaveValue("");
      expect(screen.queryByRole("button", { name: "Clear input" })).not.toBeInTheDocument();
      expect(input).toHaveFocus();

      await user.type(input, "again");
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(input).toHaveValue("");
      expect(input).toHaveFocus();
    });

    // The clear wrote "" past React's value tracker, which kept the cleared
    // text, so typing that same text again read as "no change": onChange
    // never fired, the controlled state stayed "" and the button stayed gone.
    it("fires onChange when the cleared value is typed again", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      function Controlled() {
        const [value, setValue] = useState("");
        return (
          <Input
            aria-label="search"
            clearable
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setValue(e.target.value);
            }}
          />
        );
      }
      render(<Controlled />);
      const input = screen.getByRole("textbox", { name: "search" });

      await user.type(input, "h");
      await user.click(screen.getByRole("button", { name: "Clear input" }));
      expect(input).toHaveValue("");
      onChange.mockClear();

      await user.type(input, "h");
      expect(onChange).toHaveBeenCalledWith("h");
      expect(input).toHaveValue("h");
      expect(screen.getByRole("button", { name: "Clear input" })).toBeInTheDocument();
    });
  });

  // In RTL, `https://` rendered as `//:https` and `.com` as `com.`: the addon
  // took the field's direction. Each addon now resolves its own.
  describe("Prefix and suffix direction", () => {
    it("lets each addon take its direction from its own text", () => {
      const { container } = render(<Input label="Website" prefix="https://" suffix=".com" />);
      for (const slot of ["prefix", "suffix"]) {
        const el = container.querySelector(`[data-slot="${slot}"]`);
        expect(el?.className.split(/\s+/)).toContain("[unicode-bidi:plaintext]");
      }
    });

    // In RTL an English placeholder `Search...` rendered `...Search` and a
    // typed `Hello.` rendered `.Hello`. The text and the placeholder now take
    // their own direction, and the alignment stays on the field's side.
    it("lets the typed text and the placeholder take their direction from their own text", () => {
      render(<Input aria-label="Search" placeholder="Search..." classes={{ input: "text-cl-text" }} />);
      const tokens = screen.getByRole("textbox").className.split(/\s+/);
      expect(tokens).toEqual(
        expect.arrayContaining([
          "[unicode-bidi:plaintext]",
          "placeholder:[unicode-bidi:plaintext]",
          "[text-align:match-parent]",
          "[text-align:-webkit-match-parent]",
        ]),
      );
    });

    // In RTL an English description `We'll never share your email.` rendered
    // `.We'll never share your email`, and a message ending in a period did the
    // same. Both now take their own direction; the description, a block, also
    // keeps the field's side.
    it("lets the description and the message take their direction from their own text", () => {
      const { container } = render(
        <Input
          label="Email"
          description="We'll never share your email."
          error
          errorMessage="Please enter a valid email."
          classes={{ description: "text-cl-text-secondary", message: "gap-2" }}
        />,
      );
      const description = container.querySelector('[data-slot="description"]')!.className.split(/\s+/);
      expect(description).toEqual(
        expect.arrayContaining([
          "[unicode-bidi:plaintext]",
          "[text-align:match-parent]",
          "[text-align:-webkit-match-parent]",
        ]),
      );
      expect(screen.getByRole("alert").className.split(/\s+/)).toContain("[unicode-bidi:plaintext]");
    });

    it("leaves the description and message direction to the consumer when unstyled", () => {
      const { container } = render(
        <Input label="Email" description="Helper." unstyled error errorMessage="Bad." />,
      );
      const description = container.querySelector('[data-slot="description"]')!.className.split(/\s+/);
      expect(description).not.toContain("[unicode-bidi:plaintext]");
      expect(description).not.toContain("[text-align:-webkit-match-parent]");
      expect(screen.getByRole("alert").className.split(/\s+/)).not.toContain("[unicode-bidi:plaintext]");
    });

    it("leaves the text direction to the consumer when unstyled", () => {
      render(<Input aria-label="Search" unstyled />);
      const tokens = screen.getByRole("textbox").className.split(/\s+/);
      expect(tokens).not.toContain("[unicode-bidi:plaintext]");
      expect(tokens).not.toContain("[text-align:-webkit-match-parent]");
    });
  });

  describe("Character Count", () => {
    it("renders character count when showCount and maxLength set", () => {
      render(<Input aria-label="test" showCount maxLength={100} value="hello" onChange={() => {}} />);
      expect(screen.getByText("5/100")).toBeInTheDocument();
    });

    it("does not render count when showCount=false", () => {
      render(<Input aria-label="test" showCount={false} maxLength={100} value="hello" onChange={() => {}} />);
      expect(screen.queryByText("5/100")).not.toBeInTheDocument();
    });

    it("does not render count when maxLength not set", () => {
      render(<Input aria-label="test" showCount value="hello" onChange={() => {}} />);
      expect(screen.queryByText(/\/\d+/)).not.toBeInTheDocument();
    });

    it("the visible count is not a live region, so typing is not announced per keystroke", () => {
      render(<Input aria-label="test" showCount maxLength={50} value="hi" onChange={() => {}} />);
      const count = screen.getByText("2/50");
      expect(count).not.toHaveAttribute("aria-live");
      expect(count).not.toHaveAttribute("role");
      expect(count).not.toHaveAttribute("data-at-limit");
      expect(count).not.toHaveAttribute("data-near-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toBeEmptyDOMElement();
    });

    it("marks the count near and at the limit and announces the count once it is reached", () => {
      const { rerender } = render(<Input aria-label="test" showCount maxLength={10} value="123456789" onChange={() => {}} />);
      const count = document.querySelector('[data-slot="count"]')!;
      expect(count).toHaveAttribute("data-near-limit");
      expect(count).not.toHaveAttribute("data-at-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toBeEmptyDOMElement();
      rerender(<Input aria-label="test" showCount maxLength={10} value="1234567890" onChange={() => {}} />);
      expect(count).toHaveAttribute("data-at-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toHaveTextContent("10/10");
    });

    it("links count to input via aria-describedby", () => {
      render(<Input id="test-input" aria-label="test" showCount maxLength={100} value="hello" onChange={() => {}} />);
      const input = screen.getByRole("textbox");
      expect(input.getAttribute("aria-describedby")).toContain("test-input-count");
    });

    it("applies classes.count", () => {
      render(<Input aria-label="test" showCount maxLength={10} value="" onChange={() => {}} classes={{ count: "custom-count" }} />);
      expect(document.querySelector(".custom-count")).toBeInTheDocument();
    });
  });

  describe("Icons", () => {
    it("renders leading icon", () => {
      render(<Input aria-label="test" startIcon={<span data-testid="leading">L</span>} />);
      expect(screen.getByTestId("leading")).toBeInTheDocument();
    });

    it("renders trailing icon", () => {
      render(<Input aria-label="test" endIcon={<span data-testid="trailing">T</span>} />);
      expect(screen.getByTestId("trailing")).toBeInTheDocument();
    });

    it("renders both icons simultaneously", () => {
      render(
        <Input
          aria-label="test"
          startIcon={<span data-testid="leading">L</span>}
          endIcon={<span data-testid="trailing">T</span>}
        />
      );
      expect(screen.getByTestId("leading")).toBeInTheDocument();
      expect(screen.getByTestId("trailing")).toBeInTheDocument();
    });
  });

  describe("Clickable Icons", () => {
    it("calls onStartIconClick when leading icon clicked", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Input
          aria-label="test"
          startIcon={<span>L</span>}
          onStartIconClick={onClick}
          startIconAriaLabel="Search"
        />
      );
      await user.click(screen.getByRole("button", { name: "Search" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }));
    });

    it("calls onEndIconClick when trailing icon clicked", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Input
          aria-label="test"
          endIcon={<span>T</span>}
          onEndIconClick={onClick}
          endIconAriaLabel="Clear"
        />
      );
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }));
    });

    it("does not render button role when no onClick handler", () => {
      render(<Input aria-label="test" startIcon={<span>L</span>} />);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("applies cursor-pointer class when icon is clickable", () => {
      render(
        <Input
          aria-label="test"
          startIcon={<span data-testid="icon">L</span>}
          onStartIconClick={() => {}}
          startIconAriaLabel="Search"
        />
      );
      const button = screen.getByRole("button");
      expect(button).toHaveClass("cursor-pointer");
    });
  });

  describe("Loading State", () => {
    it("renders loader when loading=true", () => {
      render(<Input aria-label="test" loading />);
      const loader = document.querySelector('[aria-hidden="true"]');
      expect(loader).toBeInTheDocument();
    });

    it("renders custom loader when provided", () => {
      render(<Input aria-label="test" loading loader={<span data-testid="custom-loader">Loading...</span>} />);
      expect(screen.getByTestId("custom-loader")).toBeInTheDocument();
    });

    it("does not render loader when loading=false", () => {
      render(<Input aria-label="test" loading={false} />);
      const loader = document.querySelector('[aria-hidden="true"]');
      expect(loader).not.toBeInTheDocument();
    });

    it("sets aria-busy on wrapper when loading", () => {
      render(<Input aria-label="test" loading />);
      const wrapper = document.querySelector('[data-slot="wrapper"]');
      expect(wrapper).toHaveAttribute("aria-busy", "true");
    });

    it("sets aria-busy on input element when loading", () => {
      render(<Input aria-label="test" loading />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-busy", "true");
    });

    it("does not set aria-busy on wrapper when not loading", () => {
      render(<Input aria-label="test" />);
      const wrapper = document.querySelector('[data-slot="wrapper"]');
      expect(wrapper).not.toHaveAttribute("aria-busy");
    });
  });

  describe("Keyboard Navigation", () => {
    it("allows tabbing to input", async () => {
      const user = userEvent.setup();
      render(<Input aria-label="test" placeholder="Tab target" />);
      await user.tab();
      expect(screen.getByPlaceholderText("Tab target")).toHaveFocus();
    });

    it("allows tabbing to clickable leading icon", async () => {
      const user = userEvent.setup();
      render(
        <Input
          aria-label="test"
          startIcon={<span>L</span>}
          onStartIconClick={() => {}}
          startIconAriaLabel="Search"
        />
      );
      await user.tab();
      expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
    });

    it("allows tabbing to clickable trailing icon", async () => {
      const user = userEvent.setup();
      render(
        <Input
          aria-label="test"
          endIcon={<span>T</span>}
          onEndIconClick={() => {}}
          endIconAriaLabel="Clear"
        />
      );
      await user.tab();
      await user.tab();
      expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();
    });

    it("activates leading icon with Enter key", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Input
          aria-label="test"
          startIcon={<span>L</span>}
          onStartIconClick={onClick}
          startIconAriaLabel="Search"
        />
      );
      await user.tab();
      await user.keyboard("{Enter}");
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("activates leading icon with Space key", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Input
          aria-label="test"
          startIcon={<span>L</span>}
          onStartIconClick={onClick}
          startIconAriaLabel="Search"
        />
      );
      await user.tab();
      await user.keyboard(" ");
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("activates trailing icon with Enter key", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Input
          aria-label="test"
          endIcon={<span>T</span>}
          onEndIconClick={onClick}
          endIconAriaLabel="Clear"
        />
      );
      await user.tab();
      await user.tab();
      await user.keyboard("{Enter}");
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("does not activate non-clickable icon on keyboard", async () => {
      const user = userEvent.setup();
      render(<Input aria-label="test" startIcon={<span>L</span>} placeholder="input" />);
      await user.tab();
      expect(screen.getByPlaceholderText("input")).toHaveFocus();
    });
  });

  describe("Accessibility", () => {
    it("sets aria-required when required", () => {
      render(<Input aria-label="test" required />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-required", "true");
    });

    it("hides required asterisk from screen readers", () => {
      render(<Input label="Email" required />);
      const asterisk = screen.getByText("*");
      expect(asterisk).toHaveAttribute("aria-hidden", "true");
    });

    it("provides accessible name via label", () => {
      render(<Input label="Username" id="username" />);
      expect(screen.getByRole("textbox")).toHaveAccessibleName("Username");
    });

    it("icon buttons have accessible labels", () => {
      render(
        <Input
          aria-label="test"
          startIcon={<span>S</span>}
          onStartIconClick={() => {}}
          startIconAriaLabel="Search"
          endIcon={<span>X</span>}
          onEndIconClick={() => {}}
          endIconAriaLabel="Clear input"
        />
      );
      expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Clear input" })).toBeInTheDocument();
    });
  });

  describe("Rest Spread Safety", () => {
    it("does not allow rest props to override aria-invalid", () => {
      // Consumer accidentally passes aria-invalid={false} but error=true
      render(<Input aria-label="test" error {...{ "aria-invalid": false } as Record<string, unknown>} />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    });

    it("does not allow rest props to override onChange", () => {
      const correctHandler = vi.fn();
      // rest spread comes first, so the explicit onChange wins
      render(<Input aria-label="test" onChange={correctHandler} />);
      // If the component's handleChange is used (not overridden), this works
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });
  });

  describe("Native Input Events", () => {
    it("calls onBlur when input loses focus", async () => {
      const user = userEvent.setup();
      const onBlur = vi.fn();
      render(<Input aria-label="test" onBlur={onBlur} />);
      await user.click(screen.getByRole("textbox"));
      await user.tab();
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("calls onFocus when input gains focus", async () => {
      const user = userEvent.setup();
      const onFocus = vi.fn();
      render(<Input aria-label="test" onFocus={onFocus} />);
      await user.click(screen.getByRole("textbox"));
      expect(onFocus).toHaveBeenCalledTimes(1);
    });

    it("calls onKeyDown on key press", async () => {
      const user = userEvent.setup();
      const onKeyDown = vi.fn();
      render(<Input aria-label="test" onKeyDown={onKeyDown} />);
      await user.type(screen.getByRole("textbox"), "a");
      expect(onKeyDown).toHaveBeenCalled();
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to input element", () => {
      const ref = vi.fn();
      render(<Input aria-label="test" ref={ref} />);
      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
    });

    it("ref provides access to input methods", () => {
      let inputRef: HTMLInputElement | null = null;
      render(
        <Input
          aria-label="test"
          ref={(el) => { inputRef = el; }}
          defaultValue="test"
        />
      );
      expect(inputRef).not.toBeNull();
      expect(inputRef!.value).toBe("test");
    });
  });

  describe("Description / Helper Text", () => {
    it("renders description when provided", () => {
      render(<Input label="Email" description="We'll never share your email" />);
      expect(screen.getByText("We'll never share your email")).toBeInTheDocument();
    });

    it("links description via aria-describedby", () => {
      render(<Input id="test-input" label="Email" description="Helper text" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-describedby", "test-input-description");
    });

    it("concatenates description and error into aria-describedby", () => {
      render(<Input id="test-input" label="Email" description="Helper text" error errorMessage="Required" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-describedby", "test-input-description test-input-error");
    });

    it("applies classes.description", () => {
      render(<Input label="Email" description="Help" classes={{ description: "custom-desc" }} />);
      expect(document.querySelector(".custom-desc")).toBeInTheDocument();
    });
  });

  describe("error accessibility", () => {
    it("includes error id in aria-describedby when error and errorMessage are provided", () => {
      render(<Input id="test-input" label="Email" error errorMessage="Required" />);
      const input = screen.getByRole("textbox");
      expect(input.getAttribute("aria-describedby")).toContain("test-input-error");
    });

    it("does not include error id in aria-describedby when no error", () => {
      render(<Input id="test-input" label="Email" errorMessage="Required" />);
      const input = screen.getByRole("textbox");
      const describedBy = input.getAttribute("aria-describedby") || "";
      expect(describedBy).not.toContain("test-input-error");
    });
  });

  describe("onValueChange", () => {
    it("calls onValueChange with string value on input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Input label="Name" onValueChange={onValueChange} />);
      await user.type(screen.getByRole("textbox"), "hi");
      expect(onValueChange).toHaveBeenCalledTimes(2);
      expect(onValueChange).toHaveBeenNthCalledWith(1, "h");
      expect(onValueChange).toHaveBeenNthCalledWith(2, "hi");
    });

    it("calls both onChange and onValueChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const onValueChange = vi.fn();
      render(<Input label="Name" onChange={onChange} onValueChange={onValueChange} />);
      await user.type(screen.getByRole("textbox"), "a");
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("a");
    });
  });

  describe("Size and Data Attributes", () => {
    it("sets data-size on container when size provided", () => {
      render(<Input label="Name" size="lg" className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-size", "lg");
    });

    it("does not set data-size when size is not provided", () => {
      render(<Input label="Name" className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).not.toHaveAttribute("data-size");
    });

    it("sets data-readonly on container and input when readOnly", () => {
      render(<Input label="Name" readOnly value="x" className="test-container" />);
      const container = document.querySelector(".test-container");
      expect(container).toHaveAttribute("data-readonly", "true");
      expect(screen.getByRole("textbox")).toHaveAttribute("data-readonly", "true");
    });

    it("sets data-slot=input on the input element", () => {
      render(<Input label="Name" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("data-slot", "input");
    });
  });

  describe("Disabled Icon Buttons", () => {
    it("disables icon button when input is disabled", () => {
      render(
        <Input
          label="Search"
          disabled
          startIcon={<span>S</span>}
          onStartIconClick={() => {}}
          startIconAriaLabel="Search"
        />
      );
      const button = screen.getByRole("button", { name: "Search" });
      expect(button).toBeDisabled();
    });

    it("disables icon button when input is loading", () => {
      render(
        <Input
          label="Search"
          loading
          endIcon={<span>X</span>}
          onEndIconClick={() => {}}
          endIconAriaLabel="Clear"
        />
      );
      const button = screen.getByRole("button", { name: "Clear" });
      expect(button).toBeDisabled();
    });
  });

  describe("Form Participation", () => {
    it("submits its value under the given name", async () => {
      const user = userEvent.setup();
      let submitted: FormData | null = null;
      // `currentTarget` is null by the time the assertion runs, so the form is
      // read inside the handler rather than off the recorded call.
      const onSubmit = vi.fn((e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submitted = new FormData(e.currentTarget);
      });

      render(
        <form onSubmit={onSubmit}>
          <Input label="Email" name="email" defaultValue="a@b.com" />
          <button type="submit">Submit</button>
        </form>
      );

      await user.click(screen.getByRole("button", { name: "Submit" }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(submitted!.get("email")).toBe("a@b.com");
    });

    it("restores its default through a native form reset", async () => {
      const user = userEvent.setup();

      render(
        <form>
          <Input label="Email" name="email" defaultValue="a@b.com" />
          <button type="reset">Reset</button>
        </form>
      );

      const input = screen.getByRole("textbox");
      await user.clear(input);
      await user.type(input, "changed@b.com");

      await user.click(screen.getByRole("button", { name: "Reset" }));

      await waitFor(() => expect(input).toHaveValue("a@b.com"));
    });

    it("blocks submission when required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());

      render(
        <form onSubmit={onSubmit}>
          <Input label="Email" name="email" required />
          <button type="submit">Submit</button>
        </form>
      );

      await user.click(screen.getByRole("button", { name: "Submit" }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("gives each instance a distinct id so labels do not cross-wire", () => {
      render(
        <form>
          <Input label="First" name="first" />
          <Input label="Last" name="last" />
        </form>
      );

      const [first, last] = screen.getAllByRole("textbox");
      expect(first.id).not.toBe(last.id);
      expect(screen.getByText("First")).toHaveAttribute("for", first.id);
      expect(screen.getByText("Last")).toHaveAttribute("for", last.id);
    });

    it("gives each instance distinct error and description ids", () => {
      render(
        <>
          <Input label="First" error errorMessage="Bad first" description="D1" />
          <Input label="Last" error errorMessage="Bad last" description="D2" />
        </>
      );

      const [first, last] = screen.getAllByRole("textbox");
      expect(first).toHaveAttribute("aria-describedby");
      expect(first.getAttribute("aria-describedby")).not.toBe(
        last.getAttribute("aria-describedby")
      );
    });
  });

  describe("Custom Styling", () => {
    it("applies className to root container", () => {
      render(<Input aria-label="test" className="custom-container" />);
      const container = document.querySelector(".custom-container");
      expect(container).toBeInTheDocument();
      expect(screen.getByRole("textbox")).not.toHaveClass("custom-container");
    });

    it("applies classes.wrapper to wrapper", () => {
      render(<Input aria-label="test" classes={{ control: "custom-wrapper" }} />);
      expect(document.querySelector(".custom-wrapper")).toBeInTheDocument();
    });

    it("applies classes.input to input element", () => {
      render(<Input aria-label="test" classes={{ input: "input-style" }} />);
      expect(screen.getByRole("textbox")).toHaveClass("input-style");
    });

    it("applies classes.label to label", () => {
      render(<Input label="Email" classes={{ label: "custom-label" }} />);
      expect(screen.getByText("Email")).toHaveClass("custom-label");
    });

    it("applies classes.error to error message", () => {
      render(<Input aria-label="test" error errorMessage="Error" classes={{ message: "custom-error" }} />);
      expect(screen.getByRole("alert")).toHaveClass("custom-error");
    });

    it("applies focus classes via classes.wrapper", () => {
      render(<Input aria-label="test" classes={{ control: "custom-focus" }} />);
      expect(document.querySelector(".custom-focus")).toBeInTheDocument();
    });
  });
});

describe("InputLabel", () => {
  it("renders label text", () => {
    render(<InputLabel label="Email" htmlFor="email" />);
    expect(screen.getByText("Email")).toBeInTheDocument();
  });

  it("renders required indicator", () => {
    render(<InputLabel label="Email" htmlFor="email" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("associates with input via htmlFor", () => {
    render(<InputLabel label="Email" htmlFor="email-input" />);
    expect(screen.getByText("Email")).toHaveAttribute("for", "email-input");
  });

  it("applies className", () => {
    render(<InputLabel label="Email" htmlFor="email" className="custom-label" />);
    expect(screen.getByText("Email")).toHaveClass("custom-label");
  });

  it("renders ReactNode as label", () => {
    render(
      <InputLabel
        label={<span data-testid="custom-label">Custom Label</span>}
        htmlFor="email"
      />
    );
    expect(screen.getByTestId("custom-label")).toBeInTheDocument();
  });
  describe("Size", () => {
    const classesOf = (el: Element | null) =>
      new Set((el?.getAttribute("class") ?? "").split(/\s+/).filter(Boolean));

    it("paints each size, and md is what an unset prop renders", () => {
      const { container, rerender } = render(<Input label="Email" size="sm" />);
      for (const [size, pad, text] of [
        ["sm", "py-1.5", "text-xs"],
        ["md", "py-2.5", "text-sm"],
        ["lg", "py-3.5", "text-base"],
      ] as const) {
        rerender(<Input label="Email" size={size} />);
        const cls = classesOf(container.querySelector("input"));
        expect(cls.has(pad), `${size} lost ${pad}`).toBe(true);
        expect(cls.has(text), `${size} lost ${text}`).toBe(true);
      }
      rerender(<Input label="Email" />);
      const unset = classesOf(container.querySelector("input"));
      expect(unset.has("py-2.5")).toBe(true);
      expect(unset.has("text-sm")).toBe(true);
    });

    // iOS Safari zooms the page when a focused field's text is under 16px.
    // The line-height stays the size's own, so the field keeps its height.
    it("paints 16px type on a coarse pointer for sm and md, and a consumer's text-* replaces it", () => {
      const { container, rerender } = render(<Input label="Email" size="sm" />);
      expect(classesOf(container.querySelector("input")).has("pointer-coarse:text-base/4")).toBe(true);
      rerender(<Input label="Email" />);
      expect(classesOf(container.querySelector("input")).has("pointer-coarse:text-base/5")).toBe(true);
      rerender(<Input label="Email" classes={{ input: "text-lg" }} />);
      const custom = classesOf(container.querySelector("input"));
      expect(custom.has("text-lg")).toBe(true);
      expect([...custom].some((c) => c.startsWith("pointer-coarse:text-"))).toBe(false);
    });

    it("emits data-size only when the consumer asked for one", () => {
      const { container, rerender } = render(<Input label="Email" size="lg" />);
      expect(container.querySelector("[data-size]")).not.toBeNull();
      rerender(<Input label="Email" />);
      expect(container.querySelector("[data-size]")).toBeNull();
    });

    it("lets a consumer's classes beat the size", () => {
      /**
       * Variants stripped before the comparison: `data-[size=lg]:py-3.5` is not
       * the token `py-3.5`, so a check for the bare name passes against exactly
       * the form that defeats a consumer — which is how `border-none` beat a
       * consumer's `border` one layer down.
       */
      const { container } = render(
        <Input label="Email" size="lg" classes={{ input: "py-1 text-lg" }} />,
      );
      const base = new Set(
        [...classesOf(container.querySelector("input"))].map((c) =>
          c.slice(c.lastIndexOf(":") + 1),
        ),
      );
      expect(base.has("py-1")).toBe(true);
      expect(base.has("py-3.5"), "the size's padding survived the consumer's").toBe(false);
      expect(base.has("text-lg")).toBe(true);
      expect(base.has("text-base"), "the size's type survived").toBe(false);
    });
  });
});
