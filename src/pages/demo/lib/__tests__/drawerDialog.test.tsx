import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { revealCurrentLink, useDrawerDialog } from "../drawerDialog.js";

function Harness({ focusSearch = false }: { focusSearch?: boolean }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useDrawerDialog({
    open,
    onClose: () => setOpen(false),
    panelRef,
    triggerRef,
    initialFocus: focusSearch ? () => searchRef.current : undefined,
  });
  return (
    <>
      <button ref={triggerRef} onClick={() => setOpen(true)}>
        Menu
      </button>
      <button>Behind</button>
      {open && <div data-testid="scrim" onClick={() => setOpen(false)} />}
      <div ref={panelRef} role="dialog" tabIndex={-1} inert={!open}>
        <input
          ref={searchRef}
          aria-label="Search"
          onKeyDown={(e) => {
            if (e.key === "Escape" && e.currentTarget.value) {
              e.preventDefault();
              e.currentTarget.value = "";
            }
          }}
        />
        <a href="/a">First</a>
        <a href="/b">Last</a>
      </div>
    </>
  );
}

afterEach(() => {
  document.body.style.overflow = "";
  vi.restoreAllMocks();
});

describe("useDrawerDialog", () => {
  it("moves focus into the panel on open, not leaving it on the trigger", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Menu" });
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });

  it("focuses initialFocus when given", () => {
    render(<Harness focusSearch />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
  });

  it("keeps Tab inside the panel, wrapping at both ends", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    screen.getByRole("link", { name: "Last" }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Last" }));
  });

  it("closes on Escape and returns focus to the trigger", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByTestId("scrim")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("leaves an Escape that something inside already handled", () => {
    render(<Harness focusSearch />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    const search = screen.getByLabelText<HTMLInputElement>("Search");
    search.value = "date";
    fireEvent.keyDown(search, { key: "Escape" });
    expect(screen.getByTestId("scrim")).toBeTruthy();
    expect(search.value).toBe("");
    fireEvent.keyDown(search, { key: "Escape" });
    expect(screen.queryByTestId("scrim")).toBeNull();
  });

  it("returns focus to the trigger when the scrim closes it", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(trigger);
    (document.activeElement as HTMLElement).blur();
    fireEvent.click(screen.getByTestId("scrim"));
    expect(document.activeElement).toBe(trigger);
  });

  // WebKit counts a script focus after a touch as :focus-visible, so a
  // tap-close drew the trigger's ring. jsdom has no :focus-visible; assert the
  // option the hook passes instead.
  it("returns focus without a ring after a pointer close", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(trigger);
    const focus = vi.spyOn(trigger, "focus");
    const scrim = screen.getByTestId("scrim");
    fireEvent.pointerDown(scrim);
    fireEvent.click(scrim);
    expect(document.activeElement).toBe(trigger);
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: false }));
  });

  it("returns focus with a ring after a keyboard close", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(trigger);
    const focus = vi.spyOn(trigger, "focus");
    fireEvent.pointerDown(screen.getByRole("dialog"));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(trigger);
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: true }));
  });

  it("locks the page scroll while open", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.body.style.overflow).toBe("");
  });
});

describe("useDrawerDialog with overlays stacked over it", () => {
  function Drawer({ name, open, onClose }: { name: string; open: boolean; onClose: () => void }) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    useDrawerDialog({ open, onClose, panelRef, triggerRef });
    return (
      <>
        <button ref={triggerRef}>Open {name}</button>
        {open && (
          <div ref={panelRef} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1}>
            <a href={`/${name}/1`}>{name} first</a>
            <a href={`/${name}/2`}>{name} last</a>
          </div>
        )}
      </>
    );
  }

  function Stack() {
    const [docs, setDocs] = useState(true);
    const [site, setSite] = useState(false);
    return (
      <>
        <button onClick={() => setSite(true)}>Hamburger</button>
        <Drawer name="docs" open={docs} onClose={() => setDocs(false)} />
        <Drawer name="site" open={site} onClose={() => setSite(false)} />
      </>
    );
  }

  it("lets only the top drawer move Tab, so the one under it does not pull focus back", () => {
    render(<Stack />);
    fireEvent.click(screen.getByRole("button", { name: "Hamburger" }));
    const siteFirst = screen.getByRole("link", { name: "site first" });
    siteFirst.focus();
    fireEvent.keyDown(siteFirst, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "site last" }));
  });

  it("closes the top drawer on Escape, not the one under it", () => {
    render(<Stack />);
    fireEvent.click(screen.getByRole("button", { name: "Hamburger" }));
    fireEvent.keyDown(screen.getByRole("link", { name: "site first" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "site" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "docs" })).toBeTruthy();
    // The docs drawer is on top again and answers the next Escape.
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "docs" })).toBeNull();
  });

  it("leaves Tab and Escape pressed inside another modal, such as Support, alone", () => {
    render(
      <>
        <Drawer name="docs" open onClose={() => {}} />
        <div role="dialog" aria-modal="true" aria-label="Support">
          <button>Espresso</button>
          <button>Latte</button>
        </div>
      </>,
    );
    const espresso = screen.getByRole("button", { name: "Espresso" });
    espresso.focus();
    const tab = fireEvent.keyDown(espresso, { key: "Tab" });
    expect(tab).toBe(true);
    expect(document.activeElement).toBe(espresso);
    expect(fireEvent.keyDown(espresso, { key: "Escape" })).toBe(true);
    expect(screen.getByRole("dialog", { name: "docs" })).toBeTruthy();
  });
});

describe("revealCurrentLink", () => {
  const box = (top: number, height: number) =>
    ({ top, bottom: top + height, height, left: 0, right: 100, width: 100, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

  function setup(linkTop: number) {
    document.body.innerHTML = `<nav><a href="/x">X</a><a href="/t" aria-current="page">T</a></nav>`;
    const nav = document.querySelector("nav")!;
    const link = nav.querySelector<HTMLElement>('[aria-current="page"]')!;
    Object.defineProperty(nav, "clientHeight", { value: 800 });
    vi.spyOn(nav, "getBoundingClientRect").mockReturnValue(box(100, 800));
    vi.spyOn(link, "getBoundingClientRect").mockReturnValue(box(linkTop, 36));
    return nav;
  }

  it("centres an active link scrolled out of the nav", () => {
    const nav = setup(1900);
    revealCurrentLink(nav);
    expect(nav.scrollTop).toBe(1900 - 100 - (800 - 36) / 2);
  });

  it("leaves the nav alone when the link is already visible", () => {
    const nav = setup(300);
    revealCurrentLink(nav);
    expect(nav.scrollTop).toBe(0);
  });
});
