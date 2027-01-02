import { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb } from "../index.js";
import type { BreadcrumbItem } from "../utils/types.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

const items: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "products", label: "Products" },
  { id: "shoes", label: "Shoes" },
];

describe("Breadcrumb", () => {
  describe("Rendering", () => {
    it("renders all items", () => {
      render(<Breadcrumb items={items} />);

      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Products")).toBeInTheDocument();
      expect(screen.getByText("Shoes")).toBeInTheDocument();
    });

    it("renders as a nav element", () => {
      render(<Breadcrumb items={items} />);

      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("renders an ordered list", () => {
      render(<Breadcrumb items={items} />);

      const nav = screen.getByRole("navigation");
      const list = within(nav).getByRole("list");
      expect(list.tagName).toBe("OL");
    });

    it("renders items as list items", () => {
      render(<Breadcrumb items={items} />);

      // Separators have role="presentation", so only item <li>s are listitem
      const listItems = screen.getAllByRole("listitem");
      expect(listItems.length).toBe(3);
    });
  });

  describe("Aria attributes", () => {
    it("renders nav with default aria-label", () => {
      render(<Breadcrumb items={items} />);

      expect(screen.getByRole("navigation")).toHaveAttribute("aria-label", "Breadcrumb");
    });

    it("applies custom aria-label", () => {
      render(<Breadcrumb items={items} aria-label="Site navigation" />);

      expect(screen.getByRole("navigation", { name: "Site navigation" })).toBeInTheDocument();
    });

    it("marks the last item with aria-current=page", () => {
      render(<Breadcrumb items={items} />);

      // Last item renders as a <span> with aria-current="page"
      const lastItemSpan = screen.getByText("Shoes").closest("[aria-current]") ?? screen.getByText("Shoes");
      expect(lastItemSpan).toHaveAttribute("aria-current", "page");
    });

    it("does not mark non-last items with aria-current", () => {
      render(<Breadcrumb items={items} />);

      const firstItem = screen.getByText("Home");
      expect(firstItem).not.toHaveAttribute("aria-current");
    });
  });

  describe("Separator", () => {
    it("marks its default chevron separators to mirror in a right-to-left page", () => {
      const { container } = render(<Breadcrumb items={items} />);
      const chevrons = container.querySelectorAll('li[role="presentation"] svg');
      expect(chevrons.length).toBe(2);
      for (const svg of chevrons) expect(svg).toHaveClass("rtl:-scale-x-100");
    });

    it("renders separators between items", () => {
      const { container } = render(<Breadcrumb items={items} />);

      // Separators have role="presentation" and aria-hidden="true"
      const separators = container.querySelectorAll('li[role="presentation"]');
      expect(separators.length).toBe(2);
    });

    it("separators have aria-hidden", () => {
      const { container } = render(<Breadcrumb items={items} />);

      const separators = container.querySelectorAll('li[role="presentation"]');
      separators.forEach((sep) => {
        expect(sep).toHaveAttribute("aria-hidden", "true");
      });
    });

    it("renders custom separator content", () => {
      render(
        <Breadcrumb items={items} separator={<span data-testid="custom-sep">/</span>} />
      );

      const separators = screen.getAllByTestId("custom-sep");
      expect(separators.length).toBe(2);
      expect(separators[0]).toHaveTextContent("/");
    });
  });

  describe("Truncation with ellipsis", () => {
    const manyItems: BreadcrumbItem[] = [
      { id: "1", label: "Home" },
      { id: "2", label: "Category" },
      { id: "3", label: "Subcategory" },
      { id: "4", label: "Products" },
      { id: "5", label: "Details" },
    ];

    it("truncates items when exceeding maxVisible", () => {
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("data-truncated", "true");
    });

    it("shows ellipsis button when truncated", () => {
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      expect(ellipsisButton).toBeInTheDocument();
      expect(ellipsisButton).toHaveAttribute("aria-haspopup", "menu");
    });

    it("always shows first and last items when truncated", () => {
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Details")).toBeInTheDocument();
    });

    it("does not truncate when items fit within maxVisible", () => {
      render(<Breadcrumb items={items} maxVisible={5} />);

      const nav = screen.getByRole("navigation");
      expect(nav).not.toHaveAttribute("data-truncated");
    });

    it("opens dropdown when ellipsis is clicked", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      expect(ellipsisButton).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("Click handling", () => {
    it("calls onItemClick when a non-last item is clicked", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();

      render(<Breadcrumb items={items} onItemClick={onItemClick} />);

      const homeButton = screen.getByText("Home");
      await user.click(homeButton);

      expect(onItemClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: "home", label: "Home" })
      );
    });

    it("calls item.onClick handler", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const itemsWithClick: BreadcrumbItem[] = [
        { id: "home", label: "Home", onClick },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithClick} />);

      await user.click(screen.getByText("Home"));

      expect(onClick).toHaveBeenCalled();
    });

    it("renders items with href as links", () => {
      const itemsWithHref: BreadcrumbItem[] = [
        { id: "home", label: "Home", href: "/" },
        { id: "about", label: "About", href: "/about" },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithHref} />);

      const homeLink = screen.getByText("Home").closest("a") ?? screen.getByText("Home");
      expect(homeLink.tagName).toBe("A");
      expect(homeLink).toHaveAttribute("href", "/");
    });
  });

  describe("Disabled items", () => {
    it("renders disabled items with aria-disabled", () => {
      const itemsWithDisabled: BreadcrumbItem[] = [
        { id: "home", label: "Home" },
        { id: "disabled", label: "Disabled", disabled: true },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithDisabled} />);

      // The disabled button wraps the content; find the button ancestor
      const disabledEl = screen.getByText("Disabled").closest("button") ?? screen.getByText("Disabled");
      expect(disabledEl).toHaveAttribute("aria-disabled", "true");
    });

    it("disabled items have data-disabled attribute", () => {
      const itemsWithDisabled: BreadcrumbItem[] = [
        { id: "home", label: "Home" },
        { id: "disabled", label: "Disabled", disabled: true },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithDisabled} />);

      const disabledEl = screen.getByText("Disabled").closest("button") ?? screen.getByText("Disabled");
      expect(disabledEl).toHaveAttribute("data-disabled", "true");
    });

    it("disabled items with href do not render as links", () => {
      const itemsWithDisabled: BreadcrumbItem[] = [
        { id: "home", label: "Home", href: "/", disabled: true },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithDisabled} />);

      const homeEl = screen.getByText("Home").closest("a");
      expect(homeEl).toBeNull();
    });
  });

  describe("Custom classes", () => {
    it("applies custom className to nav", () => {
      render(<Breadcrumb items={items} className="my-breadcrumb" />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveClass("my-breadcrumb");
    });

    it("applies custom inline styles", () => {
      render(<Breadcrumb items={items} style={{ marginTop: "10px" }} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveStyle({ marginTop: "10px" });
    });

    it("applies classes prop for sub-elements", () => {
      render(
        <Breadcrumb
          items={items}
          classes={{ root: "custom-root", list: "custom-list" }}
        />
      );

      const nav = screen.getByRole("navigation");
      expect(nav.className).toContain("custom-root");

      const list = within(nav).getByRole("list");
      expect(list.className).toContain("custom-list");
    });
  });

  describe("Icons", () => {
    it("renders item with icon", () => {
      const itemsWithIcon: BreadcrumbItem[] = [
        { id: "home", label: "Home", icon: <span data-testid="home-icon">H</span> },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithIcon} />);

      expect(screen.getByTestId("home-icon")).toBeInTheDocument();
    });

    it("renders icon on the left by default", () => {
      const itemsWithIcon: BreadcrumbItem[] = [
        { id: "home", label: "Home", icon: <span data-testid="icon">I</span> },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithIcon} />);

      const icon = screen.getByTestId("icon");
      const label = screen.getByText("Home");
      // Icon should come before the label in the DOM
      const parent = icon.closest("button") ?? icon.parentElement!;
      const children = Array.from(parent.children);
      const iconIndex = children.findIndex((c) => c.contains(icon));
      const labelIndex = children.findIndex((c) => c.contains(label));
      expect(iconIndex).toBeLessThan(labelIndex);
    });

    it("renders icon at the end when iconPosition is end", () => {
      const itemsWithIcon: BreadcrumbItem[] = [
        { id: "home", label: "Home", icon: <span data-testid="icon">I</span>, iconPosition: "end" },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithIcon} />);

      const icon = screen.getByTestId("icon");
      const label = screen.getByText("Home");
      const parent = icon.closest("button") ?? icon.parentElement!;
      const children = Array.from(parent.children);
      const iconIndex = children.findIndex((c) => c.contains(icon));
      const labelIndex = children.findIndex((c) => c.contains(label));
      expect(iconIndex).toBeGreaterThan(labelIndex);
    });

    it("icon wrapper has aria-hidden", () => {
      const itemsWithIcon: BreadcrumbItem[] = [
        { id: "home", label: "Home", icon: <span data-testid="icon">I</span> },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithIcon} />);

      const iconWrapper = screen.getByTestId("icon").closest("[aria-hidden]");
      expect(iconWrapper).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("Truncation Advanced", () => {
    const manyItems: BreadcrumbItem[] = [
      { id: "1", label: "Root" },
      { id: "2", label: "Level1" },
      { id: "3", label: "Level2" },
      { id: "4", label: "Level3" },
      { id: "5", label: "Level4" },
      { id: "6", label: "Current" },
    ];

    it("shows first item and last N-1 items based on maxVisible", () => {
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      expect(screen.getByText("Root")).toBeInTheDocument();
      // Last 2 items visible (maxVisible=3 means first + last 2)
      expect(screen.getByText("Level4")).toBeInTheDocument();
      expect(screen.getByText("Current")).toBeInTheDocument();
      expect(screen.queryByText("Level1")).not.toBeInTheDocument();
      expect(screen.queryByText("Level2")).not.toBeInTheDocument();
      expect(screen.queryByText("Level3")).not.toBeInTheDocument();
    });

    it("shows collapsed items in dropdown when ellipsis is clicked", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      // Dropdown renders via portal; query collapsed items directly
      const menu = document.querySelector("[role='menu']");
      expect(menu).toBeInTheDocument();
      expect(screen.getByText("Level1")).toBeInTheDocument();
      expect(screen.getByText("Level2")).toBeInTheDocument();
      expect(screen.getByText("Level3")).toBeInTheDocument();
    });

    it("closes dropdown when clicking an item in it", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();
      render(<Breadcrumb items={manyItems} maxVisible={3} onItemClick={onItemClick} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      const menuItems = document.querySelectorAll("[role='menuitem']");
      const level1Item = Array.from(menuItems).find(el => el.textContent?.includes("Level1"));
      expect(level1Item).toBeTruthy();
      await user.click(level1Item!);

      expect(onItemClick).toHaveBeenCalledWith(expect.objectContaining({ id: "2", label: "Level1" }));
      expect(document.querySelector("[role='menu']")).not.toBeInTheDocument();
    });

    it("enforces minimum maxVisible of 2", () => {
      render(<Breadcrumb items={manyItems} maxVisible={1} />);

      // Even with maxVisible=1, it should show at least 2 (first + last)
      expect(screen.getByText("Root")).toBeInTheDocument();
      expect(screen.getByText("Current")).toBeInTheDocument();
      // Ellipsis should be present since there are collapsed items
      expect(screen.getByRole("button", { name: /collapsed breadcrumb/i })).toBeInTheDocument();
    });

    it("calls onDropdownOpenChange when dropdown opens and closes", async () => {
      const user = userEvent.setup();
      const onDropdownOpenChange = vi.fn();
      render(
        <Breadcrumb
          items={manyItems}
          maxVisible={3}
          onDropdownOpenChange={onDropdownOpenChange}
        />,
      );

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });

      await user.click(ellipsisButton);
      expect(onDropdownOpenChange).toHaveBeenCalledWith(true);

      await user.click(ellipsisButton);
      expect(onDropdownOpenChange).toHaveBeenCalledWith(false);
      expect(onDropdownOpenChange).toHaveBeenCalledTimes(2);
    });

    it("does not call onDropdownOpenChange on mount", () => {
      // It did, under StrictMode: the callback lived in an effect guarded by a
      // `mountedRef`, and the double invoke sets the ref on the first pass and
      // walks past the guard on the second. The demo page printed "Dropdown
      // closed" on arrival, with nothing opened. StrictMode here, because
      // without it this passes against the very shape it exists to catch.
      const onDropdownOpenChange = vi.fn();
      render(
        <StrictMode>
          <Breadcrumb
            items={manyItems}
            maxVisible={3}
            onDropdownOpenChange={onDropdownOpenChange}
          />
        </StrictMode>,
      );
      expect(onDropdownOpenChange).not.toHaveBeenCalled();
    });

    it("sets data-dropdown-open on nav when dropdown is open", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const nav = screen.getByRole("navigation");
      expect(nav).not.toHaveAttribute("data-dropdown-open");

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      expect(nav).toHaveAttribute("data-dropdown-open", "true");
    });
  });

  describe("Custom Separator", () => {
    it("renders custom separator component", () => {
      const CustomSeparator = ({ style }: { style?: React.CSSProperties }) => (
        <span data-testid="custom-sep-icon" style={style}>&gt;</span>
      );

      render(<Breadcrumb items={items} separator={<CustomSeparator />} />);

      const seps = screen.getAllByTestId("custom-sep-icon");
      expect(seps.length).toBe(2);
    });

    it("uses default ChevronRightIcon when no separator provided", () => {
      const { container } = render(<Breadcrumb items={items} />);

      const svgs = container.querySelectorAll('li[role="presentation"] svg');
      expect(svgs.length).toBe(2);
    });
  });

  describe("Disabled Items Advanced", () => {
    it("does not call onItemClick for disabled items", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();
      const itemsWithDisabled: BreadcrumbItem[] = [
        { id: "home", label: "Home" },
        { id: "disabled", label: "Disabled", disabled: true },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithDisabled} onItemClick={onItemClick} />);

      const disabledBtn = screen.getByText("Disabled").closest("button")!;
      await user.click(disabledBtn);

      expect(onItemClick).not.toHaveBeenCalled();
    });

    it("disabled items in dropdown have data-disabled and aria-disabled", async () => {
      const user = userEvent.setup();
      const manyItemsWithDisabled: BreadcrumbItem[] = [
        { id: "1", label: "Root" },
        { id: "2", label: "DisabledMiddle", disabled: true },
        { id: "3", label: "Middle2" },
        { id: "4", label: "Middle3" },
        { id: "5", label: "Current" },
      ];

      render(<Breadcrumb items={manyItemsWithDisabled} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      const menuItems = document.querySelectorAll("[role='menuitem']");
      const disabledMenuItem = Array.from(menuItems).find(el => el.textContent?.includes("DisabledMiddle"));
      expect(disabledMenuItem).toBeTruthy();
      expect(disabledMenuItem!).toHaveAttribute("aria-disabled", "true");
      expect(disabledMenuItem!).toHaveAttribute("data-disabled", "true");
    });
  });

  describe("Tooltip on Items", () => {
    it("does not render tooltip when showTooltips is false", () => {
      const itemsWithTooltip: BreadcrumbItem[] = [
        { id: "home", label: "Home", tooltip: "Go to homepage" },
        { id: "current", label: "Current" },
      ];

      const { container } = render(
        <Breadcrumb items={itemsWithTooltip} showTooltips={false} />,
      );

      expect(container.querySelector("[data-tooltip]")).not.toBeInTheDocument();
    });
  });

  describe("Active (Last) Item Styling", () => {
    it("last item has data-state=active", () => {
      render(<Breadcrumb items={items} />);

      const lastItem = screen.getByText("Shoes").closest("[data-state]");
      expect(lastItem).toHaveAttribute("data-state", "active");
    });

    it("non-last items have data-state=inactive", () => {
      render(<Breadcrumb items={items} />);

      const firstItem = screen.getByText("Home").closest("[data-state]");
      expect(firstItem).toHaveAttribute("data-state", "inactive");
    });

    it("last item renders as span (not button or link)", () => {
      render(<Breadcrumb items={items} />);

      const lastItem = screen.getByText("Shoes").closest("span");
      expect(lastItem).toBeInTheDocument();
      expect(lastItem!.tagName).toBe("SPAN");
    });

    it("last item with href still gets aria-current=page", () => {
      const itemsWithHref: BreadcrumbItem[] = [
        { id: "home", label: "Home", href: "/" },
        { id: "current", label: "Current", href: "/current" },
      ];

      render(<Breadcrumb items={itemsWithHref} />);

      const lastItem = screen.getByText("Current").closest("[aria-current]");
      expect(lastItem).toHaveAttribute("aria-current", "page");
    });
  });

  describe("Dropdown Keyboard Navigation", () => {
    const manyItems: BreadcrumbItem[] = [
      { id: "1", label: "Root" },
      { id: "2", label: "Level1" },
      { id: "3", label: "Level2" },
      { id: "4", label: "Level3" },
      { id: "5", label: "Current" },
    ];

    it("closes dropdown on Escape and returns focus to ellipsis", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      await user.click(ellipsisButton);

      expect(document.querySelector("[role='menu']")).toBeInTheDocument();

      await user.keyboard("{Escape}");

      expect(document.querySelector("[role='menu']")).not.toBeInTheDocument();
      expect(document.activeElement).toBe(ellipsisButton);
    });

    it("opens dropdown on ArrowDown when focused on ellipsis", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      ellipsisButton.focus();

      await user.keyboard("{ArrowDown}");

      expect(document.querySelector("[role='menu']")).toBeInTheDocument();
    });

    it("ellipsis button has aria-expanded and aria-haspopup", async () => {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} />);

      const ellipsisButton = screen.getByRole("button", { name: /collapsed breadcrumb/i });
      expect(ellipsisButton).toHaveAttribute("aria-haspopup", "menu");
      expect(ellipsisButton).toHaveAttribute("aria-expanded", "false");

      await user.click(ellipsisButton);

      expect(ellipsisButton).toHaveAttribute("aria-expanded", "true");
      expect(ellipsisButton).toHaveAttribute("aria-controls");
    });
  });

  describe("Custom Ellipsis", () => {
    it("renders custom ellipsis icon", () => {
      const CustomEllipsis = () => <span data-testid="custom-ellipsis">...</span>;
      const manyItems: BreadcrumbItem[] = [
        { id: "1", label: "Root" },
        { id: "2", label: "Level1" },
        { id: "3", label: "Level2" },
        { id: "4", label: "Level3" },
        { id: "5", label: "Current" },
      ];

      render(<Breadcrumb items={manyItems} maxVisible={3} ellipsisIcon={<CustomEllipsis />} />);

      expect(screen.getByTestId("custom-ellipsis")).toBeInTheDocument();
    });

    it("uses custom ellipsisAriaLabel", () => {
      const manyItems: BreadcrumbItem[] = [
        { id: "1", label: "Root" },
        { id: "2", label: "Level1" },
        { id: "3", label: "Level2" },
        { id: "4", label: "Current" },
      ];

      render(
        <Breadcrumb
          items={manyItems}
          maxVisible={3}
          ellipsisAriaLabel="Show more items"
        />,
      );

      expect(screen.getByRole("button", { name: "Show more items" })).toBeInTheDocument();
    });
  });

  describe("Content Prop", () => {
    it("renders custom content instead of label", () => {
      const itemsWithContent: BreadcrumbItem[] = [
        { id: "home", label: "Home", content: <span data-testid="custom-content">Custom Home</span> },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithContent} />);

      expect(screen.getByTestId("custom-content")).toBeInTheDocument();
      expect(screen.getByText("Custom Home")).toBeInTheDocument();
    });
  });

  describe("Unstyled Mode", () => {
    // ADR 001: the list default is "flex flex-wrap items-center gap-1" — the
    // first three are what make the crumbs a row, gap-1 is spacing.
    it("keeps the list's layout and drops its spacing when unstyled", () => {
      render(<Breadcrumb items={items} unstyled />);

      const nav = screen.getByRole("navigation");
      const list = within(nav).getByRole("list");
      expect(list).toHaveClass("flex", "flex-wrap", "items-center");
      expect(list).not.toHaveClass("gap-1");
    });
  });

  describe("Icon Size as String", () => {
    it("passes className when iconSize is a string", () => {
      render(<Breadcrumb items={items} iconSize="w-5 h-5" />);

      // When iconSize is a string, separator icons get className instead of style
      const nav = screen.getByRole("navigation");
      expect(nav).toBeInTheDocument();
      const svgs = document.querySelectorAll('li[role="presentation"] svg');
      expect(svgs.length).toBe(2);
      svgs.forEach((svg) => {
        expect(svg).toHaveClass("w-5");
        expect(svg).toHaveClass("h-5");
      });
    });
  });

  describe("Link Items with onClick handlers", () => {
    it("calls onItemClick and prevents default navigation for href items", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();
      const itemsWithHref: BreadcrumbItem[] = [
        { id: "home", label: "Home", href: "/home" },
        { id: "about", label: "About", href: "/about" },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithHref} onItemClick={onItemClick} />);

      const homeLink = screen.getByText("Home").closest("a")!;
      await user.click(homeLink);

      expect(onItemClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: "home", label: "Home" }),
      );
    });

    it("calls item.onClick for href items with onClick handler", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const itemsWithHref: BreadcrumbItem[] = [
        { id: "home", label: "Home", href: "/home", onClick },
        { id: "current", label: "Current" },
      ];

      render(<Breadcrumb items={itemsWithHref} />);

      const homeLink = screen.getByText("Home").closest("a")!;
      await user.click(homeLink);

      expect(onClick).toHaveBeenCalled();
    });
  });

  describe("Dropdown Menu Keyboard Navigation (Enter/Space on menu items)", () => {
    const manyItems: BreadcrumbItem[] = [
      { id: "1", label: "Root" },
      { id: "2", label: "Level1" },
      { id: "3", label: "Level2" },
      { id: "4", label: "Level3" },
      { id: "5", label: "Current" },
    ];

    it("selects item and closes dropdown when Enter pressed on menu item", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();

      render(
        <Breadcrumb
          items={manyItems}
          maxVisible={3}
          onItemClick={onItemClick}
        />,
      );

      const ellipsisButton = screen.getByRole("button", {
        name: /collapsed breadcrumb/i,
      });
      await user.click(ellipsisButton);

      await user.keyboard("{ArrowDown}");
      await user.keyboard("{Enter}");

      expect(onItemClick).toHaveBeenCalled();
      expect(document.querySelector("[role='menu']")).not.toBeInTheDocument();
    });

    it("selects item when Space pressed on menu item", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();

      render(
        <Breadcrumb
          items={manyItems}
          maxVisible={3}
          onItemClick={onItemClick}
        />,
      );

      const ellipsisButton = screen.getByRole("button", {
        name: /collapsed breadcrumb/i,
      });
      await user.click(ellipsisButton);

      await user.keyboard("{ArrowDown}");
      await user.keyboard(" ");

      expect(onItemClick).toHaveBeenCalled();
    });
  });
});

describe("Breadcrumb keepMounted", () => {
  const deep: BreadcrumbItem[] = Array.from({ length: 6 }, (_, i) => ({ id: `c${i}`, label: `Crumb ${i}`, href: `/c${i}` }));

  // Run I: the menu mounted only while open, so keepMounted did nothing.
  it("keeps the collapsed-items menu mounted, hidden and closed, before it is ever opened", () => {
    render(<Breadcrumb items={deep} maxVisible={3} keepMounted />);
    const menu = document.querySelector('[role="menu"]') as HTMLElement | null;
    expect(menu).not.toBeNull();
    expect(menu!.getAttribute("data-state")).toBe("closed");
    expect(menu!.style.display).toBe("none");
    expect(document.activeElement).toBe(document.body);
    // Control, folded in: without the prop, nothing changes.
    cleanup();
    render(<Breadcrumb items={deep} maxVisible={3} />);
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });


  it("opens the kept menu and focuses its first item, then hides it again on close", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={deep} maxVisible={3} keepMounted />);
    const ellipsis = screen.getByRole("button", { expanded: false });
    await user.click(ellipsis);
    const menu = document.querySelector('[role="menu"]') as HTMLElement;
    expect(menu.getAttribute("data-state")).toBe("open");
    expect(menu.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(menu.getAttribute("data-state")).toBe("closed");
    expect(menu.isConnected).toBe(true);
  });
});

describe("Breadcrumb menu focus and pointer behaviour (QA round 1)", () => {
  const trail: BreadcrumbItem[] = [
    { id: "home", label: "Home" },
    { id: "documentation", label: "Documentation" },
    { id: "themes", label: "Themes" },
    { id: "github", label: "GitHub" },
    { id: "components", label: "Components" },
    { id: "breadcrumb", label: "Breadcrumb" },
  ];

  const openByKeyboard = async (user: ReturnType<typeof userEvent.setup>) => {
    const ellipsis = screen.getByRole("button", { name: /collapsed breadcrumb/i });
    ellipsis.focus();
    await user.keyboard("{Enter}");
    return ellipsis;
  };

  // BC-01: the menu is portalled to the end of <body>, so a native Tab went on
  // from there — to the top of the page, or Shift+Tab to its last element.
  it("Tab in the menu moves on to the tab stop after the trigger, not past the portal", async () => {
    // jsdom lays nothing out, so every element reads as unrendered.
    const rects = vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
    const user = userEvent.setup();
    render(
      <>
        <Breadcrumb items={trail} maxVisible={3} onItemClick={() => {}} />
        <button type="button">After the page</button>
      </>,
    );
    await openByKeyboard(user);
    expect(screen.getByRole("menuitem", { name: "Documentation" })).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(document.querySelector("[role='menu']")).toBeNull();
    expect(screen.getByRole("button", { name: "Components" })).toHaveFocus();
    rects.mockRestore();
  });

  it("Shift+Tab in the menu returns to the trigger", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={trail} maxVisible={3} onItemClick={() => {}} />);
    const ellipsis = await openByKeyboard(user);
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.querySelector("[role='menu']")).toBeNull();
    expect(ellipsis).toHaveFocus();
  });

  // BC-03: the scroll close unmounted the focused item and left focus on <body>.
  it("returns focus to the trigger when a scroll closes the menu", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={trail} maxVisible={3} />);
    const ellipsis = await openByKeyboard(user);
    expect(screen.getByRole("menuitem", { name: "Documentation" })).toHaveFocus();
    window.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(document.querySelector("[role='menu']")).toBeNull());
    expect(ellipsis).toHaveFocus();
  });

  // BC-24
  it("jumps to the item whose label starts with the typed letter", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={trail} maxVisible={3} />);
    await openByKeyboard(user);
    await user.keyboard("t");
    expect(screen.getByRole("menuitem", { name: "Themes" })).toHaveFocus();
  });

  // BC-11: a pointer open focuses the first item, and that focus showed a ring.
  it("cancels the first item's focus ring after a pointer open until a key is pressed", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={trail} maxVisible={3} />);
    const ellipsis = screen.getByRole("button", { name: /collapsed breadcrumb/i });
    await user.click(ellipsis);
    const first = screen.getByRole("menuitem", { name: "Documentation" });
    expect(first).toHaveFocus();
    expect(first.className).toContain("focus-visible:ring-0");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Themes" }).className).not.toContain("focus-visible:ring-0");
  });

  it("keeps the ring for a keyboard open, and for a synthetic click with no pointer", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={trail} maxVisible={3} />);
    await openByKeyboard(user);
    expect(screen.getByRole("menuitem", { name: "Documentation" }).className).not.toContain("focus-visible:ring-0");
    await user.keyboard("{Escape}");
    screen.getByRole("button", { name: /collapsed breadcrumb/i }).click();
    await vi.waitFor(() => expect(screen.getByRole("menuitem", { name: "Documentation" })).toBeInTheDocument());
    expect(screen.getByRole("menuitem", { name: "Documentation" }).className).not.toContain("focus-visible:ring-0");
  });
});

describe("Breadcrumb links and inert items (QA round 1)", () => {
  const linked: BreadcrumbItem[] = [
    { id: "home", label: "Home", href: "/" },
    { id: "blog", label: "Blog", href: "/blog" },
    { id: "post", label: "Post" },
  ];

  // BC-13: Cmd/Ctrl-click was prevented, so no new tab opened.
  it("leaves a modified click on a link to the browser", () => {
    const onItemClick = vi.fn();
    render(<Breadcrumb items={linked} onItemClick={onItemClick} />);
    const link = screen.getByRole("link", { name: "Blog" });
    for (const mod of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }]) {
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...mod });
      link.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(onItemClick).not.toHaveBeenCalled();
    const plain = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(plain);
    expect(plain.defaultPrevented).toBe(true);
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  // BC-07: the consumer's `item` colour was merged after their `link` colour.
  it("lets a consumer's link classes beat their item classes on an anchor", () => {
    render(<Breadcrumb items={linked} classes={{ item: "text-red-500", link: "text-blue-500" }} />);
    const link = screen.getByRole("link", { name: "Blog" });
    expect(link.className).toContain("text-blue-500");
    expect(link.className).not.toContain("text-red-500");
  });

  // BC-06: `hover:` had no disabled or current-page guard.
  it("guards the default item hover against disabled and current-page crumbs", () => {
    render(<Breadcrumb items={[{ id: "a", label: "A" }, { id: "b", label: "B", disabled: true }, { id: "c", label: "C" }]} />);
    const disabled = screen.getByRole("button", { name: "B" });
    expect(disabled.className).toContain("data-[disabled]:hover:bg-transparent");
    expect(screen.getByText("C").closest("[aria-current]")!.className).toContain("data-[state=active]:hover:bg-transparent");
  });

  // BC-02 / BC-19: the Tooltip wrapper is `overflow: hidden` and clipped the ring.
  it("gives a tooltip-wrapped crumb's focus ring room inside the wrapper", () => {
    render(<Breadcrumb items={[{ id: "a", label: "A", tooltip: "Tip A" }, { id: "b", label: "B", tooltip: "Tip B" }]} />);
    const wrapper = screen.getByRole("button", { name: "A" }).parentElement!;
    expect(wrapper.className).toContain("p-1");
    expect(wrapper.className).toContain("-m-1");
    const current = screen.getByText("B").closest("[tabindex='0']")!;
    expect(current.className).toContain("focus-visible:ring-2");
  });
});

describe("Breadcrumb touch targets on a wrapped trail (QA round 2)", () => {
  // Each crumb's pointer-coarse ::after box reaches `-inset-y-N` past the crumb
  // above and below. At the list's 4px row gap, a wrapped trail's second-row
  // box covered the bottom of the first row's crumbs: on iPhone 13 a tap 2px
  // above Home's bottom edge opened the crumb beneath it. The row gap on a
  // coarse pointer has to hold both rows' extensions.
  const spacing = (cls: string, prefix: string): number => {
    const token = cls.split(/\s+/).find((t) => t.startsWith(prefix));
    expect(token, `no ${prefix}* token in "${cls}"`).toBeDefined();
    return Number(token!.slice(prefix.length));
  };

  it("gives a coarse pointer a row gap at least twice the crumb's vertical hit-box extension", () => {
    render(
      <Breadcrumb
        items={[...items, { id: "current", label: "Current" }]}
        onItemClick={() => {}}
      />,
    );
    const list = within(screen.getByRole("navigation")).getByRole("list");
    const crumb = screen.getByRole("button", { name: "Home" });

    const extension = spacing(crumb.className, "pointer-coarse:after:-inset-y-");
    const rowGap = spacing(list.className, "pointer-coarse:gap-y-");
    expect(rowGap).toBeGreaterThanOrEqual(extension * 2);
  });
});

describe("Breadcrumb collapsed-items menu gap (QA integrate)", () => {
  // The menu sat flush on the ellipsis (0px gap): its edge met the trigger's and
  // crossed the card border on the demo page. Every other menu in the library
  // leaves 4px between trigger and surface.
  const rect = (top: number, left: number, width: number, height: number) =>
    ({ top, left, width, height, bottom: top + height, right: left + width, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

  const manyItems: BreadcrumbItem[] = [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C" },
    { id: "d", label: "D" },
    { id: "e", label: "E" },
  ];

  it.each(["top", "bottom"] as const)("leaves 4px between the ellipsis and a %s-side menu", async (side) => {
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute("role") === "menu") return rect(0, 0, 160, 100);
      if (this.hasAttribute("aria-haspopup")) return rect(400, 100, 32, 32);
      return rect(0, 0, 0, 0);
    });
    try {
      const user = userEvent.setup();
      render(<Breadcrumb items={manyItems} maxVisible={3} dropdownSide={side} onItemClick={() => {}} />);
      await user.click(screen.getByRole("button", { name: "Show collapsed breadcrumb items" }));
      const menu = await screen.findByRole("menu");
      await vi.waitFor(() => expect(menu.style.top).not.toBe(""));
      const top = parseFloat(menu.style.top);
      // Trigger spans 400–432; the menu is 100px tall.
      expect(top).toBe(side === "top" ? 400 - 4 - 100 : 432 + 4);
    } finally {
      spy.mockRestore();
    }
  });
});

describe("Breadcrumb item tooltip after activation (final r1 BC-18)", () => {
  // A tap opened the tooltip and nothing closed it: on a wrapped trail
  // `Go to homepage` stayed over the crumb below and covered the next tap.
  const tipped: BreadcrumbItem[] = [
    { id: "home", label: "Home", tooltip: "Go to homepage", tooltipProps: { delayDuration: 0 } },
    { id: "reports", label: "Reports" },
  ];

  it("closes an item's open tooltip when the item is activated, and keeps it closed while hovered", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(<Breadcrumb items={tipped} onItemClick={onItemClick} />);
    const home = screen.getByRole("button", { name: "Home" });

    await user.hover(home);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Go to homepage");

    await user.click(home);
    expect(onItemClick).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    // A fresh hover after the pointer has left shows it again.
    await user.unhover(home);
    await user.hover(home);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Go to homepage");
  });
});
