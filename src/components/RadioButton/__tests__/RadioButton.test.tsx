import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RadioGroup, RadioButton } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("RadioButton", () => {
  describe("Rendering", () => {
    it("renders a radiogroup", () => {
      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    });

    it("renders radio inputs for each option", () => {
      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
          <RadioButton value="c" label="Option C" />
        </RadioGroup>
      );

      expect(screen.getAllByRole("radio")).toHaveLength(3);
    });

    it("renders labels for each option", () => {
      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      expect(screen.getByText("Option A")).toBeInTheDocument();
      expect(screen.getByText("Option B")).toBeInTheDocument();
    });

    it("renders group label", () => {
      render(
        <RadioGroup label="Choose one">
          <RadioButton value="a" label="Option A" />
        </RadioGroup>
      );

      expect(screen.getByText("Choose one")).toBeInTheDocument();
    });

    it("renders group description", () => {
      render(
        <RadioGroup label="Pick" description="Pick your favorite">
          <RadioButton value="a" label="Option A" />
        </RadioGroup>
      );

      expect(screen.getByText("Pick your favorite")).toBeInTheDocument();
    });

    it("renders required indicator", () => {
      render(
        <RadioGroup label="Selection" required>
          <RadioButton value="a" label="A" />
        </RadioGroup>
      );

      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("renders error message", () => {
      render(
        <RadioGroup error errorMessage="Please select an option">
          <RadioButton value="a" label="A" />
        </RadioGroup>
      );

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Please select an option"
      );
    });
  });

  describe("Selecting an option", () => {
    it("selects an option on click", async () => {
      const user = userEvent.setup();

      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).not.toBeChecked();

      await user.click(radios[1]);

      expect(radios[1]).toBeChecked();
      expect(radios[0]).not.toBeChecked();
    });

    it("calls onValueChange when an option is selected", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <RadioGroup onValueChange={onValueChange}>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      await user.click(screen.getAllByRole("radio")[1]);

      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("b");
    });

    it("switches selection between options", async () => {
      const user = userEvent.setup();

      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");

      await user.click(radios[0]);
      expect(radios[0]).toBeChecked();

      await user.click(radios[1]);
      expect(radios[1]).toBeChecked();
      expect(radios[0]).not.toBeChecked();
    });
  });

  describe("Controlled mode", () => {
    it("reflects the controlled value", () => {
      render(
        <RadioGroup value="b" onValueChange={() => {}}>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).toBeChecked();
    });

    it("calls onValueChange when clicking a different option", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <RadioGroup value="a" onValueChange={onValueChange}>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      await user.click(screen.getAllByRole("radio")[1]);

      expect(onValueChange).toHaveBeenCalledWith("b");
    });

    it("selects the defaultValue initially in uncontrolled mode", () => {
      render(
        <RadioGroup defaultValue="b">
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).toBeChecked();
    });
  });

  describe("Disabled", () => {
    it("disables all radio buttons when group is disabled", () => {
      render(
        <RadioGroup disabled>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).toBeDisabled();
      expect(radios[1]).toBeDisabled();
    });

    it("disables individual radio buttons", () => {
      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" disabled />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).not.toBeDisabled();
      expect(radios[1]).toBeDisabled();
    });

    it("does not call onValueChange when group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <RadioGroup disabled onValueChange={onValueChange}>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      await user.click(screen.getAllByRole("radio")[0]);

      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("checked state", () => {
    it("checks the selected radio", () => {
      render(
        <RadioGroup defaultValue="a">
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).toBeChecked();
      expect(radios[1]).not.toBeChecked();
    });

    it("updates checked state when selection changes", async () => {
      const user = userEvent.setup();

      render(
        <RadioGroup defaultValue="a">
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      const radios = screen.getAllByRole("radio");
      expect(radios[0]).toBeChecked();

      await user.click(radios[1]);

      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).toBeChecked();
    });
  });

  describe("Keyboard navigation", () => {
    it("can select a radio option via keyboard", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <RadioGroup onValueChange={onValueChange}>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      await user.tab();
      await user.keyboard(" ");

      expect(onValueChange).toHaveBeenCalledWith("a");
    });

    it("focuses on radio inputs via tab", async () => {
      const user = userEvent.setup();

      render(
        <RadioGroup>
          <RadioButton value="a" label="Option A" />
          <RadioButton value="b" label="Option B" />
        </RadioGroup>
      );

      await user.tab();

      const radios = screen.getAllByRole("radio");
      expect(
        radios[0] === document.activeElement ||
          radios[1] === document.activeElement
      ).toBe(true);
    });
  });

  describe("name and arrow keys", () => {
    const fruit = (props: Partial<React.ComponentProps<typeof RadioGroup>> = {}) => (
      <RadioGroup aria-label="Fruit" {...props}>
        <RadioButton value="a" label="Apple" />
        <RadioButton value="b" label="Banana" />
        <RadioButton value="c" label="Cherry" disabled />
        <RadioButton value="d" label="Date" />
      </RadioGroup>
    );

    it("gives a group without a name one of its own, shared by its radios and by no other group", () => {
      render(<>{fruit()}{fruit({ "aria-label": "More fruit" })}</>);
      const names = screen.getAllByRole("radiogroup").map((g) => within(g).getAllByRole("radio").map((r) => r.getAttribute("name")));
      expect(names[0][0]).toBeTruthy();
      expect(new Set(names[0]).size).toBe(1);
      expect(new Set(names[1]).size).toBe(1);
      expect(names[0][0]).not.toBe(names[1][0]);
    });

    it("keeps a name that is passed", () => {
      render(fruit({ name: "fruit" }));
      expect(screen.getAllByRole("radio").map((r) => r.getAttribute("name"))).toEqual(["fruit", "fruit", "fruit", "fruit"]);
    });

    it("moves to the next enabled radio, wraps at the ends and selects what it reaches", () => {
      const onValueChange = vi.fn();
      render(fruit({ onValueChange }));
      const [apple, banana, , date] = screen.getAllByRole("radio");
      fireEvent.keyDown(banana, { key: "ArrowDown" });
      expect(date).toHaveFocus();
      expect(onValueChange).toHaveBeenLastCalledWith("d");
      fireEvent.keyDown(date, { key: "ArrowRight" });
      expect(apple).toHaveFocus();
      fireEvent.keyDown(apple, { key: "ArrowUp" });
      expect(date).toHaveFocus();
      fireEvent.keyDown(date, { key: "ArrowLeft" });
      expect(banana).toHaveFocus();
      expect(onValueChange).toHaveBeenLastCalledWith("b");
    });

    it("mirrors ArrowLeft and ArrowRight in a right-to-left page, and not ArrowUp and ArrowDown", () => {
      render(<div dir="rtl">{fruit()}</div>);
      const [apple, banana] = screen.getAllByRole("radio");
      fireEvent.keyDown(apple, { key: "ArrowLeft" });
      expect(banana).toHaveFocus();
      fireEvent.keyDown(banana, { key: "ArrowRight" });
      expect(apple).toHaveFocus();
      fireEvent.keyDown(apple, { key: "ArrowDown" });
      expect(banana).toHaveFocus();
    });

    it("leaves a key the consumer prevented, and a modified arrow, to whoever handles them", () => {
      const onValueChange = vi.fn();
      render(fruit({ onValueChange, onKeyDown: (e) => e.key === "ArrowDown" && e.preventDefault() }));
      const [apple] = screen.getAllByRole("radio");
      apple.focus();
      fireEvent.keyDown(apple, { key: "ArrowDown" });
      fireEvent.keyDown(apple, { key: "ArrowRight", shiftKey: true });
      fireEvent.keyDown(apple, { key: "ArrowRight", ctrlKey: true });
      expect(apple).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("Custom classes", () => {
    it("applies className to the radiogroup container", () => {
      render(
        <RadioGroup className="my-group">
          <RadioButton value="a" label="A" />
        </RadioGroup>
      );

      expect(screen.getByRole("radiogroup")).toHaveClass("my-group");
    });

    it("applies group classes.root to radiogroup", () => {
      render(
        <RadioGroup classes={{ root: "group-root" }}>
          <RadioButton value="a" label="A" />
        </RadioGroup>
      );

      expect(screen.getByRole("radiogroup")).toHaveClass("group-root");
    });

    it("applies classes.root to individual radio button labels", () => {
      render(
        <RadioGroup>
          <RadioButton value="a" label="A" classes={{ root: "radio-root" }} />
        </RadioGroup>
      );

      const root = document.querySelector(".radio-root");
      expect(root).toBeInTheDocument();
    });
  });
});

describe("RadioGroup loading", () => {
  // A loading group disabled its radios and painted exactly as a disabled one
  // does; its own `data-loading` styled nothing and each radio's
  // `data-[loading]:` variant waited for an attribute only the group carried.
  it("marks every radio data-loading, busies the group, and shows a spinner", () => {
    render(
      <RadioGroup loading label="Plan">
        <RadioButton value="a" label="A" />
        <RadioButton value="b" label="B" />
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup");
    expect(group).toHaveAttribute("aria-busy", "true");
    expect(group.querySelector('[role="status"]')).not.toBeNull();
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toBeDisabled();
      expect(radio.closest("label")).toHaveAttribute("data-loading", "true");
    }
  });
});

describe("RadioButton docs-page QA fixes", () => {
  const controlOf = (radio: HTMLElement) => radio.parentElement as HTMLElement;

  it("renders the group description as a block, so its bottom margin applies", () => {
    // Inline, `mb-3` did nothing and the description sat 3px above "Email".
    render(
      <RadioGroup label="Plan" description="Pick one">
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    expect(screen.getByText("Pick one").className.split(" ")).toEqual(
      expect.arrayContaining(["block", "mb-3"]),
    );
  });

  it("keeps each option's label to its content width, with a 44px row on touch", () => {
    render(
      <RadioGroup aria-label="Plan">
        <RadioButton value="pro" label="Pro" />
      </RadioGroup>,
    );
    const classes = screen.getByRole("radio").closest("label")!.className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["w-fit", "max-w-full", "pointer-coarse:py-3"]));
  });

  it("paints the default dot in currentColor, which the checked control sets to the on-accent token", () => {
    render(
      <RadioGroup aria-label="Plan" defaultValue="a">
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    const control = controlOf(screen.getByRole("radio"));
    const dot = control.querySelector("span") as HTMLElement;
    expect(dot.style.backgroundColor).toBe("currentcolor");
    expect(control.className).toContain("data-[state=checked]:text-cl-on-accent");
  });

  it("gives hover feedback only to an empty, neutral, enabled circle", () => {
    render(
      <>
        <RadioGroup aria-label="Idle" defaultValue="a">
          <RadioButton value="a" label="Checked" />
          <RadioButton value="b" label="Unchecked" />
          <RadioButton value="c" label="Disabled" disabled />
        </RadioGroup>
        <RadioGroup aria-label="Invalid" error>
          <RadioButton value="d" label="Errored" />
        </RadioGroup>
        <RadioGroup aria-label="Bare" unstyled>
          <RadioButton value="e" label="Unstyled" />
        </RadioGroup>
      </>,
    );
    const hover = "group-hover/radio:border-cl-border-input-hover";
    const cls = (name: string) => controlOf(screen.getByRole("radio", { name })).className;
    expect(cls("Unchecked")).toContain(hover);
    expect(screen.getByRole("radio", { name: "Unchecked" }).closest("label")!.className).toContain("group/radio");
    for (const name of ["Checked", "Disabled", "Errored", "Unstyled"]) {
      expect(cls(name)).not.toContain(hover);
    }
  });

  it("lets a consumer's checked-state control classes replace the accent fill", () => {
    render(
      <RadioGroup aria-label="Color" defaultValue="a">
        <RadioButton value="a" label="Green" classes={{ control: "data-[state=checked]:bg-green-600" }} />
      </RadioGroup>,
    );
    const classes = controlOf(screen.getByRole("radio")).className.split(" ");
    expect(classes).toContain("data-[state=checked]:bg-green-600");
    expect(classes).not.toContain("data-[state=checked]:bg-cl-accent");
  });

  it("fills a checked circle with the state colour in a valid or invalid group", () => {
    // Accent fill inside a success/error ring read as a muddy mixed colour.
    render(
      <RadioGroup aria-label="Plan" defaultValue="a" success>
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    const classes = controlOf(screen.getByRole("radio")).className.split(" ");
    expect(classes).toEqual(
      expect.arrayContaining([
        "data-[state=checked]:data-[valid]:bg-cl-success",
        "data-[state=checked]:data-[error]:bg-cl-error",
      ]),
    );
  });

  it("keeps a checked circle's border in the state colour, not the accent", () => {
    // `data-[state=checked]:border-cl-border-input-focus` sorts after
    // `data-[error]:border-cl-error` at equal specificity, so the border must be
    // restated under the checked variant or the ring stays blue around a red fill.
    render(
      <RadioGroup aria-label="Role" defaultValue="a" error>
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    const classes = controlOf(screen.getByRole("radio")).className.split(" ");
    expect(classes).toEqual(
      expect.arrayContaining([
        "data-[state=checked]:data-[error]:border-cl-error",
        "data-[state=checked]:data-[valid]:border-cl-success",
      ]),
    );
  });

  it("puts the loading spinner beside the group label, outside the options and the group's name", () => {
    render(
      <RadioGroup loading label="Plan">
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    const status = group.querySelector('[role="status"]') as HTMLElement;
    const label = document.getElementById(group.getAttribute("aria-labelledby")!)!;
    expect(label.contains(status)).toBe(false);
    expect(status.parentElement).toBe(label.parentElement);
    expect(status.closest("label")).toBeNull();
    const optionsRow = screen.getByRole("radio").closest("label")!.parentElement!;
    expect(optionsRow.contains(status)).toBe(false);
  });

  it("keeps the spinner in the options row when the group has no visible label", () => {
    render(
      <RadioGroup loading aria-label="Plan">
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    const optionsRow = screen.getByRole("radio").closest("label")!.parentElement!;
    expect(optionsRow.querySelector('[role="status"]')).not.toBeNull();
  });

  it("shows a progress cursor, not not-allowed, while loading", () => {
    render(
      <RadioGroup loading aria-label="Plan">
        <RadioButton value="a" label="A" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio").closest("label")!.style.cursor).toBe("progress");
  });
});

describe("RadioButton touch target without visible text", () => {
  const touchClasses = ["pointer-coarse:min-w-11", "pointer-coarse:min-h-11", "pointer-coarse:items-center", "pointer-coarse:justify-center"];

  it("makes a label-less radio at least 44x44 on touch, not only taller", () => {
    // `pointer-coarse:py-3` alone measured 14x38 for an xs radio on an iPhone:
    // under WCAG 2.5.8's 24px width and the library's 44px height.
    render(
      <RadioGroup aria-label="Size" size="xs" defaultValue="a">
        <RadioButton value="a" aria-label="Extra small" />
      </RadioGroup>,
    );
    const classes = screen.getByRole("radio").closest("label")!.className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(touchClasses));
  });

  it("leaves a labelled radio's row alone, and adds nothing when unstyled", () => {
    render(
      <>
        <RadioGroup aria-label="Plan">
          <RadioButton value="a" label="A" />
        </RadioGroup>
        <RadioGroup aria-label="Bare" unstyled>
          <RadioButton value="b" aria-label="B" />
        </RadioGroup>
      </>,
    );
    for (const radio of screen.getAllByRole("radio")) {
      const classes = radio.closest("label")!.className.split(" ");
      for (const c of touchClasses) expect(classes).not.toContain(c);
    }
  });

  it("lets a consumer's root classes win over the touch classes", () => {
    render(
      <RadioGroup aria-label="Size">
        <RadioButton value="a" aria-label="A" classes={{ root: "pointer-coarse:items-start" }} />
      </RadioGroup>,
    );
    const classes = screen.getByRole("radio").closest("label")!.className.split(" ");
    expect(classes).toContain("pointer-coarse:items-start");
    expect(classes).not.toContain("pointer-coarse:items-center");
  });
});
