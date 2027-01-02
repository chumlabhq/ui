import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate, type NavigateFunction } from "react-router-dom";
import { Provider as ReduxProvider } from "react-redux";
import BlogListing from "../BlogListing.js";
import BlogDetail from "../BlogDetail.js";
import { BlogDiagram } from "../BlogIllustrations.js";
import { BLOG_POSTS, getBlogById } from "../blogData.js";
import { BuyMeCoffeeProvider } from "../../../components/BuyMeCoffee.js";
import { ThemeProvider } from "../../../contexts/ThemeContext.js";
import { store } from "../../../redux/store/store.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(true));
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
  window.sessionStorage.clear();
});

let lastLocation = "";
// Navigation from outside the page under test (the site header's Blog link,
// Back/Forward).
let navigateTo: NavigateFunction = () => {};
function LocationProbe() {
  const l = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    lastLocation = `${l.pathname}${l.search}`;
    navigateTo = navigate;
  });
  return null;
}

type Entry = string | { pathname: string; state?: unknown };
function renderAt(entry: Entry) {
  return render(
    <ReduxProvider store={store}>
      <ThemeProvider>
        <BuyMeCoffeeProvider>
          <MemoryRouter initialEntries={[entry]}>
            <Routes>
              <Route path="/blog" element={<BlogListing />} />
              <Route path="/blog/:id" element={<BlogDetail />} />
            </Routes>
            <LocationProbe />
          </MemoryRouter>
        </BuyMeCoffeeProvider>
      </ThemeProvider>
    </ReduxProvider>,
  );
}

const search = () => screen.getByRole("textbox", { name: "Search articles" });
const chip = (name: RegExp) => screen.getByRole("button", { name });
const pager = () => screen.getAllByRole("navigation").find((n) => n.closest("main"))!;
const resultStatus = () =>
  screen.getAllByRole("status").find((s) => /found|^$/.test(s.textContent ?? "") && s.closest("main section"))!;
const cardTitles = () =>
  [...document.querySelectorAll("main a[href^='/blog/'] h2")].map((h) => h.textContent);

describe("blog diagrams", () => {
  it("re-point the dark-only palette at theme tokens, and drop accents to 800 on the light page", () => {
    const { container } = render(<BlogDiagram type="frontend-architecture" />);
    const root = container.querySelector<HTMLElement>("[data-blog-diagram]")!;
    expect(root.style.getPropertyValue("--color-white")).toBe("var(--text-primary)");
    expect(root.style.getPropertyValue("--color-gray-500")).toBe("var(--text-tertiary)");
    expect(root.style.getPropertyValue("--color-gray-700")).toBe("var(--text-tertiary)");
    const classes = root.className.split(" ");
    expect(classes).toContain("[[data-theme=light]_&]:[--color-emerald-400:var(--color-emerald-800)]");
    expect(classes).toContain("[[data-theme=light]_&]:[--diagram-mix:black_50%]");
  });

  it("show code in captions as <code>, not raw backticks", () => {
    for (const type of ["useeffect-flow", "usememo-optimization", "es6-transformation"]) {
      const { container, unmount } = render(<BlogDiagram type={type} />);
      for (const el of container.querySelectorAll("p, span")) {
        if (el.closest("pre")) continue;
        expect(el.textContent, type).not.toContain("`");
      }
      unmount();
    }
    const { container } = render(<BlogDiagram type="useeffect-flow" />);
    expect([...container.querySelectorAll("p code")].map((c) => c.textContent)).toContain("[]");
  });

  it("render nothing for an unknown type", () => {
    const { container } = render(<BlogDiagram type="no-such-diagram" />);
    expect(container.innerHTML).toBe("");
  });

  it("draw strokes in the theme ink, not hard white", () => {
    for (const type of ["web-flow-overview", "dom-tree", "full-async-flow", "interaction-flow"]) {
      const { container, unmount } = render(<BlogDiagram type={type} />);
      expect(container.querySelector('[stroke="white"]'), type).toBeNull();
      unmount();
    }
    const { container } = render(<BlogDiagram type="web-flow-overview" />);
    expect(container.querySelector<SVGElement>("svg")!.style.stroke).toBe("var(--color-white)");
  });

  it("print the grid caption's multiplication sign, not its escape", () => {
    render(<BlogDiagram type="grid-layout" />);
    expect(screen.getByText("3 columns × 2 rows")).toBeTruthy();
    expect(document.body.textContent).not.toContain("\\u00d7");
  });

  it("draw the flexbox axis arrow without percentage polygon points", () => {
    const { container } = render(<BlogDiagram type="flexbox-layout" />);
    for (const poly of container.querySelectorAll("polygon")) {
      expect(poly.getAttribute("points")).not.toContain("%");
    }
  });

  it("keep the re-render pulse off for reduced motion", () => {
    const { container } = render(<BlogDiagram type="react-rerender-control" />);
    const dots = container.querySelectorAll(".bg-red-400.rounded-full");
    expect(dots.length).toBe(3);
    for (const d of dots) {
      expect(d.classList.contains("animate-pulse")).toBe(false);
      expect(d.classList.contains("motion-safe:animate-pulse")).toBe(true);
    }
  });

  it("scroll sideways behind a fade, a hint and a focusable region when wider than the box", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(286);
    const { container } = render(<BlogDiagram type="flexbox-vs-grid-table" />);
    const region = screen.getByRole("region", { name: /Flexbox vs Grid comparison/ });
    expect(region.tabIndex).toBe(0);
    expect(region.className).toContain("overflow-x-auto");
    expect(region.className).not.toContain("overflow-hidden");
    expect(container.querySelector('[data-scroll-fade="end"]')).not.toBeNull();
    expect(container.querySelector('[data-scroll-fade="start"]')).toBeNull();
    expect(container.textContent).toContain("Scroll sideways");
    region.scrollLeft = 214;
    fireEvent.scroll(region);
    expect(container.querySelector('[data-scroll-fade="start"]')).not.toBeNull();
    expect(container.querySelector('[data-scroll-fade="end"]')).toBeNull();
  });

  it("add no region, fade or hint when the content fits", () => {
    const { container } = render(<BlogDiagram type="flexbox-vs-grid-table" />);
    expect(screen.queryByRole("region")).toBeNull();
    expect(container.querySelector("[data-scroll-fade]")).toBeNull();
    expect(container.textContent).not.toContain("Scroll sideways");
  });
});

describe("a blog post", () => {
  it("renders `code` spans as <code>, including inside bold, with no literal backticks", () => {
    renderAt("/blog/react-hooks-explained-usestate-useeffect-usememo");
    const body = document.getElementById("article-content")!;
    const codes = [...body.querySelectorAll("p code, li code")].map((c) => c.textContent);
    expect(codes).toContain("useState");
    expect(body.querySelector("strong code")).not.toBeNull();
    for (const el of body.querySelectorAll("p, li")) {
      if (el.closest("[data-blog-diagram]")) continue;
      expect(el.textContent).not.toContain("`");
    }
  });

  it("keeps the skip link above the fixed z-50 header", () => {
    renderAt("/blog/flexbox-vs-grid");
    const skip = screen.getByRole("link", { name: "Skip to article" });
    expect(skip.className).toContain("focus:z-[60]");
    expect(skip.className).not.toContain("focus:z-50");
  });

  it("hides the decorative cover, which repeats the H1", () => {
    renderAt("/blog/flexbox-vs-grid");
    const title = getBlogById("flexbox-vs-grid")!.title;
    expect(screen.getAllByText(title).filter((el) => !el.closest("[aria-hidden]"))).toHaveLength(1);
  });

  it("reports a copied link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderAt("/blog/flexbox-vs-grid");
    const status = screen.getAllByRole("status").find((s) => s.closest("header"))!;
    expect(status.textContent).toBe("");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    expect(writeText).toHaveBeenCalledWith("https://chumlab.com/blog/flexbox-vs-grid");
    expect(status.textContent).toBe("Link copied");
  });

  it("says so when it cannot copy, instead of doing nothing", async () => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    Object.defineProperty(document, "execCommand", { value: () => false, configurable: true });
    renderAt("/blog/flexbox-vs-grid");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    const status = screen.getAllByRole("status").find((s) => s.closest("header"))!;
    expect(status.textContent).toMatch(/Couldn't copy/);
  });

  it("labels the share button for X, the icon it shows", () => {
    renderAt("/blog/flexbox-vs-grid");
    expect(screen.getByRole("link", { name: "Share on X" })).toBeTruthy();
  });

  it("puts the copy message after the buttons on phones, so they do not move", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderAt("/blog/flexbox-vs-grid");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    const status = screen.getAllByRole("status").find((s) => s.closest("header"))!;
    expect(status.className.split(" ")).toEqual(expect.arrayContaining(["order-last", "sm:order-first"]));
  });

  it("moves focus to the title on Back to top", () => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    renderAt("/blog/flexbox-vs-grid");
    fireEvent.click(screen.getByRole("button", { name: /Back to top/ }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("returns 'All articles' to the listing page it came from, in-app", () => {
    renderAt({ pathname: "/blog/flexbox-vs-grid", state: { listingSearch: "?page=3" } });
    const links = screen.getAllByRole("link", { name: /All articles/ });
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/blog?page=3", "/blog?page=3"]);
    fireEvent.click(links[0]);
    expect(lastLocation).toBe("/blog?page=3");
    // The listing mounted in the same app: no full page load.
    expect(screen.getByRole("textbox", { name: "Search articles" })).toBeTruthy();
  });
});

describe("the blog listing", () => {
  it("lists newest first", () => {
    renderAt("/blog");
    const newest = [...BLOG_POSTS].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
    expect(cardTitles()[0]).toBe(newest.title);
  });

  it("files every Next.js article under Next.js", () => {
    renderAt("/blog");
    expect(chip(/^Next\.js/).textContent).toBe("Next.js4");
  });

  it("marks the selected category with aria-pressed", () => {
    renderAt("/blog");
    expect(chip(/^All$/).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(chip(/^CSS/));
    expect(chip(/^CSS/).getAttribute("aria-pressed")).toBe("true");
    expect(chip(/^All$/).getAttribute("aria-pressed")).toBe("false");
    expect(lastLocation).toBe("/blog?cat=css");
  });

  it("announces the result count from a region that is always mounted", () => {
    renderAt("/blog");
    const status = resultStatus();
    expect(status.textContent).toBe("");
    fireEvent.change(search(), { target: { value: "react" } });
    expect(resultStatus()).toBe(status);
    expect(status.textContent).toMatch(/^\d+ articles? found$/);
  });

  it("treats a whitespace-only search as no search", () => {
    renderAt("/blog");
    fireEvent.change(search(), { target: { value: "   " } });
    expect(resultStatus().textContent).toBe("");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(lastLocation).toBe("/blog");
  });

  it("says the query matched nothing, not that the blog is empty", () => {
    renderAt("/blog");
    fireEvent.change(search(), { target: { value: "zzzz" } });
    expect(screen.getByText("No articles match “zzzz”.")).toBeTruthy();
    expect(screen.queryByText("Nothing here yet.")).toBeNull();
  });

  it("puts focus back in the search box when Clear removes itself", () => {
    renderAt("/blog");
    fireEvent.change(search(), { target: { value: "react" } });
    const clear = screen.getByRole("button", { name: "Clear" });
    clear.focus();
    fireEvent.click(clear);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(document.activeElement).toBe(search());
  });

  it("restores page, search and category from the URL", () => {
    renderAt("/blog?q=react&page=2");
    expect((search() as HTMLInputElement).value).toBe("react");
    const nav = pager();
    expect(within(nav).getByRole("button", { name: /2/, current: "page" })).toBeTruthy();
    expect(lastLocation).toBe("/blog?q=react&page=2");
  });

  it("writes the page to the URL and hands it to the post", () => {
    renderAt("/blog");
    const nav = pager();
    fireEvent.click(within(nav).getByRole("button", { name: /3/ }));
    expect(lastLocation).toBe("/blog?page=3");
    fireEvent.click(document.querySelector<HTMLAnchorElement>("main a[href^='/blog/']")!);
    expect(screen.getAllByRole("link", { name: /All articles/ })[0].getAttribute("href")).toBe(
      "/blog?page=3",
    );
  });

  it("follows a URL change made outside it, such as the header's Blog link", () => {
    renderAt("/blog?cat=frontend&page=2");
    expect(chip(/^Frontend/).getAttribute("aria-pressed")).toBe("true");
    act(() => navigateTo("/blog"));
    expect(lastLocation).toBe("/blog");
    expect(chip(/^All$/).getAttribute("aria-pressed")).toBe("true");
    expect(resultStatus().textContent).toBe("");
    expect(within(pager()).getByRole("button", { name: /1/, current: "page" })).toBeTruthy();
    act(() => navigateTo(-1));
    expect(lastLocation).toBe("/blog?cat=frontend&page=2");
    expect(chip(/^Frontend/).getAttribute("aria-pressed")).toBe("true");
    expect(within(pager()).getByRole("button", { name: /2/, current: "page" })).toBeTruthy();
    act(() => navigateTo("/blog?q=react"));
    expect((search() as HTMLInputElement).value).toBe("react");
    expect(chip(/^All$/).getAttribute("aria-pressed")).toBe("true");
  });

  it("gives the chip row no overflow box, which clipped the chips' focus outline", () => {
    renderAt("/blog");
    const row = chip(/^All$/).parentElement!;
    expect(row.className).not.toMatch(/overflow/);
  });

  it("does not read the cover's repeated category and title", () => {
    renderAt("/blog");
    const card = document.querySelector<HTMLAnchorElement>("main a[href^='/blog/']")!;
    const cover = card.firstElementChild!;
    expect(cover.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("blog content", () => {
  it("gives the CSS specificity sample correct values", () => {
    const post = getBlogById("html-css-javascript")!;
    const code = post.sections.find((s) => s.type === "code" && s.content?.includes("#hero"))!;
    expect(code.content).toContain("/* Specificity: 1,0,0 (one ID selector) */");
    expect(code.content).toContain("ID specificity (1,0,0) beats class (0,1,0)");
  });

  it("has no '**Label**; ' list items left from the em-dash swap", () => {
    for (const post of BLOG_POSTS) {
      for (const s of post.sections) {
        for (const text of [s.content ?? "", ...(s.items ?? [])]) {
          expect(text, post.id).not.toMatch(/^\*\*[^*]+\*\*; /);
        }
      }
    }
  });

  it("has no '`code`; ' or '**X** / **Y**; ' labels or '; not ...' contrasts left from it", () => {
    for (const post of BLOG_POSTS) {
      for (const s of post.sections) {
        for (const text of [s.content ?? "", ...(s.items ?? [])]) {
          expect(text, post.id).not.toMatch(/^`[^`]+`(?: or `[^`]+`)?; /);
          expect(text, post.id).not.toMatch(/^\*\*[^*]+\*\* \/ \*\*[^*]+\*\*; /);
          expect(text, post.id).not.toMatch(/; not /);
        }
      }
    }
  });
});
