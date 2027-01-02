import {
  useState,
  useRef } from "react";
import { TabPanel } from "../../components/TabPanel/index.js";
import type { Tab } from "../../components/TabPanel/index.js";
import { Button } from "../../components/Button/index.js";
import { useTheme } from "./ThemeContext.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { PhoneFrame } from "./components/PhoneFrame.js";
import { Input } from "../../components/Input/index.js";

const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
  </svg>
);

const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const SettingsIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const InboxIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
    />
  </svg>
);

const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

const TrashIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

const basicTabs: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

const tabsWithIcons: Tab[] = [
  { id: "home", label: "Home", icon: <HomeIcon className="w-5 h-5" /> },
  { id: "users", label: "Users", icon: <UsersIcon className="w-5 h-5" /> },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
  },
];

const tabsWithCounts: Tab[] = [
  {
    id: "inbox",
    label: "Inbox",
    icon: <InboxIcon className="w-5 h-5" />,
    count: 12,
  },
  {
    id: "users",
    label: "Users",
    icon: <UsersIcon className="w-5 h-5" />,
    count: 5,
  },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
    count: 0,
  },
];

const tabsWithTooltips: Tab[] = [
  {
    id: "home",
    label: "Home",
    icon: <HomeIcon className="w-5 h-5" />,
    tooltip: "Go to home page",
  },
  {
    id: "users",
    label: "Users",
    icon: <UsersIcon className="w-5 h-5" />,
    tooltip: "Manage users",
    count: 8,
  },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
    tooltip: "Application settings",
  },
];

const tabsWithDisabled: Tab[] = [
  { id: "home", label: "Home", icon: <HomeIcon className="w-5 h-5" /> },
  {
    id: "users",
    label: "Users",
    icon: <UsersIcon className="w-5 h-5" />,
    disabled: true,
  },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
  },
];

const rtlTabs: Tab[] = [
  {
    id: "home",
    label: "\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
    icon: <HomeIcon className="w-5 h-5" />,
  },
  {
    id: "users",
    label: "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u0648\u0646",
    icon: <UsersIcon className="w-5 h-5" />,
  },
  {
    id: "settings",
    label: "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
    icon: <SettingsIcon className="w-5 h-5" />,
  },
];

// `text-cl-text-secondary`, never tertiary: tertiary is ~3.4:1 on the page
// ground and fails WCAG AA for text. The library moved TabPanel's own
// `tabInactive` off it (TabPanel/utils/constants.ts:14); this map used to hand
// it straight back on every instance the page renders, which is what made the
// old whole-page axe audit report 77 contrast nodes (E2E-TRIAGE.md Appendix D).
const getClasses = () => ({
  /**
   * TabPanel's slots are `root`, `list`, `item`, `itemText`, `itemIcon`,
   * `count`, `indicator` and `content`, and it expresses state as variants on
   * a slot — `data-[state=active]:…` on `item` — rather than as separate
   * active/inactive slots.
   *
   * This page used to write `tabList`, `tab`, `tabActive`, `tabInactive`,
   * `tabFocus`, `tabDisabled`, `iconActive`, `iconInactive`, `countActive`,
   * `countInactive` and `panel`. None of them exist: every styled section on
   * the page was rendering the library's defaults, which is why the count
   * badges appeared as bare numbers. The snippet builder had been counting
   * them for a while — 11 dead keys over 22 and 14 sections.
   */
  tabs: {
    underline: {
      root: "w-full",
      list: `flex items-center gap-6 border-b border-cl-border`,
      item: `relative px-1 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text`,
      indicator: `absolute bottom-0 start-0 end-0 h-0.5 bg-cl-accent`,
      content: "p-4",
    },
    pill: {
      root: "w-full",
      // Track uses a subtle wash (instead of bg-cl-bg-elevated) so the
      // active pill — which now uses bg-cl-bg-elevated in the dark theme —
      // has a distinct surface to stand out against.
      // `max-w-full overflow-x-auto`: an inline-flex track has no width limit,
      // so on a phone it ran through the card border. `p-1` leaves room for
      // the 3px focus ring inside the scroll clip.
      list: `inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-cl-md bg-cl-bg-hover`,
      item: `min-h-11 sm:min-h-0 px-3 sm:px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text`,
      // The pill is the active marker; the default underline bar is not.
      indicator: "hidden",
      content: "p-4 mt-2",
    },
    icon: {
      root: "w-full",
      list: `flex items-center gap-1 border-b border-cl-border`,
      item: `relative flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed`,
      itemIcon: `data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary`,
      /* The inactive fill is a wash, not a surface token: in the dark theme
         `--cl-bg-elevated` and `--cl-bg-hover` are both #0a0d12, the same
         colour as the card these tabs sit on, so either one rendered the
         badge as a bare number. Same idiom as the pill track above. */
      count: `px-2 py-0.5 text-xs font-semibold rounded-full data-[state=active]:bg-cl-accent-surface data-[state=active]:text-cl-text data-[state=inactive]:bg-cl-bg-hover data-[state=inactive]:text-cl-text-secondary`,
      indicator: `absolute bottom-0 start-0 end-0 h-0.5 bg-cl-accent`,
      content: "p-4",
    },
    /* Written out in full rather than as `{ ...c.tabs.pill, item: … }`: the
       copy-paste snippets inline a referenced object, so a spread or a
       `${c.tabs.icon.item}` inside a template printed the whole object
       twice, once inside a template string. */
    pillIcon: {
      root: "w-full",
      list: "inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-cl-md bg-cl-bg-hover",
      item: "flex items-center gap-2 min-h-11 sm:min-h-0 px-3 sm:px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text",
      indicator: "hidden",
      content: "p-4 mt-2",
    },
    pillCorner: {
      root: "w-full",
      list: "inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-cl-md bg-cl-bg-hover",
      item: "relative flex items-center gap-2 min-h-11 sm:min-h-0 px-3 sm:px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text",
      // The wrapper in renderTab draws the count as a corner badge, so the
      // built-in one stays for screen readers only.
      count: "sr-only",
      indicator: "hidden",
      content: "p-4 mt-2",
    },
    dashedFocus: {
      root: "w-full",
      list: "flex items-center gap-1 border-b border-cl-border",
      item: "relative flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-cl-success focus-visible:-outline-offset-4 data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
      itemIcon: "data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary",
      indicator: "absolute bottom-0 start-0 end-0 h-0.5 bg-cl-success",
      content: "p-4",
    },
    // A tinted active tab and a struck-through disabled label, styled from the
    // data attributes alone. The active label is `accent-hover`: plain accent
    // on the tint measured 4.28:1 in the light theme, under AA's 4.5:1.
    dataAttributes: {
      root: "w-full",
      list: "flex items-center gap-1 border-b border-cl-border",
      item: "relative flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none outline-none rounded-t-cl-md focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent data-[state=active]:bg-cl-accent-bg data-[state=active]:text-cl-accent-hover data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
      itemText: "data-[state=inactive]:in-data-[disabled]:line-through",
      itemIcon: "data-[state=active]:text-cl-accent data-[state=inactive]:text-cl-text-secondary",
      indicator: "absolute bottom-0 start-0 end-0 h-0.5 bg-cl-accent",
      content: "p-4",
    },
  },
  // `rtl:text-right`: panel copy carries `dir="auto"` so English keeps its
  // punctuation on the right end in a right-to-left page, but that also made
  // it a left-to-right block, and `start` then aligned it left — away from
  // the right-aligned tabs above it. The variant matches under any
  // right-to-left ancestor, so the block follows the page's side.
  content: `text-sm leading-relaxed text-cl-text-secondary rtl:text-right`,
  contentStrong: `font-medium text-cl-text`,
  contentTitle: `text-base font-semibold mb-1 text-cl-text`,
  // `bg-cl-bg-panel`, not the hover wash: the stat cards' green change label
  // measured 4.39:1 on `bg-cl-bg-hover` in the light theme, under AA's 4.5:1.
  contentCard: `rounded-cl-md p-4 bg-cl-bg-panel border border-cl-border`,
  stat: `text-2xl font-bold text-cl-text`,
  statLabel: `text-xs text-cl-text-secondary`,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-secondary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  // `min-h-11` below `sm`: 44px touch target, like the tabs it adds to.
  btnPrimary: `min-h-11 sm:min-h-0 px-4 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer`,
});

const TabPanelDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const c = getClasses();

  // Each demo section has its own independent state
  const [underlinedTab, setUnderlinedTab] = useState("home");
  const [pillTab, setPillTab] = useState("home");
  const [boxedTab, setBoxedTab] = useState("home");
  const [iconLeftTab, setIconLeftTab] = useState("home");
  const [iconRightTab, setIconRightTab] = useState("home");
  const [countTab, setCountTab] = useState("inbox");
  const [zeroCountTab, setZeroCountTab] = useState("inbox");
  const [tooltipTab, setTooltipTab] = useState("home");
  const [tooltipTopTab, setTooltipTopTab] = useState("home");
  const [disabledTab, setDisabledTab] = useState("home");
  const [gradientTab, setGradientTab] = useState("home");
  const [customFocusTab, setCustomFocusTab] = useState("home");
  const [keyboardTab, setKeyboardTab] = useState("home");
  const [verticalTab, setVerticalTab] = useState("home");
  const [manualTab, setManualTab] = useState("home");
  const [noLoopTab, setNoLoopTab] = useState("home");
  const [allDisabledTab, setAllDisabledTab] = useState("home");
  const [iconOnlyTab, setIconOnlyTab] = useState("home");
  const [customIdTab, setCustomIdTab] = useState("home");
  const [renderFnTab, setRenderFnTab] = useState("home");
  const [renderTabTab, setRenderTabTab] = useState("inbox");
  const [classesTab, setClassNamesTab] = useState("inbox");
  const [rtlTab, setRtlTab] = useState("home");

  const [dynamicTabs, setDynamicTabs] = useState<Tab[]>([
    { id: "tab-1", label: "Tab 1", icon: <HomeIcon className="w-5 h-5" /> },
    { id: "tab-2", label: "Tab 2", icon: <UsersIcon className="w-5 h-5" /> },
    {
      id: "tab-3",
      label: "Tab 3",
      icon: <SettingsIcon className="w-5 h-5" />,
    },
  ]);
  const [dynamicTab, setDynamicTab] = useState("tab-1");
  const nextDynamicId = useRef(4);
  const dynamicRef = useRef<HTMLDivElement>(null);
  const dynamicIcons = [HomeIcon, UsersIcon, SettingsIcon, InboxIcon];

  const addDynamicTab = () => {
    const num = nextDynamicId.current++;
    const Icon = dynamicIcons[(num - 1) % dynamicIcons.length];
    setDynamicTabs((prev) => [
      ...prev,
      { id: `tab-${num}`, label: `Tab ${num}`, icon: <Icon className="w-5 h-5" /> },
    ]);
  };

  // "Remove this tab" lives in the panel it removes, so removing it took the
  // focused button with it and focus fell to <body>. Select the neighbour
  // (the next tab, or the previous one at the end) and move focus to it; with
  // no tabs left, to "Add Tab".
  const removeDynamicTab = (tabId: string) => {
    const index = dynamicTabs.findIndex((t) => t.id === tabId);
    const remaining = dynamicTabs.filter((t) => t.id !== tabId);
    const neighbour = remaining[Math.min(index, remaining.length - 1)];
    setDynamicTabs(remaining);
    if (neighbour) setDynamicTab(neighbour.id);
    requestAnimationFrame(() => {
      const root = dynamicRef.current;
      const target = neighbour
        ? root?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
        : root?.querySelector<HTMLElement>("button");
      target?.focus();
    });
  };

  return (
    <div className="space-y-10">
      <DocsHero
        title="Tab Panel"
        description="A tabbed interface component with full keyboard navigation, RTL support, accessibility, roving tabindex, and extensive styling customization. Supports icons as ReactNode, count badges, tooltips, vertical orientation, manual activation, dynamic tabs with automatic fallback, and both controlled and uncontrolled modes."
        code={`import { TabPanel } from "@chumlab/ui/tab-panel";`}
      />

      <SetupNote />

      <ComponentAnatomy name="TabPanel" />

      {/* ─── Basic Usage ────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Works out-of-the-box with built-in styles and dark mode. No custom classes needed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* Basic usage — works out-of-the-box with built-in styles */}
          <TabPanel tabs={basicTabs} defaultValue="home">
            {(tab) => (
              <p className={c.content} dir="auto">
                Content for the <strong className={c.contentStrong}>{tab.label}</strong> tab.
              </p>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 1. Underlined Style ─────────────────────────────────────────── */}
      <Section
        title="Underlined Style"
        description="Classic underline tab style with an active indicator bar."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            value={underlinedTab}
            onValueChange={setUnderlinedTab}
            classes={c.tabs.underline}
          >
            {underlinedTab === "home" && (
              <div className="space-y-3">
                <p className={`${c.contentTitle} rtl:text-right`} dir="auto">Welcome back</p>
                <p className={c.content} dir="auto">
                  Here's what's happening with your projects today. You have 3
                  tasks due and 2 messages waiting.
                </p>
                <div className="flex gap-4 mt-2">
                  {[
                    ["12", "Active projects"],
                    ["3", "Due today"],
                    ["98%", "Uptime"],
                  ].map(([v, l]) => (
                    <div key={l}>
                      <div className={c.stat}>{v}</div>
                      <div className={c.statLabel}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {underlinedTab === "profile" && (
              <div className="space-y-2">
                <p className={`${c.contentTitle} rtl:text-right`} dir="auto">Profile settings</p>
                <p className={c.content} dir="auto">
                  Manage your account details, notification preferences, and
                  connected integrations.
                </p>
              </div>
            )}
            {underlinedTab === "settings" && (
              <div className="space-y-2">
                <p className={`${c.contentTitle} rtl:text-right`} dir="auto">General settings</p>
                <p className={c.content} dir="auto">
                  Configure language, timezone, theme, and default workspace
                  options.
                </p>
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 2. Pill Style ───────────────────────────────────────────────── */}
      <Section
        title="Pill Style"
        description="Contained pill-shaped tab style with background highlight on active tab."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            value={pillTab}
            onValueChange={setPillTab}
            classes={c.tabs.pill}
          >
            <div className={c.content} dir="auto">
              {pillTab === "home" &&
                "Your dashboard overview with key metrics, recent activity, and quick actions."}
              {pillTab === "profile" &&
                "Edit your display name, avatar, bio, and social links."}
              {pillTab === "settings" &&
                "Theme preferences, notification channels, and API key management."}
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 3. Boxed Style ──────────────────────────────────────────────── */}
      <Section
        title="Boxed Style"
        description="Browser-style boxed tabs with bordered active state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            value={boxedTab}
            onValueChange={setBoxedTab}
            classes={{
              root: "w-full",
              // The baseline is an inset shadow, not a border, so the active
              // tab's own background paints over it and opens the tab into
              // the panel while the row still scrolls.
              list: `flex items-center gap-1 border-b-0 shadow-[inset_0_-1px_0_var(--cl-border)]`,
              item: "relative px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border border-transparent border-b-0 rounded-t-cl-md data-[state=active]:border-cl-border data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text",
              indicator: "hidden",
              // `border-t-0` after `border`: merged the other way round,
              // `border` won and drew the panel's top edge under the active
              // tab, which then never opened into the panel.
              content: `p-4 rounded-b-lg border border-t-0 border-cl-border bg-cl-bg-panel`,
            }}
          >
            <div className={c.content} dir="auto">
              {boxedTab === "home" &&
                "Boxed tabs work well for document-style interfaces where the active panel needs a clear visual boundary."}
              {boxedTab === "profile" &&
                "User profile information, team membership, and activity history."}
              {boxedTab === "settings" &&
                "Workspace configuration, billing, and access control settings."}
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 4. With Icons (Start) ───────────────────────────────────────── */}
      <Section
        title="With Icons (Start)"
        description="Tabs with leading icon components using iconPosition='start' (default)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={iconLeftTab}
            onValueChange={setIconLeftTab}
            iconPosition="start"
            classes={c.tabs.icon}
          >
            {iconLeftTab === "home" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    ["Revenue", "$24.5k", "+12%"],
                    ["Users", "1,429", "+8%"],
                    ["Orders", "892", "+23%"],
                  ].map(([label, value, change]) => (
                    <div key={label} className={c.contentCard}>
                      <div className={c.statLabel}>{label}</div>
                      <div className={c.stat}>{value}</div>
                      {/* `dir="ltr"`: a leading "+" has no direction of its own,
                          so a right-to-left page moved it after the number. */}
                      <div className="text-xs font-medium text-cl-success rtl:text-right" dir="ltr">
                        {change}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {iconLeftTab === "users" && (
              <div className={c.content} dir="auto">
                Team members, roles, and invitation management.
              </div>
            )}
            {iconLeftTab === "settings" && (
              <div className={c.content} dir="auto">
                Workspace preferences, integrations, and security.
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 5. With Icons (End) ─────────────────────────────────────────── */}
      <Section
        title="With Icons (End)"
        description="Tabs with trailing icon components using iconPosition='end'."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={iconRightTab}
            onValueChange={setIconRightTab}
            iconPosition="end"
            classes={c.tabs.pillIcon}
          >
            <div className={c.content} dir="auto">
              {iconRightTab === "home" &&
                "Overview dashboard with key performance indicators and recent activity."}
              {iconRightTab === "users" &&
                "Active users, pending invitations, and role assignments."}
              {iconRightTab === "settings" &&
                "Application configuration, webhooks, and API tokens."}
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 6. Icon Only (Labels Hidden) ────────────────────────────────── */}
      <Section
        title="Icon Only (Labels Hidden)"
        description="Set alwaysShowLabels={false} to hide labels on inactive tabs. Only the active tab shows its label. Inactive tabs get an aria-label for screen readers."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={iconOnlyTab}
            onValueChange={setIconOnlyTab}
            alwaysShowLabels={false}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Only the active tab shows its label. Icons always visible.
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 7. With Count Badges (Hide Zero) ────────────────────────────── */}
      <Section
        title="With Count Badges (Hide Zero)"
        description="Display count badges on tabs. Tabs with count 0 hide the badge by default."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithCounts}
            value={countTab}
            onValueChange={setCountTab}
            showZeroCount={false}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              {countTab === "inbox" &&
                "12 unread messages — 3 flagged as urgent. Settings badge is hidden since its count is 0."}
              {countTab === "users" &&
                "5 team members online. Manage roles and permissions."}
              {countTab === "settings" && "No pending configuration changes."}
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 8. With Count Badges (Show Zero) ────────────────────────────── */}
      <Section
        title="With Count Badges (Show Zero)"
        description="Set showZeroCount={true} to always display the badge, even for count 0."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithCounts}
            value={zeroCountTab}
            onValueChange={setZeroCountTab}
            showZeroCount={true}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              {zeroCountTab === "inbox" &&
                "All messages displayed. Badge counts remain visible even at zero."}
              {zeroCountTab === "users" &&
                "Team member directory with activity status."}
              {zeroCountTab === "settings" &&
                "Zero pending changes — the 0 badge is visible to show the count explicitly."}
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 9. With Tooltips (Bottom) ───────────────────────────────────── */}
      <Section
        title="With Tooltips (Bottom)"
        description="Hover or keyboard-focus a tab to see its tooltip below. Give a tab a tooltip through the tab object's tooltip property."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithTooltips}
            value={tooltipTab}
            onValueChange={setTooltipTab}
            showTooltips={true}
            tooltipSide="bottom"
            tooltipOffset={4}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Currently viewing:{" "}
              <strong className={c.contentStrong}>{tooltipTab}</strong>
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 10. With Tooltips (Top) ─────────────────────────────────────── */}
      <Section
        title="With Tooltips (Top)"
        description="Hover or keyboard-focus a tab to see its tooltip above, with tooltipSide='top'."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithTooltips}
            value={tooltipTopTab}
            onValueChange={setTooltipTopTab}
            showTooltips={true}
            tooltipSide="top"
            tooltipOffset={4}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Currently viewing:{" "}
              <strong className={c.contentStrong}>{tooltipTopTab}</strong>
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 11. Disabled Tab ────────────────────────────────────────────── */}
      <Section
        title="Disabled Tab"
        description="Individual tabs can be disabled via the tab object's disabled property. Disabled tabs are skipped during keyboard navigation."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithDisabled}
            value={disabledTab}
            onValueChange={setDisabledTab}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              The &quot;Users&quot; tab is disabled and cannot be selected
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 12. All Tabs Disabled ───────────────────────────────────────── */}
      <Section
        title="All Tabs Disabled"
        description="Set the top-level disabled prop to disable all tabs at once."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={allDisabledTab}
            onValueChange={setAllDisabledTab}
            disabled={true}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              All tabs are disabled via the top-level{" "}
              <code
                className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
              >
                disabled
              </code>{" "}
              prop
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 13. Gradient Style ──────────────────────────────────────────── */}
      <Section
        title="Gradient Style"
        description="Custom styled tabs with gradient background demonstrating full visual customization."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={gradientTab}
            onValueChange={setGradientTab}
            classes={{
              root: `w-full rounded-cl-lg p-3 bg-linear-to-r from-cl-accent-surface to-cl-success-bg`,
              list: `inline-flex max-w-full overflow-x-auto items-center gap-1 sm:gap-2 p-1 sm:p-1.5 backdrop-blur rounded-cl-lg bg-cl-bg-elevated/60`,
              indicator: "hidden",
              item: "flex items-center gap-2 min-h-11 sm:min-h-0 px-2.5 sm:px-4 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text",
              content: `p-4 mt-3 rounded-cl-lg shadow-sm bg-cl-bg-elevated`,
            }}
          >
            <div className={c.content} dir="auto">
              Custom styled tabs on a gradient background. Use the arrow keys
              to see the focus ring.
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 14. Custom Focus Styles ─────────────────────────────────────── */}
      <Section
        title="Custom Focus Styles"
        description="Put focus-visible: utilities in classes.item to customize the keyboard focus ring. Click a tab, then use the arrow keys to see it."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-6">
            <div>
              <p className={`mb-2 rtl:text-right ${c.label}`} dir="auto">
                Green dashed focus ring:
              </p>
              <TabPanel
                tabs={tabsWithIcons}
                value={customFocusTab}
                onValueChange={setCustomFocusTab}
                classes={c.tabs.dashedFocus}
              >
                <div className={c.content} dir="auto">Custom green dashed focus ring</div>
              </TabPanel>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 15. Keyboard Navigation ─────────────────────────────────────── */}
      <Section
        title="Try it: Keyboard Navigation"
        description="Full WAI-ARIA keyboard support with RTL-aware arrow key direction. Click a tab and use arrow keys to navigate."
        isDarkMode={dark}
      >
        <div className={c.note}>
          <p className="font-semibold mb-2 rtl:text-right" dir="auto">Keyboard shortcuts:</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <kbd className={c.kbd}>&rarr;</kbd>
              <span dir="auto">Move to next tab (reversed in RTL)</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className={c.kbd}>&larr;</kbd>
              <span dir="auto">Move to previous tab (reversed in RTL)</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className={c.kbd}>Home</kbd>
              <span dir="auto">Move to first tab</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className={c.kbd}>End</kbd>
              <span dir="auto">Move to last tab</span>
            </div>
            <p className="pt-1 rtl:text-right" dir="auto">
              With orientation=&quot;vertical&quot;, &darr; and &uarr; take
              the place of &rarr; and &larr;.
            </p>
          </div>
        </div>
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={keyboardTab}
            onValueChange={setKeyboardTab}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Click on a tab and use keyboard to navigate
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 16. RTL Support ─────────────────────────────────────────────── */}
      <Section
        title="RTL Support"
        description="Arrow key direction automatically reverses in right-to-left contexts. The component reads the direction from the nearest dir attribute, or the computed direction when there is none."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div dir="rtl" className="w-full">
            <div
              dir="ltr"
              className={`mb-3 text-sm text-cl-text-secondary`}
            >
              This section has{" "}
              <code
                className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
              >
                dir=&quot;rtl&quot;
              </code>{" "}
              &mdash; ArrowRight moves backward, ArrowLeft moves forward.
            </div>
            <TabPanel
              tabs={rtlTabs}
              value={rtlTab}
              onValueChange={setRtlTab}
              classes={c.tabs.icon}
            >
              {(tab) => (
                <div className={c.content} dir="auto">
                  <strong className={c.contentStrong}>{tab.label}</strong>{" "}
                  &mdash; {tab.id}
                </div>
              )}
            </TabPanel>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 17. Dynamic Tabs (Add / Remove) ─────────────────────────────── */}
      <Section
        title="Dynamic Tabs (Add / Remove)"
        description="Tabs can be dynamically added and removed. Removing a tab here selects its neighbour and moves focus to it. If value names a tab that no longer exists, the component falls back to the first available tab."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div ref={dynamicRef} className="w-full space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Button
                type="button"
                onClick={addDynamicTab}
                className={c.btnPrimary}
              >
                <span className="inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" />
                  Add Tab
                </span>
              </Button>
              <span className="text-sm text-cl-text-secondary" dir="auto">
                {`${dynamicTabs.length} ${dynamicTabs.length === 1 ? "tab" : "tabs"}`}
              </span>
            </div>
            {dynamicTabs.length > 0 ? (
              <TabPanel
                tabs={dynamicTabs}
                value={dynamicTab}
                onValueChange={setDynamicTab}
                classes={c.tabs.icon}
              >
                {(tab) => (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className={`${c.content} min-w-0`} dir="auto">
                      Active:{" "}
                      <strong className={c.contentStrong}>{tab.label}</strong>
                    </span>
                    <Button
                      size="md"
                      onClick={() => removeDynamicTab(tab.id)}
                      startIcon={<TrashIcon className="w-4 h-4" />}
                      className="shrink-0 whitespace-nowrap min-h-11 rounded-cl-md bg-cl-error/15 hover:bg-cl-error/25 text-cl-text border border-cl-error/30"
                    >
                      Remove this tab
                    </Button>
                  </div>
                )}
              </TabPanel>
            ) : (
              <div
                className={`p-8 text-center rounded-cl-md border-2 border-dashed border-cl-border text-cl-text-secondary`}
              >
                No tabs. Click &quot;Add Tab&quot; to create one.
              </div>
            )}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 18. Uncontrolled (defaultValue) ─────────────────────────────── */}
      <Section
        title="Uncontrolled (defaultValue)"
        description="Use defaultValue for uncontrolled behavior -- no external state management needed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            defaultValue="profile"
            classes={c.tabs.underline}
          >
            {(tab) => (
              <div className={c.content} dir="auto">
                Uncontrolled tab:{" "}
                <strong className={c.contentStrong}>{tab.label}</strong>{" "}
                (started at Profile)
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 19. Vertical Orientation ────────────────────────────────────── */}
      <Section
        title="Vertical Orientation"
        description="Set orientation='vertical' -- keyboard navigation switches to ArrowUp/ArrowDown."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={verticalTab}
            onValueChange={setVerticalTab}
            orientation="vertical"
            classes={{
              // Stacked on a phone, side by side from `sm`. The 160px column
              // left the panel ~140px at 390px wide.
              root: "flex flex-col sm:flex-row gap-0 w-full",
              // From `sm`, `border-b-0` drops the default list's bottom
              // border, which drew an L with the column's `border-e`.
              // `sm:overflow-visible` lifts the default list's scroll clip,
              // which would cut the indicator off where it overlaps the border.
              list: `flex flex-col gap-1 pe-0 sm:min-w-[160px] sm:overflow-visible sm:border-b-0 sm:border-e border-cl-border`,
              // The focus ring is an outline pulled 4px inside the tab, not
              // the default inset `ring-2`: that ring sat on the tab's edge
              // and hid the accent edge bar under its own accent line.
              item: "relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none text-start w-full focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-cl-accent focus-visible:-outline-offset-4",
              // An edge bar, not the default underline across the bottom of
              // the tab: on the start edge when stacked, on the column's inner
              // edge from `sm`.
              // `sm:-end-px` lays it over the column's 1px `border-e` instead of
              // beside it, which showed a 2px accent next to a 1px grey line.
              indicator: "absolute inset-y-0 start-0 end-auto sm:start-auto sm:-end-px h-auto w-0.5 bg-cl-accent",
              content: "flex-1 p-4",
            }}
          >
            <div className={c.content} dir="auto">
              Vertical tab content for{" "}
              <strong className={c.contentStrong}>{verticalTab}</strong>
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 20. Manual Activation Mode ──────────────────────────────────── */}
      <Section
        title="Manual Activation Mode"
        description="With activationMode='manual', arrow keys move focus between tabs but do not activate them. Press Enter or Space to activate."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={manualTab}
            onValueChange={setManualTab}
            activationMode="manual"
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Active tab:{" "}
              <strong className={c.contentStrong}>{manualTab}</strong> (focus
              may differ from active)
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 21. No Loop ─────────────────────────────────────────────────── */}
      <Section
        title="No Loop (loop={false})"
        description="Set loop={false} to prevent keyboard navigation from wrapping around at the ends."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={noLoopTab}
            onValueChange={setNoLoopTab}
            loop={false}
            classes={c.tabs.icon}
          >
            <div className={c.content} dir="auto">
              Arrow keys stop at first/last tab instead of wrapping
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 22. Render Function Children ────────────────────────────────── */}
      <Section
        title="Render Function Children"
        description="Pass a function as children for dynamic per-tab content rendering. The function receives the active tab object."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithIcons}
            value={renderFnTab}
            onValueChange={setRenderFnTab}
            classes={c.tabs.pillIcon}
          >
            {(tab) => (
              <div className={c.content} dir="auto">
                <strong className={c.contentStrong}>{tab.label}</strong> &mdash;
                rendered via{" "}
                <code
                  className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
                >
                  children(tab)
                </code>
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 23. Custom Tab Rendering (renderTab) ────────────────────────── */}
      <Section
        title="Custom Tab Rendering (renderTab)"
        description="Use the renderTab prop to wrap or customize tab triggers. Receives render props and the default element — here it wraps each tab to draw its count as a corner badge."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithCounts}
            value={renderTabTab}
            onValueChange={setRenderTabTab}
            classes={c.tabs.pillCorner}
            renderTab={(props, defaultElement) => (
              <div key={props.tab.id} className="relative shrink-0">
                {defaultElement}
                {props.tab.count != null && props.tab.count > 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute -top-1 -end-1 min-w-4 h-4 px-1 rounded-full text-cl-on-error text-[10px] font-semibold flex items-center justify-center bg-cl-error`}
                  >
                    {props.tab.count}
                  </span>
                )}
              </div>
            )}
          >
            <div className={c.content} dir="auto">
              Tab content for{" "}
              <strong className={c.contentStrong}>{renderTabTab}</strong>
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 24. classes Record ───────────────────────────────────────────── */}
      <Section
        title="classes Record"
        description="Every slot — root, list, item, itemText, itemIcon, count, indicator and content — takes classes from one record. Each value merges over the default for that slot."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithCounts}
            value={classesTab}
            onValueChange={setClassNamesTab}
            showZeroCount
            classes={{
              root: "w-full rounded-cl-lg border border-cl-border",
              list: "gap-2 sm:gap-2 px-2 border-cl-border",
              item: "px-3 sm:px-3 data-[state=active]:text-cl-text",
              itemText: "data-[state=active]:font-semibold",
              itemIcon: "data-[state=active]:text-cl-accent",
              count: "data-[state=active]:bg-cl-accent data-[state=active]:text-cl-on-accent",
              indicator: "h-1 rounded-t-full",
              content: "p-4 bg-cl-bg-hover rounded-b-cl-lg",
            }}
          >
            <div className={c.content} dir="auto">
              All styles via{" "}
              <strong className={c.contentStrong}>classes</strong> record for{" "}
              <strong className={c.contentStrong}>{classesTab}</strong>
            </div>
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 25. Custom ID ───────────────────────────────────────────────── */}
      <Section
        title="Custom ID"
        description="Use the id prop for deterministic IDs useful for SSR and testing."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            id="my-tabs"
            value={customIdTab}
            onValueChange={setCustomIdTab}
            classes={c.tabs.underline}
          >
            <div className={c.content} dir="auto">
              Tab IDs are{" "}
              <code
                className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
              >
                my-tabs-tab-home
              </code>
              ,{" "}
              <code
                className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
              >
                my-tabs-panel-home
              </code>
              , etc.
            </div>
          </TabPanel>
        </DemoWrapper>
        <div className={`${c.note} leading-6 rtl:text-right`} dir="auto">
          <strong>Note:</strong> The ID is auto-generated via{" "}
          <code
            className={`px-1 border rounded text-xs font-mono bg-cl-bg-panel border-cl-border-input text-cl-text-chrome`}
          >
            useId()
          </code>{" "}
          if not provided. Use the{" "}
          <code
            className={`px-1 border rounded text-xs font-mono bg-cl-bg-panel border-cl-border-input text-cl-text-chrome`}
          >
            id
          </code>{" "}
          prop for deterministic SSR/testing IDs.
        </div>
      </Section>

      {/* ─── 26. Custom Aria Label ───────────────────────────────────────── */}
      <Section
        title="Custom Aria Label"
        description="Use aria-label to provide a meaningful accessible name for the tablist."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            defaultValue="home"
            aria-label="Main navigation tabs"
            classes={c.tabs.underline}
          >
            {(tab) => (
              <div className={c.content} dir="auto">
                The tablist has{" "}
                <code
                  className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
                >
                  aria-label=&quot;Main navigation tabs&quot;
                </code>{" "}
                &mdash; currently on:{" "}
                <strong className={c.contentStrong}>{tab.label}</strong>
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 27. Force Mount (All Panels) ────────────────────────────────── */}
      <Section
        title="Keep Mounted (All Panels)"
        description="With keepMounted, every tab panel is rendered into the DOM regardless of whether it is active. Useful when panels contain forms or other stateful content that must persist across tab switches."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            defaultValue="home"
            keepMounted
            classes={c.tabs.underline}
          >
            {(tab: Tab) => (
              <div className={c.content} dir="auto">
                Panel for{" "}
                <strong className={c.contentStrong}>{tab.label}</strong> —
                always mounted in DOM
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── 28. Keep Mounted (Lazy Persist) ─────────────────────────────── */}
      <Section
        title="Keep Mounted Once Visited"
        description="With keepMounted set to &quot;visited&quot;, a tab panel stays in the DOM once it has been activated at least once. Panels that have never been visited are not rendered, saving initial mount cost while preserving state after the first visit."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={basicTabs}
            defaultValue="home"
            keepMounted="visited"
            classes={c.tabs.pill}
          >
            {(tab: Tab) => (
              <div className={c.content} dir="auto">
                Panel for{" "}
                <strong className={c.contentStrong}>{tab.label}</strong> — stays
                mounted after first visit
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      <Section
        title="Data Attributes Demo"
        description="The TabPanel component applies data attributes for CSS-based styling. Use data-[state=active], data-[disabled], etc."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <TabPanel
            tabs={tabsWithDisabled}
            defaultValue="home"
            classes={c.tabs.dataAttributes}
          >
            {(tab) => (
              <div className={c.content} dir="auto">
                The{" "}
                <strong className={c.contentStrong}>{tab.label}</strong> tab
                has{" "}
                <code
                  className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
                >
                  data-state=&quot;active&quot;
                </code>{" "}
                (tinted background); Users has{" "}
                <code
                  className={`px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary`}
                >
                  data-disabled
                </code>{" "}
                (struck through).
              </div>
            )}
          </TabPanel>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="Each tab name stays on one line, and the tab row scrolls sideways (overflow-x-auto); the page itself does not."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-md">
            <TabPanel
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "history", label: "Order history and returns" },
                { id: "preferences", label: "Communication preferences" },
                { id: "security", label: "Security and signed-in devices" },
              ]}
            >
              {(tab) => <p dir="auto" className="pt-4 text-sm text-cl-text-secondary rtl:text-right">{tab.label}</p>}
            </TabPanel>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Tabs holding forms ───────────────────────────────────────────── */}
      <Section
        title="Tabs holding forms"
        description="A TabPanel whose panels hold fields. A panel unmounts when its tab is left, so the values are kept above the tabs: switch away and back, and what was typed is still there."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full sm:max-w-md space-y-4">
            <TabPanel
              tabs={[
                { id: "profile", label: "Profile" },
                { id: "contact", label: "Contact" },
              ]}
            >
              {(tab) =>
                tab.id === "profile" ? (
                  <Input label="Display name" value={profileName} onValueChange={setProfileName} />
                ) : (
                  <Input label="Email" type="email" value={profileEmail} onValueChange={setProfileEmail} />
                )
              }
            </TabPanel>
            <p data-demo-tabs-readout="" dir="auto" className="text-sm text-cl-text-secondary rtl:text-right">
              {`Name: ${profileName || "—"} · Email: ${profileEmail || "—"}`}
            </p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/TabPanel/phone"
          lookFor="The tab row scrolls sideways inside itself; the page itself does not."
        />
      </Section>

      <ComponentDocs name="TabPanel" />

      {/* ─── Tab Object Props ────────────────────────────────────────────── */}

      {/* ─── Accessibility ───────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` with `onValueChange` for controlled tabs, or `defaultValue` for uncontrolled. Match `activationMode` to whether focus moves or clicks activate panels."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Removing the active tab falls back to the first tab. To select a neighbour instead, set `value` yourself when you remove it, as Dynamic Tabs does.",
          "Dynamic tab counts affect roving tabindex—retest after async loads.",
          "Nested tab sets should have distinct labels and DOM structure.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `aria-label` or `aria-labelledby` on the tab list when needed.",
          "Keep tab ids stable across renders for focus and announcements.",
          "Use manual activation when panels contain heavy content or forms.",
        ]}
        donts={[
          "Do not nest essential page navigation only inside tab panels.",
          "Do not duplicate the same `id` across tabs.",
          "Do not hide focus outlines on tab triggers.",
        ]}
      />

      <CopyPasteBlock name="TabPanel" />
    </div>
  );
};

export default TabPanelDemo;
