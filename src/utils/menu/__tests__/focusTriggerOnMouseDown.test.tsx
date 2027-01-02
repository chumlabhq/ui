import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { focusTriggerOnMouseDown } from "../focusTriggerOnMouseDown.js";
import { returnFocusAfterOutsidePress } from "../../isBrowser.js";

/**
 * Both helpers focus a trigger from script after a mouse press. Chromium and
 * WebKit treat a scripted focus as a keyboard one and draw the focus ring, so
 * every click or tap that opened or dismissed a menu left the keyboard ring on
 * its trigger. `focusVisible: false` says the focus came from a pointer.
 */
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("focusTriggerOnMouseDown", () => {
  it("focuses the trigger without the keyboard ring or a scroll", () => {
    const { getByRole } = render(<button onMouseDown={focusTriggerOnMouseDown}>open</button>);
    const trigger = getByRole("button");
    const focus = vi.spyOn(trigger, "focus");
    fireEvent.mouseDown(trigger, { button: 0 });
    expect(focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: false });
  });
});

describe("returnFocusAfterOutsidePress", () => {
  it("returns focus without the keyboard ring or a scroll", () => {
    vi.useFakeTimers();
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.scrollIntoView = () => {};
    const focus = vi.spyOn(trigger, "focus");
    const event = new MouseEvent("mousedown");
    Object.defineProperty(event, "target", { value: document.body });
    returnFocusAfterOutsidePress(trigger, event);
    vi.runAllTimers();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: false });
  });
});
