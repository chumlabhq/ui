import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimePicker } from "../index.js";
import { parseTimeInput } from "../utils.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(() => vi.restoreAllMocks());

describe("TimePicker: a 24-hour field reads an AM/PM marker instead of dropping it", () => {
  it("parses a period into the 24-hour time it names", () => {
    expect(parseTimeInput("4:45 p.m.", "24h")).toEqual({ hours: 16, minutes: 45 });
    expect(parseTimeInput("2pm", "24h")).toEqual({ hours: 14, minutes: 0 });
    expect(parseTimeInput("11:30 PM", "24h")).toEqual({ hours: 23, minutes: 30 });
    expect(parseTimeInput("12 PM", "24h")).toEqual({ hours: 12, minutes: 0 });
    expect(parseTimeInput("12:15 am", "24h")).toEqual({ hours: 0, minutes: 15 });
    expect(parseTimeInput("9:30 a", "24h")).toEqual({ hours: 9, minutes: 30 });
    expect(parseTimeInput("14:30 PM", "24h")).toEqual({ hours: 14, minutes: 30 });
  });

  it("refuses a period that contradicts the hour", () => {
    expect(parseTimeInput("14:30 AM", "24h")).toBeNull();
    expect(parseTimeInput("0:30 PM", "24h")).toBeNull();
  });

  it("leaves plain 24-hour input as it was", () => {
    expect(parseTimeInput("04:45", "24h")).toEqual({ hours: 4, minutes: 45 });
    expect(parseTimeInput("1430", "24h")).toEqual({ hours: 14, minutes: 30 });
  });

  it("commits a pasted \u201c4:45 p.m.\u201d as 16:45, not 04:45", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="Start" onValueChange={onChange} />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.click(input);
    fireEvent.paste(input, { clipboardData: { getData: () => "4:45 p.m." } });
    expect(input).toHaveValue("4:45 pm");
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("16:45");
    expect(onChange).toHaveBeenLastCalledWith("16:45", expect.anything());
  });

  it("says so when typed text has a contradicting period, and keeps the time", async () => {
    const user = userEvent.setup();
    render(<TimePicker label="Start" defaultValue="09:07" />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}14:30 AM{Enter}");
    expect(input).toHaveValue("09:07");
    expect(screen.getByRole("alert")).toHaveTextContent("is not a time");
  });
});
