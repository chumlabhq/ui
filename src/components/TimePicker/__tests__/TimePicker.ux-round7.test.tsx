import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimePicker } from "../index.js";
import { parseTimeInput } from "../utils.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

describe("TimePicker: a 12-hour field refuses a contradicting AM/PM marker, as a 24-hour one does", () => {
  it("refuses an hour past 12 with AM, and hour 0 with PM", () => {
    expect(parseTimeInput("14:30 AM", "12h")).toBeNull();
    expect(parseTimeInput("0:30 PM", "12h")).toBeNull();
    expect(parseTimeInput("0 pm", "12h")).toBeNull();
  });

  it("still reads the marker when it agrees, and fills it in when it is missing", () => {
    expect(parseTimeInput("14:30 PM", "12h")).toEqual({ hours: 2, minutes: 30, period: "PM" });
    expect(parseTimeInput("0:30 AM", "12h")).toEqual({ hours: 12, minutes: 30, period: "AM" });
    expect(parseTimeInput("14:30", "12h")).toEqual({ hours: 2, minutes: 30, period: "PM" });
    expect(parseTimeInput("0:30", "12h")).toEqual({ hours: 12, minutes: 30, period: "AM" });
    expect(parseTimeInput("12 AM", "12h")).toEqual({ hours: 12, minutes: 0, period: "AM" });
  });

  it("says so and keeps the time, instead of committing a time 12 hours off", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="Pickup" format="12h" defaultValue="09:00 AM" onValueChange={onChange} />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}14:30 AM{Enter}");
    expect(input).toHaveValue("09:00 AM");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("\u201c14:30 AM\u201d is not a time. The time is still 09:00 AM.");
  });
});

describe("TimePicker: the field's own English messages keep their word order in RTL", () => {
  // A bare <bdi> isolates the sentence and takes its direction from its first
  // letter ("is", "Choose"): LTR, without the component writing a direction.
  it("renders the not-a-time message as an isolated run, so a leading quote and digits stay put", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <TimePicker label="Start" defaultValue="17:00" />
      </div>
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}0 pm{Enter}");
    const run = screen.getByRole("alert").querySelector("bdi");
    expect(run).not.toBeNull();
    expect(run).not.toHaveAttribute("dir");
    expect(run).toHaveTextContent("\u201c0 pm\u201d is not a time. The time is still 17:00.");
  });

  it("renders the out-of-range message as an isolated run too", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" minTime="09:00" maxTime="17:00" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("20:00{Enter}");
    const run = screen.getByRole("alert").querySelector("bdi");
    expect(run).toHaveTextContent("Choose a time between 09:00 and 17:00.");
  });

  it("leaves the consumer's own errorMessage alone", () => {
    render(<TimePicker label="Start" error errorMessage="Required" />);
    expect(screen.getByRole("alert").querySelector("bdi")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
  });
});
