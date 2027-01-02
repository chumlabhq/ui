import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("Checkbox", () => {
  describe("Rendering", () => {
    it("renders checkbox input", () => {
      render(<Checkbox />);

      expect(screen.getByRole("checkbox")).toBeInTheDocument();
    });

    it("renders with label", () => {
      render(<Checkbox label="Accept terms" />);

      expect(screen.getByText("Accept terms")).toBeInTheDocument();
    });

    it("renders with description", () => {
      render(
        <Checkbox
          label="Notifications"
          description="Receive email updates"
        />
      );

      expect(screen.getByText("Notifications")).toBeInTheDocument();
      expect(screen.getByText("Receive email updates")).toBeInTheDocument();
    });

    it("renders required indicator when required", () => {
      render(<Checkbox label="Required field" required />);

      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("applies classes.root to container div", () => {
      render(<Checkbox classes={{ root: "custom-class" }} />);

      const container = screen.getByRole("checkbox").closest("label")?.parentElement;
      expect(container).toHaveClass("custom-class");
    });

    it("applies classes.root to container", () => {
      render(<Checkbox classes={{ root: "custom-container" }} />);

      const container = document.querySelector(".custom-container");
      expect(container).toBeInTheDocument();
    });
  });

  describe("Controlled Behavior", () => {
    it("reflects checked state", () => {
      render(<Checkbox checked onCheckedChange={() => {}} />);

      expect(screen.getByRole("checkbox")).toBeChecked();
    });

    it("reflects unchecked state", () => {
      render(<Checkbox checked={false} />);

      expect(screen.getByRole("checkbox")).not.toBeChecked();
    });

    it("calls onCheckedChange with checked value when clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox checked={false} onCheckedChange={onCheckedChange} />);

      await user.click(screen.getByRole("checkbox"));

      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(onCheckedChange).toHaveBeenCalledWith(true);
    });

    it("calls onCheckedChange with unchecked value when unchecking", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox checked={true} onCheckedChange={onCheckedChange} />);

      await user.click(screen.getByRole("checkbox"));

      expect(onCheckedChange).toHaveBeenCalledWith(false);
    });
  });

  describe("Indeterminate State", () => {
    it("sets indeterminate property on input", () => {
      render(<Checkbox indeterminate />);

      const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
      expect(checkbox.indeterminate).toBe(true);
    });

    it("updates indeterminate when prop changes", () => {
      const { rerender } = render(<Checkbox indeterminate={false} />);

      const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
      expect(checkbox.indeterminate).toBe(false);

      rerender(<Checkbox indeterminate={true} />);
      expect(checkbox.indeterminate).toBe(true);
    });

    it("sets data-indeterminate attribute when indeterminate", () => {
      render(<Checkbox indeterminate classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-indeterminate", "true");
    });
  });

  describe("Disabled State", () => {
    it("disables checkbox when disabled=true", () => {
      render(<Checkbox disabled />);

      expect(screen.getByRole("checkbox")).toBeDisabled();
    });

    it("does not call onCheckedChange when disabled", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox disabled onCheckedChange={onCheckedChange} />);

      await user.click(screen.getByRole("checkbox"));

      expect(onCheckedChange).not.toHaveBeenCalled();
    });

    it("sets data-disabled attribute when disabled", () => {
      render(<Checkbox disabled classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-disabled", "true");
    });
  });

  describe("Error State", () => {
    it("sets aria-invalid when error=true", () => {
      render(<Checkbox error />);

      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
    });

    it("renders error message when error and errorMessage provided", () => {
      render(<Checkbox error errorMessage="This field is required" />);

      expect(screen.getByRole("alert")).toHaveTextContent("This field is required");
    });

    it("renders no error message when error=false: its alert region is present and empty", () => {
      render(<Checkbox error={false} errorMessage="Error" />);

      // The region is there before any error (S6, run H), so the message is announced when it arrives.
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("sets aria-describedby to error element", () => {
      render(<Checkbox id="test-checkbox" error errorMessage="Error" />);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toHaveAttribute("aria-describedby", "test-checkbox-error");
    });

    it("sets data-error attribute when error=true", () => {
      render(<Checkbox error classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-error", "true");
    });

    // RB-CHECKBOX-ERR: a checked box in error painted the accent fill inside
    // an error border; a checked RadioButton in error fills with the error colour.
    it("fills a checked or indeterminate box in the error colour, and only borders an empty one", () => {
      const control = () => screen.getByRole("checkbox").parentElement!.className.split(" ");
      const { rerender } = render(<Checkbox label="A" error checked onCheckedChange={() => {}} />);
      expect(control()).toEqual(expect.arrayContaining(["bg-cl-error", "border-cl-error", "text-cl-on-error"]));
      expect(control()).not.toContain("bg-cl-accent");

      rerender(<Checkbox label="A" error indeterminate />);
      expect(control()).toEqual(expect.arrayContaining(["bg-cl-error", "border-cl-error"]));

      // Error outranks success, as everywhere else in the component.
      rerender(<Checkbox label="A" error success checked onCheckedChange={() => {}} />);
      expect(control()).toContain("bg-cl-error");
      expect(control()).not.toContain("bg-cl-success");

      rerender(<Checkbox label="A" error checked={false} onCheckedChange={() => {}} />);
      expect(control()).toContain("border-cl-error");
      expect(control()).not.toContain("bg-cl-error");

      // A consumer's own fill still replaces it.
      rerender(<Checkbox label="A" error checked onCheckedChange={() => {}} classes={{ control: "bg-pink-500" }} />);
      expect(control()).toContain("bg-pink-500");
      expect(control()).not.toContain("bg-cl-error");
    });

    it("applies classes.error to error message", () => {
      render(<Checkbox error errorMessage="Error" classes={{ message: "custom-error" }} />);

      expect(screen.getByRole("alert")).toHaveClass("custom-error");
    });
  });

  describe("Required State", () => {
    it("sets required attribute on input", () => {
      render(<Checkbox required />);

      expect(screen.getByRole("checkbox")).toBeRequired();
    });

    it("sets aria-required when required", () => {
      render(<Checkbox required />);

      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-required", "true");
    });

    it("hides asterisk from screen readers", () => {
      render(<Checkbox label="Field" required />);

      const asterisk = screen.getByText("*");
      expect(asterisk).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("Custom Icons", () => {
    it("renders custom checked icon when checked", () => {
      render(
        <Checkbox
          checked
          onCheckedChange={() => {}}
          checkedIcon={<span data-testid="custom-check">✓</span>}
        />
      );

      expect(screen.getByTestId("custom-check")).toBeInTheDocument();
    });

    it("renders custom unchecked icon when unchecked", () => {
      render(
        <Checkbox
          checked={false}
          uncheckedIcon={<span data-testid="custom-unchecked">○</span>}
        />
      );

      expect(screen.getByTestId("custom-unchecked")).toBeInTheDocument();
    });

    it("renders custom indeterminate icon when indeterminate", () => {
      render(
        <Checkbox
          indeterminate
          indeterminateIcon={<span data-testid="custom-indeterminate">−</span>}
        />
      );

      expect(screen.getByTestId("custom-indeterminate")).toBeInTheDocument();
    });

    it("renders default check icon when checked without custom icon", () => {
      render(<Checkbox checked onCheckedChange={() => {}} />);

      const svg = document.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("renders default indeterminate icon when indeterminate without custom icon", () => {
      render(<Checkbox indeterminate />);

      const svg = document.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });
  });

  describe("Size and Shape", () => {
    it("sets data-size attribute with predefined size", () => {
      render(<Checkbox size="lg" classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-size", "lg");
    });

    it("does not set data-size for numeric size", () => {
      render(<Checkbox size={28} classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).not.toHaveAttribute("data-size");
    });

    it("sets data-shape attribute", () => {
      render(<Checkbox shape="circle" classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-shape", "circle");
    });

    it("applies shape class from shape prop", () => {
      render(<Checkbox shape="circle" classes={{ control: "checkbox" }} />);

      const checkboxSpan = document.querySelector(".checkbox");
      expect(checkboxSpan).toHaveClass("rounded-full");
    });
  });

  describe("Keyboard Navigation", () => {
    it("allows focusing via Tab key", async () => {
      const user = userEvent.setup();

      render(<Checkbox label="Focusable" />);

      await user.tab();

      expect(screen.getByRole("checkbox")).toHaveFocus();
    });

    it("toggles checkbox with Space key", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox checked={false} onCheckedChange={onCheckedChange} />);

      const checkbox = screen.getByRole("checkbox");
      checkbox.focus();

      await user.keyboard(" ");

      expect(onCheckedChange).toHaveBeenCalledWith(true);
    });

    it("does not toggle disabled checkbox with Space key", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox disabled onCheckedChange={onCheckedChange} />);

      const checkbox = screen.getByRole("checkbox");
      checkbox.focus();

      await user.keyboard(" ");

      expect(onCheckedChange).not.toHaveBeenCalled();
    });
  });

  describe("Focus Events", () => {
    it("calls onFocus when checkbox gains focus", async () => {
      const user = userEvent.setup();
      const onFocus = vi.fn();

      render(<Checkbox onFocus={onFocus} />);

      await user.tab();

      expect(onFocus).toHaveBeenCalledTimes(1);
    });

    it("calls onBlur when checkbox loses focus", async () => {
      const user = userEvent.setup();
      const onBlur = vi.fn();

      render(
        <>
          <Checkbox onBlur={onBlur} />
          <button>Other</button>
        </>
      );

      await user.tab();
      await user.tab();

      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  describe("Accessibility", () => {
    it("provides accessible name via label", () => {
      render(<Checkbox label="Accept terms" id="terms" />);

      expect(screen.getByRole("checkbox")).toHaveAccessibleName("Accept terms");
    });

    it("links description via aria-describedby", () => {
      render(
        <Checkbox
          id="notif"
          label="Notifications"
          description="Get email updates"
        />
      );

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toHaveAttribute("aria-describedby", "notif-description");
    });

    it("links both description and error via aria-describedby", () => {
      render(
        <Checkbox
          id="field"
          description="Help text"
          error
          errorMessage="Error text"
        />
      );

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toHaveAttribute(
        "aria-describedby",
        "field-description field-error"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to input element", () => {
      const ref = vi.fn();
      render(<Checkbox ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
    });

    it("ref provides access to input methods", () => {
      let inputRef: HTMLInputElement | null = null;

      render(
        <Checkbox
          ref={(el) => {
            inputRef = el;
          }}
          checked
          onCheckedChange={() => {}}
        />
      );

      expect(inputRef).not.toBeNull();
      expect(inputRef!.checked).toBe(true);
    });

    it("allows programmatic focus via ref", () => {
      let inputRef: HTMLInputElement | null = null;

      render(
        <Checkbox
          ref={(el) => {
            inputRef = el;
          }}
        />
      );

      inputRef!.focus();

      expect(screen.getByRole("checkbox")).toHaveFocus();
    });
  });

  /**
   * ADR 002 R4: `checked`, `unchecked` and `indeterminate` are gone. The state
   * they named is `data-state` on `control`, which is what a consumer targets
   * now — so that is what these assert.
   */
  describe("State attributes on control", () => {
    it("marks control checked", () => {
      render(<Checkbox checked onCheckedChange={() => {}} classes={{ control: "checkbox" }} />);
      expect(document.querySelector(".checkbox")).toHaveAttribute("data-state", "checked");
    });

    it("marks control unchecked", () => {
      render(<Checkbox checked={false} classes={{ control: "checkbox" }} />);
      expect(document.querySelector(".checkbox")).toHaveAttribute("data-state", "unchecked");
    });

    it("marks control indeterminate", () => {
      render(<Checkbox indeterminate classes={{ control: "checkbox" }} />);
      expect(document.querySelector(".checkbox")).toHaveAttribute("data-state", "indeterminate");
    });
  });

  describe("ID and Name", () => {
    it("uses provided id", () => {
      render(<Checkbox id="custom-id" />);

      expect(screen.getByRole("checkbox")).toHaveAttribute("id", "custom-id");
    });

    it("generates id when only name is provided", () => {
      render(<Checkbox name="checkbox-name" />);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toHaveAttribute("id");
      expect(checkbox.id).toBeTruthy();
    });

    it("does not use name as id fallback", () => {
      render(<Checkbox name="checkbox-name" />);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox.id).not.toBe("checkbox-name");
    });

    it("generates id when neither id nor name provided", () => {
      render(<Checkbox />);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toHaveAttribute("id");
      expect(checkbox.id).toBeTruthy();
    });

    it("sets name attribute", () => {
      render(<Checkbox name="acceptTerms" />);

      expect(screen.getByRole("checkbox")).toHaveAttribute("name", "acceptTerms");
    });
  });

  describe("className Prop", () => {
    it("applies className to root container", () => {
      render(<Checkbox className="custom-root" />);

      const container = document.querySelector(".custom-root");
      expect(container).toBeInTheDocument();
      expect(screen.getByRole("checkbox")).not.toHaveClass("custom-root");
    });
  });

  describe("Touch row", () => {
    const labelEl = () => screen.getByRole("checkbox").closest("label") as HTMLElement;

    it("grows a labelled row to 44px on a coarse pointer, as RadioButton's does", () => {
      render(<Checkbox label="Email" />);
      expect(labelEl()).toHaveClass("pointer-coarse:py-3");
    });

    it("leaves a bare box and an unstyled one alone", () => {
      // A bare box keeps its 24px input hit area; Table grows its own.
      const { unmount } = render(<Checkbox aria-label="Select row" />);
      expect(labelEl()).not.toHaveClass("pointer-coarse:py-3");
      unmount();
      render(<Checkbox label="Email" unstyled />);
      expect(labelEl()).not.toHaveClass("pointer-coarse:py-3");
    });
  });

  describe("unstyled", () => {
    // ADR 001: `unstyled` is "no palette". The state fills and the shape's
    // radius are colour and border utilities, so they go with it; the check
    // itself stays, drawn in `currentColor`.
    const control = () => screen.getByRole("checkbox").parentElement as HTMLElement;
    const PAINT = /bg-cl-|border-cl-|text-cl-on-|rounded/;

    it.each([
      ["checked", { defaultChecked: true }],
      ["checked + error", { defaultChecked: true, error: true }],
      ["checked + success", { defaultChecked: true, success: true }],
      ["indeterminate", { indeterminate: true }],
      ["empty + error", { error: true }],
      ["empty + success", { success: true }],
      ["empty, idle", {}],
    ])("drops the state paint and shape when %s", (_, props) => {
      render(<Checkbox unstyled label="x" shape="circle" {...props} />);
      expect(control().getAttribute("class") ?? "").not.toMatch(PAINT);
      expect(control().getAttribute("class") ?? "").not.toMatch(/group-hover/);
    });

    it("keeps the check mark and the state attributes", () => {
      render(<Checkbox unstyled defaultChecked label="x" />);
      expect(control()).toHaveAttribute("data-state", "checked");
      expect(control().querySelector("svg")).not.toBeNull();
    });

    it("keeps the consumer's own control classes", () => {
      render(
        <Checkbox
          unstyled
          defaultChecked
          label="x"
          classes={{ control: "bg-red-500 data-[state=checked]:bg-cl-text rounded-[3px]" }}
        />,
      );
      expect(control()).toHaveClass("bg-red-500", "data-[state=checked]:bg-cl-text", "rounded-[3px]");
    });

    it("lets a consumer's radius beat the shape's, styled too", () => {
      // The shape class was joined after `classes.control`, so tailwind-merge
      // dropped the consumer's `rounded-[3px]` for the default `rounded`.
      render(<Checkbox label="x" classes={{ control: "rounded-[3px]" }} />);
      expect(control()).toHaveClass("rounded-[3px]");
      expect(control()).not.toHaveClass("rounded");
    });
  });

  describe("Label Association", () => {
    it("clicking label toggles checkbox", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();

      render(<Checkbox label="Click me" onCheckedChange={onCheckedChange} />);

      await user.click(screen.getByText("Click me"));

      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("Data Attributes on Checkbox Span", () => {
    it("sets data-checked on checkbox span when checked", () => {
      render(
        <Checkbox
          checked
          onCheckedChange={() => {}}
          classes={{ control: "checkbox" }}
        />
      );

      const checkboxSpan = document.querySelector(".checkbox");
      expect(checkboxSpan).toHaveAttribute("data-checked", "true");
    });

    it("sets data-disabled on checkbox span when disabled", () => {
      render(<Checkbox disabled classes={{ control: "checkbox" }} />);

      const checkboxSpan = document.querySelector(".checkbox");
      expect(checkboxSpan).toHaveAttribute("data-disabled", "true");
    });

    it("sets data-error on checkbox span when error", () => {
      render(<Checkbox error classes={{ control: "checkbox" }} />);

      const checkboxSpan = document.querySelector(".checkbox");
      expect(checkboxSpan).toHaveAttribute("data-error", "true");
    });
  });

  describe("QA round 1 (docs page)", () => {
    it("keeps a loading checkbox focusable, busy and unchangeable", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<Checkbox label="Email" loading defaultChecked onCheckedChange={onCheckedChange} />);

      const box = screen.getByRole("checkbox");
      expect(box).not.toBeDisabled();
      expect(box).toHaveAttribute("aria-disabled", "true");
      expect(box).toHaveAttribute("aria-busy", "true");

      await user.tab();
      expect(box).toHaveFocus();
      await user.keyboard(" ");
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(box).toBeChecked();
    });

    it("draws a hidden spinner in the box while loading, in place of the check", () => {
      const { rerender } = render(<Checkbox label="Email" loading defaultChecked />);
      const spinner = document.querySelector("[data-checkbox-spinner]");
      expect(spinner).not.toBeNull();
      expect(spinner).toHaveAttribute("aria-hidden", "true");
      // A flag like every other: `""` was documented as its one value, which
      // left the Data attributes table a blank VALUES cell.
      expect(spinner).toHaveAttribute("data-checkbox-spinner", "true");
      // The spinning svg paints above the input; it must not take the pointer,
      // or the box centre shows `cursor: pointer` instead of `progress`.
      expect(spinner).toHaveStyle({ pointerEvents: "none" });

      rerender(<Checkbox label="Email" defaultChecked />);
      expect(document.querySelector("[data-checkbox-spinner]")).toBeNull();
    });

    it("stops the spinner under reduced motion and under unstyled, and keeps the arc", () => {
      const spinner = () => document.querySelector("[data-checkbox-spinner]") as SVGElement;
      const { rerender } = render(<Checkbox label="Email" loading />);
      expect(spinner().getAttribute("class") ?? "").toContain("animate-spin");

      rerender(<Checkbox label="Email" loading reduceMotion />);
      expect(spinner()).not.toBeNull();
      expect(spinner().getAttribute("class") ?? "").not.toContain("animate-spin");

      setReducedMotion(true);
      rerender(<Checkbox label="Email" loading />);
      expect(spinner().getAttribute("class") ?? "").not.toContain("animate-spin");

      setReducedMotion(false);
      rerender(<Checkbox label="Email" loading unstyled />);
      expect(spinner()).not.toBeNull();
      expect(spinner().getAttribute("class") ?? "").not.toContain("animate-spin");
    });

    it("dims only the label while loading, so the focus ring, spinner, cursor and status text stay visible", () => {
      const { container } = render(<Checkbox label="Email" description="Saving" loading />);
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-loading", "true");
      // A dimmed root faded the now-reachable focus ring and the spinner, and
      // `pointer-events-none` hid the label's `cursor: progress`.
      expect(root.className).not.toMatch(/data-\[loading\]:opacity/);
      expect(root.className).not.toMatch(/pointer-events-none/);

      const label = screen.getByText("Email");
      expect(label).toHaveAttribute("data-loading", "true");
      expect(label.className).toMatch(/data-\[loading\]:opacity-70/);
      expect(label.closest("label")).toHaveStyle({ cursor: "progress" });

      // The description is where "Saving…" goes. Dimmed with the group, its
      // 12px tertiary text fell to 2.86:1 (light) / 3.05:1 (dark), under 4.5:1.
      const description = screen.getByText("Saving");
      for (let el: HTMLElement | null = description; el && el !== root; el = el.parentElement) {
        expect(el.className).not.toMatch(/opacity/);
      }
    });

    it("a disabled loading checkbox stays disabled", () => {
      render(<Checkbox label="Email" loading disabled />);
      expect(screen.getByRole("checkbox")).toBeDisabled();
      expect(screen.getByRole("checkbox")).not.toHaveAttribute("aria-disabled");
    });

    it("sizes the label to its content so empty space beside it is not a target", () => {
      render(<Checkbox label="Accept" />);
      const label = screen.getByText("Accept").closest("label")!;
      expect(label.className).toMatch(/\bw-fit\b/);
    });

    it("grows the input's hit area to 24px around a smaller box", () => {
      const { rerender } = render(<Checkbox aria-label="xs" size="xs" />);
      // xs: 14px box, 2px border, 10px padding box; -7px each side is 24px.
      expect(screen.getByRole("checkbox").style.inset).toBe("-7px");
      // Sized explicitly: WebKit ignores insets on an `auto`-sized checkbox.
      expect(screen.getByRole("checkbox").style.width).toBe("calc(100% + 14px)");
      expect(screen.getByRole("checkbox").style.height).toBe("calc(100% + 14px)");

      rerender(<Checkbox aria-label="md" size="md" />);
      expect(screen.getByRole("checkbox").style.inset).toBe("-4px");

      rerender(<Checkbox aria-label="xl" size="xl" />);
      // Already over 24px: only covers the border.
      expect(screen.getByRole("checkbox").style.inset).toBe("-2px");
    });

    it("indents the message under the label text only when there is a label", () => {
      const { container, rerender } = render(
        <Checkbox label="Terms" error errorMessage="Required" />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root.style.getPropertyValue("--cl-checkbox-indent")).toBe("28px");
      expect(screen.getByRole("alert").className).toMatch(/ms-\[var\(--cl-checkbox-indent/);

      rerender(<Checkbox aria-label="Terms" error errorMessage="Required" />);
      expect(root.style.getPropertyValue("--cl-checkbox-indent")).toBe("");
    });

    it("keeps a consumer style on the root beside the indent variable", () => {
      const { container } = render(<Checkbox label="Terms" style={{ marginTop: 4 }} />);
      const root = container.firstElementChild as HTMLElement;
      expect(root.style.marginTop).toBe("4px");
      expect(root.style.getPropertyValue("--cl-checkbox-indent")).toBe("28px");
    });

    it("adds hover feedback only to an empty, neutral, interactive box", () => {
      const hover = "group-hover/checkbox:border-cl-border-input-hover";
      const control = () => screen.getByRole("checkbox").parentElement!.className;

      const { rerender } = render(<Checkbox label="A" />);
      expect(control()).toContain(hover);

      for (const props of [{ checked: true }, { error: true }, { disabled: true }, { readOnly: true }, { loading: true }, { success: true }]) {
        rerender(<Checkbox label="A" onCheckedChange={() => {}} {...props} />);
        expect(control(), JSON.stringify(props)).not.toContain(hover);
      }
    });
  });
});
