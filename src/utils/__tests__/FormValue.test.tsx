import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { FormValue } from "../FormValue.js";

function Field() {
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <form>
      <button type="button" ref={trigger}>
        Trigger
      </button>
      <FormValue entries={[["terms", ""]]} required missing focusTarget={trigger} />
    </form>
  );
}

describe("FormValue", () => {
  afterEach(() => vi.useRealTimers());

  it("sends focus on to the target with focusVisible, so a blocked mouse submit still paints the ring", () => {
    vi.useFakeTimers();
    const { container, getByRole } = render(<Field />);
    const trigger = getByRole("button", { name: "Trigger" });
    const focus = vi.spyOn(trigger, "focus");
    const hidden = container.querySelector<HTMLInputElement>('input[name="terms"]')!;

    act(() => hidden.focus());
    act(() => vi.runAllTimers());

    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: true }));
  });
});
