import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider as ReduxProvider } from "react-redux";
import { BuyMeCoffeeProvider } from "../../components/BuyMeCoffee.js";
import { useBuyMeCoffee } from "../../components/useBuyMeCoffee.js";
import { store } from "../../redux/store/store.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(true));

function Opener() {
  const { open } = useBuyMeCoffee();
  return (
    <button type="button" onClick={open}>
      Support
    </button>
  );
}

function openSupport() {
  render(
    <ReduxProvider store={store}>
      <BuyMeCoffeeProvider>
        <Opener />
      </BuyMeCoffeeProvider>
    </ReduxProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Support" }));
  return screen.getByRole("dialog", { name: "Keep open source caffeinated." });
}

describe("BuyMeCoffee support dialog", () => {
  it("scrims the page with the base colour at 80%, not unstyled Modal's default black", () => {
    openSupport();
    const overlay = document.querySelector<HTMLElement>("[data-modal-overlay]");
    // Unstyled Modal tints inline, which beats a bg-* class on the overlay,
    // so the scrim has to arrive through overlayColor / overlayOpacity.
    expect(overlay?.style.backgroundColor).toContain("var(--cl-bg) 80%");
    expect(overlay?.className).not.toMatch(/\bbg-/);
  });

  it("gives the scroller scroll padding equal to its padding, so focusing a tall dialog keeps the top gap", () => {
    const dialog = openSupport();
    const scroller = dialog.parentElement!;
    const classes = scroller.className.split(/\s+/);
    expect(classes).toEqual(expect.arrayContaining(["p-4", "scroll-pt-4", "sm:p-6", "sm:scroll-pt-6"]));
  });
});
