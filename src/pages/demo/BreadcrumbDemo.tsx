import type { BreadcrumbClasses } from "../../components/Breadcrumb/index.js";
import {
  useRef,
  useState } from "react";
import { Breadcrumb } from "../../components/Breadcrumb/index.js";
import type { BreadcrumbItem } from "../../components/Breadcrumb/index.js";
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
import { Table } from "../../components/Table/index.js";
import { Button } from "../../components/Button/index.js";

const HomeIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
  </svg>
);
const FolderIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
  </svg>
);
const DocumentIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
      clipRule="evenodd"
    />
  </svg>
);
const ArrowIcon = ({
  className = "",
  style = {},
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    // A separator you pass is drawn as given, so it is yours to mirror: the
    // trail reverses in a right-to-left page and a fixed → would point back
    // at Home.
    className={`rtl:-scale-x-100 ${className}`}
    style={style}
  >
    <path
      fillRule="evenodd"
      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

const basicItems: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "products", label: "Products" },
  { id: "electronics", label: "Electronics" },
  { id: "phones", label: "Phones" },
];

const longItems: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "documentation", label: "Documentation" },
  { id: "themes", label: "Themes" },
  { id: "github", label: "GitHub" },
  { id: "components", label: "Components" },
  { id: "breadcrumb", label: "Breadcrumb" },
];

const itemsWithIcons: BreadcrumbItem[] = [
  { id: "home", label: "Home", icon: <HomeIcon className="w-4 h-4" /> },
  {
    id: "documents",
    label: "Documents",
    icon: <FolderIcon className="w-4 h-4" />,
  },
  { id: "reports", label: "Reports", icon: <FolderIcon className="w-4 h-4" /> },
  {
    id: "annual-report",
    label: "Annual Report",
    icon: <DocumentIcon className="w-4 h-4" />,
    iconPosition: "end",
  },
];

const itemsWithLinks: BreadcrumbItem[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "blog", label: "Blog", href: "/blog" },
  { id: "category", label: "Technology", href: "/blog/technology" },
  { id: "post", label: "Building Breadcrumb Components" },
];

const itemsWithTooltips: BreadcrumbItem[] = [
  {
    id: "home",
    label: "Home",
    tooltip: "Go to homepage",
    icon: <HomeIcon className="w-4 h-4" />,
  },
  {
    id: "documents",
    label: "Documents",
    tooltip: "View all documents",
    icon: <FolderIcon className="w-4 h-4" />,
  },
  {
    id: "reports",
    label: "Reports",
    tooltip: "Quarterly and annual reports",
    icon: <FolderIcon className="w-4 h-4" />,
  },
  {
    id: "current",
    label: "Q4 2025 Report",
    tooltip: "Currently viewing",
    tooltipProps: { delayDuration: 0 },
    icon: <DocumentIcon className="w-4 h-4" />,
  },
];

const itemsWithDisabled: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "archived", label: "Archived", disabled: true },
  { id: "products", label: "Products" },
  { id: "phones", label: "Phones" },
];

const getClasses = () => ({
  breadcrumb: {
    list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
    item: `flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary`,
    separator: "text-cl-text-tertiary",
    link: `flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline`,
  } satisfies BreadcrumbClasses,

  /* Class strings this page reuses in its own markup. Not `classes`
     keys — Breadcrumb has no such slots, and passing them there styled
     nothing. */
  breadcrumbExtra: {
    icon: "shrink-0",
    ellipsisButton: `flex items-center justify-center w-8 h-8 rounded-cl-md pointer-coarse:after:-inset-1.5 transition-colors cursor-pointer bg-cl-bg-hover hover:bg-cl-text/[0.14] text-cl-text-secondary`,
    dropdown: `flex flex-col min-w-40 rounded-cl-md shadow-lg py-1 bg-cl-bg-elevated border border-cl-border`,
    dropdownItem: `flex items-center gap-2 px-3 py-2 text-sm cursor-pointer w-full text-start bg-transparent border border-none text-cl-text-secondary hover:bg-cl-text/[0.08] hover:text-cl-text data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-secondary`,
  },
  pill: {
    list: "flex flex-wrap items-center gap-2 pointer-coarse:gap-y-4",
    item: `flex items-center gap-1 px-4 py-2 text-sm rounded-full transition-all cursor-pointer text-cl-text hover:text-cl-text bg-cl-bg-panel hover:bg-cl-bg-hover border border-cl-border-input hover:shadow-sm data-[state=active]:font-medium data-[state=active]:cursor-default data-[state=active]:hover:bg-cl-bg-panel data-[state=active]:hover:shadow-none`,
    separator: "text-cl-text-secondary",
    ellipsisTrigger: `flex items-center justify-center w-10 h-10 rounded-full transition-all cursor-pointer bg-cl-bg-panel hover:bg-cl-bg-hover text-cl-text-secondary border border-cl-border-input hover:shadow-sm`,
    content: `flex flex-col min-w-40 rounded-cl-lg shadow-lg py-2 bg-cl-bg-elevated border border-cl-border`,
    collapsedItem: `flex items-center gap-2 px-4 py-2 text-sm cursor-pointer w-full text-start bg-transparent text-cl-text-secondary hover:bg-cl-text/[0.08] hover:text-cl-text`,
  } satisfies BreadcrumbClasses,
  // Text on the accent surface is `cl-accent-hover`, the token the surface is
  // made for: `cl-accent` measured 4.27:1 on it in the light theme, under AA.
  // The ring offset is 0 on this surface: `ring-offset-cl-bg` painted a
  // page-coloured hairline between the pill and the ring.
  colored: {
    root: `p-4 rounded-cl-md bg-cl-accent-surface`,
    list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
    item: `flex items-center gap-1 px-3 py-1.5 text-sm rounded-full transition-colors cursor-pointer bg-transparent border border-none text-cl-accent-hover hover:text-cl-accent-hover hover:bg-cl-accent-surface focus-visible:ring-offset-0 data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:text-cl-text data-[state=active]:hover:bg-transparent`,
    separator: "text-cl-accent-hover",
  } satisfies BreadcrumbClasses,

  /* Class strings this page reuses in its own markup. Not `classes`
     keys — Breadcrumb has no such slots, and passing them there styled
     nothing. */
  coloredExtra: {
    ellipsisButton: `flex items-center justify-center w-8 h-8 rounded-full pointer-coarse:after:-inset-1.5 transition-colors cursor-pointer bg-cl-accent-bg hover:bg-cl-accent-bg-hover text-cl-accent-hover focus-visible:ring-offset-0`,
    dropdown: `flex flex-col min-w-40 rounded-cl-md shadow-lg py-1 bg-cl-bg-panel border border-cl-border-input-focus`,
    dropdownItem: `flex items-center gap-2 px-3 py-2 text-sm cursor-pointer w-full text-start bg-transparent border border-none text-cl-accent hover:bg-cl-accent-surface`,
  },
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-1.5 py-0.5 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  clicked: `mt-3 text-xs text-cl-text-secondary`,
  /* The Tooltips example opens its bubbles upward, so its trail carries
     pt-4 to keep them off the section description; this pb-4 mirrors it
     so that box reads as evenly padded instead of having a band on top. */
  clickedBalanced: `mt-3 pb-4 text-xs text-cl-text-secondary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

const BreadcrumbDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const [folderPath, setFolderPath] = useState<string[]>(["Home"]);
  const c = getClasses();
  // Each section reports its clicks under itself: they shared one message that
  // only the Per-Item example rendered, 1600px down the page. One state per
  // section, so acting in one never changes what another shows.
  const [basicClicked, setBasicClicked] = useState("nothing yet");
  const [iconsClicked, setIconsClicked] = useState("nothing yet");
  const [iconsTruncClicked, setIconsTruncClicked] = useState("nothing yet");
  const [contentClicked, setContentClicked] = useState("nothing yet");
  const [tooltipsClicked, setTooltipsClicked] = useState("nothing yet");
  const [ellipsisTooltipClicked, setEllipsisTooltipClicked] = useState("nothing yet");
  const [pillClicked, setPillClicked] = useState("nothing yet");
  const [coloredClicked, setColoredClicked] = useState("nothing yet");
  const [combinedClicked, setCombinedClicked] = useState("nothing yet");
  const [openChangeClicked, setOpenChangeClicked] = useState("nothing yet");
  const [truncClicked, setTruncClicked] = useState<{ example: string; label: string } | null>(null);
  const [disabledClicked, setDisabledClicked] = useState<{ example: string; label: string } | null>(null);
  const [positionClicked, setPositionClicked] = useState<{ example: string; label: string } | null>(null);
  const [separatorClicked, setSeparatorClicked] = useState<{ example: string; label: string } | null>(null);
  const [sizeClicked, setSizeClicked] = useState<{ example: string; label: string } | null>(null);
  const [perItemClick, setPerItemClick] = useState("nothing yet");
  const [perItemGlobal, setPerItemGlobal] = useState("nothing yet");
  const folderNavRef = useRef<HTMLElement>(null);
  // Its own state: `onDropdownOpenChange` wrote into `clickedItem`, so opening
  // the ellipsis anywhere on the page put "Dropdown closed" under the Per-Item
  // Click Handlers example, which reports what was clicked.
  const [dropdownState, setDropdownState] = useState("not opened yet");
  const [linkItemClicked, setLinkItemClicked] = useState("not fired yet");

  return (
    <div className="space-y-10">
      <DocsHero
        title="Breadcrumb"
        description="A navigation component that shows the user&apos;s current location in a hierarchical structure. Supports truncation with an accessible ellipsis dropdown, icons, tooltips, links, disabled items, custom separators, and full keyboard navigation."
        code={`import { Breadcrumb } from "@chumlab/ui/breadcrumb";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Breadcrumb" />

      <Section
        title="Basic Usage"
        description="Standard breadcrumb trail with default chevron separators."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          {}
          <Breadcrumb
            items={basicItems}
            onItemClick={(item) => setBasicClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{basicClicked}
          </p>
        </DemoWrapper>
      </Section>

      <Section
        title="Truncation (maxVisible)"
        description="When items exceed maxVisible, middle items collapse into an accessible dropdown."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              <bdi>maxVisible=3</bdi>
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={longItems}
                maxVisible={3}
                classes={{
                  ...c.breadcrumb,
                  ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
                  content: c.breadcrumbExtra.dropdown,
                  collapsedItem: c.breadcrumbExtra.dropdownItem,
                }}
                onItemClick={(item) => setTruncClicked({ example: "trunc-3", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{truncClicked?.example === "trunc-3" ? truncClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              <bdi>maxVisible=4</bdi>
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={longItems}
                maxVisible={4}
                classes={{
                  ...c.breadcrumb,
                  ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
                  content: c.breadcrumbExtra.dropdown,
                  collapsedItem: c.breadcrumbExtra.dropdownItem,
                }}
                onItemClick={(item) => setTruncClicked({ example: "trunc-4", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{truncClicked?.example === "trunc-4" ? truncClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
        </div>
        {/* leading-7: at 16px the wrapped line's 24px chips covered the line
            above. <bdi>: in a right-to-left page the full stop moved to the
            start of this English sentence. */}
        <div className={`${c.note} leading-7`}>
          <bdi>
            Tap or click the ellipsis to open the hidden items. From the
            keyboard, focus it and press <kbd className={c.kbd}>Enter</kbd>,{" "}
            <kbd className={c.kbd}>Space</kbd> or <kbd className={c.kbd}>↓</kbd>,
            then <kbd className={c.kbd}>↑</kbd> <kbd className={c.kbd}>↓</kbd> to
            move and <kbd className={c.kbd}>Enter</kbd> to choose.
          </bdi>
        </div>
      </Section>

      {/* ─── Icons ──────────────────────────────────────────────────────── */}
      <Section
        title="With Icons"
        description="Items can have icons (at the start of the label by default). Use iconPosition to control placement."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={itemsWithIcons}
            classes={{ ...c.breadcrumb, itemIcon: c.breadcrumbExtra.icon }}
            onItemClick={(item) => setIconsClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{iconsClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Icons + Truncation ─────────────────────────────────────────── */}
      <Section
        title="Icons + Truncation"
        description="Icons are preserved in both visible items and the collapsed dropdown."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={[
              {
                id: "home",
                label: "Home",
                icon: <HomeIcon className="w-4 h-4" />,
              },
              {
                id: "l1",
                label: "Level 1",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "l2",
                label: "Level 2",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "l3",
                label: "Level 3",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "current",
                label: "Current Page",
                icon: <DocumentIcon className="w-4 h-4" />,
                iconPosition: "end",
              },
            ]}
            maxVisible={3}
            classes={{
              ...c.breadcrumb,
              ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
              content: c.breadcrumbExtra.dropdown,
              collapsedItem: c.breadcrumbExtra.dropdownItem,
              itemIcon: c.breadcrumbExtra.icon,
            }}
            onItemClick={(item) => setIconsTruncClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{iconsTruncClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Content ─────────────────────────────────────────────── */}
      <Section
        title="Custom Content"
        description="Use the content property to render custom ReactNode instead of plain label text."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={[
              { id: "home", label: "Home" },
              {
                id: "status",
                label: "Status",
                content: (
                  <span className="flex items-center gap-1.5">
                    Status{" "}
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-cl-success-bg text-cl-text`}
                    >
                      Active
                    </span>
                  </span>
                ),
              },
              {
                id: "details",
                label: "Details",
                content: (
                  <span className="flex items-center gap-1.5">
                    Details{" "}
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-cl-accent-bg text-cl-accent-hover`}
                    >
                      New
                    </span>
                  </span>
                ),
              },
              { id: "current", label: "Overview" },
            ]}
            classes={c.breadcrumb}
            onItemClick={(item) => setContentClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{contentClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Links ──────────────────────────────────────────────────────── */}
      <Section
        title="With Links"
        description="Items with href render as anchor elements. onClick/onItemClick prevents default navigation."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={itemsWithLinks}
            classes={{ ...c.breadcrumb, link: c.breadcrumb.link }}
            onItemClick={(item) => setLinkItemClicked(JSON.stringify(item))}
          />
          <p className={`${c.clicked} break-all`} data-demo-action>
            onItemClick:{" "}{linkItemClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Per-Item Click ─────────────────────────────────────────────── */}
      <Section
        title="Per-Item Click Handlers"
        description="Individual items can define their own onClick in addition to the global onItemClick."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={[
              {
                id: "home",
                label: "Home",
                onClick: () => setPerItemClick("Home"),
              },
              {
                id: "products",
                label: "Products",
                onClick: () => setPerItemClick("Products"),
              },
              { id: "electronics", label: "Electronics" },
              { id: "phones", label: "Phones" },
            ]}
            classes={c.breadcrumb}
            onItemClick={(item) => {
              setPerItemGlobal(item.label);
              // An item with no onClick clears the line, so it never shows the
              // previous item's handler as if this click had run it.
              if (!item.onClick) setPerItemClick("none (this item has no onClick)");
            }}
          />
          {/* Two lines, one per handler: both fire on Home and Products, and
              one message overwrote the other, so item.onClick never showed. */}
          <p className={c.clicked} data-demo-action>
            item.onClick:{" "}{perItemClick}
          </p>
          <p className="text-xs text-cl-text-secondary" data-demo-action>
            onItemClick:{" "}{perItemGlobal}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Tooltips ───────────────────────────────────────────────────── */}
      <Section
        title="Tooltips"
        description="Hover or focus a crumb to see its tooltip. tooltipSide places all of them; an item's tooltipProps overrides its own, so the current page's opens without a delay."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={itemsWithTooltips}
            showTooltips
            tooltipSide="top"
            className="pt-4"
            classes={{ ...c.breadcrumb, itemIcon: c.breadcrumbExtra.icon }}
            onItemClick={(item) => setTooltipsClicked(item.label)}
          />
          <p className={c.clickedBalanced} data-demo-action>
            Clicked:{" "}{tooltipsClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Ellipsis Tooltip ───────────────────────────────────────────── */}
      <Section
        title="Ellipsis Tooltip"
        description="The ellipsis button can have its own tooltip."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={longItems}
            maxVisible={3}
            showTooltips
            ellipsisTooltip="Show hidden items"
            ellipsisTooltipProps={{ side: "top", delayDuration: 200 }}
            classes={{
              ...c.breadcrumb,
              ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
              content: c.breadcrumbExtra.dropdown,
              collapsedItem: c.breadcrumbExtra.dropdownItem,
            }}
            onItemClick={(item) => setEllipsisTooltipClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{ellipsisTooltipClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled Items ─────────────────────────────────────────────── */}
      <Section
        title="Disabled Items"
        description="Disabled items are non-interactive, skipped in dropdown keyboard nav, and receive aria-disabled."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              Inline disabled
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={itemsWithDisabled}
                classes={{
                  ...c.breadcrumb,
                }}
                onItemClick={(item) => setDisabledClicked({ example: "disabled-inline", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{disabledClicked?.example === "disabled-inline" ? disabledClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              Disabled in dropdown
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={[
                  { id: "home", label: "Home" },
                  { id: "archived", label: "Archived Section", disabled: true },
                  { id: "legacy", label: "Legacy Docs", disabled: true },
                  { id: "guides", label: "Guides" },
                  { id: "components", label: "Components" },
                  { id: "breadcrumb", label: "Breadcrumb" },
                ]}
                maxVisible={3}
                classes={{
                  ...c.breadcrumb,
                  ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
                  content: c.breadcrumbExtra.dropdown,
                  collapsedItem: c.breadcrumbExtra.dropdownItem,
                }}
                onItemClick={(item) => setDisabledClicked({ example: "disabled-menu", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{disabledClicked?.example === "disabled-menu" ? disabledClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Dropdown Position ──────────────────────────────────────────── */}
      <Section
        title="Dropdown Position"
        description="Control the ellipsis dropdown placement: top, bottom, left, right."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          {(["top", "bottom", "left", "right"] as const).map((pos) => (
            <div key={pos}>
              <p className={`text-xs font-medium mb-2 ${c.label}`}>
                <bdi>dropdownSide=&quot;{pos}&quot;</bdi>
              </p>
              <DemoWrapper isDarkMode={dark} layout="block">
                <Breadcrumb
                  items={longItems}
                  maxVisible={3}
                  dropdownSide={pos}
                  classes={{
                    ...c.breadcrumb,
                    ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
                    content: c.breadcrumbExtra.dropdown,
                    collapsedItem: c.breadcrumbExtra.dropdownItem,
                  }}
                  onItemClick={(item) => setPositionClicked({ example: `pos-${pos}`, label: item.label })}
                />
                <p className={c.clicked} data-demo-action>
                  Clicked:{" "}{positionClicked?.example === `pos-${pos}` ? positionClicked.label : "nothing yet"}
                </p>
              </DemoWrapper>
            </div>
          ))}
        </div>
        <div className={c.note}>
          <bdi>
            The dropdown renders via a React Portal into document.body, so it is
            never clipped by overflow:hidden ancestors. A side without room for
            the menu flips to the opposite one: on a narrow screen
            dropdownSide=&quot;left&quot; opens to the right.
          </bdi>
        </div>
      </Section>

      {/* ─── Custom Separator ───────────────────────────────────────────── */}
      <Section
        title="Custom Separator"
        description="Replace the default chevron with any ReactNode, text or an icon, through separator."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              <bdi>String separator &quot;/&quot;</bdi>
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={basicItems}
                separator="/"
                classes={c.breadcrumb}
                onItemClick={(item) => setSeparatorClicked({ example: "sep-string", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{separatorClicked?.example === "sep-string" ? separatorClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
          <div>
            <p className={`text-xs font-medium mb-2 ${c.label}`}>
              Arrow icon (separator prop)
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Breadcrumb
                items={basicItems}
                separator={<ArrowIcon style={{ width: 16, height: 16 }} />}
                classes={c.breadcrumb}
                onItemClick={(item) => setSeparatorClicked({ example: "sep-arrow", label: item.label })}
              />
              <p className={c.clicked} data-demo-action>
                Clicked:{" "}{separatorClicked?.example === "sep-arrow" ? separatorClicked.label : "nothing yet"}
              </p>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Icon Size ──────────────────────────────────────────────────── */}
      <Section
        title="Separator & Ellipsis Icon Size"
        description="iconSize controls the chevrons and the ellipsis glyph. An item's own icon is a node you pass, so it keeps the size you gave it."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          {[12, 16, 20].map((size) => (
            <div key={size}>
              <p className={`text-xs font-medium mb-2 ${c.label}`}>
                <bdi>iconSize={size}</bdi>
              </p>
              <DemoWrapper isDarkMode={dark} layout="block">
                <Breadcrumb
                  items={longItems}
                  maxVisible={3}
                  iconSize={size}
                  classes={{
                    ...c.breadcrumb,
                    ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
                    content: c.breadcrumbExtra.dropdown,
                    collapsedItem: c.breadcrumbExtra.dropdownItem,
                  }}
                  onItemClick={(item) => setSizeClicked({ example: `size-${size}`, label: item.label })}
                />
                <p className={c.clicked} data-demo-action>
                  Clicked:{" "}{sizeClicked?.example === `size-${size}` ? sizeClicked.label : "nothing yet"}
                </p>
              </DemoWrapper>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── Pill Style ─────────────────────────────────────────────────── */}
      <Section
        title="Pill Style"
        description="Pill-shaped items, a round ellipsis trigger and a matching menu, all through the classes prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={longItems}
            maxVisible={4}
            classes={{ ...c.pill, itemIcon: "shrink-0" }}
            onItemClick={(item) => setPillClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{pillClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Colored Theme ──────────────────────────────────────────────── */}
      <Section
        title="Colored Theme"
        description="Blue-themed breadcrumb with a container background via classes.root."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={basicItems}
            classes={c.colored}
            onItemClick={(item) => setColoredClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{coloredClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Combined ───────────────────────────────────────────────────── */}
      <Section
        title="Combined: Tooltips + Icons + Truncation"
        description="A full-featured example."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={[
              {
                id: "home",
                label: "Home",
                tooltip: "Go to homepage",
                icon: <HomeIcon className="w-4 h-4" />,
              },
              {
                id: "l1",
                label: "Projects",
                tooltip: "View all projects",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "l2",
                label: "Web Development",
                tooltip: "Web projects",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "l3",
                label: "React Applications",
                tooltip: "React projects",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "l4",
                label: "Component Library",
                tooltip: "UI library",
                icon: <FolderIcon className="w-4 h-4" />,
              },
              {
                id: "current",
                label: "Breadcrumb",
                tooltip: "Currently viewing",
                tooltipProps: { side: "top" },
                icon: <DocumentIcon className="w-4 h-4" />,
                iconPosition: "end",
              },
            ]}
            maxVisible={3}
            showTooltips
            ellipsisTooltip="Show 3 hidden items"
            defaultTooltipProps={{ delayDuration: 150 }}
            classes={{
              ...c.colored,
              itemIcon: "shrink-0",
              ellipsisTrigger: c.coloredExtra.ellipsisButton,
              content: c.coloredExtra.dropdown,
              collapsedItem: c.coloredExtra.dropdownItem,
            }}
            onItemClick={(item) => setCombinedClicked(item.label)}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{combinedClicked}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Dropdown Open Change ───────────────────────────────────────── */}
      <Section
        title="onDropdownOpenChange"
        description="Callback that fires whenever the ellipsis dropdown opens or closes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Breadcrumb
            items={longItems}
            maxVisible={3}
            classes={{
              ...c.breadcrumb,
              ellipsisTrigger: c.breadcrumbExtra.ellipsisButton,
              content: c.breadcrumbExtra.dropdown,
              collapsedItem: c.breadcrumbExtra.dropdownItem,
            }}
            onItemClick={(item) => setOpenChangeClicked(item.label)}
            onDropdownOpenChange={(open) => setDropdownState(open ? "opened" : "closed")}
          />
          <p className={c.clicked} data-demo-action>
            Clicked:{" "}{openChangeClicked}
          </p>
          {/* Inside the card, so the copied code renders what the callback
              does. Always rendered, and no clear timer: each event started its
              own 2s timer, so "closed" was wiped by the "opened" one, and the
              line mounting and unmounting moved the page by 36px. */}
          <p className="text-xs text-cl-text-secondary" data-demo-action>
            Dropdown:{" "}{dropdownState}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Over a folder's contents ──────────────────────────────────────── */}
      <Section
        title="Over a folder's contents"
        description="A Breadcrumb above a Table of what the current folder holds. Opening a folder in the table adds a crumb; choosing a crumb goes back up, and the table follows."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div data-demo-recipe="breadcrumb-folders" className="w-full space-y-4">
            {/* Each step re-renders the control that was pressed, so focus is
                handed to the trail, which stays mounted: without it focus
                fell to <body> and the next Tab started from the top. */}
            <Breadcrumb
              ref={folderNavRef}
              tabIndex={-1}
              className="rounded-cl-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent"
              items={folderPath.map((name, index) => ({
                id: folderPath.slice(0, index + 1).join("/"),
                label: name,
                onClick:
                  index < folderPath.length - 1
                    ? () => {
                        setFolderPath(folderPath.slice(0, index + 1));
                        folderNavRef.current?.focus();
                      }
                    : undefined,
              }))}
            />
            <Table
              caption={`Contents of ${folderPath.join(" / ")}`}
              getRowId={(entry) => entry.name}
              data={
                (
                  {
                    Home: [
                      { name: "Projects", kind: "Folder" },
                      { name: "notes.txt", kind: "Text file" },
                    ],
                    "Home/Projects": [
                      { name: "Chumlab", kind: "Folder" },
                      { name: "roadmap.md", kind: "Markdown file" },
                    ],
                    "Home/Projects/Chumlab": [{ name: "README.md", kind: "Markdown file" }],
                  } as Record<string, Array<{ name: string; kind: string }>>
                )[folderPath.join("/")] ?? []
              }
              columns={[
                {
                  id: "name",
                  accessorKey: "name",
                  header: "Name",
                  cell: ({ row }) =>
                    row.original.kind === "Folder" ? (
                      <Button
                        className="px-0 py-0 text-cl-accent underline underline-offset-2"
                        onClick={() => {
                          setFolderPath([...folderPath, row.original.name]);
                          folderNavRef.current?.focus();
                        }}
                      >
                        {row.original.name}
                      </Button>
                    ) : (
                      row.original.name
                    ),
                },
                { id: "kind", accessorKey: "kind", header: "Kind" },
              ]}
            />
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
          route="/preview/Breadcrumb/phone"
          height={320}
          lookFor="The trail keeps its first crumb and its last two, folds the rest into the ellipsis and wraps onto a second line; the ellipsis opens the folded crumbs inside the screen."
        />
      </Section>

      <ComponentDocs name="Breadcrumb" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Trail state is defined by the `items` you pass; the component does not fetch routes. Control truncation and overflow menus from your router data."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Very deep trails may need truncation—test ellipsis and overflow menu with real locales.",
          "Dynamic segments should use stable keys for focus management when items update.",
          "Long titles in narrow layouts: verify wrapping vs truncation against design specs.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Put the page the user is on last: the last item is marked `aria-current=\"page\"` for you, with no prop to set.",
          "Keep the trail in sync with the router; avoid stale crumbs after navigation.",
          "Provide a nav label (`aria-label` on the root) when multiple landmarks exist.",
        ]}
        donts={[
          "Do not use breadcrumbs as the only navigation for essential tasks.",
          "Do not omit keyboard access to overflow or ellipsis actions.",
          "Do not render duplicate links to the same destination without clear reason.",
        ]}
      />

      <CopyPasteBlock name="Breadcrumb" />
    </div>
  );
};

export default BreadcrumbDemo;
