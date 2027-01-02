import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazyLoaded } from "../../../test/lazyLoads.js";
import { TimePicker } from "../index.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

const openClock = async (ui: React.ReactElement) => {
  render(ui);
  await lazyLoaded();
  return screen.findByRole("dialog");
};

describe("TimePicker: a disabled field dims its label too", () => {
  it("marks the label data-disabled, which the default label class dims", () => {
    render(<TimePicker label="Check-in time" disabled defaultValue="09:30" />);
    const label = screen.getByText("Check-in time");
    expect(label).toHaveAttribute("data-disabled");
    expect(label.className).toContain("data-[disabled]:opacity-50");
  });

  it("leaves an enabled field's label alone", () => {
    render(<TimePicker label="Check-in time" />);
    expect(screen.getByText("Check-in time")).not.toHaveAttribute("data-disabled");
  });
});

describe("TimePicker: the clock's hours and minutes buttons say what they set", () => {
  it("names them with their digits and hours / minutes", async () => {
    await openClock(<TimePicker mode="clock" label="Start" defaultValue="08:05" defaultOpen />);
    expect(screen.getByRole("button", { name: "08 hours" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "05 minutes" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("TimePicker: the 24-hour hand does not strike out the inner label", () => {
  it("breaks around the inner ring when it points at an outer hour", async () => {
    const dialog = await openClock(<TimePicker mode="clock" label="Start" defaultValue="08:00" defaultOpen />);
    const lines = dialog.querySelectorAll("svg line");
    expect(lines).toHaveLength(2);
    // The gap holds the inner ring's radius (26 units from the centre).
    const radius = (el: Element, end: "1" | "2") =>
      Math.hypot(Number(el.getAttribute(`x${end}`)) - 50, Number(el.getAttribute(`y${end}`)) - 50);
    expect(radius(lines[0], "2")).toBeLessThan(26 - 4);
    expect(radius(lines[1], "1")).toBeGreaterThan(26 + 4);
    expect(radius(lines[1], "2")).toBeCloseTo(40);
  });

  it("is one line to an inner hour", async () => {
    const dialog = await openClock(<TimePicker mode="clock" label="Start" defaultValue="20:00" defaultOpen />);
    expect(dialog.querySelectorAll("svg line")).toHaveLength(1);
  });

  it("is one line on a 12-hour face, which has no inner ring", async () => {
    const dialog = await openClock(<TimePicker mode="clock" format="12h" label="Start" defaultValue="08:00 AM" defaultOpen />);
    expect(dialog.querySelectorAll("svg line")).toHaveLength(1);
  });
});

describe("TimePicker: the clock's buttons take the library's focus ring and touch size", () => {
  it("rings Cancel, OK, hours, minutes and AM/PM with the accent, not the browser outline", async () => {
    await openClock(<TimePicker mode="clock" format="12h" label="Start" defaultValue="08:00 AM" defaultOpen />);
    for (const name of ["Cancel", "OK", "08 hours", "00 minutes", "AM", "PM"]) {
      const cls = screen.getByRole("button", { name }).className;
      expect(cls, name).toContain("outline-none");
      expect(cls, name).toContain("focus-visible:ring-2");
      expect(cls, name).toContain("focus-visible:ring-cl-accent");
    }
    // OK's ring is offset from its own accent fill.
    expect(screen.getByRole("button", { name: "OK" }).className).toContain("focus-visible:ring-offset-2");
  });

  it("keeps the ring under a consumer's plain classes, as the demo's are", async () => {
    await openClock(
      <TimePicker
        mode="clock"
        format="12h"
        label="Start"
        defaultValue="08:00 AM"
        defaultOpen
        classes={{ periodTrigger: "px-2 py-1 text-xs text-cl-text-tertiary", cancelTrigger: "px-3 py-2 text-sm" }}
      />,
    );
    expect(screen.getByRole("button", { name: "AM" }).className).toContain("focus-visible:ring-2");
    expect(screen.getByRole("button", { name: "Cancel" }).className).toContain("focus-visible:ring-2");
  });

  it("gives AM/PM a 24px minimum height and Cancel/OK 44px on a touch screen", async () => {
    await openClock(<TimePicker mode="clock" format="12h" label="Start" defaultValue="08:00 AM" defaultOpen />);
    expect(screen.getByRole("button", { name: "AM" }).className).toContain("min-h-6");
    expect(screen.getByRole("button", { name: "Cancel" }).className).toContain("pointer-coarse:min-h-11");
    expect(screen.getByRole("button", { name: "OK" }).className).toContain("pointer-coarse:min-h-11");
  });
});

describe("TimePicker: reverted text says the time the field kept", () => {
  it("names the time still held, so the red border is not read as refusing it", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" defaultValue="09:07" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}25:00{Enter}");
    expect(input).toHaveValue("09:07");
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time. The time is still 09:07.");
  });
});

describe("TimePicker: the field's text is capped, and Escape drops what was typed", () => {
  it("caps the input at the length of the longest time, typed or pasted", () => {
    render(<TimePicker label="Start" />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    expect(input).toHaveAttribute("maxLength", "11");
    input.focus();
    input.setSelectionRange(0, 0);
    fireEvent.paste(input, { clipboardData: { getData: () => "a 99999999999999999999" } });
    expect(input.value.length).toBeLessThanOrEqual(11);
  });

  it("Escape puts typed text back to the committed time", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" defaultValue="09:07" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}1 999999");
    expect(input).toHaveValue("1 999999");
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("09:07");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("Escape ends an out-of-range refusal along with its text", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Pickup" minTime="09:00" maxTime="17:00" defaultValue="10:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}18:30{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("10:00");
    expect(input).not.toHaveAttribute("aria-invalid");
  });
});

describe("TimePicker: a paste keeps the time it starts with", () => {
  const paste = (text: string, format?: "12h" | "24h") => {
    const { unmount } = render(<TimePicker label="Start" format={format} />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    input.focus();
    input.setSelectionRange(0, 0);
    fireEvent.paste(input, { clipboardData: { getData: () => text } });
    const value = input.value;
    unmount();
    return value;
  };

  it("drops the trailing words rather than cutting them into a stray period", () => {
    expect(paste("09:30 extra junk text that is long", "24h")).toBe("09:30");
  });

  it("keeps a period that is a word of its own", () => {
    expect(paste("4:45 p.m. on Friday", "12h")).toBe("4:45 pm");
    expect(paste("930a", "12h")).toBe("930a");
    expect(paste("9:30 apple", "12h")).toBe("9:30");
  });

  it("filters text that does not start with a time, then cuts it", () => {
    expect(paste("at 9:30", "24h")).toBe("a 9:30");
  });
});
