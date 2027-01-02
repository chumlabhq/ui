import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TabPanel } from "../index.js";
import type { Tab } from "../index.js";
import { useTabPanelContext } from "../utils/context.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

const tabs: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

const tabsWithDisabled: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile", disabled: true },
  { id: "settings", label: "Settings" },
];

const tabsWithIcons: Tab[] = [
  { id: "home", label: "Home", icon: <span data-testid="icon-home">H</span> },
  { id: "profile", label: "Profile", icon: <span data-testid="icon-profile">P</span> },
];

const tabsWithCounts: Tab[] = [
  { id: "inbox", label: "Inbox", count: 12 },
  { id: "sent", label: "Sent", count: 0 },
];

describe("TabPanel", () => {
  describe("Rendering", () => {
    it("renders all tabs as buttons with role tab", () => {
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      const tabElements = screen.getAllByRole("tab");
      expect(tabElements).toHaveLength(3);
      expect(tabElements[0]).toHaveTextContent("Home");
      expect(tabElements[1]).toHaveTextContent("Profile");
      expect(tabElements[2]).toHaveTextContent("Settings");
    });

    it("renders a tablist container", () => {
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      expect(screen.getByRole("tablist")).toBeInTheDocument();
    });

    it("renders tabpanel elements for all tabs", () => {
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      const panels = screen.getAllByRole("tabpanel", { hidden: true });
      expect(panels).toHaveLength(3);
    });

    it("shows content only in the active panel", () => {
      render(<TabPanel tabs={tabs} defaultValue="profile">Active content</TabPanel>);

      const visiblePanel = screen.getByRole("tabpanel");
      expect(visiblePanel).toHaveTextContent("Active content");
    });

    it("renders with render function children", () => {
      render(
        <TabPanel tabs={tabs} defaultValue="home">
          {(tab) => <div>Content for {tab.label}</div>}
        </TabPanel>,
      );

      expect(screen.getByRole("tabpanel")).toHaveTextContent("Content for Home");
    });

    it("handles empty tabs array without crashing", () => {
      render(<TabPanel tabs={[]}>No tabs</TabPanel>);

      expect(screen.queryByRole("tab")).not.toBeInTheDocument();
      expect(screen.queryByRole("tabpanel")).not.toBeInTheDocument();
    });
  });

  describe("Uncontrolled Mode", () => {
    it("activates first tab by default when no defaultValue", () => {
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      const tabElements = screen.getAllByRole("tab");
      expect(tabElements[0]).toHaveAttribute("aria-selected", "true");
      expect(tabElements[1]).toHaveAttribute("aria-selected", "false");
    });

    it("activates the tab matching defaultValue", () => {
      render(<TabPanel tabs={tabs} defaultValue="settings">Content</TabPanel>);

      const tabElements = screen.getAllByRole("tab");
      expect(tabElements[2]).toHaveAttribute("aria-selected", "true");
      expect(tabElements[0]).toHaveAttribute("aria-selected", "false");
    });

    it("switches tabs on click without external state", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      await user.click(screen.getByRole("tab", { name: "Profile" }));

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });

  describe("Controlled Mode", () => {
    it("reflects external value prop as active tab", () => {
      render(
        <TabPanel tabs={tabs} value="settings" onValueChange={() => {}}>
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("calls onValueChange when a tab is clicked", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} value="home" onValueChange={onValueChange}>
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Profile" }));

      expect(onValueChange).toHaveBeenCalledWith("profile");
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });

    it("does not call onValueChange when clicking the already-active tab", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} value="home" onValueChange={onValueChange}>
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));

      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("Keyboard Navigation (Horizontal)", () => {
    it("moves focus to next tab with ArrowRight", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs} defaultValue="home">Content</TabPanel>);

      const firstTab = screen.getByRole("tab", { name: "Home" });
      await user.click(firstTab);
      await user.keyboard("{ArrowRight}");

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();
    });

    it("moves focus to previous tab with ArrowLeft", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs} defaultValue="profile">Content</TabPanel>);

      const secondTab = screen.getByRole("tab", { name: "Profile" });
      await user.click(secondTab);
      await user.keyboard("{ArrowLeft}");

      expect(screen.getByRole("tab", { name: "Home" })).toHaveFocus();
    });

    it("wraps around from last to first tab when loop is enabled", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs} defaultValue="settings" loop>Content</TabPanel>);

      await user.click(screen.getByRole("tab", { name: "Settings" }));
      await user.keyboard("{ArrowRight}");

      expect(screen.getByRole("tab", { name: "Home" })).toHaveFocus();
    });

    it("does not wrap when loop is disabled", async () => {
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} defaultValue="settings" loop={false}>
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Settings" }));
      await user.keyboard("{ArrowRight}");

      expect(screen.getByRole("tab", { name: "Settings" })).toHaveFocus();
    });

    it("Home key moves to first enabled tab", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs} defaultValue="settings">Content</TabPanel>);

      await user.click(screen.getByRole("tab", { name: "Settings" }));
      await user.keyboard("{Home}");

      expect(screen.getByRole("tab", { name: "Home" })).toHaveFocus();
    });

    it("End key moves to last enabled tab", async () => {
      const user = userEvent.setup();
      render(<TabPanel tabs={tabs} defaultValue="home">Content</TabPanel>);

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{End}");

      expect(screen.getByRole("tab", { name: "Settings" })).toHaveFocus();
    });

    it("skips disabled tabs during keyboard navigation", async () => {
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabsWithDisabled} defaultValue="home">
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowRight}");

      expect(screen.getByRole("tab", { name: "Settings" })).toHaveFocus();
    });

    it("automatically activates tab on arrow key in automatic mode", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel
          tabs={tabs}
          value="home"
          onValueChange={onValueChange}
          activationMode="automatic"
        >
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowRight}");

      expect(onValueChange).toHaveBeenCalledWith("profile");
    });
  });

  describe("Keyboard Navigation (Vertical)", () => {
    it("uses ArrowDown/ArrowUp instead of ArrowRight/ArrowLeft", async () => {
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} defaultValue="home" orientation="vertical">
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowDown}");

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();

      await user.keyboard("{ArrowUp}");

      expect(screen.getByRole("tab", { name: "Home" })).toHaveFocus();
    });
  });

  describe("RTL Keyboard Navigation", () => {
    it("reverses ArrowLeft/ArrowRight in RTL context", async () => {
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = ((...args: Parameters<typeof originalGetComputedStyle>) => {
        const styles = originalGetComputedStyle(...args);
        return new Proxy(styles, {
          get(target, prop) {
            if (prop === "direction") return "rtl";
            const value = Reflect.get(target, prop);
            if (typeof value === "function") return value.bind(target);
            return value;
          },
        });
      }) as typeof window.getComputedStyle;

      try {
        const user = userEvent.setup();
        render(<TabPanel tabs={tabs} defaultValue="home">Content</TabPanel>);

        await user.click(screen.getByRole("tab", { name: "Home" }));
        await user.keyboard("{ArrowLeft}");

        expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();
      } finally {
        window.getComputedStyle = originalGetComputedStyle;
      }
    });
  });

  describe("Manual Activation Mode", () => {
    it("does not activate tab on arrow key navigation", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel
          tabs={tabs}
          value="home"
          onValueChange={onValueChange}
          activationMode="manual"
        >
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowRight}");

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("activates focused tab on Enter", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel
          tabs={tabs}
          value="home"
          onValueChange={onValueChange}
          activationMode="manual"
        >
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowRight}");
      await user.keyboard("{Enter}");

      expect(onValueChange).toHaveBeenCalledWith("profile");
    });

    it("activates focused tab on Space", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel
          tabs={tabs}
          value="home"
          onValueChange={onValueChange}
          activationMode="manual"
        >
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Home" }));
      await user.keyboard("{ArrowRight}");
      await user.keyboard(" ");

      expect(onValueChange).toHaveBeenCalledWith("profile");
    });
  });

  describe("Disabled State", () => {
    it("does not activate a disabled tab on click", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel
          tabs={tabsWithDisabled}
          value="home"
          onValueChange={onValueChange}
        >
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Profile" }));

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("marks disabled tabs with aria-disabled", () => {
      render(
        <TabPanel tabs={tabsWithDisabled} defaultValue="home">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
      expect(screen.getByRole("tab", { name: "Home" })).not.toHaveAttribute(
        "aria-disabled",
      );
    });

    it("disables all tabs when disabled prop is true", () => {
      render(
        <TabPanel tabs={tabs} defaultValue="home" disabled>
          Content
        </TabPanel>,
      );

      screen.getAllByRole("tab").forEach((tab) => {
        expect(tab).toHaveAttribute("aria-disabled", "true");
      });
    });

    it("prevents activation when globally disabled", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} value="home" onValueChange={onValueChange} disabled>
          Content
        </TabPanel>,
      );

      await user.click(screen.getByRole("tab", { name: "Profile" }));

      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("Dynamic Tabs (State Recovery)", () => {
    it("falls back to first tab when active tab is removed", () => {
      const { rerender } = render(
        <TabPanel tabs={tabs} defaultValue="profile">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute(
        "aria-selected",
        "true",
      );

      const reducedTabs = [tabs[0], tabs[2]];
      rerender(
        <TabPanel tabs={reducedTabs} defaultValue="profile">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Home" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });

  describe("Accessibility (ARIA)", () => {
    it("sets aria-orientation on the tablist", () => {
      render(
        <TabPanel tabs={tabs} orientation="vertical">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tablist")).toHaveAttribute(
        "aria-orientation",
        "vertical",
      );
    });

    it("sets aria-label on the tablist", () => {
      render(
        <TabPanel tabs={tabs} aria-label="Navigation">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tablist")).toHaveAttribute(
        "aria-label",
        "Navigation",
      );
    });

    it("defaults aria-label to Tabs", () => {
      render(<TabPanel tabs={tabs}>Content</TabPanel>);

      expect(screen.getByRole("tablist")).toHaveAttribute(
        "aria-label",
        "Tabs",
      );
    });

    it("links tabs to panels via aria-controls and aria-labelledby", () => {
      render(
        <TabPanel tabs={tabs} id="test-tabs">
          Content
        </TabPanel>,
      );

      const firstTab = screen.getByRole("tab", { name: "Home" });
      expect(firstTab).toHaveAttribute("aria-controls", "test-tabs-panel-home");

      const panels = screen.getAllByRole("tabpanel", { hidden: true });
      const homePanel = panels.find((p) => p.id === "test-tabs-panel-home");
      expect(homePanel).toHaveAttribute("aria-labelledby", "test-tabs-tab-home");
    });

    it("implements roving tabindex — only tabbable tab has tabIndex 0", () => {
      render(<TabPanel tabs={tabs} defaultValue="profile">Content</TabPanel>);

      const tabElements = screen.getAllByRole("tab");
      expect(tabElements[0]).toHaveAttribute("tabindex", "-1");
      expect(tabElements[1]).toHaveAttribute("tabindex", "0");
      expect(tabElements[2]).toHaveAttribute("tabindex", "-1");
    });

    it("sets data-state on tabs and panels", () => {
      render(
        <TabPanel tabs={tabs} defaultValue="home">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Home" })).toHaveAttribute(
        "data-state",
        "active",
      );
      expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute(
        "data-state",
        "inactive",
      );

      expect(screen.getByRole("tabpanel")).toHaveAttribute(
        "data-state",
        "active",
      );
    });

    it("hidden panels have hidden attribute", () => {
      render(
        <TabPanel tabs={tabs} id="aria-test" defaultValue="home">
          Content
        </TabPanel>,
      );

      const panels = screen.getAllByRole("tabpanel", { hidden: true });
      const inactivePanels = panels.filter((p) => p.id !== "aria-test-panel-home");
      inactivePanels.forEach((panel) => {
        expect(panel).toHaveAttribute("hidden");
      });
    });

    it("provides aria-label on icon-only tabs when labels are hidden", () => {
      render(
        <TabPanel tabs={tabsWithIcons} defaultValue="home" alwaysShowLabels={false}>
          Content
        </TabPanel>,
      );

      const profileTab = screen.getByRole("tab", { name: "Profile" });
      expect(profileTab).toHaveAttribute("aria-label", "Profile");

      const homeTab = screen.getAllByRole("tab")[0];
      expect(homeTab).not.toHaveAttribute("aria-label");
    });

    it("marks icons as aria-hidden", () => {
      render(
        <TabPanel tabs={tabsWithIcons} defaultValue="home">
          Content
        </TabPanel>,
      );

      const iconSpans = screen.getByTestId("icon-home").closest("span[aria-hidden]");
      expect(iconSpans).toHaveAttribute("aria-hidden", "true");
    });

    it("active panel has tabIndex 0 for focus management", () => {
      render(
        <TabPanel tabs={tabs} defaultValue="home">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tabpanel")).toHaveAttribute("tabindex", "0");
    });
  });

  describe("Icons", () => {
    it("renders icons in left position by default", () => {
      render(
        <TabPanel tabs={tabsWithIcons} defaultValue="home">
          Content
        </TabPanel>,
      );

      const homeTab = screen.getByRole("tab", { name: "Home" });
      const children = Array.from(homeTab.children);
      const iconIndex = children.findIndex(
        (el) => el.getAttribute("aria-hidden") === "true",
      );
      const labelIndex = children.findIndex(
        (el) => el.textContent === "Home" && !el.hasAttribute("aria-hidden"),
      );
      expect(iconIndex).toBeLessThan(labelIndex);
    });

    it("renders icons in right position when configured", () => {
      render(
        <TabPanel tabs={tabsWithIcons} defaultValue="home" iconPosition="end">
          Content
        </TabPanel>,
      );

      const homeTab = screen.getByRole("tab", { name: "Home" });
      const children = Array.from(homeTab.children);
      const iconIndex = children.findIndex(
        (el) => el.getAttribute("aria-hidden") === "true",
      );
      const labelIndex = children.findIndex(
        (el) => el.textContent === "Home" && !el.hasAttribute("aria-hidden"),
      );
      expect(iconIndex).toBeGreaterThan(labelIndex);
    });
  });

  describe("Count Badges", () => {
    it("displays count badges when count is defined", () => {
      render(
        <TabPanel tabs={tabsWithCounts} defaultValue="inbox">
          Content
        </TabPanel>,
      );

      const inboxTab = screen.getByRole("tab", { name: /Inbox/ });
      expect(within(inboxTab).getByText("12")).toBeInTheDocument();
    });

    it("hides zero count badges by default", () => {
      render(
        <TabPanel tabs={tabsWithCounts} defaultValue="inbox">
          Content
        </TabPanel>,
      );

      const sentTab = screen.getByRole("tab", { name: /Sent/ });
      expect(within(sentTab).queryByText("0")).not.toBeInTheDocument();
    });

    it("shows zero count badges when showZeroCount is true", () => {
      render(
        <TabPanel tabs={tabsWithCounts} defaultValue="inbox" showZeroCount>
          Content
        </TabPanel>,
      );

      const sentTab = screen.getByRole("tab", { name: /Sent/ });
      expect(within(sentTab).getByText("0")).toBeInTheDocument();
    });

    it("count badges have aria-label for screen readers", () => {
      render(
        <TabPanel tabs={tabsWithCounts} defaultValue="inbox">
          Content
        </TabPanel>,
      );

      expect(screen.getByLabelText("12 items")).toBeInTheDocument();
    });
  });

  describe("classes & Styling", () => {
    it("applies classes.root to root element", () => {
      const { container } = render(
        <TabPanel tabs={tabs} classes={{ root: "custom-root" }}>
          Content
        </TabPanel>,
      );

      expect(container.firstElementChild).toHaveClass("custom-root");
    });

    it("falls back to className when classes.root is not set", () => {
      const { container } = render(
        <TabPanel tabs={tabs} className="fallback-root">
          Content
        </TabPanel>,
      );

      expect(container.firstElementChild).toHaveClass("fallback-root");
    });

    it("merges classes.root with className on the root element", () => {
      const { container } = render(
        <TabPanel
          tabs={tabs}
          className="fallback"
          classes={{ root: "primary" }}
        >
          Content
        </TabPanel>,
      );

      expect(container.firstElementChild).toHaveClass("primary");
      expect(container.firstElementChild).toHaveClass("fallback");
    });

    it("applies style prop to root element", () => {
      const { container } = render(
        <TabPanel tabs={tabs} style={{ maxWidth: "400px" }}>
          Content
        </TabPanel>,
      );

      expect((container.firstElementChild as HTMLElement).style.maxWidth).toBe(
        "400px",
      );
    });

    it("applies classes.panel to panel elements", () => {
      render(
        <TabPanel
          tabs={tabs}
          defaultValue="home"
          classes={{ content: "panel-class" }}
        >
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tabpanel")).toHaveClass("panel-class");
    });
  });

  describe("Custom ID", () => {
    it("uses provided id for tab and panel IDs", () => {
      render(
        <TabPanel tabs={tabs} id="custom" defaultValue="home">
          Content
        </TabPanel>,
      );

      expect(screen.getByRole("tab", { name: "Home" })).toHaveAttribute(
        "id",
        "custom-tab-home",
      );
      expect(screen.getByRole("tabpanel")).toHaveAttribute(
        "id",
        "custom-panel-home",
      );
    });

    it("generates a unique id when none is provided", () => {
      render(
        <TabPanel tabs={tabs} defaultValue="home">
          Content
        </TabPanel>,
      );

      const tab = screen.getByRole("tab", { name: "Home" });
      expect(tab.id).toContain("tab-home");
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to root element", () => {
      const ref = { current: null as HTMLDivElement | null };
      render(
        <TabPanel tabs={tabs} ref={ref}>
          Content
        </TabPanel>,
      );

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe("data-orientation", () => {
    it("applies data-orientation to root element", () => {
      const { container } = render(
        <TabPanel tabs={tabs} orientation="vertical">
          Content
        </TabPanel>,
      );

      expect(container.firstElementChild).toHaveAttribute(
        "data-orientation",
        "vertical",
      );
    });
  });
});

describe("useTabPanelContext", () => {
  it("throws an error when used outside of a TabPanel", () => {
    expect(() => renderHook(() => useTabPanelContext())).toThrow(
      "TabPanel compound components must be used within a <TabPanel> component",
    );
  });
});

/**
 * `forceMount` folded into `keepMounted`, which gained `"visited"` for what
 * `keepMounted` used to mean. Each old combination with the panels HEAD had
 * mounted (recorded with the old props before the merge) at each step:
 * start on Home, open Profile, return to Home. Settings is never opened.
 */
describe("TabPanel keepMounted keeps every old forceMount/keepMounted behaviour", () => {
  const CASES = [
    { forceMount: false, oldKeepMounted: false, keepMounted: false, start: "home", onProfile: "profile", backHome: "home" },
    { forceMount: false, oldKeepMounted: true, keepMounted: "visited", start: "home", onProfile: "home,profile", backHome: "home,profile" },
    { forceMount: true, oldKeepMounted: false, keepMounted: true, start: "home,profile,settings", onProfile: "home,profile,settings", backHome: "home,profile,settings" },
    { forceMount: true, oldKeepMounted: true, keepMounted: true, start: "home,profile,settings", onProfile: "home,profile,settings", backHome: "home,profile,settings" },
  ] as const;

  it.each(CASES)(
    "forceMount=$forceMount keepMounted=$oldKeepMounted → keepMounted=$keepMounted",
    async ({ keepMounted, start, onProfile, backHome }) => {
      const user = userEvent.setup();
      render(
        <TabPanel tabs={tabs} defaultValue="home" keepMounted={keepMounted}>
          {(tab: Tab) => <span data-testid={`body-${tab.id}`}>{tab.id}</span>}
        </TabPanel>,
      );
      const mounted = () => tabs.filter((t) => screen.queryByTestId(`body-${t.id}`)).map((t) => t.id).join(",");
      expect(mounted()).toBe(start);
      await user.click(screen.getByRole("tab", { name: "Profile" }));
      expect(mounted()).toBe(onProfile);
      await user.click(screen.getByRole("tab", { name: "Home" }));
      expect(mounted()).toBe(backHome);
    },
  );
});

describe("TabPanel tabs with tooltips (review round 1)", () => {
  const tipTabs: Tab[] = [
    { id: "home", label: "Home", tooltip: "Go home" },
    { id: "users", label: "Users", tooltip: "Manage users" },
    { id: "settings", label: "Settings", tooltip: "App settings" },
  ];

  // The Tooltip was `disabled={isActive}`, and a disabled Tooltip renders its
  // child bare where an enabled one wraps it: selecting a tab remounted its
  // button, so focus fell to <body> and the arrow keys stopped working.
  it("keeps the same button, and focus on it, when a tab is selected", async () => {
    const user = userEvent.setup();
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    await user.click(users);
    expect(users.isConnected).toBe(true);
    expect(users).toHaveAttribute("aria-selected", "true");
    expect(users).toHaveFocus();
  });

  it("keeps roving arrow-key navigation working across tooltip tabs", async () => {
    const user = userEvent.setup();
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    screen.getByRole("tab", { name: "Home" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Users" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Home" })).toHaveFocus();
  });

  // While disabled the tip kept its open state with no handlers to close it,
  // so once the tab went inactive again it came back stuck open.
  it("does not leave a tab's tooltip stuck open after selecting and leaving it", async () => {
    const user = userEvent.setup();
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    await user.hover(users);
    await screen.findByRole("tooltip");
    await user.click(users);
    await user.click(screen.getByRole("tab", { name: "Home" }));
    await user.unhover(screen.getByRole("tab", { name: "Home" }));
    await vi.waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });
});

describe("TabPanel tooltips on touch (review round 2)", () => {
  const tipTabs: Tab[] = [
    { id: "home", label: "Home", tooltip: "Go home" },
    { id: "users", label: "Users", tooltip: "Manage users" },
  ];

  // A touch browser follows a tap with an emulated mouseenter and never a
  // mouseleave, so tapping a tab opened its tip over the panel and left it
  // there until the next tap elsewhere.
  it("does not open a tab's tooltip from the hover a tap emulates", async () => {
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    fireEvent.pointerDown(users, { pointerType: "touch" });
    fireEvent.touchStart(users);
    fireEvent.pointerUp(users, { pointerType: "touch" });
    fireEvent.touchEnd(users);
    fireEvent.mouseEnter(users);
    fireEvent.click(users);
    expect(users).toHaveAttribute("aria-selected", "true");
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("still opens the tooltip on a long press", async () => {
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    fireEvent.pointerDown(users, { pointerType: "touch" });
    fireEvent.touchStart(users);
    expect(await screen.findByRole("tooltip", {}, { timeout: 1500 })).toHaveTextContent(
      "Manage users",
    );
  });

  it("still opens the tooltip on mouse hover", async () => {
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    fireEvent.pointerDown(users, { pointerType: "mouse" });
    fireEvent.pointerUp(users, { pointerType: "mouse" });
    fireEvent.mouseEnter(users);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Manage users");
  });
});

describe("TabPanel manual mode tab stop (review round 1)", () => {
  it("returns the tab stop to the selected tab when focus leaves the tablist", async () => {
    const user = userEvent.setup();
    render(
      <>
        <TabPanel tabs={tabs} activationMode="manual">
          Content
        </TabPanel>
        <button type="button">after</button>
      </>,
    );
    screen.getByRole("tab", { name: "Home" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute("tabindex", "0");
    await user.click(screen.getByRole("button", { name: "after" }));
    expect(screen.getByRole("tab", { name: "Home" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Profile" })).toHaveAttribute("tabindex", "-1");
  });

  it("keeps the tab stop on the focused tab while focus stays in the tablist", async () => {
    const user = userEvent.setup();
    render(
      <TabPanel tabs={tabs} activationMode="manual">
        Content
      </TabPanel>,
    );
    screen.getByRole("tab", { name: "Home" }).focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute("tabindex", "0");
  });
});

describe("TabPanel list overflow marker (review round 1)", () => {
  const sized = (el: HTMLElement, scrollWidth: number, clientWidth: number) => {
    Object.defineProperty(el, "scrollWidth", { configurable: true, value: scrollWidth });
    Object.defineProperty(el, "clientWidth", { configurable: true, value: clientWidth });
    el.style.overflowX = "auto";
  };

  it("marks which ends of a scrolling row have tabs out of view", async () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const list = screen.getByRole("tablist");
    expect(list).not.toHaveAttribute("data-overflow");
    sized(list, 500, 200);
    list.scrollLeft = 0;
    list.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(list).toHaveAttribute("data-overflow", "end"));
    list.scrollLeft = 150;
    list.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(list).toHaveAttribute("data-overflow", "both"));
    list.scrollLeft = 300;
    list.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(list).toHaveAttribute("data-overflow", "start"));
    // RTL rows count scrollLeft negative from the right edge.
    list.scrollLeft = -300;
    list.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(list).toHaveAttribute("data-overflow", "start"));
  });

  it("sets no marker on a row that fits, or does not scroll", async () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const list = screen.getByRole("tablist");
    sized(list, 200, 200);
    list.dispatchEvent(new Event("scroll"));
    expect(list).not.toHaveAttribute("data-overflow");
    sized(list, 500, 200);
    list.style.overflowX = "visible";
    list.dispatchEvent(new Event("scroll"));
    expect(list).not.toHaveAttribute("data-overflow");
  });

  it("sets no marker on a vertical list", () => {
    render(
      <TabPanel tabs={tabs} orientation="vertical">
        Content
      </TabPanel>,
    );
    expect(screen.getByRole("tablist")).not.toHaveAttribute("data-overflow");
  });
});

describe("TabPanel default tab classes (review round 1)", () => {
  // The list scrolls, so an outside ring lost its top and bottom to the clip.
  it("draws an inset focus ring and keeps a 44px touch target", () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const tab = screen.getByRole("tab", { name: "Home" });
    expect(tab).toHaveClass("focus-visible:ring-inset", "focus-visible:ring-2", "min-h-11");
  });
});

describe("TabPanel overflow cue and tab reveal (integration round)", () => {
  // A 1.5rem fade equal to the 1.5rem phone gap let a gap land on the clip
  // edge: four clean tabs showed and the fifth was hidden with no cue.
  it("fades wider than the widest gap and pads scrolling to match", () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const list = screen.getByRole("tablist");
    expect(list).toHaveClass("sm:gap-8", "scroll-px-16");
    expect(list.className).toContain(
      "data-[overflow=end]:[mask-image:linear-gradient(to_right,#000_calc(100%-4rem),#0003_calc(100%-2rem),transparent)]",
    );
    expect(list.className).not.toContain("1.5rem");
  });

  /** A 300px row scrolled to `scrollLeft`, each tab 100px wide, 40px apart. */
  const layOut = (list: HTMLElement, padding = "0px") => {
    Object.defineProperty(list, "scrollWidth", { configurable: true, value: 420 });
    Object.defineProperty(list, "clientWidth", { configurable: true, value: 300 });
    list.style.scrollPaddingLeft = padding;
    list.style.scrollPaddingRight = padding;
    const tabEls = within(list).getAllByRole("tab");
    const rect = (left: number, width: number) =>
      ({ left, right: left + width, top: 0, bottom: 44, width, height: 44, x: left, y: 0 }) as DOMRect;
    list.getBoundingClientRect = () => rect(0, 300);
    tabEls.forEach((el, i) => {
      el.getBoundingClientRect = () => rect(i * 140 - list.scrollLeft, 100);
    });
  };

  it("scrolls a focused tab clear of the row's scroll padding", () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const list = screen.getByRole("tablist");
    layOut(list, "48px");
    list.scrollLeft = 0;
    // Settings spans 280–380: clipped, and inside the 48px padding.
    fireEvent.focus(screen.getByRole("tab", { name: "Settings" }));
    expect(list.scrollLeft).toBe(128);
    // Back to Home (−128 – −28): revealed against the start padding.
    fireEvent.focus(screen.getByRole("tab", { name: "Home" }));
    expect(list.scrollLeft).toBe(-48);
  });

  it("leaves a tab that already sits clear of the padding alone", () => {
    render(<TabPanel tabs={tabs}>Content</TabPanel>);
    const list = screen.getByRole("tablist");
    layOut(list, "0px");
    list.scrollLeft = 0;
    fireEvent.focus(screen.getByRole("tab", { name: "Profile" }));
    expect(list.scrollLeft).toBe(0);
  });

  it("reveals a tab selected without focus, as a controlled value change", () => {
    const { rerender } = render(
      <TabPanel tabs={tabs} value="home">
        Content
      </TabPanel>,
    );
    const list = screen.getByRole("tablist");
    layOut(list);
    list.scrollLeft = 0;
    rerender(
      <TabPanel tabs={tabs} value="settings">
        Content
      </TabPanel>,
    );
    expect(list.scrollLeft).toBe(80);
  });

  it("does not scroll a vertical list", () => {
    render(
      <TabPanel tabs={tabs} orientation="vertical">
        Content
      </TabPanel>,
    );
    const list = screen.getByRole("tablist");
    layOut(list);
    list.scrollLeft = 0;
    fireEvent.focus(screen.getByRole("tab", { name: "Settings" }));
    expect(list.scrollLeft).toBe(0);
  });
});

describe("TabPanel tooltip description (final round)", () => {
  // Tooltip clones its child with `aria-describedby` pointing at the open tip.
  // That child is TabButton, which dropped the prop, so the role=tab button
  // never named its tip and screen readers announced nothing.
  it("describes the focused tab by its open tooltip", async () => {
    const tipTabs: Tab[] = [
      { id: "home", label: "Home", tooltip: "Go home" },
      { id: "users", label: "Users", tooltip: "Manage users" },
    ];
    render(<TabPanel tabs={tipTabs}>Content</TabPanel>);
    const users = screen.getByRole("tab", { name: "Users" });
    fireEvent.pointerDown(users, { pointerType: "mouse" });
    fireEvent.pointerUp(users, { pointerType: "mouse" });
    fireEvent.mouseEnter(users);
    const tip = await screen.findByRole("tooltip");
    expect(tip.id).toBeTruthy();
    expect(users.getAttribute("aria-describedby")?.split(" ")).toContain(tip.id);
    expect(users).toHaveAccessibleDescription("Manage users");
  });
});
