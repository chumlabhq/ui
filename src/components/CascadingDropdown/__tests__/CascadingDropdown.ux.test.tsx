/**
 * Defects found on the docs page by pointer, touch and keyboard passes, each
 * pinned where jsdom can see it. Placement itself is read off a mocked rect:
 * jsdom lays nothing out, so a submenu "with no room beside its row" is one
 * whose rects say so.
 */
import { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CascadingDropdown } from "../index.js";
import type { CascadingOption } from "../utils/types.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);

const nested: CascadingOption[] = [
  { value: "fruits", label: "Fruits", children: [{ value: "apple", label: "Apple" }, { value: "banana", label: "Banana" }] },
  {
    value: "veg",
    label: "Vegetables",
    selectionMode: "multi",
    children: [{ value: "carrot", label: "Carrot" }, { value: "leek", label: "Leek" }],
  },
];

let pointerAt = 0;
const movePointerOnto = (element: Element) => {
  fireEvent.mouseMove(document.body, { clientX: (pointerAt += 10), clientY: 1 });
  fireEvent.mouseMove(element, { clientX: (pointerAt += 10), clientY: 1 });
};

/** A press the way a browser delivers one: pointer-down, mouse-down, click. */
const press = (element: Element) => {
  fireEvent.pointerDown(element, { button: 0 });
  fireEvent.mouseDown(element, { button: 0 });
  fireEvent.mouseUp(element, { button: 0 });
  fireEvent.click(element, { button: 0 });
};

describe("closing on a press on another dropdown's trigger", () => {
  it("leaves the focus on the trigger that was pressed", async () => {
    render(
      <>
        <CascadingDropdown options={nested} placeholder="First" defaultOpen />
        <CascadingDropdown options={nested} placeholder="Second" />
      </>,
    );
    const [first, second] = screen.getAllByRole("button");
    expect(first).toHaveAttribute("aria-expanded", "true");

    await act(async () => press(second));

    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
    // It went back to the first trigger: Escape then reached the closed
    // dropdown and left this menu open.
    expect(document.activeElement).toBe(second);
  });

  it("still returns the focus to its own trigger on Escape", async () => {
    const user = userEvent.setup();
    render(<CascadingDropdown options={nested} />);
    const trigger = screen.getByRole("button");
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toHaveAttribute("role", "menuitem");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
  });
});

describe("focus rings follow the input that moved the focus", () => {
  it("drops the trigger's ring for a press, and brings it back on a key", async () => {
    render(<CascadingDropdown options={nested} />);
    const trigger = screen.getByRole("button");
    await act(async () => press(trigger));
    expect(trigger).toHaveClass("focus-visible:ring-0");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).not.toHaveClass("focus-visible:ring-0");
    expect(trigger).toHaveClass("focus-visible:ring-2");
  });

  it("keeps the trigger's border while a press has taken its ring away", async () => {
    // Chromium reports a clicked trigger as :focus-visible, and the ring's
    // transparent border then left an open menu under bare text.
    render(<CascadingDropdown options={nested} error errorMessage="Pick one" />);
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveClass("focus-visible:border-transparent");
    await act(async () => press(trigger));
    expect(trigger).toHaveClass("focus-visible:ring-0", "border-cl-border-input", "data-[error]:border-cl-error");
    expect(trigger).not.toHaveClass("focus-visible:border-transparent");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveClass("focus-visible:border-transparent");
  });

  it("gives rows the library's ring rather than the browser's outline, and none while pointing", async () => {
    render(<CascadingDropdown options={nested} />);
    const trigger = screen.getByRole("button");
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const row = screen.getByRole("menuitem", { name: /Fruits/ });
    expect(row).toHaveClass("focus:outline-none", "focus-visible:ring-2");
    expect(row).not.toHaveClass("focus-visible:ring-0");

    fireEvent.pointerMove(row);
    expect(row).toHaveClass("focus-visible:ring-0");
  });

  it("shows the ring again when a pointer-opened dropdown is left and tabbed back to", async () => {
    render(<CascadingDropdown options={nested} />);
    const trigger = screen.getByRole("button");
    await act(async () => press(trigger));
    await act(async () => press(trigger));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.blur(trigger);
    expect(trigger).not.toHaveClass("focus-visible:ring-0");
  });
});

describe("submenu item roles", () => {
  it("is a radio in a single-select submenu and a checkbox in a multi-select one", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    movePointerOnto(screen.getByRole("menuitem", { name: /Fruits/ }));
    expect(await screen.findByRole("menuitemradio", { name: "Apple" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitemcheckbox", { name: "Apple" })).toBeNull();

    movePointerOnto(screen.getByRole("menuitem", { name: /Vegetables/ }));
    expect(await screen.findByRole("menuitemcheckbox", { name: "Carrot" })).toBeInTheDocument();
  });
});

describe("the search field keeps its caret keys", () => {
  it("does not take ArrowLeft, ArrowRight, Home or End from the field", () => {
    render(<CascadingDropdown options={nested} defaultOpen showMenuSearch />);
    const input = screen.getByRole("textbox", { name: "Search menu" });
    fireEvent.change(input, { target: { value: "fru" } });
    for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
      // `fireEvent` returns false when a handler prevented the default.
      expect(fireEvent.keyDown(input, { key })).toBe(true);
    }
  });

  it("does not open a submenu on ArrowRight in an empty field", () => {
    render(<CascadingDropdown options={nested} defaultOpen showMenuSearch />);
    const input = screen.getByRole("textbox", { name: "Search menu" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(document.querySelector("[data-cascading-submenu]")).toBeNull();
  });
});

describe("loading", () => {
  it("renders no skeleton wrapper at all with shimmerCount={0}", () => {
    render(
      <CascadingDropdown options={[]} loading loadingContent="Fetching" shimmerCount={0} defaultOpen classes={{ loading: "the-loading" }} />,
    );
    expect(document.querySelectorAll(".the-loading")).toHaveLength(1);
    expect(screen.getByText("Fetching")).toHaveAttribute("role", "status");
  });

  it("shows the field's error message, not the empty content, in a submenu whose load failed", async () => {
    const lazy: CascadingOption[] = [{ value: "design", label: "Design", hasChildren: true }];
    function Field() {
      const [message, setMessage] = useState<string | null>(null);
      return (
        <CascadingDropdown
          options={lazy}
          defaultOpen
          loadChildren={() => Promise.reject(new Error("down"))}
          onLoadError={() => setMessage("Couldn't load the teams.")}
          error={message !== null}
          errorMessage={message}
          emptyContent="No teams in this department."
        />
      );
    }
    render(<Field />);
    movePointerOnto(screen.getByRole("menuitem", { name: /Design/ }));
    const submenu = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).toHaveTextContent("Couldn't load the teams.");
      return el!;
    });
    expect(submenu).not.toHaveTextContent("No teams in this department.");
  });
});

describe("the inert-loader warning", () => {
  it("waits for options that are still loading instead of warning about an empty list", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const load = async () => [];
    const { rerender } = render(<CascadingDropdown options={[]} loadChildren={load} />);
    rerender(<CascadingDropdown options={[{ value: "a", label: "A", hasChildren: true }]} loadChildren={load} />);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("hasChildren"))).toHaveLength(0);
    warn.mockRestore();
  });
});

describe("the trigger's value", () => {
  it("isolates the text's direction and carries the whole selection as a title", () => {
    render(<CascadingDropdown options={nested} defaultValue={{ veg: ["carrot", "leek"] }} />);
    const value = screen.getByText("Vegetables: Carrot, Leek");
    expect(value.tagName).toBe("BDI");
    expect(value.parentElement).toHaveAttribute("title", "Vegetables: Carrot, Leek");
  });

  it("marks the parent row that holds the selection", () => {
    render(<CascadingDropdown options={nested} defaultValue={{ fruits: "apple" }} defaultOpen />);
    expect(screen.getByRole("menuitem", { name: /Fruits/ })).toHaveAttribute("data-has-selection");
    expect(screen.getByRole("menuitem", { name: /Vegetables/ })).not.toHaveAttribute("data-has-selection");
  });
});

describe("a custom searchIcon with the submenu's own slot", () => {
  it("takes the subSearchIcon classes in the submenu and the searchIcon classes in the menu", async () => {
    render(
      <CascadingDropdown
        options={nested}
        defaultOpen
        showMenuSearch
        showSubmenuSearch
        searchIcon={<svg data-testid="icon" className="w-5 h-5" />}
        classes={{ searchIcon: "w-5 h-5 menu-icon", subSearchIcon: "w-3 h-3 sub-icon" }}
      />,
    );
    movePointerOnto(screen.getByRole("menuitem", { name: /Fruits/ }));
    const submenu = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).not.toBeNull();
      return el!;
    });
    const subIcon = within(submenu).getByTestId("icon");
    expect(subIcon).toHaveClass("w-3", "h-3", "sub-icon");
    expect(subIcon).not.toHaveClass("w-5");
    const menuIcon = screen.getAllByTestId("icon").find((el) => !submenu.contains(el))!;
    expect(menuIcon).toHaveClass("menu-icon", "w-5");
  });
});

describe("a submenu with no room beside its row", () => {
  let restore: () => void;
  beforeEach(() => {
    // Every box 700 px wide in a 1024 px viewport: neither side of the row
    // holds the submenu, so it opens under it.
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      return { x: 0, y: 0, top: 0, left: 0, right: 700, bottom: 40, width: 700, height: 40, toJSON: () => ({}) } as DOMRect;
    };
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
    };
  });
  afterEach(() => restore());

  it("closes when its row is pressed again, so the rows it covers can be reached", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    const fruits = screen.getByRole("menuitem", { name: /Fruits/ });
    await act(async () => press(fruits));
    const submenu = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).toHaveAttribute("data-side", "bottom");
      return el!;
    });
    expect(submenu).toBeInTheDocument();

    await act(async () => press(fruits));
    expect(document.querySelector("[data-cascading-submenu]")).toBeNull();
    expect(fruits).toHaveAttribute("aria-expanded", "false");
  });

  it("points every row's chevron down at it, not sideways", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom"));
    for (const row of screen.getAllByRole("menuitem")) {
      const chevron = row.querySelector("svg")!;
      expect(chevron).toHaveClass("rotate-90");
      expect(chevron.getAttribute("class")).not.toMatch(/scale-x/);
    }
  });

  it("points the chevrons down before any submenu has opened", async () => {
    // 800 px: the guessed submenu width fits on neither side of the row either.
    const { innerWidth } = window;
    Object.assign(window, { innerWidth: 800 });
    try {
      render(<CascadingDropdown options={nested} defaultOpen />);
      await waitFor(() => expect(screen.getAllByRole("menuitem")[0].querySelector("svg")).toHaveClass("rotate-90"));
    } finally {
      Object.assign(window, { innerWidth });
    }
  });

  /** Fruits' submenu, open under its row. */
  const openUnderRow = async () => {
    const fruits = screen.getByRole("menuitem", { name: /Fruits/ });
    await act(async () => press(fruits));
    const submenu = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).toHaveAttribute("data-side", "bottom");
      return el!;
    });
    return { fruits, submenu };
  };
  const stillOpenAfterDelay = async () => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 250));
    });
    return document.querySelector("[data-cascading-submenu]") !== null;
  };

  // V-1: stacked, it covers the rows after its row. Staying open wherever the
  // mouse went, the rows under it could only be reached by pressing its row
  // again or by Escape, and hovering where Vegetables sits reached Fruits' items.
  it("closes when the mouse leaves it for somewhere other than its row", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    const { submenu } = await openUnderRow();
    fireEvent.pointerOut(submenu, { pointerType: "mouse", relatedTarget: document.body });
    expect(await stillOpenAfterDelay()).toBe(false);
    expect(screen.getByRole("menuitem", { name: /Fruits/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when the mouse leaves the rows for outside the menu", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    const { fruits } = await openUnderRow();
    fireEvent.pointerOut(fruits, { pointerType: "mouse", relatedTarget: document.body });
    expect(await stillOpenAfterDelay()).toBe(false);
  });

  it("stays open when the mouse goes back to its row, comes back in time, or a touch lifts off it", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    const { fruits, submenu } = await openUnderRow();
    fireEvent.pointerOut(submenu, { pointerType: "mouse", relatedTarget: fruits });
    expect(await stillOpenAfterDelay()).toBe(true);
    fireEvent.pointerOut(fruits, { pointerType: "mouse", relatedTarget: submenu });
    expect(await stillOpenAfterDelay()).toBe(true);
    fireEvent.pointerOut(submenu, { pointerType: "mouse", relatedTarget: document.body });
    fireEvent.mouseEnter(submenu);
    fireEvent.mouseOver(submenu);
    expect(await stillOpenAfterDelay()).toBe(true);
    fireEvent.pointerOut(submenu, { pointerType: "touch", relatedTarget: document.body });
    expect(await stillOpenAfterDelay()).toBe(true);
  });

  it("sits flush under its row, leaving no strip of the next row to cross", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    const { submenu } = await openUnderRow();
    // Every mocked row ends at 40 px: a 4 px gap put the submenu at 44.
    await waitFor(() => expect(submenu.style.top).toBe("40px"));
  });

  it("is capped to the room under its row", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).toHaveAttribute("data-side", "bottom");
      expect(el!.style.maxHeight).not.toBe("");
    });
  });
});


describe("a keyboard open of a menu whose options are still loading", () => {
  it("highlights and focuses the first option when they arrive", async () => {
    const regions: CascadingOption[] = [
      { value: "africa", label: "Africa", children: [{ value: "eg", label: "Egypt" }] },
      { value: "asia", label: "Asia", children: [{ value: "jp", label: "Japan" }] },
    ];
    const { rerender } = render(<CascadingDropdown options={[]} loading shimmerCount={0} />);
    const trigger = screen.getByRole("button");
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    rerender(<CascadingDropdown options={regions} shimmerCount={0} />);

    const africa = await screen.findByRole("menuitem", { name: /Africa/ });
    // It stayed on the trigger with nothing highlighted: ArrowRight did
    // nothing and Enter closed the menu.
    expect(africa).toHaveAttribute("data-highlighted");
    await waitFor(() => expect(document.activeElement).toBe(africa));
    fireEvent.keyDown(africa, { key: "ArrowRight" });
    expect(await screen.findByRole("menuitemradio", { name: "Egypt" })).toBeInTheDocument();
  });

  it("leaves a pointer open with nothing highlighted", async () => {
    const { rerender } = render(<CascadingDropdown options={[]} loading shimmerCount={0} />);
    await act(async () => press(screen.getByRole("button")));
    rerender(<CascadingDropdown options={nested} shimmerCount={0} />);
    expect(screen.getByRole("menuitem", { name: /Fruits/ })).not.toHaveAttribute("data-highlighted");
  });
});

describe("the arrow toward the submenu from the search field", () => {
  it("opens the highlighted parent's submenu when the caret is at the end of the query", () => {
    render(<CascadingDropdown options={nested} defaultOpen showMenuSearch />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Search menu" });
    fireEvent.change(input, { target: { value: "fru" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    input.setSelectionRange(3, 3);
    expect(fireEvent.keyDown(input, { key: "ArrowRight" })).toBe(false);
    expect(screen.getByRole("menuitemradio", { name: "Apple" })).toBeInTheDocument();
  });

  it("still moves the caret when it is inside the query", () => {
    render(<CascadingDropdown options={nested} defaultOpen showMenuSearch />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Search menu" });
    fireEvent.change(input, { target: { value: "fru" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    input.setSelectionRange(1, 1);
    expect(fireEvent.keyDown(input, { key: "ArrowRight" })).toBe(true);
    expect(document.querySelector("[data-cascading-submenu]")).toBeNull();
  });
});

/**
 * A phone-sized page (390x664) with the trigger in its lower half: the menu
 * opens above the trigger, and no submenu fits beside a row.
 */
describe("a submenu under its row when the menu opened above the trigger", () => {
  let restore: () => void;
  const mockLayout = (rowTop: number, submenuHeight: number, triggerTop = 431) => {
    const original = Element.prototype.getBoundingClientRect;
    const { innerWidth, innerHeight } = window;
    Object.assign(window, { innerWidth: 390, innerHeight: 664 });
    const box = (left: number, top: number, width: number, height: number) =>
      ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.matches("button[aria-haspopup]")) return box(37, triggerTop, 316, 42);
      // The menu's search field, the row above the first one.
      if (this.matches("[data-cascading-menu] > div") && this.querySelector(":scope > input")) return box(37, rowTop - 40, 316, 37);
      if (this.matches("[data-cascading-submenu]")) return box(37, 0, 316, submenuHeight);
      if (this.matches("[data-cascading-menu]")) return box(37, 0, 316, 202);
      if (this.matches("[data-has-submenu]")) return box(37, rowTop, 316, 40);
      return box(37, 0, 316, 40);
    };
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
      Object.assign(window, { innerWidth, innerHeight });
    };
  };
  afterEach(() => restore());

  const openFruits = async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "top"));
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
  };

  it("opens above its row when under it would run over the trigger", async () => {
    // Under the row: 154 px down to the trigger for a 240 px submenu; above it, 217.
    mockLayout(229, 240);
    await openFruits();
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "top"));
  });

  it("stops short of the trigger when under its row has the more room", async () => {
    // Under the row: 323 px down to the trigger for a 400 px submenu; above it, 48.
    mockLayout(60, 400);
    await openFruits();
    await waitFor(() => {
      const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(submenu).toHaveAttribute("data-side", "bottom");
      expect(submenu!.style.maxHeight).toBe("323px");
    });
  });

  it("stays under its row rather than cover the menu's search field", async () => {
    // The first row, just under the search field: above it, no room at all
    // that does not hide the field.
    mockLayout(229, 240);
    render(<CascadingDropdown options={nested} defaultOpen showMenuSearch />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "top"));
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => {
      const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(submenu).toHaveAttribute("data-side", "bottom");
      expect(submenu!.style.maxHeight).toBe("154px");
    });
  });
});

/**
 * The same phone page with the trigger in the middle (330-372): the menu opens
 * under it, and a row near the bottom of the screen has little room below.
 */
describe("a submenu under its row when the menu opened below the trigger", () => {
  let restore: () => void;
  const mockLayout = (rowTop: number, submenuHeight: number) => {
    const original = Element.prototype.getBoundingClientRect;
    const { innerWidth, innerHeight } = window;
    Object.assign(window, { innerWidth: 390, innerHeight: 664 });
    const box = (left: number, top: number, width: number, height: number) =>
      ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.matches("button[aria-haspopup]")) return box(37, 330, 316, 42);
      if (this.matches("[data-cascading-submenu]")) return box(37, 0, 316, submenuHeight);
      if (this.matches("[data-cascading-menu]")) return box(37, 0, 316, 202);
      if (this.matches("[data-has-submenu]")) return box(37, rowTop, 316, 40);
      return box(37, 0, 316, 40);
    };
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
      Object.assign(window, { innerWidth, innerHeight });
    };
  };
  afterEach(() => restore());

  const openFruits = async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "bottom"));
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
  };

  it("opens above its row, stopping short of the trigger, when there is more room there", async () => {
    // Under the row: 75 px to the bottom of the screen for a 150 px submenu;
    // above it, 157 px up to the trigger's gap, which holds it.
    mockLayout(537, 150);
    await openFruits();
    await waitFor(() => {
      const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(submenu).toHaveAttribute("data-side", "top");
      expect(submenu!.style.maxHeight).toBe("157px");
    });
  });

  it("points the chevron up at a submenu drawn over its row", async () => {
    mockLayout(537, 150);
    await openFruits();
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "top"));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Fruits/ }).querySelector("svg")).toHaveClass("-rotate-90"));
  });

  it("runs over the trigger, as far as it needs, when short of it holds it on neither side", async () => {
    // V-11. Under the row: 75 px; above it, 157 px up to the trigger's gap,
    // for a 240 px submenu. Stopping short left a small popup scrolling.
    mockLayout(537, 240);
    await openFruits();
    await waitFor(() => {
      const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(submenu).toHaveAttribute("data-side", "top");
      expect(submenu!.style.maxHeight).toBe("240px");
    });
  });

  it("runs over the trigger no further than the viewport's margin", async () => {
    // 525 px from the row up to the top margin, for a 700 px submenu.
    mockLayout(537, 700);
    await openFruits();
    await waitFor(() => {
      const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(submenu).toHaveAttribute("data-side", "top");
      expect(submenu!.style.maxHeight).toBe("525px");
    });
  });

  it("stays under its row when it fits there", async () => {
    mockLayout(400, 160);
    await openFruits();
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom"));
    await act(async () => new Promise((r) => setTimeout(r, 50)));
    expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom");
  });
});

/**
 * V-10. A submenu whose children load opens as a one-line "Loading..." that
 * fits under its row, and outgrows it when they arrive. Flipping it from the
 * ResizeObserver's callback resized the surface `useAnchoredPosition`
 * observes in the same frame: "ResizeObserver loop completed with
 * undelivered notifications", an uncaught error on `window`, on every async
 * submenu on a phone.
 */
describe("a submenu that outgrows the room under its row", () => {
  let restore: () => void;
  /** The submenu's height: one line while it loads, four rows after. */
  let grown = () => !!document.querySelector("[data-cascading-submenu] [role='menuitemradio']");
  let callbacks: ResizeObserverCallback[] = [];
  beforeEach(() => {
    grown = () => !!document.querySelector("[data-cascading-submenu] [role='menuitemradio']");
    callbacks = [];
    const original = Element.prototype.getBoundingClientRect;
    const { innerWidth, innerHeight } = window;
    const OriginalObserver = globalThis.ResizeObserver;
    Object.assign(window, { innerWidth: 390, innerHeight: 664 });
    const box = (left: number, top: number, width: number, height: number) =>
      ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.matches("button[aria-haspopup]")) return box(37, 330, 316, 42);
      if (this.matches("[data-cascading-submenu]")) return box(37, 0, 316, grown() ? 160 : 40);
      if (this.matches("[data-cascading-menu]")) return box(37, 0, 316, 202);
      if (this.matches("[data-has-submenu]")) return box(37, 537, 316, 40);
      return box(37, 0, 316, 40);
    };
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
      Object.assign(window, { innerWidth, innerHeight });
      globalThis.ResizeObserver = OriginalObserver;
    };
  });
  afterEach(() => restore());

  const oceania: CascadingOption[] = [{ value: "oceania", label: "Oceania", hasChildren: true }];
  const countries = ["Australia", "Fiji", "New Zealand", "Papua New Guinea"].map((label) => ({ value: label, label }));

  it("opens above its row in the commit its children arrive in", async () => {
    let resolve: (options: CascadingOption[]) => void = () => {};
    const load = () => new Promise<CascadingOption[]>((r) => (resolve = r));
    render(<CascadingDropdown options={oceania} loadChildren={load} defaultOpen />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "bottom"));
    await act(async () => press(screen.getByRole("menuitem", { name: /Oceania/ })));
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom"));

    // No observer reports the growth (the stub never calls back): the commit
    // that renders the children is what reads it.
    // 160 px against 157 short of the trigger and 75 under the row: over the
    // trigger, as far as it needs.
    await act(async () => resolve(countries));
    const submenu = document.querySelector<HTMLElement>("[data-cascading-submenu]");
    expect(submenu).toHaveAttribute("data-side", "top");
    expect(submenu!.style.maxHeight).toBe("160px");
  });

  it("does not resize the surface from inside the ResizeObserver's callback", async () => {
    let tall = false;
    grown = () => tall;
    render(<CascadingDropdown options={nested} defaultOpen />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "bottom"));
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom"));
    await act(async () => new Promise((r) => setTimeout(r, 50)));
    expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom");

    // It grows some other way, and every observer hears of it.
    tall = true;
    const surface = document.querySelector<HTMLElement>("[data-cascading-submenu]")!;
    const before = surface.getAttribute("style");
    act(() => {
      for (const callback of callbacks) callback([], {} as ResizeObserver);
      // Still inside the callbacks' turn: nothing was flushed into the DOM.
      expect(surface.getAttribute("style")).toBe(before);
      expect(surface).toHaveAttribute("data-side", "bottom");
    });
    // A frame later it flips.
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "top"));
  });

  it("grows by what it still overflows once placed, as its labels wrap again", async () => {
    let tall = false;
    grown = () => tall;
    render(<CascadingDropdown options={nested} defaultOpen />);
    await waitFor(() => expect(document.querySelector("[data-cascading-menu]")).toHaveAttribute("data-side", "bottom"));
    tall = true;
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    const surface = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-cascading-submenu]");
      expect(el).toHaveAttribute("data-side", "top");
      expect(el!.style.maxHeight).toBe("160px");
      return el!;
    });

    // At its new width its text takes 2 px more than it was given.
    const panel = surface.firstElementChild as HTMLElement;
    Object.defineProperty(panel, "clientHeight", { configurable: true, value: 158 });
    Object.defineProperty(panel, "scrollHeight", { configurable: true, value: 160 });
    act(() => {
      for (const callback of callbacks) callback([], {} as ResizeObserver);
    });
    await waitFor(() => expect(surface.style.maxHeight).toBe("162px"));
  });
});

/**
 * `submenuSide="start"` at 768, the trigger against the page's left edge: no
 * room on the left, so the submenu opens on the right.
 */
describe("a submenu flipped away from the side it asks for", () => {
  let restore: () => void;
  beforeEach(() => {
    const original = Element.prototype.getBoundingClientRect;
    const { innerWidth, innerHeight } = window;
    Object.assign(window, { innerWidth: 768, innerHeight: 900 });
    const box = (left: number, top: number, width: number, height: number) =>
      ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.matches("button[aria-haspopup]")) return box(49, 429, 288, 42);
      if (this.matches("[data-cascading-submenu]")) return box(0, 0, 184, 160);
      if (this.matches("[data-cascading-menu]")) return box(49, 475, 288, 122);
      return box(49, 476, 288, 40);
    };
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
      Object.assign(window, { innerWidth, innerHeight });
    };
  });
  afterEach(() => restore());

  it("points its chevrons, and opens with the arrow, toward the side it opens on", async () => {
    render(<CascadingDropdown options={nested} submenuSide="start" />);
    const trigger = screen.getByRole("button");
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    const fruits = screen.getByRole("menuitem", { name: /Fruits/ });
    const chevron = () => fruits.querySelector("svg")!;
    // Every row pointed left, at the side with no room.
    await waitFor(() => expect(chevron()).not.toHaveClass("-scale-x-100"));
    expect(chevron()).toHaveClass("rtl:-scale-x-100");

    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(document.querySelector("[data-cascading-submenu]")).toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    const submenu = await waitFor(() => {
      const el = document.querySelector("[data-cascading-submenu]");
      expect(el).toHaveAttribute("data-side", "right");
      return el!;
    });
    expect(within(submenu as HTMLElement).getByRole("menuitemradio", { name: "Apple" })).toBeInTheDocument();
  });

  it("keeps the side it asks for where that side has room", async () => {
    Object.assign(window, { innerWidth: 1440 });
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const r = original.call(this);
      const left = r.left + 300;
      return { ...r, x: left, left, right: left + r.width, toJSON: () => ({}) } as DOMRect;
    };
    render(<CascadingDropdown options={nested} submenuSide="start" />);
    const trigger = screen.getByRole("button");
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    const fruits = screen.getByRole("menuitem", { name: /Fruits/ });
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    });
    expect(fruits.querySelector("svg")).toHaveClass("-scale-x-100");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "left"));
  });
});

/**
 * "Full Width" at 1440: a 1038 px menu with 61 px to its right. Flipped to the
 * other side, its submenu drew over the docs sidebar, 500 px from where the
 * pointer entered the row. Under the row, the way 768 already drew it, it
 * stays by the pointer.
 */
describe("a full-width menu's submenu with no room on its side", () => {
  let restore: () => void;
  beforeEach(() => {
    const original = Element.prototype.getBoundingClientRect;
    const { innerWidth, innerHeight } = window;
    Object.assign(window, { innerWidth: 1440, innerHeight: 900 });
    const box = (left: number, top: number, width: number, height: number) =>
      ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.matches("button[aria-haspopup]")) return box(341, 200, 1038, 42);
      if (this.matches("[data-cascading-submenu]")) return box(0, 0, 184, 120);
      if (this.matches("[data-cascading-menu]")) return box(341, 246, 1038, 120);
      if (this.matches("[data-has-submenu]")) return box(341, 250, 1038, 40);
      return box(341, 0, 1038, 40);
    };
    restore = () => {
      Element.prototype.getBoundingClientRect = original;
      Object.assign(window, { innerWidth, innerHeight });
    };
  });
  afterEach(() => restore());

  it("opens under its row rather than on the far side of the menu", async () => {
    render(<CascadingDropdown options={nested} defaultOpen fullWidth />);
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "bottom"));
    expect(screen.getByRole("menuitem", { name: /Fruits/ }).querySelector("svg")).toHaveClass("rotate-90");
  });

  it("still flips to the other side when the menu is not full width", async () => {
    render(<CascadingDropdown options={nested} defaultOpen />);
    await act(async () => press(screen.getByRole("menuitem", { name: /Fruits/ })));
    await waitFor(() => expect(document.querySelector("[data-cascading-submenu]")).toHaveAttribute("data-side", "left"));
  });
});
