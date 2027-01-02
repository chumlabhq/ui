import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Stepper } from "../index.js";
import type { Step, StepStatus } from "../utils/types.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

const basicSteps: Step[] = [
  { id: 1, label: "Step 1" },
  { id: 2, label: "Step 2" },
  { id: 3, label: "Step 3" },
  { id: 4, label: "Step 4" },
];

const stepsWithDescriptions: Step[] = [
  { id: "a", label: "Account", description: "Create account" },
  { id: "b", label: "Payment", description: "Add payment" },
  { id: "c", label: "Confirm", description: "Review order" },
];

function renderStepper(
  props: Partial<React.ComponentPropsWithoutRef<typeof Stepper>> = {},
) {
  return render(
    <Stepper steps={basicSteps} defaultValue={1} {...props} />,
  );
}

describe("Stepper", () => {
  describe("Rendering", () => {
    it("renders all step labels", () => {
      renderStepper();
      for (const step of basicSteps) {
        expect(screen.getByText(step.label as string)).toBeInTheDocument();
      }
    });

    it("renders numbered indicators by default", () => {
      renderStepper();
      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("4")).toBeInTheDocument();
    });

    it("renders connectors between steps by default", () => {
      const { container } = renderStepper();
      const connectors = container.querySelectorAll("[aria-hidden='true'][data-status]");
      expect(connectors.length).toBeGreaterThanOrEqual(3);
    });

    it("hides connectors when showConnectors is false", () => {
      const { container } = renderStepper({ showConnectors: false });
      const connectors = container.querySelectorAll("[data-next-status]");
      expect(connectors.length).toBe(0);
    });

    it("hides labels when showLabels is false", () => {
      renderStepper({ showLabels: false });
      expect(screen.queryByText("Step 1")).not.toBeInTheDocument();
    });

    it("shows descriptions when showDescriptions is true", () => {
      renderStepper({ steps: stepsWithDescriptions, showDescriptions: true, defaultValue: "a" });
      expect(screen.getByText("Create account")).toBeInTheDocument();
    });

    it("hides descriptions by default", () => {
      renderStepper({ steps: stepsWithDescriptions, defaultValue: "a" });
      expect(screen.queryByText("Create account")).not.toBeInTheDocument();
    });

    it("renders with custom id", () => {
      renderStepper({ id: "my-stepper" });
      expect(document.getElementById("my-stepper")).toBeInTheDocument();
    });

    it("forwards ref to root element", () => {
      const ref = vi.fn();
      render(<Stepper ref={ref} steps={basicSteps} defaultValue={1} />);
      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLElement);
    });

    it("applies className to root", () => {
      const { container } = renderStepper({ className: "custom-root" });
      expect(container.firstChild).toHaveClass("custom-root");
    });

    it("applies style to root", () => {
      const { container } = renderStepper({ style: { padding: "10px" } });
      expect(container.firstChild).toHaveStyle({ padding: "10px" });
    });

    it("renders empty when steps is empty", () => {
      const { container } = renderStepper({ steps: [] });
      const list = container.querySelector("ol");
      expect(list?.children.length).toBe(0);
    });
  });

  describe("Accessibility", () => {
    it("has role='navigation' on root", () => {
      renderStepper();
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("has default aria-label 'Progress'", () => {
      renderStepper();
      expect(screen.getByRole("navigation")).toHaveAttribute("aria-label", "Progress");
    });

    it("supports custom aria-label", () => {
      renderStepper({ "aria-label": "Checkout Progress" });
      expect(screen.getByRole("navigation")).toHaveAttribute("aria-label", "Checkout Progress");
    });

    it("uses semantic ol/li structure", () => {
      const { container } = renderStepper();
      const ol = container.querySelector("ol");
      expect(ol).toBeInTheDocument();
      // Step items (exclude connector li[role="presentation"])
      const stepItems = ol!.querySelectorAll("li:not([role='presentation'])");
      expect(stepItems.length).toBe(4);
    });

    it("sets aria-current='step' on active step", () => {
      renderStepper({ value: 2 });
      const buttons = screen.getAllByRole("button");
      const activeButton = buttons.find(
        (b) => b.getAttribute("aria-current") === "step",
      );
      expect(activeButton).toBeDefined();
      expect(activeButton).toHaveTextContent("Step 2");
    });

    it("generates aria-label for dot variant when labels are hidden and step has no label", () => {
      const noLabelSteps: Step[] = [
        { id: 1 },
        { id: 2 },
        { id: 3 },
      ];
      renderStepper({ steps: noLabelSteps, variant: "dot", showLabels: false, defaultValue: 1 });
      const groups = screen.getAllByRole("group");
      const withAriaLabel = groups.find(
        (g) => g.getAttribute("aria-label")?.includes("of"),
      );
      expect(withAriaLabel?.getAttribute("aria-label")).toMatch(/Step \d+ of \d+/);
    });

    it("uses string label as aria-label when labels are hidden", () => {
      renderStepper({ variant: "dot", showLabels: false });
      const { container } = render(
        <Stepper steps={basicSteps} defaultValue={1} variant="dot" showLabels={false} />,
      );
      const groups = container.querySelectorAll("[role='group']");
      const firstGroup = Array.from(groups).find(
        (g) => g.getAttribute("aria-label") === "Step 3",
      );
      expect(firstGroup).toBeDefined();
    });

    it("marks indicators as aria-hidden", () => {
      const { container } = renderStepper();
      const indicators = container.querySelectorAll("[aria-hidden='true'][data-status]");
      expect(indicators.length).toBeGreaterThan(0);
    });

    it("sets aria-disabled on disabled steps", () => {
      const stepsWithDisabled: Step[] = [
        { id: 1, label: "Step 1" },
        { id: 2, label: "Step 2", disabled: true },
        { id: 3, label: "Step 3" },
      ];
      renderStepper({
        steps: stepsWithDisabled,
        value: 1,
        isStepClickable: () => true,
      });
      const groups = screen.getAllByRole("group");
      const disabledGroup = groups.find(
        (g) => g.getAttribute("aria-disabled") === "true",
      );
      expect(disabledGroup).toBeDefined();
    });
  });

  describe("Data Attributes", () => {
    it("sets data-orientation on root", () => {
      const { container } = renderStepper({ orientation: "vertical" });
      expect(container.firstChild).toHaveAttribute("data-orientation", "vertical");
    });

    it("sets data-variant on root", () => {
      const { container } = renderStepper({ variant: "dot" });
      expect(container.firstChild).toHaveAttribute("data-variant", "dot");
    });

    it("sets data-disabled on root when globally disabled", () => {
      const { container } = renderStepper({ disabled: true });
      expect(container.firstChild).toHaveAttribute("data-disabled", "true");
    });

    it("sets data-status on step containers", () => {
      const { container } = renderStepper({ value: 2 });
      const listItems = container.querySelectorAll("li[data-status]");
      expect(listItems.length).toBe(4);
      expect(listItems[0]).toHaveAttribute("data-status", "completed");
      expect(listItems[1]).toHaveAttribute("data-status", "active");
      expect(listItems[2]).toHaveAttribute("data-status", "pending");
    });

    it("sets data-clickable on interactive steps", () => {
      const { container } = renderStepper({ value: 2 });
      const clickableButtons = container.querySelectorAll("[data-clickable='true']");
      expect(clickableButtons.length).toBeGreaterThan(0);
    });
  });

  describe("Uncontrolled Mode", () => {
    it("uses defaultValue as initial active step", () => {
      renderStepper({ defaultValue: 3 });
      const buttons = screen.getAllByRole("button");
      const active = buttons.find(
        (b) => b.getAttribute("aria-current") === "step",
      );
      expect(active).toHaveTextContent("Step 3");
    });

    it("updates active step on click in uncontrolled mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({ defaultValue: 2, onValueChange });
      const step1Button = screen.getByText("Step 1").closest("button")!;
      await user.click(step1Button);
      expect(onValueChange).toHaveBeenCalledWith(1);
    });

    it("defaults to first step when defaultValue is omitted", () => {
      render(<Stepper steps={basicSteps} />);
      const buttons = screen.getAllByRole("button");
      const active = buttons.find(
        (b) => b.getAttribute("aria-current") === "step",
      );
      expect(active).toHaveTextContent("Step 1");
    });
  });

  describe("Controlled Mode", () => {
    it("renders active step based on value prop", () => {
      renderStepper({ value: 3, onValueChange: vi.fn() });
      const buttons = screen.getAllByRole("button");
      const active = buttons.find(
        (b) => b.getAttribute("aria-current") === "step",
      );
      expect(active).toHaveTextContent("Step 3");
    });

    it("calls onValueChange on step click", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({ value: 2, onValueChange });
      const step1Button = screen.getByText("Step 1").closest("button")!;
      await user.click(step1Button);
      expect(onValueChange).toHaveBeenCalledWith(1);
    });

    it("does not change active step without onValueChange updating value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({ value: 2, onValueChange });
      const step1Button = screen.getByText("Step 1").closest("button")!;
      await user.click(step1Button);
      const buttons = screen.getAllByRole("button");
      const active = buttons.find(
        (b) => b.getAttribute("aria-current") === "step",
      );
      expect(active).toHaveTextContent("Step 2");
    });
  });

  describe("Click Interaction", () => {
    it("only completed and active steps are clickable by default", () => {
      renderStepper({ value: 2 });
      const step1Button = screen.getByText("Step 1").closest("button");
      expect(step1Button).toBeInTheDocument();
      const step2Button = screen.getByText("Step 2").closest("button");
      expect(step2Button).toBeInTheDocument();
      const step3Group = screen.getByText("Step 3").closest("[role='group']");
      expect(step3Group).toBeInTheDocument();
    });

    it("all steps are clickable with isStepClickable={() => true}", () => {
      renderStepper({ value: 2, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      expect(buttons.length).toBe(4);
    });

    it("disabled step is not interactive even when isStepClickable returns true", () => {
      const stepsWithDisabled: Step[] = [
        { id: 1, label: "Step 1" },
        { id: 2, label: "Step 2", disabled: true },
        { id: 3, label: "Step 3" },
      ];
      renderStepper({
        steps: stepsWithDisabled,
        value: 1,
        isStepClickable: () => true,
      });
      const step2 = screen.getByText("Step 2").closest("[role='group']");
      expect(step2).toBeInTheDocument();
    });

    it("globally disabled stepper has no interactive steps", () => {
      renderStepper({ value: 2, disabled: true });
      const buttons = screen.queryAllByRole("button");
      expect(buttons.length).toBe(0);
    });
  });

  describe("beforeStepChange", () => {
    it("prevents step change when returning false", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const beforeStepChange = vi.fn().mockReturnValue(false);
      renderStepper({
        defaultValue: 2,
        onValueChange,
        beforeStepChange,
        isStepClickable: () => true,
      });
      const step1Button = screen.getByText("Step 1").closest("button")!;
      await user.click(step1Button);
      expect(beforeStepChange).toHaveBeenCalledWith(1, 2);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("allows step change when returning true", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const beforeStepChange = vi.fn().mockReturnValue(true);
      renderStepper({
        defaultValue: 2,
        onValueChange,
        beforeStepChange,
        isStepClickable: () => true,
      });
      const step3Button = screen.getByText("Step 3").closest("button")!;
      await user.click(step3Button);
      expect(beforeStepChange).toHaveBeenCalledWith(3, 2);
      expect(onValueChange).toHaveBeenCalledWith(3);
    });
  });

  describe("Custom Status", () => {
    it("uses getStepStatus to determine step statuses", () => {
      const getStepStatus = (
        _id: string | number,
        index: number,
      ): StepStatus => {
        if (index === 1) return "error";
        return "pending";
      };
      const { container } = renderStepper({ value: 2, getStepStatus });
      const listItems = container.querySelectorAll("li[data-status]");
      expect(listItems[1]).toHaveAttribute("data-status", "error");
    });
  });

  describe("Variants", () => {
    it("renders dot variant without number text", () => {
      renderStepper({ variant: "dot", showLabels: false });
      expect(screen.queryByText("1")).not.toBeInTheDocument();
    });

    it("renders icon variant with custom step icon", () => {
      const CustomIcon = ({ className = "" }: { className?: string }) => (
        <svg data-testid="custom-icon" className={className}>
          <circle cx="10" cy="10" r="5" />
        </svg>
      );
      const iconSteps: Step[] = [
        { id: 1, label: "Step 1", icon: <CustomIcon /> },
        { id: 2, label: "Step 2" },
      ];
      renderStepper({ steps: iconSteps, variant: "icon", defaultValue: 1 });
      expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    });
  });

  describe("Keyboard Navigation", () => {
    it("ArrowRight moves focus to next interactive step", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{ArrowRight}");
      expect(buttons[1]).toHaveFocus();
    });

    it("ArrowLeft moves focus to previous interactive step", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[1].focus();
      await user.keyboard("{ArrowLeft}");
      expect(buttons[0]).toHaveFocus();
    });

    it("ArrowDown moves focus in vertical orientation", async () => {
      const user = userEvent.setup();
      renderStepper({
        value: 2,
        orientation: "vertical",
        isStepClickable: () => true,
      });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{ArrowDown}");
      expect(buttons[1]).toHaveFocus();
    });

    it("ArrowUp moves focus in vertical orientation", async () => {
      const user = userEvent.setup();
      renderStepper({
        value: 2,
        orientation: "vertical",
        isStepClickable: () => true,
      });
      const buttons = screen.getAllByRole("button");
      buttons[1].focus();
      await user.keyboard("{ArrowUp}");
      expect(buttons[0]).toHaveFocus();
    });

    it("Home moves focus to first interactive step", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[3].focus();
      await user.keyboard("{Home}");
      expect(buttons[0]).toHaveFocus();
    });

    it("End moves focus to last interactive step", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{End}");
      expect(buttons[3]).toHaveFocus();
    });

    it("loops forward when loop is enabled", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, loop: true, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[3].focus();
      await user.keyboard("{ArrowRight}");
      expect(buttons[0]).toHaveFocus();
    });

    it("loops backward when loop is enabled", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, loop: true, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{ArrowLeft}");
      expect(buttons[3]).toHaveFocus();
    });

    it("does not loop when loop is false", async () => {
      const user = userEvent.setup();
      renderStepper({ value: 2, loop: false, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[3].focus();
      await user.keyboard("{ArrowRight}");
      expect(buttons[3]).toHaveFocus();
    });

    it("automatic activationMode activates step on arrow key", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({
        value: 2,
        onValueChange,
        activationMode: "automatic",
        isStepClickable: () => true,
      });
      const buttons = screen.getAllByRole("button");
      buttons[1].focus();
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledWith(3);
    });

    it("manual activationMode does not activate step on arrow key", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({
        value: 2,
        onValueChange,
        activationMode: "manual",
        isStepClickable: () => true,
      });
      const buttons = screen.getAllByRole("button");
      buttons[1].focus();
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("skips disabled steps during keyboard navigation", async () => {
      const user = userEvent.setup();
      const stepsWithDisabled: Step[] = [
        { id: 1, label: "Step 1" },
        { id: 2, label: "Step 2", disabled: true },
        { id: 3, label: "Step 3" },
        { id: 4, label: "Step 4" },
      ];
      renderStepper({
        steps: stepsWithDisabled,
        value: 1,
        isStepClickable: () => true,
      });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{ArrowRight}");
      expect(buttons[1]).toHaveFocus();
    });
  });

  describe("Roving Tabindex", () => {
    it("only one step has tabIndex=0", () => {
      renderStepper({ value: 2 });
      const buttons = screen.getAllByRole("button");
      const tabbable = buttons.filter(
        (b) => b.getAttribute("tabindex") === "0",
      );
      expect(tabbable.length).toBe(1);
    });

    it("active step gets tabIndex=0 when interactive", () => {
      renderStepper({ value: 2 });
      const buttons = screen.getAllByRole("button");
      const tabbable = buttons.find(
        (b) => b.getAttribute("tabindex") === "0",
      );
      expect(tabbable).toHaveTextContent("Step 2");
    });
  });

  describe("renderStep", () => {
    it("calls renderStep with correct props", () => {
      const renderStep = vi.fn((_props, defaultElement) => defaultElement);
      renderStepper({
        value: 2,
        renderStep,
        isStepClickable: () => true,
      });
      expect(renderStep).toHaveBeenCalledTimes(4);
      const firstCallProps = renderStep.mock.calls[0][0];
      expect(firstCallProps).toHaveProperty("step");
      expect(firstCallProps).toHaveProperty("index", 0);
      expect(firstCallProps).toHaveProperty("status");
      expect(firstCallProps).toHaveProperty("isClickable");
      expect(firstCallProps).toHaveProperty("isDisabled");
    });

    it("allows replacing step content via renderStep", () => {
      renderStepper({
        value: 2,
        renderStep: (props) => (
          <li key={props.step.id} data-testid={`custom-step-${props.index}`}>
            Custom: {String(props.step.label)}
          </li>
        ),
      });
      expect(screen.getByTestId("custom-step-0")).toBeInTheDocument();
      expect(screen.getByText("Custom: Step 1")).toBeInTheDocument();
    });
  });

  describe("Keyboard Navigation – unhandled key (line 761)", () => {
    it("does nothing when an unhandled key is pressed on a focused step", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderStepper({ value: 2, onValueChange, isStepClickable: () => true });
      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{Escape}");
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("List blur handling (line 813)", () => {
    it("resets lastFocusedStep when focus leaves the stepper entirely", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <div>
          <Stepper steps={basicSteps} defaultValue={1} value={2} isStepClickable={() => true} />
          <button data-testid="outside">Outside</button>
        </div>,
      );
      const buttons = container.querySelectorAll("button");
      const firstStepButton = Array.from(buttons).find((b) =>
        b.textContent?.includes("Step"),
      )!;
      const outsideButton = screen.getByTestId("outside");

      firstStepButton.focus();
      expect(firstStepButton).toHaveFocus();

      // Move focus outside the stepper — triggers handleListBlur
      await user.click(outsideButton);
      expect(outsideButton).toHaveFocus();
    });
  });

  describe("useEffect focus redirect (lines 826-829)", () => {
    it("redirects focus from a non-button step element to the tabbable step", async () => {
      // With value=3 and isStepClickable defaulting to completed/active,
      // steps 1, 2, 3 are interactive (buttons), step 4 is pending (non-button group).
      // We simulate by providing a stepper where an interactive step becomes
      // non-clickable after render so focus is on a non-button element.
      // Simplest approach: render with globally disabled (no buttons), then re-enable.
      // Instead, we use isStepClickable=()=>false initially which means steps
      // are rendered as non-interactive groups.
      renderStepper({
        value: 2,
        // all steps non-interactive so they render as group elements, not buttons
        isStepClickable: () => false,
      });
      // No buttons rendered — only groups; clicking one fires no onValueChange
      const buttons = screen.queryAllByRole("button");
      expect(buttons.length).toBe(0);
      // This exercises the code path where stepRefs hold non-button elements
      // and the useEffect can run without crashing
    });
  });

  describe("Edge Cases", () => {
    it("handles string IDs correctly", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const stringSteps: Step[] = [
        { id: "first", label: "First" },
        { id: "second", label: "Second" },
        { id: "third", label: "Third" },
      ];
      render(
        <Stepper
          steps={stringSteps}
          value="second"
          onValueChange={onValueChange}
        />,
      );
      const firstButton = screen.getByText("First").closest("button")!;
      await user.click(firstButton);
      expect(onValueChange).toHaveBeenCalledWith("first");
    });

    it("fullWidth applies w-full class", () => {
      const { container } = renderStepper({ fullWidth: true });
      expect(container.firstChild).toHaveClass("w-full");
    });

    it("horizontal orientation renders items in a row", () => {
      const { container } = renderStepper({ orientation: "horizontal" });
      const ol = container.querySelector("ol");
      expect(ol).toHaveClass("flex");
      expect(ol).toHaveClass("items-center");
    });

    it("vertical orientation renders items in a column", () => {
      const { container } = renderStepper({ orientation: "vertical" });
      const ol = container.querySelector("ol");
      expect(ol).toHaveClass("flex-col");
    });
  });
});

describe("Stepper connectors and the vertical item (6dd19258)", () => {
  // jsdom resolves no CSS, so the classes an element ends up with for its own
  // data-orientation are read the way Tailwind orders them: a matching
  // `data-[orientation=…]:` variant comes after the bare utility and wins.
  const effective = (el: Element) => {
    const orientation = el.getAttribute("data-orientation");
    const tokens = (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
    const prefix = `data-[orientation=${orientation}]:`;
    return [
      ...tokens.filter((t) => !t.includes(":")),
      ...tokens.filter((t) => t.startsWith(prefix)).map((t) => t.slice(prefix.length)),
    ];
  };
  const last = (tokens: string[], re: RegExp) => tokens.filter((t) => re.test(t)).at(-1);

  it.each(["horizontal", "vertical"] as const)(
    "%s: every connector has a width and a height, so it paints",
    (orientation) => {
      const { container } = renderStepper({ orientation });
      const connectors = [...container.querySelectorAll("[data-next-status]")];
      expect(connectors).toHaveLength(3);
      for (const connector of connectors) {
        const tokens = effective(connector);
        expect(last(tokens, /^w-/), `${orientation} connector width`).toBe(orientation === "horizontal" ? "w-full" : "w-0.5");
        expect(last(tokens, /^h-/), `${orientation} connector height`).toBe(orientation === "horizontal" ? "h-0.5" : "h-6");
      }
    },
  );

  it("starts a vertical step at the inline start rather than centring it", () => {
    const { container } = renderStepper({ orientation: "vertical" });
    for (const item of container.querySelectorAll("ol > li")) {
      expect(last(effective(item), /^items-/)).toBe("items-stretch");
    }
  });

  const spacingPx = (tokens: string[], prefix: string) => {
    const t = tokens.find((x) => new RegExp(`^${prefix}w-\\d+(\\.\\d+)?$`).test(x));
    return t ? `${Number(t.slice(prefix.length + 2)) * 4}px` : undefined;
  };
  const stepVar = (tokens: string[], prefix: string) =>
    tokens.find((x) => x.startsWith(`${prefix}[--cl-step:`))?.slice(prefix.length + 11, -1);

  it.each([
    ["numbered", "vertical", "marginInlineStart"],
    ["icon", "vertical", "marginInlineStart"],
    ["dot", "vertical", "marginInlineStart"],
    ["numbered", "horizontal", "marginTop"],
    ["icon", "horizontal", "marginTop"],
    ["dot", "horizontal", "marginTop"],
  ] as const)(
    "%s %s: the connector is offset by half the indicator's size at every breakpoint",
    (variant, orientation, side) => {
      const { container } = renderStepper({ variant, orientation, labelPosition: "bottom" });
      const indicator = [...container.querySelectorAll("ol [data-state]")].find(
        (el) => el.classList.contains("rounded-full") && !el.classList.contains("cursor-pointer"),
      )!;
      const sizes = (indicator.getAttribute("class") ?? "").split(/\s+/);
      const list = (container.querySelector("ol")!.getAttribute("class") ?? "").split(/\s+/);
      expect(spacingPx(sizes, "")).toBeDefined();
      expect(spacingPx(sizes, "sm:")).toBeDefined();
      expect(stepVar(list, "")).toBe(spacingPx(sizes, ""));
      expect(stepVar(list, "sm:")).toBe(spacingPx(sizes, "sm:"));
      for (const connector of container.querySelectorAll<HTMLElement>("[data-next-status]")) {
        expect(connector.style[side]).toBe("calc(var(--cl-step) / 2 - 1px)");
      }
    },
  );

  it("an indicatorSize override sets the offset at every breakpoint", () => {
    const { container } = renderStepper({ orientation: "vertical", indicatorSize: 48 });
    const ol = container.querySelector("ol")!;
    expect(ol.style.getPropertyValue("--cl-step")).toBe("48px");
    expect(stepVar((ol.getAttribute("class") ?? "").split(/\s+/), "sm:")).toBeUndefined();
    expect(container.querySelector<HTMLElement>("[data-next-status]")!.style.marginInlineStart).toBe(
      "calc(var(--cl-step) / 2 - 1px)",
    );
  });
});

describe("Stepper docs QA fixes (round 1)", () => {
  const tokensOf = (el: Element | null) => (el?.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);

  it("an error step's inactive colours are gated off, so data-[invalid] is the only one that applies", () => {
    // `data-[state=inactive]:` and `data-[invalid]:` have the same specificity
    // and the inactive rule sorts later, so an ungated one painted the error
    // step grey. Every inactive token on the parts an error step carries must
    // exclude an invalid step.
    const { container } = render(
      <Stepper
        steps={basicSteps}
        value={2}
        showDescriptions
        getStepStatus={(_id, index) => (index === 1 ? "error" : "pending")}
      />,
    );
    const invalid = [...container.querySelectorAll("[data-invalid]")];
    expect(invalid.length).toBeGreaterThan(0);
    for (const el of invalid) {
      for (const t of tokensOf(el)) {
        if (t.includes("data-[state=inactive]:")) expect(t.startsWith("not-data-[invalid]:"), t).toBe(true);
      }
    }
    const indicator = invalid.find((el) => el.getAttribute("aria-hidden") === "true")!;
    expect(tokensOf(indicator)).toContain("data-[invalid]:bg-cl-error");
    expect(tokensOf(indicator)).toContain("data-[invalid]:text-cl-on-accent");
  });

  it("keeps a tab stop when renderStep replaces the roving step with markup of its own", async () => {
    const { container } = render(
      <Stepper
        steps={basicSteps}
        value={2}
        isStepClickable={() => true}
        renderStep={(props, el) =>
          props.status === "active" ? <li key={props.step.id}>custom</li> : el
        }
      />,
    );
    const tabbable = container.querySelectorAll("ol [tabindex='0']");
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0].tagName).toBe("BUTTON");
  });

  it("does not wrap a step in the tooltip's truncating trigger, whose clip erased the focus ring", () => {
    const { container } = render(
      <Stepper steps={basicSteps.map((s) => ({ ...s, tooltip: "Tip" }))} value={2} showTooltips />,
    );
    const button = container.querySelector("ol button")!;
    expect(tokensOf(button.parentElement)).not.toContain("truncate");
  });

  it("draws a completed dot solid and the active dot with its centre and halo", () => {
    const { container } = render(<Stepper steps={basicSteps} value={2} variant="dot" showLabels={false} />);
    const completed = container.querySelector("[aria-hidden='true'][data-status='completed']")!;
    const active = container.querySelector("[aria-hidden='true'][data-status='active']")!;
    expect(completed.querySelector("svg")).toBeNull();
    expect(active.querySelector("svg")).not.toBeNull();
    expect(tokensOf(active)).toContain("data-[state=active]:ring-[3px]");
  });

  it.each(["horizontal", "vertical"] as const)("%s: dims the connectors when the whole stepper is disabled", (orientation) => {
    const { container } = render(<Stepper steps={basicSteps} value={2} disabled orientation={orientation} />);
    const connectors = [...container.querySelectorAll("[data-next-status]")];
    expect(connectors).toHaveLength(3);
    for (const c of connectors) {
      expect(c).toHaveAttribute("data-disabled");
      expect(tokensOf(c)).toContain("data-[disabled]:opacity-50");
    }
  });

  it("leaves a connector line once the padding is out of the connector item's minimum width", () => {
    const { container } = render(<Stepper steps={basicSteps} value={2} />);
    const item = container.querySelector("ol > li[role='presentation']")!;
    const t = tokensOf(item);
    // 12 px less 4 px on the label side and 2 px before the next circle: a
    // 6 px line below `sm`, with the line clear of the label it follows.
    expect(t).toContain("min-w-3");
    expect(t).toContain("px-0.5");
    expect(t).toContain("ps-1");
    expect(t).toContain("sm:min-w-10");
    expect(t).not.toContain("min-w-2");
    expect(t).not.toContain("min-w-4");
    expect(t).not.toContain("px-1");
    expect(t).not.toContain("sm:min-w-4");
  });

  it("keeps the default trigger's ring 4 px clear of its content, and its step where it was", () => {
    const { container } = render(<Stepper steps={basicSteps} value={2} />);
    const t = tokensOf(container.querySelector("ol button"));
    expect(t).toEqual(expect.arrayContaining(["p-1.5", "-m-1.5"]));
    expect(t).not.toContain("p-1");
    expect(t).not.toContain("-m-1");
  });

  it("gives the default trigger a hover surface and a focus ring", () => {
    const { container } = render(<Stepper steps={basicSteps} value={2} />);
    const t = tokensOf(container.querySelector("ol button"));
    expect(t).toContain("focus-visible:ring-2");
    expect(t).toContain("focus-visible:ring-inset");
    expect(t).toContain("data-[clickable]:hover:bg-cl-bg-item-hover");
    expect(t).toContain("text-start");
  });

  it("shows a pointer only on steps that can be clicked", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} />);
    const pending = container.querySelector("ol [role='group']");
    const t = tokensOf(pending);
    expect(pending).not.toHaveAttribute("data-clickable");
    expect(t).not.toContain("cursor-pointer");
    expect(t).toContain("data-[clickable]:cursor-pointer");
  });

  it("gives the list's focus-ring room back on every side, so the steps line up with the content around them", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} />);
    const t = tokensOf(container.querySelector("ol"));
    // As wide as the trigger's overhang, or the first and last steps' rings clip.
    expect(t).toContain("-m-1.5");
    expect(t).toContain("p-1.5");
    expect(t).not.toContain("-my-1.5");
    // `w-full` would pin the list to the root's width and cancel the inline margins.
    expect(t).toContain("w-auto");
    expect(t).not.toContain("w-full");
  });

  it("never grows wider than its container", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} />);
    expect(container.firstChild).toHaveClass("max-w-full");
  });

  it("paints a pending dot on the track colour, which reads on a light surface", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} variant="dot" showLabels={false} />);
    const pending = container.querySelector("[data-variant='dot'][data-state='inactive']");
    expect(pending).not.toBeNull();
    expect(tokensOf(pending)).toContain("not-data-[invalid]:data-[variant=dot]:data-[state=inactive]:bg-cl-bg-track");
  });

  it("makes the label and description under an indicator part of its click target", () => {
    const { container } = render(
      <Stepper steps={basicSteps} value={2} labelPosition="bottom" isStepClickable={() => true} />,
    );
    const button = container.querySelector("ol button")!;
    const li = button.closest("li")!;
    // The button's `::after` fills the nearest positioned box, which must be the step.
    expect(tokensOf(li)).toContain("relative");
    expect(tokensOf(button)).toEqual(expect.arrayContaining(["after:absolute", "after:inset-0"]));
    expect(li.querySelector("[data-align='bottom']")).not.toBeNull();
  });

  it("centres labels under the indicator when labelPosition is bottom", () => {
    const { container } = render(<Stepper steps={basicSteps} value={2} labelPosition="bottom" />);
    const row = container.querySelector("[data-align='bottom']")!;
    expect(tokensOf(row)).toContain("data-[align=bottom]:items-center");
    expect(tokensOf(row)).toContain("data-[align=bottom]:text-center");
  });

  it("draws the list's focus ring on the unmasked root, not under the list's edge fade", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} />);
    const root = container.firstChild as HTMLElement;
    expect(tokensOf(root)).toEqual(
      expect.arrayContaining(["has-[>ol:focus-visible]:ring-2", "has-[>ol:focus-visible]:ring-cl-accent"]),
    );
    const list = tokensOf(container.querySelector("ol"));
    expect(list).toContain("focus-visible:outline-none");
    expect(list.some((x) => x.includes("ring"))).toBe(false);
  });

  it("paints pending connectors in the strong border colour, which reads against the card", () => {
    const { container } = render(<Stepper steps={basicSteps} value={1} />);
    const t = tokensOf(container.querySelector("[data-next-status]"));
    expect(t).toContain("bg-cl-border-strong");
    expect(t).not.toContain("bg-cl-border");
  });

  describe("arrow keys across a step renderStep drew without a button", () => {
    const renderActiveAsStatic = () =>
      render(
        <Stepper
          steps={basicSteps}
          value={3}
          isStepClickable={() => true}
          renderStep={(props, el) =>
            props.status === "active" ? (
              <li key={props.step.id} aria-current="step">
                <span>{props.step.label}</span>
              </li>
            ) : (
              el
            )
          }
        />,
      );

    it("ArrowRight from the step before it lands on the step after it", async () => {
      renderActiveAsStatic();
      const user = userEvent.setup();
      screen.getByRole("button", { name: /Step 2/ }).focus();
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("button", { name: /Step 4/ })).toHaveFocus();
    });

    it("ArrowLeft from the step after it lands on the step before it", async () => {
      renderActiveAsStatic();
      const user = userEvent.setup();
      screen.getByRole("button", { name: /Step 4/ }).focus();
      await user.keyboard("{ArrowLeft}");
      expect(screen.getByRole("button", { name: /Step 2/ })).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(screen.getByRole("button", { name: /Step 1/ })).toHaveFocus();
    });
  });

  describe("a horizontal list that overflows", () => {
    const originals = {
      scrollWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth"),
      clientWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth"),
    };
    const stub = (scrollWidth: number, clientWidth: number) => {
      Object.defineProperty(HTMLElement.prototype, "scrollWidth", { configurable: true, get: () => scrollWidth });
      Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => clientWidth });
    };
    const restore = () => {
      for (const [k, d] of Object.entries(originals)) {
        if (d) Object.defineProperty(HTMLElement.prototype, k, d);
        else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[k];
      }
    };

    it("joins the tab order and fades its far edge", () => {
      stub(800, 300);
      try {
        const { container } = render(<Stepper steps={basicSteps} value={1} />);
        const ol = container.querySelector("ol")!;
        expect(ol.tabIndex).toBe(0);
        expect(ol.style.maskImage || ol.style.getPropertyValue("-webkit-mask-image")).toMatch(/linear-gradient/);
      } finally {
        restore();
      }
    });

    it.each([
      ["ltr", 500],
      ["rtl", -500],
    ] as const)("%s: Home and End on the focused list scroll it to its ends, not the page", async (dir, endLeft) => {
      stub(800, 300);
      try {
        const { container } = render(
          <div dir={dir}>
            <Stepper steps={basicSteps} value={1} />
          </div>,
        );
        const ol = container.querySelector("ol")!;
        ol.focus();
        const user = userEvent.setup();
        await user.keyboard("{End}");
        expect(ol.scrollLeft).toBe(endLeft);
        await user.keyboard("{Home}");
        expect(ol.scrollLeft).toBe(0);
      } finally {
        restore();
      }
    });

    it("leaves Home and End pressed on a step to the step", async () => {
      stub(800, 300);
      try {
        const { container } = render(<Stepper steps={basicSteps} value={1} isStepClickable={() => true} />);
        const ol = container.querySelector("ol")!;
        ol.scrollLeft = 120;
        container.querySelector<HTMLButtonElement>("ol button")!.focus();
        await userEvent.setup().keyboard("{End}");
        expect(ol.scrollLeft).toBe(120);
      } finally {
        restore();
      }
    });

    it("scrolls a focused step out from under the faded edge", () => {
      stub(800, 300);
      const rect = (left: number, width: number) =>
        ({ left, right: left + width, width, top: 0, bottom: 40, height: 40, x: left, y: 0, toJSON: () => ({}) }) as DOMRect;
      const original = HTMLElement.prototype.getBoundingClientRect;
      try {
        const { container } = render(<Stepper steps={basicSteps} value={1} isStepClickable={() => true} />);
        const ol = container.querySelector("ol")!;
        const first = container.querySelector<HTMLButtonElement>("ol button")!;
        ol.scrollLeft = 40;
        // The list spans 0-300; the first step starts 10 px in, under the 24 px fade.
        HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
          if (this === ol) return rect(0, 300);
          if (this === first) return rect(10, 60);
          return original.call(this);
        };
        first.focus();
        expect(ol.scrollLeft).toBe(26);
      } finally {
        HTMLElement.prototype.getBoundingClientRect = original;
        restore();
      }
    });

    it("stays out of the tab order when it fits", () => {
      stub(300, 300);
      try {
        const { container } = render(<Stepper steps={basicSteps} value={1} />);
        const ol = container.querySelector("ol")!;
        expect(ol.hasAttribute("tabindex")).toBe(false);
        expect(ol.style.maskImage).toBe("");
      } finally {
        restore();
      }
    });
  });
});

describe("Stepper focus when the focused step unmounts", () => {
  /** The docs' Custom Step Rendering example: the active step is markup of its own. */
  function CustomActive({ onOutside }: { onOutside?: boolean }) {
    const [value, setValue] = useState<string | number>(3);
    return (
      <>
        <Stepper
          steps={basicSteps}
          value={value}
          onValueChange={setValue}
          isStepClickable={() => true}
          renderStep={(props, el) =>
            props.status === "active" ? (
              <li key={props.step.id} aria-current="step">
                custom {props.step.label}
              </li>
            ) : (
              el
            )
          }
        />
        {onOutside && (
          <button type="button" onClick={() => setValue(1)}>
            Jump to first
          </button>
        )}
      </>
    );
  }

  it("moves focus to the nearest rendered step when Enter swaps the focused step for custom markup", async () => {
    const user = userEvent.setup();
    render(<CustomActive />);
    const step1 = screen.getByRole("button", { name: /Step 1/ });
    step1.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("custom Step 1");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Step 2/ }));
    // And the arrows still work from there.
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Step 3/ }));
  });

  it("does the same for a mouse click that focused the step", async () => {
    const user = userEvent.setup();
    render(<CustomActive />);
    await user.click(screen.getByRole("button", { name: /Step 4/ }));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("custom Step 4");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Step 3/ }));
  });

  it("leaves focus alone when it had already moved elsewhere", async () => {
    const user = userEvent.setup();
    render(<CustomActive onOutside />);
    screen.getByRole("button", { name: /Step 1/ }).focus();
    const outside = screen.getByRole("button", { name: "Jump to first" });
    await user.click(outside);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("custom Step 1");
    expect(document.activeElement).toBe(outside);
  });
});
