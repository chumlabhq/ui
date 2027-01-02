import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useTuckOnScrollDown } from "../useTuckOnScrollDown.js";

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  window.dispatchEvent(new Event("scroll"));
}

/** The docs' floating Menu pill sat on the text being read at every scroll position. */
describe("useTuckOnScrollDown", () => {
  it("tucks after a run of scrolling down, and comes back after a run up", () => {
    scrollTo(0);
    const { result } = renderHook(() => useTuckOnScrollDown());
    expect(result.current).toBe(false);
    act(() => {
      for (let y = 100; y <= 400; y += 50) scrollTo(y);
    });
    expect(result.current).toBe(true);
    // A small jiggle back does not bring it out.
    act(() => scrollTo(390));
    expect(result.current).toBe(true);
    act(() => scrollTo(350));
    expect(result.current).toBe(false);
  });

  it("is always out near the top of the page", () => {
    scrollTo(600);
    const { result } = renderHook(() => useTuckOnScrollDown());
    act(() => scrollTo(700));
    expect(result.current).toBe(true);
    act(() => scrollTo(40));
    expect(result.current).toBe(false);
  });
});
