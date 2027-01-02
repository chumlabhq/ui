import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazyLoaded } from "../../../test/lazyLoads.js";
import { TimePicker } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

describe("TimePicker: both refusals are an error state", () => {
  it("text that is not a time marks the field invalid, as an out-of-range time does", async () => {
    const user = userEvent.setup();
    const { container } = render(<TimePicker label="Start" defaultValue="13:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}25:00{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.parentElement).toHaveAttribute("data-error");
    expect(container.firstElementChild).toHaveAttribute("data-error");

    // Typing again ends the refusal, and the error state with it.
    await user.keyboard("1");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input.parentElement).not.toHaveAttribute("data-error");
  });
});

describe("TimePicker: paste", () => {
  it("leaves the caret after the pasted text, not at the end of the field", () => {
    render(<TimePicker label="Meeting" format="12h" defaultValue="04:45 PM" />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    input.focus();
    input.setSelectionRange(0, 2);
    fireEvent.paste(input, { clipboardData: { getData: () => "11" } });
    expect(input).toHaveValue("11:45 PM");
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(2);
  });
});

describe("TimePicker: a press on the trigger keeps focus", () => {
  it("does not blur the input when the chevron is pressed", () => {
    render(<TimePicker label="Start" />);
    const input = screen.getByRole("combobox");
    const chevron = input.parentElement!.querySelector("svg")!;
    // `fireEvent` returns false when the default — moving focus — was prevented.
    expect(fireEvent.mouseDown(chevron)).toBe(false);
    expect(fireEvent.mouseDown(input)).toBe(true);
  });

  it("closing the list with a second chevron click leaves focus in the input", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" />);
    const input = screen.getByRole("combobox");
    const chevron = input.parentElement!.querySelector("svg")!;
    await user.click(chevron);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveFocus();
    await user.click(chevron);
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveFocus();
  });
});

describe("TimePicker: a clock too tall for either side of the field", () => {
  function layout({ viewport, natural, top }: { viewport: number; natural: number; top: number }) {
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(viewport);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "dialog" ? natural : 0;
    });
    const rect = (t: number, h: number) => ({ top: t, bottom: t + h, left: 0, right: 224, width: 224, height: h, x: 0, y: t, toJSON: () => ({}) });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return (this.querySelector(":scope > input[role='combobox']") ? rect(top, 38) : rect(0, 0)) as DOMRect;
    });
  }

  it("is laid over the viewport rather than capped to the larger side", async () => {
    // A landscape phone: 342px tall, the field mid-screen, 150px either side.
    layout({ viewport: 342, natural: 360, top: 152 });
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveAttribute("data-sheet"));
    expect(dialog.style.top).toBe("8px");
    expect(dialog.style.maxHeight).toBe("326px");
  });

  it("is centred when it fits the viewport", async () => {
    // A quarter or more of the clock would be cut off either side of the field.
    layout({ viewport: 500, natural: 306, top: 231 });
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveAttribute("data-sheet"));
    expect(dialog.style.top).toBe("97px");
  });

  it("stays anchored to the field where one side holds it", async () => {
    layout({ viewport: 900, natural: 362, top: 100 });
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    expect(dialog).not.toHaveAttribute("data-sheet");
    expect(dialog.style.maxHeight).not.toBe("884px");
  });
});
