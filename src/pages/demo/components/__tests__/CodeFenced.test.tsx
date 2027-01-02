import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { CodeFenced } from "../primitives.js";

/**
 * The copy button's "Copied" state ran on one un-cleared timeout per click:
 * a second click 1000ms after the first was reset by the first click's timer
 * 500ms later, and an unmount inside the 1500ms set state on a dead component.
 * A rejected clipboard write said nothing at all.
 */
describe("CodeFenced copy button", () => {
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const click = async () => {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Cop/ }));
    });
  };

  it("keeps 'Copied' for 1500ms from the latest click, not the first", async () => {
    render(<CodeFenced code="const a = 1;" />);
    await click();
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1000));
    await click();
    act(() => void vi.advanceTimersByTime(700));
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(900));
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy();
  });

  it("clears its timer on unmount", async () => {
    const clear = vi.spyOn(window, "clearTimeout");
    const { unmount } = render(<CodeFenced code="x" />);
    await click();
    const before = clear.mock.calls.length;
    unmount();
    expect(clear.mock.calls.length).toBeGreaterThan(before);
    clear.mockRestore();
  });

  it("says so when the clipboard write is refused, and announces both outcomes", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    render(<CodeFenced code="x" />);
    await click();
    expect(screen.getByRole("button", { name: "Copy failed" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Copy failed");
    act(() => void vi.advanceTimersByTime(1500));
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy();
    await click();
    expect(screen.getByRole("status").textContent).toBe("Copied");
  });
});
