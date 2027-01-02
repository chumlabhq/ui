import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazyLoaded } from "../../../test/lazyLoads.js";
import { TimePicker } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

describe("TimePicker: 'not a time' survives leaving an empty field", () => {
  it("typing 25:00 and pressing Tab keeps the message and the error state", async () => {
    const user = userEvent.setup();
    render(
      <>
        <TimePicker label="Start" />
        <button type="button">Next</button>
      </>,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("25:00");
    await user.tab();
    // The blur commit runs two frames later.
    await new Promise((r) => setTimeout(r, 50));
    expect(input).toHaveValue("");
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time.");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("Enter, then Tab away, does not clear the message Enter showed", async () => {
    const user = userEvent.setup();
    render(
      <>
        <TimePicker label="Start" />
        <button type="button">Next</button>
      </>,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("25:00{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time.");
    await user.tab();
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time.");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("picking a time ends the refusal, even the time already held", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" defaultValue="09:30" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}25:00{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await user.keyboard("{ArrowDown}");
    await user.click(await screen.findByRole("option", { name: "09:30" }));
    expect(screen.queryByText(/is not a time/)).toBeNull();
    expect(input).not.toHaveAttribute("aria-invalid");
  });
});

describe("TimePicker: the clock panel scrolls, not its surface", () => {
  it("leaves the surface unclipped so the panel's shadow and corners show", async () => {
    render(<TimePicker mode="clock" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    expect(dialog.style.overflowY).toBe("");
    const panel = dialog.firstElementChild as HTMLElement;
    expect(panel.style.overflowY).toBe("auto");
    expect(panel.style.maxHeight).toBe("inherit");
  });
});

describe("TimePicker: a clock a few px too tall stays anchored", () => {
  it("does not float over its field for a shortfall of a few px", async () => {
    // A portrait phone, the field centred: 301px either side, a 304px 12h clock.
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(664);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "dialog" ? 304 : 0;
    });
    const rect = (t: number, h: number) => ({ top: t, bottom: t + h, left: 0, right: 224, width: 224, height: h, x: 0, y: t, toJSON: () => ({}) });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return (this.querySelector(":scope > input[role='combobox']") ? rect(313, 38) : rect(0, 0)) as DOMRect;
    });
    render(<TimePicker mode="clock" format="12h" label="Start" defaultOpen />);
    await lazyLoaded();
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.firstElementChild).not.toBeNull());
    expect(dialog).not.toHaveAttribute("data-sheet");
  });
});
