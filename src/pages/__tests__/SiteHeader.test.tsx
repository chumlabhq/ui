import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider as ReduxProvider } from "react-redux";
import { SiteHeader } from "../../components/SiteHeader.js";
import { BuyMeCoffeeProvider } from "../../components/BuyMeCoffee.js";
import { ThemeProvider } from "../../contexts/ThemeContext.js";
import { store } from "../../redux/store/store.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(true));

function renderHeader(path = "/") {
  return render(
    <ReduxProvider store={store}>
      <ThemeProvider>
        <BuyMeCoffeeProvider>
          <MemoryRouter initialEntries={[path]}>
            <SiteHeader />
          </MemoryRouter>
        </BuyMeCoffeeProvider>
      </ThemeProvider>
    </ReduxProvider>,
  );
}

describe("SiteHeader mobile drawer", () => {
  it("lands a tap open on the panel, so WebKit draws no focus ring on the close button", () => {
    renderHeader();
    // A pointer click reports how many clicks it was; detail 1 is a tap.
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }), { detail: 1 });
    expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "Menu" }));
  });

  it("lands a keyboard open (Enter or Space: a click with detail 0) on the close button", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }), { detail: 0 });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close menu" }));
  });
});

describe("SiteHeader current section", () => {
  it("marks the Blog link as the current page on /blog, and nothing else", () => {
    renderHeader("/blog");
    const nav = screen.getAllByRole("link", { name: "Blog" })[0]!;
    expect(nav.getAttribute("aria-current")).toBe("page");
    expect(screen.getAllByRole("link", { name: "FAQ" })[0]!.hasAttribute("aria-current")).toBe(false);
  });

  it("marks Blog as the current section (not page) inside a post", () => {
    renderHeader("/blog/some-post");
    expect(screen.getAllByRole("link", { name: "Blog" })[0]!.getAttribute("aria-current")).toBe("true");
  });

  it("marks FAQ on /faq, in the mobile menu too", () => {
    renderHeader("/faq");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }), { detail: 1 });
    const faqLinks = screen.getAllByRole("link", { name: "FAQ" });
    expect(faqLinks).toHaveLength(2);
    for (const link of faqLinks) expect(link.getAttribute("aria-current")).toBe("page");
  });
});
