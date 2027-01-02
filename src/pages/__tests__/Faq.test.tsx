import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { Provider as ReduxProvider } from "react-redux";
import Faq from "../Faq.js";
import { FAQ_DATA, faqAnchor } from "../faqData.js";
import { BuyMeCoffeeProvider } from "../../components/BuyMeCoffee.js";
import { ThemeProvider } from "../../contexts/ThemeContext.js";
import { store } from "../../redux/store/store.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(true));
afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

let lastLocation = "";
let navigateTo: (to: string) => void = () => {};
function LocationProbe() {
  const l = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    navigateTo = navigate;
    lastLocation = `${l.pathname}${l.search}${l.hash}`;
  });
  return null;
}

function renderFaq(entry = "/faq") {
  return render(
    <ReduxProvider store={store}>
      <ThemeProvider>
        <BuyMeCoffeeProvider>
          <MemoryRouter initialEntries={[entry]}>
            <Faq />
            <LocationProbe />
          </MemoryRouter>
        </BuyMeCoffeeProvider>
      </ThemeProvider>
    </ReduxProvider>,
  );
}

const slugOf = (i: number) => faqAnchor(FAQ_DATA[i].question);
const trigger = (slug: string) =>
  document.getElementById(`faq-row-${slug}`)!.nextElementSibling as HTMLButtonElement;
const firstNumber = () => document.querySelector("ul li button span")!.textContent;

/**
 * `/faq#<slug>` deep links. The page insets every scroll by its fixed header
 * (src/index.css: html scroll-padding-top, header + 8px = 72px), so each
 * anchor adds only 24px (scroll-mt-6) and the question lands ~96px down.
 * scroll-mt-24 stacked 96px on the 72px inset: ~168px, a screen's worth of
 * answer above the question on a phone. jsdom does not scroll, so the margin
 * is read from the class; the landing position is checked in a browser, and
 * the scroll call below must use `block: "start"` or neither margin applies.
 */
describe("the FAQ's deep-link anchors", () => {
  it("add 24px to the page's header inset, not 96px", () => {
    const { container } = render(
      <ReduxProvider store={store}>
        <ThemeProvider>
          <BuyMeCoffeeProvider>
            <MemoryRouter initialEntries={["/faq"]}>
              <Faq />
            </MemoryRouter>
          </BuyMeCoffeeProvider>
        </ThemeProvider>
      </ReduxProvider>,
    );
    const anchors = [...container.querySelectorAll<HTMLElement>("span[id][aria-hidden]")].filter((el) =>
      el.nextElementSibling?.matches("button"),
    );
    expect(anchors.length).toBeGreaterThan(0);
    for (const anchor of anchors) {
      const classes = anchor.className.split(/\s+/);
      expect(classes).toContain("scroll-mt-6");
      expect(classes.filter((c) => c.startsWith("scroll-mt-"))).toEqual(["scroll-mt-6"]);
    }
  });
});

describe("the FAQ's deep links", () => {
  it("scroll the question to the top (block: start), so the scroll margins apply", async () => {
    const spy = vi.fn();
    Element.prototype.scrollIntoView = spy;
    const slug = "does-it-work-with-formik-or-zod";
    renderFaq(`/faq#${slug}`);
    await waitFor(() => expect(spy).toHaveBeenCalled(), { timeout: 1500 });
    expect(spy.mock.contexts[0]).toBe(document.getElementById(`faq-row-${slug}`));
    expect(spy.mock.calls[0][0]).toMatchObject({ block: "start" });
    expect(trigger(slug).getAttribute("aria-expanded")).toBe("true");
  });

  it("open the question named by a hash that changes after the page has loaded", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderFaq("/faq");
    const slug = slugOf(24);
    // A same-tab hash change (address bar, in-page link) is a new location on
    // the mounted page, not a remount.
    act(() => navigateTo(`/faq#${slug}`));
    await waitFor(() => expect(trigger(slug).getAttribute("aria-expanded")).toBe("true"));
    expect(firstNumber()).toBe("21");
  });

  it("still open a question whose anchor predates the move to US spelling", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderFaq("/faq#how-do-i-customise-component-styles");
    await waitFor(() =>
      expect(trigger("how-do-i-customize-component-styles").getAttribute("aria-expanded")).toBe("true"),
    );
  });

  // The hash goes through the router, not history.replaceState behind its
  // back: the router's location is what the app (BrowserRouter) puts in the
  // address bar, and a stale one is what bounced the first page turn.
  it("put the open question in the URL's hash and take it out on close", () => {
    renderFaq("/faq");
    const slug = slugOf(2);
    fireEvent.click(trigger(slug));
    expect(lastLocation).toBe(`/faq#${slug}`);
    fireEvent.click(trigger(slug));
    expect(lastLocation).toBe("/faq");
  });

  it("turn the page on the first click after a question was opened", () => {
    renderFaq("/faq");
    const slug = slugOf(2);
    fireEvent.click(trigger(slug));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(firstNumber()).toBe("11");
    expect(lastLocation).toBe("/faq?page=2");
    expect(document.querySelector('button[aria-expanded="true"]')).toBeNull();
  });

  it("drop the hash when a search or filter hides the open question, so a reload keeps the filter", () => {
    renderFaq("/faq");
    fireEvent.click(trigger(slugOf(2)));
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zod" } });
    });
    expect(lastLocation).toBe("/faq?q=zod");
    fireEvent.click(trigger(slugOf(24)));
    fireEvent.click(screen.getByRole("button", { name: /^Theming/ }));
    expect(lastLocation).toBe("/faq?q=zod&cat=theming");
  });

  it("keep the hash when a filter leaves the open question on screen", () => {
    renderFaq("/faq");
    const slug = slugOf(24);
    act(() => navigateTo(`/faq#${slug}`));
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zod" } });
    });
    expect(lastLocation).toBe(`/faq?q=zod#${slug}`);
    expect(trigger(slug).getAttribute("aria-expanded")).toBe("true");
  });

  // The page writes `?q=…#slug` itself while the open question matches, so a
  // reload or shared copy of that URL must come back filtered. The deep link
  // used to clear the search and category every time.
  it("keep a search or filter that still shows the linked question on reload", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const slug = "what-are-the-peer-dependencies";
    renderFaq(`/faq?q=peer#${slug}`);
    await waitFor(() => expect(trigger(slug).getAttribute("aria-expanded")).toBe("true"));
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("peer");
    expect(lastLocation).toBe(`/faq?q=peer#${slug}`);
  });

  it("count the linked question's page in the filtered list", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    // A question on page 1 of the "react" results but past page 1 of the
    // whole FAQ: counting its page in FAQ_DATA turned to a page it is not on.
    const matches = FAQ_DATA.filter((f) =>
      `${f.question} ${f.answer.replace(/`/g, "")} ${f.category}`.toLowerCase().includes("react"),
    );
    const target = matches.slice(0, 10).find((f) => FAQ_DATA.indexOf(f) >= 10)!;
    expect(target).toBeDefined();
    const slug = faqAnchor(target.question);
    renderFaq(`/faq?q=react#${slug}`);
    await waitFor(() => expect(trigger(slug).getAttribute("aria-expanded")).toBe("true"));
    expect(lastLocation).toBe(`/faq?q=react#${slug}`);
  });

  it("clear a search that hides the linked question", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const slug = "what-are-the-peer-dependencies";
    renderFaq(`/faq?q=zzzz#${slug}`);
    await waitFor(() => expect(trigger(slug).getAttribute("aria-expanded")).toBe("true"));
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
    expect(lastLocation).toBe(`/faq#${slug}`);
  });
});

describe("the FAQ's answers", () => {
  it("render backtick spans as <code> with no literal backticks, in the page and the JSON-LD", () => {
    for (const f of FAQ_DATA) expect(f.answer.split("`").length % 2, f.question).toBe(1);
    renderFaq("/faq");
    const answer = document.getElementById(`faq-answer-${slugOf(1)}`)!;
    expect(answer.querySelectorAll("code").length).toBeGreaterThan(0);
    expect(answer.querySelector("code")!.textContent).toBe("npm install @chumlab/ui");
    expect(answer.textContent).not.toContain("`");
    const ld = document.getElementById("faq-page-jsonld")!.textContent!;
    expect(ld).not.toContain("`");
    expect(ld).toContain("npm install @chumlab/ui");
  });

  it("take a collapsed answer out of the accessibility tree and find-in-page", () => {
    renderFaq("/faq");
    const slug = slugOf(0);
    const answer = document.getElementById(`faq-answer-${slug}`)!;
    expect(answer.hasAttribute("inert")).toBe(true);
    expect(answer.className).toMatch(/\binvisible\b/);
    fireEvent.click(trigger(slug));
    expect(answer.hasAttribute("inert")).toBe(false);
    expect(answer.className).not.toMatch(/\binvisible\b/);
  });
});

describe("the FAQ's filters and pagination", () => {
  it("round a fractional ?page= down to a whole page", () => {
    renderFaq("/faq?page=2.5");
    expect(firstNumber()).toBe("11");
    expect(lastLocation).toBe("/faq?page=2");
  });

  it("mark the active category chip with aria-pressed", () => {
    renderFaq("/faq");
    const all = screen.getByRole("button", { name: /^All/ });
    const theming = screen.getByRole("button", { name: /^Theming/ });
    expect(all.getAttribute("aria-pressed")).toBe("true");
    expect(theming.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(theming);
    expect(all.getAttribute("aria-pressed")).toBe("false");
    expect(theming.getAttribute("aria-pressed")).toBe("true");
  });

  it("offer a button that clears the search and filter from the empty state", () => {
    renderFaq("/faq?q=zzzz&cat=theming");
    expect(screen.getByText("No questions match.")).toBeTruthy();
    // Focus lands after the list has replaced the empty state: focusing in the
    // same tick lost WebKit's focus scroll, leaving the field off-screen.
    const search = screen.getByRole("searchbox");
    let listAtFocus = -1;
    search.addEventListener("focus", () => {
      listAtFocus = document.querySelectorAll("ul li button[aria-expanded]").length;
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
    expect(listAtFocus).toBeGreaterThan(0);
    expect(screen.queryByText("No questions match.")).toBeNull();
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: /^All/ }).getAttribute("aria-pressed")).toBe("true");
    expect(lastLocation).toBe("/faq");
    // The button unmounts with the empty state; focus goes to the search
    // field rather than falling to <body>.
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });

  // overflow-x-auto computes to overflow: auto on both axes and clipped the
  // chips' outline-offset-2 focus ring on the first row. The chips wrap, so
  // the wrapper never needs to scroll.
  it("do not clip the category chips' focus ring in a scroll container", () => {
    renderFaq("/faq");
    const wrapper = screen.getByRole("button", { name: /^All/ }).parentElement!;
    expect(wrapper.className).toMatch(/\bflex-wrap\b/);
    expect(wrapper.className).not.toMatch(/\boverflow-/);
  });

  it("keep a whitespace-only search out of the URL", () => {
    renderFaq("/faq");
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "   " } });
    });
    expect(lastLocation).toBe("/faq");
  });
});
