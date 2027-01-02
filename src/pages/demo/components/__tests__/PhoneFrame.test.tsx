import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { PhoneFrame } from "../PhoneFrame.js";

/** The lazy iframe left an empty bordered box until it loaded. */
describe("PhoneFrame", () => {
  it("says what is loading until the iframe loads, then gets out of the way", () => {
    const { container } = render(<PhoneFrame route="/preview/Stepper/basic" lookFor="The steps wrap." />);
    const placeholder = () => container.querySelector("[data-phone-frame-placeholder]");
    expect(placeholder()?.textContent).toBe("Loading phone preview…");
    fireEvent.load(container.querySelector("iframe")!);
    expect(placeholder()).toBeNull();
  });
});
