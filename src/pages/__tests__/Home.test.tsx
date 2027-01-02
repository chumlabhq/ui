import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider as ReduxProvider } from "react-redux";
import Home from "../Home.js";
import { BuyMeCoffeeProvider } from "../../components/BuyMeCoffee.js";
import { ThemeProvider } from "../../contexts/ThemeContext.js";
import { store } from "../../redux/store/store.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(true));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function renderHome() {
  return render(
    <ReduxProvider store={store}>
      <ThemeProvider>
        <BuyMeCoffeeProvider>
          <MemoryRouter initialEntries={["/"]}>
            <Home />
          </MemoryRouter>
        </BuyMeCoffeeProvider>
      </ThemeProvider>
    </ReduxProvider>,
  );
}

function mockClipboard(writeText: () => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn(writeText) },
  });
}

const copyButton = () =>
  screen.getByRole("button", { name: /copy install command/i });
const heroStatus = () =>
  copyButton().parentElement!.querySelector('[role="status"]')!;

describe("the hero's typed rotator", () => {
  it("shows one still word under reduced motion instead of typing", () => {
    vi.useFakeTimers();
    renderHome();
    const word = screen.getByTestId("typed-word");
    expect(word.textContent).toBe("developers");
    act(() => vi.advanceTimersByTime(3000));
    expect(word.textContent).toBe("developers");
  });

  it("reserves every word's width so the sentence never reflows", () => {
    renderHome();
    const slot = screen.getByTestId("typed-word").parentElement!;
    const sizers = [...slot.children].filter((c) => c.classList.contains("invisible"));
    expect(sizers.map((s) => s.textContent)).toEqual([
      "developers",
      "founders",
      "designers",
      "SaaS creators",
      "indie hackers",
      "product teams",
    ]);
    expect(slot.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("the hero's copy button", () => {
  it("keeps the visible command in its accessible name", () => {
    renderHome();
    expect(copyButton()).toHaveAccessibleName(/npm i @chumlab\/ui/);
  });

  it("reports a failure, not 'Copied', when the clipboard rejects", async () => {
    mockClipboard(() => Promise.reject(new DOMException("Write permission denied")));
    renderHome();
    await act(async () => {
      fireEvent.click(copyButton());
    });
    expect(heroStatus().textContent).toMatch(/couldn't copy/i);
    const copied = within(copyButton()).getByText("Copied");
    expect(copied.parentElement!.className).toContain("invisible");
  });

  it("announces a successful copy through a status region", async () => {
    mockClipboard(() => Promise.resolve());
    renderHome();
    await act(async () => {
      fireEvent.click(copyButton());
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("npm i @chumlab/ui");
    expect(heroStatus().textContent).toMatch(/copied/i);
  });
});

describe("the home FAQ", () => {
  it("takes a closed answer out of the accessibility tree", () => {
    renderHome();
    const answer = document.getElementById("faq-answer-free")!;
    expect(answer.hasAttribute("inert")).toBe(true);
    expect(answer.className).toContain("invisible");

    fireEvent.click(screen.getByRole("button", { name: /is chumlab free to use/i }));
    expect(answer.hasAttribute("inert")).toBe(false);
    expect(answer.className).not.toContain("invisible");
  });

  it("names only components the library ships", () => {
    renderHome();
    const answer = document.getElementById("faq-answer-components")!.textContent!;
    for (const missing of ["Select,", "Combobox", "Popover", "DataGrid", "Alert", "Banner", "Card", "Divider", "Tabs,"]) {
      expect(answer).not.toContain(missing);
    }
  });
});

describe("the get-started terminal", () => {
  it("lays lines out as text, not flex rows that drop their spaces", () => {
    renderHome();
    const lines = [...document.querySelectorAll("#get-started .term-line")];
    expect(lines.length).toBe(15);
    for (const line of lines) expect(line.className).not.toMatch(/\bflex\b/);
    const text = lines.map((l) => l.textContent);
    expect(text).toContain("$ npm i @chumlab/ui");
    expect(text).toContain("import { Button, Input }");
    expect(text).toContain("+ @chumlab/ui@0.1.0 ✓");
  });
});

describe("the catalog", () => {
  const row = (href: string) =>
    document.querySelector<HTMLAnchorElement>(`.component-row[href="${href}"]`)!;

  it("is not one big live region", () => {
    renderHome();
    const stage = document.querySelector(".catalog-stage")!;
    expect(stage.hasAttribute("aria-live")).toBe(false);
  });

  it("does not switch the preview for a row the pointer only passes over", () => {
    vi.useFakeTimers();
    renderHome();
    fireEvent.mouseEnter(row("/table"));
    act(() => vi.advanceTimersByTime(60));
    fireEvent.mouseLeave(row("/table"));
    act(() => vi.advanceTimersByTime(500));
    expect(row("/table").dataset.active).toBe("false");
    expect(row("/date-picker").dataset.active).toBe("true");

    fireEvent.mouseEnter(row("/toast"));
    act(() => vi.advanceTimersByTime(500));
    expect(row("/toast").dataset.active).toBe("true");
  });

  it("lets the keyboard reach any row's preview, not only the last row's", () => {
    renderHome();
    // Tabbing the whole list leaves the last row active...
    fireEvent.focus(row("/table"));
    fireEvent.focus(row("/toast"));
    // ...but each row's "Try it live" stop takes focus into its own card.
    const tryTable = document.querySelector<HTMLButtonElement>('[data-catalog-try="Table"]')!;
    expect(tryTable).toHaveAccessibleName(/try it live.*table preview/i);
    fireEvent.click(tryTable);
    const live = document.querySelector<HTMLElement>(".card-deck-item:not([inert])")!;
    expect(live.contains(document.activeElement)).toBe(true);
    expect(row("/table").dataset.active).toBe("true");
  });

  it("gives the toast's View action something to do", () => {
    renderHome();
    fireEvent.focus(row("/toast"));
    const live = document.querySelector(".card-deck-item:not([inert])")!;
    expect(within(live as HTMLElement).getByText("New comment from Maya")).toBeTruthy();
    fireEvent.click(within(live as HTMLElement).getByRole("button", { name: /view/i }));
    expect(within(live as HTMLElement).queryByText("New comment from Maya")).toBeNull();
  });
});

describe("the hero descriptor", () => {
  it("ends a line with the rotator so its spare width is not a gap mid-sentence", () => {
    renderHome();
    const line = screen.getByTestId("typed-line");
    expect(line.className).toContain("block");
    expect(line.contains(screen.getByTestId("typed-word"))).toBe(true);
    expect(line.textContent).not.toContain("who");
    expect(line.nextElementSibling!.textContent).toMatch(/^\s*who care about craft/);
  });

  it("centres the visible words, not the widest word's slot", () => {
    // 10 px a character: the slot is as wide as a 13-character word and the
    // still word under reduced motion ("developers") is 10 characters.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
      function (this: HTMLElement) {
        if (this.dataset.testid === "typed-slot") return 130;
        return (this.textContent ?? "").length * 10;
      },
    );
    renderHome();
    const line = screen.getByTestId("typed-line");
    // Half the 30 px the current word leaves empty in the slot.
    expect(line.style.getPropertyValue("--typed-shift")).toBe("15px");
    expect(line.className).toContain("translate-x-(--typed-shift)");
  });
});

describe("the catalog's 3D deck", () => {
  it("keeps cards flat so the active card's controls take real clicks", () => {
    renderHome();
    const cards = [...document.querySelectorAll<HTMLElement>(".card-deck-item")];
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(card.style.transformStyle).not.toBe("preserve-3d");
  });
});

describe("the support dialog", () => {
  const openSupport = () =>
    fireEvent.click(screen.getAllByRole("button", { name: /^support$/i })[0]);

  it("is named by its heading", () => {
    renderHome();
    openSupport();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName(/keep open source caffeinated/i);
  });

  it("suggests the selected preset as the custom amount", () => {
    renderHome();
    openSupport();
    const input = screen.getByRole("textbox", { name: /custom amount/i });
    expect(input.getAttribute("placeholder")).toBe("5");
    fireEvent.click(screen.getByRole("button", { name: /\$25/ }));
    expect(input.getAttribute("placeholder")).toBe("25");
  });

  it("scrolls a panel taller than the viewport from its top", () => {
    renderHome();
    openSupport();
    const panel = screen.getByRole("dialog");
    const scroller = panel.parentElement!;
    // Held to the viewport so it can scroll, with the panel centred by auto
    // margins, which collapse instead of pushing the top off screen.
    expect(scroller.className).toMatch(/(^|\s)h-full(\s|$)/);
    expect(scroller.className).toContain("overflow-y-auto");
    expect(panel.className).toMatch(/(^|\s)m-auto(\s|$)/);
  });

  it("keeps preset labels inside their tiles and legible when selected", () => {
    renderHome();
    openSupport();
    const tile = screen.getByRole("button", { name: /^\$5 espresso$/i });
    expect(tile.parentElement!.className).toContain("grid-cols-2 sm:grid-cols-4");
    const label = tile.querySelector<HTMLElement>("[data-preset-label]")!;
    expect(label.style.color).toContain("var(--bg-base)");
  });
});

describe("the blog cards", () => {
  it("give each post one heading", () => {
    renderHome();
    const section = document.querySelector('section[aria-labelledby="blog-heading"]')!;
    const cards = section.querySelectorAll('a[href^="/blog/"]');
    // One sr-only list heading plus one per card.
    expect(section.querySelectorAll("h3")).toHaveLength(cards.length + 1);
  });

  it("draw a full-strength focus ring", () => {
    renderHome();
    const card = document.querySelector('section[aria-labelledby="blog-heading"] a[href^="/blog/"]')!;
    expect(card.className).toMatch(/focus-visible:ring-accent(\s|$)/);
    expect(card.className).not.toContain("ring-accent/");
  });
});
