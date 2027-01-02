import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import Switch from "../Switch.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("Switch Component", () => {
  describe("Rendering", () => {
    it("renders a switch button with role='switch'", () => {
      render(<Switch aria-label="Test switch" />);
      expect(screen.getByRole("switch")).toBeInTheDocument();
    });

    it("renders with label when provided", () => {
      render(<Switch label="Enable feature" />);
      expect(screen.getByText("Enable feature")).toBeInTheDocument();
      expect(screen.getByRole("switch")).toBeInTheDocument();
    });

    it("renders with description when provided", () => {
      render(
        <Switch
          label="Dark mode"
          description="Enable dark theme for the application"
        />
      );
      expect(screen.getByText("Enable dark theme for the application")).toBeInTheDocument();
    });

    it("renders checked icon when checked is true", () => {
      render(
        <Switch
          checked={true}
          checkedIcon={<span data-testid="check-icon">✓</span>}
          uncheckedIcon={<span data-testid="cross-icon">✗</span>}
          aria-label="Toggle"
        />
      );
      expect(screen.getByTestId("check-icon")).toBeInTheDocument();
      expect(screen.queryByTestId("cross-icon")).not.toBeInTheDocument();
    });

    it("renders unchecked icon when checked is false", () => {
      render(
        <Switch
          checked={false}
          checkedIcon={<span data-testid="check-icon">✓</span>}
          uncheckedIcon={<span data-testid="cross-icon">✗</span>}
          aria-label="Toggle"
        />
      );
      expect(screen.getByTestId("cross-icon")).toBeInTheDocument();
      expect(screen.queryByTestId("check-icon")).not.toBeInTheDocument();
    });
  });

  describe("Toggle Behavior", () => {
    it("calls onCheckedChange when clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          aria-label="Toggle feature"
        />
      );

      await user.click(screen.getByRole("switch"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });

    it("calls onCheckedChange when label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          label="Enable notifications"
          checked={false}
          onCheckedChange={onCheckedChange}
        />
      );

      await user.click(screen.getByText("Enable notifications"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });

    it("reflects controlled checked state via aria-checked", () => {
      const { rerender } = render(
        <Switch checked={false} aria-label="Toggle" />
      );
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");

      rerender(<Switch checked={true} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    });
  });

  describe("Disabled State", () => {
    it("does not call onCheckedChange when disabled", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          disabled
          aria-label="Toggle"
        />
      );

      await user.click(screen.getByRole("switch"));
      expect(onCheckedChange).not.toHaveBeenCalled();
    });

    it("sets disabled attribute on button when disabled", () => {
      render(<Switch disabled aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toBeDisabled();
    });

    it("is disabled via native disabled attribute when disabled", () => {
      render(<Switch disabled aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toBeDisabled();
    });

    it("sets data-disabled attribute when disabled", () => {
      render(<Switch disabled aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("data-disabled", "true");
    });
  });

  describe("Keyboard Accessibility", () => {
    it("can be focused via Tab", async () => {
      const user = userEvent.setup();
      render(<Switch aria-label="Toggle" />);

      await user.tab();
      expect(screen.getByRole("switch")).toHaveFocus();
    });

    it("toggles on Space key press", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          aria-label="Toggle"
        />
      );

      const switchEl = screen.getByRole("switch");
      switchEl.focus();
      await user.keyboard(" ");
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });

    it("toggles on Enter key press", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          aria-label="Toggle"
        />
      );

      const switchEl = screen.getByRole("switch");
      switchEl.focus();
      await user.keyboard("{Enter}");
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });

    it("does not toggle on Space when disabled", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          disabled
          aria-label="Toggle"
        />
      );

      const switchEl = screen.getByRole("switch");
      switchEl.focus();
      await user.keyboard(" ");
      expect(onCheckedChange).not.toHaveBeenCalled();
    });
  });

  describe("ARIA Attributes", () => {
    it("has role='switch'", () => {
      render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toBeInTheDocument();
    });

    /**
     * Input, OtpInput and Checkbox all expose this; Switch linked its message
     * through `aria-describedby` and stopped there, so the message was read
     * out while the control itself was still announced as valid. Nothing
     * asserted it either way until this case.
     */
    it("sets aria-invalid in the error state and not otherwise", () => {
      const { rerender } = render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch")).not.toHaveAttribute("aria-invalid");

      rerender(<Switch aria-label="Toggle" error errorMessage="Required" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-invalid", "true");
    });

    it("sets aria-checked based on checked prop", () => {
      const { rerender } = render(<Switch checked={false} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");

      rerender(<Switch checked={true} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    });

    it("sets aria-label when provided", () => {
      render(<Switch aria-label="Toggle dark mode" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-label", "Toggle dark mode");
    });

    it("associates description via aria-describedby", () => {
      render(
        <Switch
          id="my-switch"
          label="Feature"
          description="This enables the feature"
        />
      );
      const switchEl = screen.getByRole("switch");
      expect(switchEl).toHaveAttribute("aria-describedby", "my-switch-description");
      expect(screen.getByText("This enables the feature")).toHaveAttribute("id", "my-switch-description");
    });

    it("does not set aria-describedby when no description", () => {
      render(<Switch label="Feature" />);
      expect(screen.getByRole("switch")).not.toHaveAttribute("aria-describedby");
    });
  });

  describe("Label Association", () => {
    it("associates label with switch via htmlFor", () => {
      render(<Switch id="test-switch" label="Enable feature" />);
      const label = screen.getByText("Enable feature");
      expect(label).toHaveAttribute("for", "test-switch");
    });

    it("generates unique ID when not provided", () => {
      render(<Switch label="Feature" />);
      const switchEl = screen.getByRole("switch");
      const label = screen.getByText("Feature");
      expect(switchEl.id).toBeTruthy();
      expect(label).toHaveAttribute("for", switchEl.id);
    });
  });

  describe("Data Attributes", () => {
    it("sets data-checked when checked is true", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("data-checked", "true");
    });

    it("does not set data-checked when checked is false", () => {
      render(<Switch checked={false} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).not.toHaveAttribute("data-checked");
    });

    it("sets data-disabled when disabled", () => {
      render(<Switch disabled aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("data-disabled", "true");
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to the button element", () => {
      const ref = createRef<HTMLButtonElement>();
      render(<Switch ref={ref} aria-label="Toggle" />);
      expect(ref.current).toBeInstanceOf(HTMLButtonElement);
      expect(ref.current).toBe(screen.getByRole("switch"));
    });

    it("allows programmatic focus via ref", () => {
      const ref = createRef<HTMLButtonElement>();
      render(<Switch ref={ref} aria-label="Toggle" />);
      ref.current?.focus();
      expect(screen.getByRole("switch")).toHaveFocus();
    });

    it("allows programmatic click via ref", async () => {
      const onCheckedChange = vi.fn();
      const ref = createRef<HTMLButtonElement>();
      render(<Switch ref={ref} onCheckedChange={onCheckedChange} aria-label="Toggle" />);
      ref.current?.click();
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("Render Props", () => {
    it("uses renderLabel when provided", () => {
      render(
        <Switch
          checked={true}
          renderLabel={({ checked }) => (
            <span data-testid="custom-label">{checked ? "On" : "Off"}</span>
          )}
        />
      );
      expect(screen.getByTestId("custom-label")).toHaveTextContent("On");
    });

    it("updates renderLabel based on state change", () => {
      const { rerender } = render(
        <Switch
          checked={false}
          renderLabel={({ checked }) => (
            <span data-testid="custom-label">{checked ? "Active" : "Inactive"}</span>
          )}
        />
      );
      expect(screen.getByTestId("custom-label")).toHaveTextContent("Inactive");

      rerender(
        <Switch
          checked={true}
          renderLabel={({ checked }) => (
            <span data-testid="custom-label">{checked ? "Active" : "Inactive"}</span>
          )}
        />
      );
      expect(screen.getByTestId("custom-label")).toHaveTextContent("Active");
    });

    it("uses renderDescription when provided", () => {
      render(
        <Switch
          checked={false}
          renderDescription={({ checked }) => (
            <span data-testid="custom-desc">
              {checked ? "Feature enabled" : "Feature disabled"}
            </span>
          )}
        />
      );
      expect(screen.getByTestId("custom-desc")).toHaveTextContent("Feature disabled");
    });

    it("passes disabled state to render props", () => {
      render(
        <Switch
          checked={false}
          disabled
          renderLabel={({ disabled }) => (
            <span data-testid="custom-label">
              {disabled ? "Cannot toggle" : "Can toggle"}
            </span>
          )}
        />
      );
      expect(screen.getByTestId("custom-label")).toHaveTextContent("Cannot toggle");
    });
  });

  describe("Custom Transition Styles", () => {
    it("applies animationDuration when provided", () => {
      render(<Switch animationDuration={500} aria-label="Toggle" />);
      const switchEl = screen.getByRole("switch");
      expect(switchEl.style.transitionDuration).toBe("500ms");
    });

    it("applies transitionTimingFunction when provided", () => {
      render(<Switch transitionTimingFunction="ease-in-out" aria-label="Toggle" />);
      const switchEl = screen.getByRole("switch");
      expect(switchEl.style.transitionTimingFunction).toBe("ease-in-out");
    });

    it("does not apply inline transition styles when not provided", () => {
      render(<Switch aria-label="Toggle" />);
      const switchEl = screen.getByRole("switch");
      expect(switchEl.style.transitionDuration).toBe("");
      expect(switchEl.style.transitionTimingFunction).toBe("");
    });
  });

  describe("Button Props Forwarding", () => {
    it("forwards onFocus handler", async () => {
      const user = userEvent.setup();
      const onFocus = vi.fn();
      render(<Switch onFocus={onFocus} aria-label="Toggle" />);

      await user.tab();
      expect(onFocus).toHaveBeenCalledTimes(1);
    });

    it("forwards onBlur handler", async () => {
      const user = userEvent.setup();
      const onBlur = vi.fn();
      render(<Switch onBlur={onBlur} aria-label="Toggle" />);

      await user.tab();
      await user.tab();
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("forwards data-* attributes", () => {
      render(<Switch data-testid="my-switch" aria-label="Toggle" />);
      expect(screen.getByTestId("my-switch")).toBeInTheDocument();
    });

    it("forwards custom aria-* attributes", () => {
      render(<Switch aria-controls="panel-1" aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-controls", "panel-1");
    });
  });

  describe("CSS Custom Properties for Theming", () => {
    it("uses CSS custom properties in default tracker styles", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      const switchEl = screen.getByRole("switch");
      expect(switchEl.className).toContain("var(--switch-focus-ring");
    });

    it("uses CSS custom properties in default thumb styles", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      const switchEl = screen.getByRole("switch");
      const thumb = switchEl.querySelector("span");
      expect(thumb?.className).toContain("var(--switch-thumb-bg");
    });

    // The A2 audit measured a checked thumb in RTL painted 18px past the
    // track's right edge: it starts at the inline start, which is the right,
    // and the travel moved it further right.
    it("moves the checked thumb toward the inline end, which is the left in RTL", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      const thumb = screen.getByRole("switch").querySelector("span");
      expect(thumb?.className).toContain(
        "rtl:data-[state=checked]:-translate-x-[calc(var(--switch-tracker-width,2.25rem)-var(--switch-thumb-size,1rem)-0.25rem)]",
      );
    });

    // A fixed 18px travel with no resting inset left the off thumb flush
    // against the track's end, and overran a smaller track or fell short of a
    // larger one. The thumb rests 2px in and travels what the sizing custom
    // properties leave, so both ends keep 2px at any size.
    it("insets the thumb 2px and derives its travel from the sizing custom properties", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      const classes = screen.getByRole("switch").querySelector("span")!.className.split(" ");
      expect(classes).toContain("ms-0.5");
      expect(classes).toContain(
        "data-[state=checked]:translate-x-[calc(var(--switch-tracker-width,2.25rem)-var(--switch-thumb-size,1rem)-0.25rem)]",
      );
      expect(classes).not.toContain("data-[state=checked]:translate-x-[1.125rem]");
    });

    // A box-shadow ring needs a painted offset band: Tailwind's #fff default
    // drew a white halo on a dark page, and the page colour drew a near-black
    // band on an elevated card. An outline's offset is transparent, so the
    // gap shows whatever surface the switch sits on.
    it("draws the focus ring as an outline with a transparent offset", () => {
      render(<Switch aria-label="Toggle" />);
      const classes = screen.getByRole("switch").className.split(" ");
      expect(classes).toEqual(
        expect.arrayContaining([
          "focus-visible:outline-2",
          // `focus:outline-none` sets --tw-outline-style to none, which
          // `outline-2` reads: without this no outline is drawn at all.
          "focus-visible:outline-solid",
          "focus-visible:outline-offset-2",
          // Unconditional, so `transition-colors` has nothing to fade in
          // from `currentColor` on focus.
          "outline-[var(--switch-focus-ring,var(--cl-accent))]",
        ]),
      );
      expect(classes.some((c) => c.startsWith("focus-visible:ring-offset"))).toBe(false);
    });
  });

  describe("State styling", () => {
    it("marks the track with data-error and rings it in the error colour", () => {
      render(<Switch error errorMessage="Required" aria-label="Toggle" />);
      const el = screen.getByRole("switch");
      expect(el).toHaveAttribute("data-error", "true");
      expect(el.className.split(" ")).toEqual(expect.arrayContaining(["data-[error]:ring-2", "data-[error]:ring-cl-error"]));
    });

    it("leaves data-error off a valid switch", () => {
      render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch")).not.toHaveAttribute("data-error");
    });

    it("dims the label and the description of a disabled switch, not only the track", () => {
      render(<Switch disabled label="Location" description="Share your location" />);
      const label = screen.getByText("Location");
      const description = screen.getByText("Share your location");
      expect(description).toHaveAttribute("data-disabled", "true");
      expect(label.className.split(" ")).toContain("data-[disabled]:opacity-50");
      expect(description.className.split(" ")).toContain("data-[disabled]:opacity-50");
    });

    // The loading track dims and ignores pointer events, but the label stayed
    // at full contrast with a pointer cursor, promising a toggle that the
    // loading guard refuses.
    it("dims the label and the description of a loading switch and drops the label's pointer", () => {
      render(<Switch loading label="Sync" description="Syncing now" />);
      const label = screen.getByText("Sync");
      const description = screen.getByText("Syncing now");
      expect(label).toHaveAttribute("data-loading", "true");
      expect(description).toHaveAttribute("data-loading", "true");
      expect(label.className.split(" ")).toEqual(
        expect.arrayContaining(["data-[loading]:opacity-50", "data-[loading]:cursor-default"]),
      );
      expect(description.className.split(" ")).toContain("data-[loading]:opacity-50");
    });

    it("leaves data-loading off the label and description when idle", () => {
      render(<Switch label="Sync" description="Syncing now" />);
      expect(screen.getByText("Sync")).not.toHaveAttribute("data-loading");
      expect(screen.getByText("Syncing now")).not.toHaveAttribute("data-loading");
    });

    // SW-14: white thumb on dark's #5b9bff accent was 2.77:1. The checked track
    // reads --cl-accent-fill, and a consumer's --switch-tracker-checked-bg still wins.
    it("fills the checked track with --cl-accent-fill, behind the consumer's own colour", () => {
      render(<Switch aria-label="Toggle" defaultChecked />);
      expect(screen.getByRole("switch").className.split(" ")).toContain(
        "data-[state=checked]:bg-[var(--switch-tracker-checked-bg,var(--cl-accent-fill,var(--cl-accent)))]",
      );
    });

    // RB-13: on touch the hit area was 44x36 and the row 20px tall, while a
    // RadioButton row beside it in the same form was 44px. The touch hit area
    // is now at least 44x44 at every track size (each inset is computed from
    // the track's own box), and the row is at least 44px so it stays inside the
    // row and never reaches a neighbouring switch.
    it("gives the track a hit area larger than the 20px-tall track, at least 44x44 on touch", () => {
      render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch").className.split(" ")).toEqual(
        expect.arrayContaining([
          "before:absolute",
          "before:-inset-x-1",
          "before:-inset-y-0.5",
          "pointer-coarse:before:inset-x-[min(-0.25rem,calc((100%-2.75rem)/2))]",
          "pointer-coarse:before:inset-y-[min(0px,calc((100%-2.75rem)/2))]",
        ]),
      );
    });

    it("makes a touch row at least 44px tall, as a RadioButton row is", () => {
      render(<Switch label="Sync" />);
      const row = screen.getByRole("switch").parentElement as HTMLElement;
      expect(row.className.split(" ")).toContain("pointer-coarse:min-h-11");
    });
  });

  describe("Loading", () => {
    // Native `disabled` took a loading switch out of the tab order, so the
    // one a keyboard user had just toggled dropped focus to <body>.
    it("keeps a loading switch focusable and announces it as unavailable", () => {
      render(<Switch loading aria-label="Toggle" />);
      const el = screen.getByRole("switch");
      expect(el).not.toBeDisabled();
      expect(el).toHaveAttribute("aria-disabled", "true");
      el.focus();
      expect(el).toHaveFocus();
    });

    // A loading switch stays focusable, so its focus outline must not be dimmed:
    // element opacity on the control took the ring to about 2.5:1 on dark,
    // under the 3:1 a focus indicator needs. The control dims with opacity and
    // returns to full opacity while it shows the ring.
    it("dims a loading switch with opacity and restores it while focus-visible", () => {
      render(<Switch loading aria-label="Toggle" />);
      const control = screen.getByRole("switch");
      const thumb = control.firstElementChild as HTMLElement;
      const controlClasses = control.className.split(" ");
      expect(controlClasses).toEqual(
        expect.arrayContaining(["data-[loading]:opacity-50", "data-[loading]:focus-visible:opacity-100"]),
      );
      expect(thumb).toHaveAttribute("data-loading", "true");
      // The thumb dims with the control; its own opacity would compound to 0.25.
      expect(thumb.className.split(" ")).not.toContain("data-[loading]:opacity-50");
    });

    // The page's documented recolour is a consumer `data-[state=checked]:bg-X`.
    // A library `data-[loading]:data-[state=checked]:bg-.../50` token survived
    // the merge and, with two attribute selectors, beat it at paint: every
    // custom-coloured track turned half-strength accent blue while loading.
    it.each([
      "data-[state=checked]:bg-[#15803d]",
      "data-[state=checked]:bg-cl-error",
      "bg-[#15803d]",
    ])("keeps a custom track colour (%s) on a loading switch", (custom) => {
      render(<Switch loading defaultChecked aria-label="Toggle" classes={{ control: custom }} />);
      const controlClasses = screen.getByRole("switch").className.split(" ");
      expect(controlClasses).toContain(custom);
      const competing = controlClasses.filter(
        (c) => c !== custom && /(^|:)bg-/.test(c) && c.includes("data-[loading]"),
      );
      expect(competing).toEqual([]);
      expect(controlClasses).toContain("data-[loading]:opacity-50");
    });

    it("leaves data-loading off the thumb when idle", () => {
      render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch").firstElementChild).not.toHaveAttribute("data-loading");
    });

    it("keeps focus on the switch when it starts loading after a toggle", async () => {
      const user = userEvent.setup();
      const Harness = () => {
        const [on, setOn] = useState(false);
        return <Switch aria-label="Toggle" checked={on} loading={on} onCheckedChange={setOn} />;
      };
      render(<Harness />);
      const el = screen.getByRole("switch");
      el.focus();
      await user.keyboard(" ");
      expect(el).toHaveAttribute("aria-checked", "true");
      expect(el).toHaveFocus();
    });

    it("does not toggle while loading, by click or by keyboard", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<Switch loading aria-label="Toggle" onCheckedChange={onCheckedChange} />);
      const el = screen.getByRole("switch");
      el.focus();
      await user.keyboard(" ");
      await user.keyboard("{Enter}");
      el.click();
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(el).toHaveAttribute("aria-checked", "false");
    });
  });

  describe("Form Integration", () => {
    it("renders hidden input when name is provided", () => {
      render(<Switch name="notifications" defaultChecked aria-label="Toggle" />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toBeInTheDocument();
      expect(hidden).toHaveAttribute("name", "notifications");
    });

    it("submits no entry when unchecked, like a native checkbox", () => {
      const { container } = render(
        <form>
          <Switch name="notifications" checked={false} aria-label="Toggle" />
        </form>,
      );

      expect([...new FormData(container.querySelector("form")!).keys()]).toEqual([]);
    });

    it("sends value when checked", () => {
      render(<Switch name="notifications" checked={true} value="yes" aria-label="Toggle" />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toHaveAttribute("value", "yes");
    });

    it("sends default value 'on' when checked without custom value", () => {
      render(<Switch name="notifications" checked={true} aria-label="Toggle" />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toHaveAttribute("value", "on");
    });

    it("does not render hidden input when name is not provided", () => {
      render(<Switch aria-label="Toggle" />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).not.toBeInTheDocument();
    });

    it("disables hidden input when switch is disabled", () => {
      render(<Switch name="notifications" disabled aria-label="Toggle" />);

      const hidden = document.querySelector('input[aria-hidden="true"]');
      expect(hidden).toBeDisabled();
    });

    it("updates the submitted entry when toggled", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <Switch name="notifications" aria-label="Toggle" />
        </form>,
      );
      const entries = () => [...new FormData(container.querySelector("form")!)];

      expect(entries()).toEqual([]);

      await user.click(screen.getByRole("switch"));
      expect(entries()).toEqual([["notifications", "on"]]);
    });
  });

  describe("Error State", () => {
    it("sets data-error on container when error=true", () => {
      render(<Switch error aria-label="Toggle" classes={{ root: "container" }} />);

      const container = document.querySelector(".container");
      expect(container).toHaveAttribute("data-error", "true");
    });

    it("renders error message when error and errorMessage provided", () => {
      render(<Switch error errorMessage="Required field" aria-label="Toggle" />);

      expect(screen.getByRole("alert")).toHaveTextContent("Required field");
    });

    it("renders no error message when error=false: its alert region is present and empty", () => {
      render(<Switch error={false} errorMessage="Required field" aria-label="Toggle" />);

      // The region is there before any error (S6, run H), so the message is announced when it arrives.
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("applies error class from classes prop to error message", () => {
      render(
        <Switch error errorMessage="Error" classes={{ message: "custom-error" }} aria-label="Toggle" />
      );

      expect(screen.getByRole("alert")).toHaveClass("custom-error");
    });

    it("includes error id in aria-describedby", () => {
      render(
        <Switch id="my-switch" error errorMessage="Error text" aria-label="Toggle" />
      );

      const switchEl = screen.getByRole("switch");
      expect(switchEl).toHaveAttribute("aria-describedby", expect.stringContaining("my-switch-error"));
    });

    it("includes both description and error in aria-describedby", () => {
      render(
        <Switch
          id="my-switch"
          description="Help text"
          error
          errorMessage="Error text"
          aria-label="Toggle"
        />
      );

      const switchEl = screen.getByRole("switch");
      expect(switchEl).toHaveAttribute(
        "aria-describedby",
        "my-switch-description my-switch-error"
      );
    });
  });

  describe("Custom Styling", () => {
    it("applies className to root container", () => {
      render(<Switch className="custom-root" aria-label="Toggle" />);

      const container = document.querySelector(".custom-root");
      expect(container).toBeInTheDocument();
      expect(screen.getByRole("switch")).not.toHaveClass("custom-root");
    });

    it("applies classes.root to root container", () => {
      render(<Switch classes={{ root: "custom-container" }} aria-label="Toggle" />);

      expect(document.querySelector(".custom-container")).toBeInTheDocument();
    });

    it("applies className after classes.root for override", () => {
      render(
        <Switch
          classes={{ root: "bg-red-500" }}
          className="bg-blue-500"
          aria-label="Toggle"
        />
      );

      const container = document.querySelector(".bg-blue-500");
      expect(container).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("renders without onCheckedChange (uncontrolled display)", () => {
      render(<Switch checked={true} aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    });

    it("defaults checked to false", () => {
      render(<Switch aria-label="Toggle" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
    });

    it("handles rapid toggle calls", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <Switch onCheckedChange={onCheckedChange} aria-label="Toggle" />
      );

      const switchEl = screen.getByRole("switch");
      await user.click(switchEl);
      await user.click(switchEl);
      await user.click(switchEl);
      expect(onCheckedChange).toHaveBeenCalledTimes(3);
    });
  });
});
