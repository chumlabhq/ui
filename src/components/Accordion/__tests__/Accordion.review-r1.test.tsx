import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const items = (values: string[]) =>
  values.map((v) => (
    <AccordionItem key={v} value={v}>
      <AccordionTrigger>{`Item ${v}`}</AccordionTrigger>
      <AccordionContent>{`Content ${v}`}</AccordionContent>
    </AccordionItem>
  ));

const trigger = (v: string) => screen.getByRole("button", { name: `Item ${v}` });

// Opening a sibling in single mode closes the open item. The guard used to be
// asked only when the clicked item was the one collapsing, so a click on a
// sibling discarded the guarded item without asking.
describe("preventClose in single mode guards the item a sibling would close", () => {
  it("asks the guard about the open item and keeps it open when it refuses", async () => {
    const user = userEvent.setup();
    const preventClose = vi.fn(() => true);
    render(
      <Accordion selectionMode="single" collapsible defaultValue="a" preventClose={preventClose}>
        {items(["a", "b"])}
      </Accordion>,
    );
    await user.click(trigger("b"));
    expect(preventClose).toHaveBeenCalledWith("a");
    expect(trigger("a")).toHaveAttribute("aria-expanded", "true");
    expect(trigger("b")).toHaveAttribute("aria-expanded", "false");
  });

  it("switches when the guard allows it, and does not ask when nothing is open", async () => {
    const user = userEvent.setup();
    const preventClose = vi.fn(() => false);
    render(
      <Accordion selectionMode="single" collapsible preventClose={preventClose}>
        {items(["a", "b"])}
      </Accordion>,
    );
    await user.click(trigger("a"));
    expect(preventClose).not.toHaveBeenCalled();
    await user.click(trigger("b"));
    expect(preventClose).toHaveBeenCalledWith("a");
    expect(trigger("a")).toHaveAttribute("aria-expanded", "false");
    expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
  });

  it("waits for an async guard and marks the guarded item pending", async () => {
    const user = userEvent.setup();
    let resolve!: (v: boolean) => void;
    const preventClose = vi.fn(() => new Promise<boolean>((r) => { resolve = r; }));
    const { container } = render(
      <Accordion selectionMode="single" collapsible defaultValue="a" preventClose={preventClose}>
        {items(["a", "b"])}
      </Accordion>,
    );
    await user.click(trigger("b"));
    expect(container.querySelector('[data-value="a"]')).toHaveAttribute("data-pending", "true");
    expect(trigger("a")).toHaveAttribute("aria-expanded", "true");
    await act(async () => resolve(false));
    expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
  });

  it("does not guard opening in multiple mode, where nothing closes", async () => {
    const user = userEvent.setup();
    const preventClose = vi.fn(() => true);
    render(
      <Accordion selectionMode="multiple" defaultValue={["a"]} preventClose={preventClose}>
        {items(["a", "b"])}
      </Accordion>,
    );
    await user.click(trigger("b"));
    expect(preventClose).not.toHaveBeenCalled();
    expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
  });
});

describe("a trigger that cannot act is aria-disabled", () => {
  it("marks the open item of a non-collapsible single accordion, and only it", async () => {
    const user = userEvent.setup();
    render(
      <Accordion selectionMode="single" defaultValue="a">
        {items(["a", "b"])}
      </Accordion>,
    );
    expect(trigger("a")).toHaveAttribute("aria-disabled", "true");
    expect(trigger("b")).not.toHaveAttribute("aria-disabled");
    await user.click(trigger("b"));
    expect(trigger("a")).not.toHaveAttribute("aria-disabled");
    expect(trigger("b")).toHaveAttribute("aria-disabled", "true");
    // Still focusable: aria-disabled, not disabled.
    expect(trigger("b")).not.toBeDisabled();
  });

  it("leaves a collapsible single accordion alone", () => {
    render(
      <Accordion selectionMode="single" collapsible defaultValue="a">
        {items(["a", "b"])}
      </Accordion>,
    );
    expect(trigger("a")).not.toHaveAttribute("aria-disabled");
  });

  it("marks the closed items while maxExpanded are open", async () => {
    const user = userEvent.setup();
    render(
      <Accordion selectionMode="multiple" maxExpanded={2}>
        {items(["a", "b", "c"])}
      </Accordion>,
    );
    await user.click(trigger("a"));
    expect(trigger("c")).not.toHaveAttribute("aria-disabled");
    await user.click(trigger("b"));
    expect(trigger("c")).toHaveAttribute("aria-disabled", "true");
    expect(trigger("a")).not.toHaveAttribute("aria-disabled");
    await user.click(trigger("a"));
    expect(trigger("c")).not.toHaveAttribute("aria-disabled");
  });

  it("does not add aria-disabled to an item that is already disabled", () => {
    render(
      <Accordion selectionMode="single" defaultValue="a" disabled>
        {items(["a"])}
      </Accordion>,
    );
    expect(trigger("a")).toBeDisabled();
    expect(trigger("a")).not.toHaveAttribute("aria-disabled");
  });
});

describe("rightSlot sits before the indicator, as documented", () => {
  it("renders the slot between the label and the icon", () => {
    render(
      <Accordion selectionMode="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger rightSlot={<span data-testid="slot">New</span>}>Label</AccordionTrigger>
          <AccordionContent>Body</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const button = screen.getByRole("button");
    const children = Array.from(button.children);
    const slotIndex = children.findIndex((c) => c.contains(screen.getByTestId("slot")));
    const iconIndex = children.findIndex((c) => c.querySelector("svg") && !c.contains(screen.getByTestId("slot")));
    expect(slotIndex).toBeGreaterThan(-1);
    expect(iconIndex).toBe(children.length - 1);
    expect(slotIndex).toBeLessThan(iconIndex);
  });
});

describe("the focus ring survives the clipping variants", () => {
  it.each(["bordered", "separated"] as const)("%s insets the ring", (variant) => {
    render(
      <Accordion selectionMode="single" collapsible variant={variant}>
        {items(["a"])}
      </Accordion>,
    );
    const cls = trigger("a").className.split(/\s+/);
    expect(cls).toContain("focus-visible:ring-inset");
    expect(cls).toContain("focus-visible:ring-offset-0");
    expect(cls).not.toContain("focus-visible:ring-offset-2");
  });

  it("default keeps the outset ring", () => {
    render(<Accordion selectionMode="single" collapsible>{items(["a"])}</Accordion>);
    expect(trigger("a").className.split(/\s+/)).not.toContain("focus-visible:ring-inset");
  });
});

describe("expandOnPrint mounts panels nobody opened", () => {
  it("renders every panel's content so print CSS has something to reveal", () => {
    render(
      <Accordion selectionMode="single" collapsible expandOnPrint>
        {items(["a", "b"])}
      </Accordion>,
    );
    expect(screen.getByText("Content a")).toBeInTheDocument();
    expect(screen.getByText("Content b")).toBeInTheDocument();
    // Hidden on screen all the same.
    expect(screen.getByText("Content a").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps keepMounted={false} as an explicit opt-out, and the default without expandOnPrint", () => {
    render(
      <>
        <Accordion selectionMode="single" collapsible expandOnPrint>
          <AccordionItem value="x">
            <AccordionTrigger>X</AccordionTrigger>
            <AccordionContent keepMounted={false}>Unmounted X</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Accordion selectionMode="single" collapsible>
          {items(["y"])}
        </Accordion>
      </>,
    );
    expect(screen.queryByText("Unmounted X")).toBeNull();
    expect(screen.queryByText("Content y")).toBeNull();
  });
});

describe("a closed panel that never opened plays no animation", () => {
  it("has no animation and zero height until it first opens", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion selectionMode="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>Item a</AccordionTrigger>
          <AccordionContent keepMounted>Content a</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const panel = container.querySelector<HTMLElement>('[id$="-content-a"]')!;
    expect(panel.style.animationName).toBe("");
    expect(panel.style.height).toBe("0px");
    await user.click(trigger("a"));
    expect(panel.style.animationName).toBe("cl-accordion-down");
    await user.click(trigger("a"));
    expect(panel.style.animationName).toBe("cl-accordion-up");
  });
});

describe("an open panel re-measures when its content reflows", () => {
  type Callback = () => void;
  const observers: { cb: Callback; targets: Element[]; disconnected: boolean }[] = [];
  const Original = globalThis.ResizeObserver;

  beforeEach(() => {
    observers.length = 0;
    globalThis.ResizeObserver = class {
      private entry: { cb: Callback; targets: Element[]; disconnected: boolean };
      constructor(cb: Callback) {
        this.entry = { cb, targets: [], disconnected: false };
        observers.push(this.entry);
      }
      observe(el: Element) { this.entry.targets.push(el); }
      unobserve() {}
      disconnect() { this.entry.disconnected = true; }
    } as unknown as typeof ResizeObserver;
  });
  afterEach(() => { globalThis.ResizeObserver = Original; });

  it("writes the new height to --cl-accordion-content-height while open, and stops when closed", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion selectionMode="single" collapsible>
        {items(["a"])}
      </Accordion>,
    );
    await user.click(trigger("a"));
    const panel = container.querySelector<HTMLElement>('[id$="-content-a"]')!;
    const body = panel.firstElementChild!.firstElementChild as HTMLElement;
    const live = observers.filter((o) => !o.disconnected && o.targets.includes(body));
    expect(live).toHaveLength(1);

    vi.spyOn(body, "getBoundingClientRect").mockReturnValue({ height: 112 } as DOMRect);
    act(() => live[0].cb());
    expect(panel.style.getPropertyValue("--cl-accordion-content-height")).toBe("112px");

    await user.click(trigger("a"));
    expect(live[0].disconnected).toBe(true);
  });

  // The docs' custom-animation recipe animates the inner element's own height.
  // Measuring that element wrote a mid-animation height into the variable, and
  // the panel then reopened to 0.016px with its content invisible.
  it("measures natural height, not the frame a consumer's animation on the inner element is on", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion selectionMode="single" collapsible classes={{ content: "my-panel" }}>
        {items(["a"])}
      </Accordion>,
    );
    await user.click(trigger("a"));
    const panel = container.querySelector<HTMLElement>('[id$="-content-a"]')!;
    const inner = panel.firstElementChild as HTMLElement;
    const body = inner.firstElementChild as HTMLElement;
    inner.style.padding = "16px 0";

    // Mid-close: the consumer's keyframes have squeezed the inner element.
    vi.spyOn(inner, "getBoundingClientRect").mockReturnValue({ height: 0.015625 } as DOMRect);
    vi.spyOn(body, "getBoundingClientRect").mockReturnValue({ height: 20 } as DOMRect);
    for (const o of observers.filter((x) => !x.disconnected)) act(() => o.cb());
    expect(panel.style.getPropertyValue("--cl-accordion-content-height")).toBe("52px");

    // And the open-time measurement, which runs on reopen, reads the same way.
    await user.click(trigger("a"));
    await user.click(trigger("a"));
    expect(panel.style.getPropertyValue("--cl-accordion-content-height")).toBe("52px");
  });
});

// With the live region as the root's last child, the last item was no longer
// `:last-child`, so `last:border-b-0` missed and it drew a divider under itself.
describe("the announceExpanded live region does not displace the last item", () => {
  it("keeps the last item as the root's last child", () => {
    const { container } = render(
      <Accordion selectionMode="multiple" announceExpanded>
        {items(["a", "b"])}
      </Accordion>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.querySelector('[role="status"]')).not.toBeNull();
    expect(root.lastElementChild).toHaveAttribute("data-value", "b");
  });
});
