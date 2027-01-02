import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazyLoaded } from "../../../test/lazyLoads.js";
import { TimePicker } from "../index.js";
import { ClockFace } from "../ClockFace.js";
import type { ClockFaceClasses } from "../utils/types.js";
import { getDefaultTimeValue } from "../utils.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

/** The listbox the field controls, not any other open one on the page. */
const listOf = (input: HTMLElement) => document.getElementById(input.getAttribute("aria-controls") ?? "")!;
const optionsOf = (input: HTMLElement) => Array.from(listOf(input).querySelectorAll("[role='option']"));

describe("TimePicker: a keyboard reaches the clock", () => {
  it("Tab from the field moves into the open clock instead of closing it", async () => {
    const user = userEvent.setup();
    render(<TimePicker mode="clock" label="Start" defaultValue="10:00" />);
    await lazyLoaded();
    const input = screen.getByRole("combobox");
    input.focus();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    // ArrowDown keeps focus in the field, so typing still works.
    expect(input).toHaveFocus();

    await user.keyboard("{Tab}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveFocus();
  });

  it("Escape inside the clock closes it and gives focus back to the field", async () => {
    const user = userEvent.setup();
    render(<TimePicker mode="clock" label="Start" defaultValue="10:00" />);
    await lazyLoaded();
    const input = screen.getByRole("combobox");
    input.focus();
    await user.keyboard("{ArrowDown}");
    await screen.findByRole("dialog");
    await user.keyboard("{Tab}{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });

  it("commits from the keyboard alone: dial arrows, Enter to minutes, Enter to confirm", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TimePicker mode="clock" label="Start" defaultValue="10:00" onValueChange={onValueChange} />);
    await lazyLoaded();
    const input = screen.getByRole("combobox");
    input.focus();
    await user.keyboard("{ArrowDown}");
    await screen.findByRole("dialog");
    await user.keyboard("{Tab}{ArrowRight}{Enter}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-label", "Select minutes");
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("11:15", expect.objectContaining({ hours: 11, minutes: 15 }));
    expect(input).toHaveFocus();
  });
});

describe("TimePicker: onBlur after a mouse click into the field", () => {
  it("fires onBlur and commits typed text when a mouse user leaves the field", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    const onValueChange = vi.fn();
    render(
      <>
        <TimePicker label="Reminder" onBlur={onBlur} onValueChange={onValueChange} />
        <button type="button">elsewhere</button>
      </>,
    );
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("930");
    await user.click(screen.getByRole("button", { name: "elsewhere" }));
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(1));
    expect(onValueChange).toHaveBeenCalledWith("09:30", expect.anything());
  });

  it("fires onBlur after the clear button was clicked", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    render(
      <>
        <TimePicker label="Reminder" defaultValue="10:00" onBlur={onBlur} />
        <button type="button">elsewhere</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Clear time" }));
    await user.click(screen.getByRole("button", { name: "elsewhere" }));
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(1));
  });
});

describe("TimePicker: opening with a value shows the whole list", () => {
  it("lists every time with the committed one selected, and filters only after an edit", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Alarm" defaultValue="14:30" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    const options = optionsOf(input);
    expect(options).toHaveLength(96);
    expect(listOf(input).querySelector("[aria-selected='true']")).toHaveAttribute("aria-label", "14:30");

    await user.keyboard("{Backspace}");
    expect(optionsOf(input).length).toBeLessThan(96);
  });

  it("ArrowDown on a closed field with a value highlights that value", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Alarm" defaultValue="14:30" />);
    const input = screen.getByRole("combobox");
    input.focus();
    await user.keyboard("{ArrowDown}");
    const active = document.getElementById(input.getAttribute("aria-activedescendant")!);
    expect(active).toHaveAttribute("aria-label", "14:30");
  });

  it("reopens with the whole list after an out-of-range time was refused", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Pickup" minTime="09:00" maxTime="17:00" defaultValue="10:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}18:30{Enter}");
    await user.click(input);
    expect(optionsOf(input)).toHaveLength(33);
  });
});

describe("TimePicker: the list offers what the parser will commit", () => {
  it.each([
    ["2p", "02:00 PM"],
    ["930a", "09:30 AM"],
    ["14", "02:00 PM"],
    ["1:5", "01:05 AM"],
    ["0", "12:00 AM"],
  ])("typing %s lists %s first", async (typed, first) => {
    const user = userEvent.setup();
    render(<TimePicker label="Meeting" format="12h" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard(typed);
    expect(optionsOf(input)[0]).toHaveAttribute("aria-label", first);
    expect(screen.queryByText("No matching times")).not.toBeInTheDocument();
  });
});

describe("TimePicker: typed text is never silently coerced", () => {
  it("says so when Enter reverts text that is not a time", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" defaultValue="13:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}25:00{Enter}");
    expect(input).toHaveValue("13:00");
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c25:00\u201d is not a time.");
    expect(input.getAttribute("aria-describedby")).toContain(screen.getByRole("alert").id);
    await user.keyboard("1");
    expect(screen.getByRole("alert")).toHaveTextContent("");
  });

  it("names the range when a typed time is refused", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Pickup" minTime="09:00" maxTime="17:00" defaultValue="10:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}18:30{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a time between 09:00 and 17:00.");
  });

  it("pastes into the selection rather than over the whole field", () => {
    const onValueChange = vi.fn();
    render(<TimePicker label="Meeting" format="12h" defaultValue="04:45 PM" onValueChange={onValueChange} />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    input.focus();
    input.setSelectionRange(0, 2);
    fireEvent.paste(input, { clipboardData: { getData: () => "11" } });
    expect(input).toHaveValue("11:45 PM");
  });
});

describe("TimePicker: loading", () => {
  it("is read-only and shows a spinner: the keyboard cannot open the list or commit", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<TimePicker label="Appointment" loading onValueChange={onValueChange} />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("readonly");
    expect(container.querySelector("[data-loading-indicator]")).not.toBeNull();
    input.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(input);
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});

describe("TimePicker: right-to-left", () => {
  it("keeps the time itself left to right, in the field and in each option", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Pickup" format="12h" />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("dir", "ltr");
    await user.click(input);
    const first = optionsOf(input)[0];
    expect(first.querySelector("bdi")).toHaveAttribute("dir", "ltr");
    expect(first.querySelector("bdi")).toHaveTextContent("12:00 AM");
  });
});

describe("ClockFace: moving from hours to minutes, and its defaults", () => {
  const blank = {} as Required<ClockFaceClasses>;
  const props = {
    format: "24h" as const,
    minuteStep: 15,
    onValueChange: vi.fn(),
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    classes: blank,
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  it("a pointer that picks an hour moves on to the minutes when it lifts", () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const had = { set: proto.setPointerCapture, release: proto.releasePointerCapture };
    proto.setPointerCapture = () => {};
    proto.releasePointerCapture = () => {};
    try {
      render(<ClockFace {...props} value={{ hours: 10, minutes: 0 }} />);
      const slider = screen.getByRole("slider");
      fireEvent.pointerDown(slider, { button: 0, pointerId: 1, clientX: 10, clientY: 0 });
      expect(slider).toHaveAttribute("aria-label", "Select hours");
      fireEvent.pointerUp(slider, { pointerId: 1 });
      expect(slider).toHaveAttribute("aria-label", "Select minutes");
    } finally {
      proto.setPointerCapture = had.set;
      proto.releasePointerCapture = had.release;
    }
  });

  it("Enter on the dial moves from hours to minutes, then confirms", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ClockFace {...props} value={{ hours: 10, minutes: 0 }} onConfirm={onConfirm} />);
    const slider = screen.getByRole("slider");
    slider.focus();
    await user.keyboard("{Enter}");
    expect(slider).toHaveAttribute("aria-label", "Select minutes");
    await user.keyboard("{Enter}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("a 12-hour clock's hours slider starts at 1", () => {
    render(<ClockFace {...props} format="12h" value={{ hours: 10, minutes: 0, period: "AM" }} />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemin", "1");
  });

  it("with no value previews now snapped to the step, inside the range", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 5, 10, 7));
    expect(getDefaultTimeValue("24h", 15)).toEqual({ hours: 10, minutes: 0 });
    expect(getDefaultTimeValue("24h", 5)).toEqual({ hours: 10, minutes: 5 });
    expect(getDefaultTimeValue("24h")).toEqual({ hours: 10, minutes: 7 });
    vi.setSystemTime(new Date(2026, 0, 5, 1, 47));
    expect(getDefaultTimeValue("24h", 15, "09:00", "17:00")).toEqual({ hours: 9, minutes: 0 });
    vi.setSystemTime(new Date(2026, 0, 5, 22, 0));
    expect(getDefaultTimeValue("12h", 15, "09:00", "17:00")).toEqual({ hours: 5, minutes: 0, period: "PM" });

    vi.setSystemTime(new Date(2026, 0, 5, 1, 47));
    render(<ClockFace {...props} value={null} minTime="09:00" maxTime="17:00" />);
    expect(screen.getByRole("button", { name: "OK" })).not.toBeDisabled();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "9");
  });
});
