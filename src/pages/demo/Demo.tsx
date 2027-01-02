import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useCanonical, useJsonLd } from "../../hooks/useJsonLd.js";
import { SiteHeader } from "../../components/SiteHeader.js";
import { trackEvent } from "../../lib/analytics.js";
import { DirectionToggle } from "./components/DirectionControl.js";
import { useDemoDirection } from "./components/useDemoDirection.js";
import { useKeepFocusClearOf, useOverlapsOpenPopup } from "./lib/popupOverlap.js";
import { revealCurrentLink, useDrawerDialog } from "./lib/drawerDialog.js";
import { useTuckOnScrollDown } from "./lib/useTuckOnScrollDown.js";

interface NavItem {
  path: string;
  displayName: string;
  description?: string;
  isNew?: boolean;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

const OVERVIEW_ITEMS: NavItem[] = [
  {
    path: "introduction",
    displayName: "Introduction",
    description:
      "What Chumlab UI is, what's inside, and who it's built for.",
  },
  {
    path: "getting-started",
    displayName: "Getting Started",
    description:
      "Install Chumlab UI, import its precompiled stylesheet, and render your first component. No Tailwind required.",
  },
  {
    path: "accessibility",
    displayName: "Accessibility",
    description:
      "How Chumlab UI handles WCAG, keyboard navigation, ARIA, and reduced motion.",
  },
];

const GUIDE_ITEMS: NavItem[] = [
  {
    path: "guides/styling",
    displayName: "Styling",
    description:
      "Override anything with className, CSS Modules, or plain CSS — without fighting our defaults.",
  },
  {
    path: "guides/theming",
    displayName: "Theming",
    description:
      "Theme tokens, dark/light surfaces, and custom palettes via CSS variables.",
  },
  {
    path: "guides/animation",
    displayName: "Animation",
    description:
      "Built-in transitions, prefers-reduced-motion, and where to plug in your own motion.",
  },
  {
    path: "guides/ai-llm",
    displayName: "AI & LLM",
    description:
      "Patterns for chat surfaces, streaming UIs, and LLM-friendly component APIs.",
  },
];

const COMPONENT_ITEMS: NavItem[] = [
  { path: "accordion", displayName: "Accordion", description: "Accessible, animated accordion component for React. Supports single and multiple expand modes, keyboard navigation, controlled state, and full Tailwind CSS customization." },
  { path: "avatar", displayName: "Avatar", description: "React avatar component with image, initials, and icon support. Includes avatar groups, status indicators, badges, auto-generated colors, and loading shimmer states." },
  { path: "breadcrumb", displayName: "Breadcrumb", description: "Accessible breadcrumb navigation for React. Features truncation with dropdown, custom separators, icons, tooltips, and per-item click handlers." },
  { path: "button", displayName: "Button", description: "Production-grade React button with variants, sizes, icon animations, loading states, tooltips, button groups, and polymorphic rendering via the as prop." },
  { path: "cascading-dropdown", displayName: "Cascading Dropdown", description: "Multi-level cascading dropdown for React with nested submenus, single and multi-select, async data loading, search with debounce, and REST API integration." },
  { path: "checkbox", displayName: "Checkbox", description: "Accessible React checkbox with indeterminate state, custom icons, label positioning, and full keyboard support." },
  { path: "country-flag", displayName: "Country Flag", description: "Render country flag images by ISO code. Supports multiple sizes, custom fallback, and lazy loading." },
  { path: "date-picker", displayName: "Date Picker", description: "Full-featured React date picker with range selection, min/max dates, disabled dates, keyboard navigation, and locale support." },
  { path: "drawer", displayName: "Drawer", description: "Accessible slide-out drawer component for React. Supports all four directions, focus trapping, backdrop, and nested drawers." },
  { path: "dropdown", displayName: "Dropdown", description: "Accessible React dropdown select with keyboard navigation, search filtering, custom rendering, and portal-based positioning." },
  { path: "input", displayName: "Input", description: "Versatile React input component with validation states, prefix/suffix slots, clearable option, and full form integration." },
  { path: "international-phone-input", displayName: "International Phone Input", description: "International phone number input for React with country code selector, flag display, and phone number formatting." },
  { path: "loader", displayName: "Loader", description: "Animated loading indicators for React. Multiple variants including spinner, dots, pulse, and skeleton shimmer." },
  { path: "modal", displayName: "Modal", description: "Accessible React modal dialog with focus trapping, keyboard dismiss, nested modals, and customizable overlay." },
  { path: "multi-select-dropdown", displayName: "Multi Select Dropdown", description: "Multi-select dropdown for React with chip display, select all, max selection limits, and keyboard navigation." },
  { path: "multi-select-searchable-dropdown", displayName: "Multi Select Searchable Dropdown", description: "Searchable multi-select dropdown for React with async search, debounce, chip display, and custom option rendering." },
  { path: "otp-input", displayName: "OTP Input", description: "One-time password input for React with auto-focus advance, paste support, masked mode, and configurable length." },
  { path: "pagination", displayName: "Pagination", description: "Accessible React pagination with page size selector, jump-to-page, ellipsis truncation, and responsive layout." },
  { path: "radio-button", displayName: "Radio Button", description: "Accessible React radio button group with horizontal and vertical layouts, custom icons, and controlled state." },
  { path: "resizable-panel", displayName: "Resizable Panel", description: "Draggable resizable panel layout for React with min/max constraints, collapse, and nested panels." },
  { path: "searchable-dropdown", displayName: "Searchable Dropdown", description: "Searchable dropdown for React with async search, debounce, initial options, custom rendering, and keyboard navigation." },
  { path: "slider", displayName: "Slider", description: "Accessible React slider with range mode, step marks, tooltips, vertical orientation, and custom track styling." },
  { path: "stepper", displayName: "Stepper", description: "Multi-step progress indicator for React with horizontal and vertical layouts, clickable steps, and custom icons." },
  { path: "switch", displayName: "Switch", description: "Accessible React toggle switch with labels, sizes, custom track and thumb styling, and reduced motion support." },
  { path: "tab-panel", displayName: "Tab Panel", description: "Accessible React tabs with lazy loading, closable tabs, overflow scroll, vertical orientation, and keyboard navigation." },
  { path: "table", displayName: "Table", description: "Feature-rich React data table with sorting, filtering, pagination, row selection, expandable rows, and sticky columns." },
  { path: "text-area", displayName: "Text Area", description: "React textarea with auto-resize, character count, validation states, and full form integration." },
  { path: "time-picker", displayName: "Time Picker", description: "Accessible React time picker with 12/24 hour format, minute intervals, min/max time, and keyboard input." },
  { path: "toast", displayName: "Toast", description: "Toast notification system for React with multiple positions, auto-dismiss, progress bar, and stacking." },
  { path: "tooltip", displayName: "Tooltip", description: "Accessible React tooltip with configurable placement, delay, arrow, and rich content support." },
];

const NAV_SECTIONS: NavSection[] = [
  { id: "overview", title: "Overview", items: OVERVIEW_ITEMS },
  { id: "guides", title: "Guides", items: GUIDE_ITEMS },
  { id: "components", title: "Components", items: COMPONENT_ITEMS },
];

const ALL_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

/** The id the menu pill's `aria-controls` points at. */
const DRAWER_ID = "docs-nav-drawer";

/** Rendered, not `display: none` — the desktop sidebar is hidden below `lg`. */
const isRendered = (el: HTMLElement | null): el is HTMLElement =>
  !!el && el.getClientRects().length > 0;

/** Reserves the column and stays invisible until the chunk is genuinely slow. */
const DemoPageFallback = () => (
  <div className="suspense-delayed min-h-[60vh] space-y-4" aria-hidden>
    <div className="h-8 w-56 rounded-cl-md bg-bg-elevated" />
    <div className="h-4 w-full max-w-[46ch] rounded bg-bg-elevated" />
    <div className="h-4 w-full max-w-[38ch] rounded bg-bg-elevated" />
  </div>
);

const Demo = () => {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const menuPillRef = useRef<HTMLButtonElement>(null);
  const menuPillCovered = useOverlapsOpenPopup(menuPillRef);
  const menuPillTucked = useTuckOnScrollDown();
  useKeepFocusClearOf(menuPillRef);
  const navigate = useNavigate();
  // One ref per sidebar copy. They shared one, which ended on the desktop
  // input — `display: none` below lg — so `/` there focused nothing.
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const focusSearchOnOpen = useRef(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useDemoDirection();

  const activeItem = ALL_ITEMS.find(
    (c) => location.pathname === `/${c.path}`,
  );
  // Only component pages are "<Name> Component"; a guide or overview page is
  // titled by its own name ("Theming", not "Theming Component").
  const isComponentPage = !!activeItem && COMPONENT_ITEMS.includes(activeItem);
  useDocumentTitle(
    activeItem
      ? isComponentPage
        ? `${activeItem.displayName} Component`
        : activeItem.displayName
      : "Components",
    activeItem?.description,
  );

  // Per-component-page SEO. Each route under the docs surface gets its
  // own canonical and TechArticle JSON-LD so AI search engines and
  // generic crawlers can index the page as a discrete article rather than
  // treating every demo route as a duplicate of the docs root.
  const canonicalUrl = activeItem
    ? `https://chumlab.com/${activeItem.path}`
    : "https://chumlab.com/";
  useCanonical(canonicalUrl);

  const techArticleJsonLd = useMemo(() => {
    if (!activeItem) return null;
    return {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: isComponentPage
        ? `${activeItem.displayName} component — Chumlab UI`
        : `${activeItem.displayName} — Chumlab UI`,
      description:
        activeItem.description ??
        `${activeItem.displayName} is an accessible React component from Chumlab UI. Open source, MIT licensed.`,
      url: canonicalUrl,
      author: { "@id": "https://chumlab.com/#organization" },
      publisher: { "@id": "https://chumlab.com/#organization" },
      about: {
        "@type": "Thing",
        name: isComponentPage
          ? `${activeItem.displayName} React component`
          : `Chumlab UI ${activeItem.displayName}`,
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
    };
  }, [activeItem, canonicalUrl, isComponentPage]);
  useJsonLd("page-tech-article", techArticleJsonLd);

  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
  }

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  // A route change inside the docs swaps only the content column, so focus
  // stayed on the sidebar link that was clicked and nothing told a screen
  // reader the page had changed. Move focus to the new page's h1 (announced
  // as the new heading), once its chunk has rendered it. Not on first load:
  // the browser already announces a fresh document.
  const firstPathname = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname === firstPathname.current) return;
    firstPathname.current = "";
    let frame = 0;
    let tries = 0;
    const focusHeading = () => {
      const h1 = mainRef.current?.querySelector<HTMLElement>("h1");
      if (isRendered(h1 ?? null) && h1) {
        if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
        h1.focus({ preventScroll: true });
      } else if (++tries < 120) {
        frame = requestAnimationFrame(focusHeading);
      }
    };
    frame = requestAnimationFrame(focusHeading);
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);

  // "You are here": a page below about Checkbox had its active link scrolled
  // out of the sidebar on load. Bring it into view on arrival, and in the
  // drawer whenever it opens.
  useEffect(() => {
    revealCurrentLink(desktopNavRef.current);
  }, [location.pathname]);
  useEffect(() => {
    if (sidebarOpen) revealCurrentLink(mobileNavRef.current);
  }, [sidebarOpen]);

  useDrawerDialog({
    open: sidebarOpen,
    onClose: () => setSidebarOpen(false),
    panelRef: drawerRef,
    triggerRef: menuPillRef,
    initialFocus: () => {
      if (!focusSearchOnOpen.current) return null;
      focusSearchOnOpen.current = false;
      return mobileSearchRef.current;
    },
  });

  // `/` focuses the search of whichever sidebar is on screen. Below lg that is
  // the drawer's, so the drawer opens first; with neither rendered the key is
  // left alone rather than swallowed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || isEditableTarget(e.target)) return;
      const desktop = desktopSearchRef.current;
      if (isRendered(desktop)) {
        e.preventDefault();
        desktop.focus();
        desktop.select();
        return;
      }
      if (!isRendered(menuPillRef.current) && !isRendered(drawerRef.current)) return;
      e.preventDefault();
      if (sidebarOpen) {
        mobileSearchRef.current?.focus();
        mobileSearchRef.current?.select();
      } else {
        focusSearchOnOpen.current = true;
        setSidebarOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return NAV_SECTIONS;
    return NAV_SECTIONS.map((s) => ({
      ...s,
      items: s.items.filter((it) =>
        it.displayName.toLowerCase().includes(q),
      ),
    })).filter((s) => s.items.length > 0);
  }, [search]);

  const totalFiltered = filteredSections.reduce(
    (n, s) => n + s.items.length,
    0,
  );

  const firstResult = filteredSections[0]?.items[0];

  /** Links in the given sidebar's nav, in order. */
  const linksIn = (navRef: RefObject<HTMLElement | null>) =>
    Array.from(navRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []);

  const onSearchKeyDown = (
    e: ReactKeyboardEvent<HTMLInputElement>,
    navRef: RefObject<HTMLElement | null>,
    inDrawer: boolean,
  ) => {
    if (e.key === "Enter") {
      // Enter opens the first match: typing "date" leaves only Date Picker,
      // and Enter used to do nothing at all.
      if (search.trim() && firstResult) {
        e.preventDefault();
        trackEvent("docs_search", { query: search.trim() });
        setSearch("");
        navigate(`/${firstResult.path}`);
      }
    } else if (e.key === "ArrowDown") {
      const first = linksIn(navRef)[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    } else if (e.key === "Escape") {
      // First Escape clears the query. On the desktop it also leaves the
      // field; in the drawer an empty field's Escape closes the drawer.
      if (search) {
        e.preventDefault();
        setSearch("");
      }
      if (!inDrawer) {
        e.preventDefault();
        e.currentTarget.blur();
      }
    }
  };

  /** Up/Down move between the nav's links; Up from the first returns to search. */
  const onNavKeyDown = (
    e: ReactKeyboardEvent<HTMLElement>,
    navRef: RefObject<HTMLElement | null>,
    searchRef: RefObject<HTMLInputElement | null>,
  ) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = linksIn(navRef);
    const index = links.indexOf(e.target as HTMLElement);
    if (index === -1) return;
    e.preventDefault();
    if (e.key === "ArrowDown") links[Math.min(index + 1, links.length - 1)]?.focus();
    else if (index === 0) searchRef.current?.focus();
    else links[index - 1]?.focus();
  };

  const renderSidebar = (
    searchRef: RefObject<HTMLInputElement | null>,
    navRef: RefObject<HTMLElement | null>,
    inDrawer: boolean,
  ) => (
    <div className="flex flex-col h-full">
      {/* Search, and the one direction control every demo page shares */}
      <div className="p-4 border-b border-border-faint flex flex-col gap-3">
        <DirectionToggle direction={direction} onChange={setDirection} />
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-fg-tertiary pointer-events-none"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => onSearchKeyDown(e, navRef, inDrawer)}
            onBlur={(e) => {
              const q = e.target.value.trim();
              if (q) trackEvent("docs_search", { query: q });
            }}
            placeholder="Search"
            aria-label="Search documentation"
            // The focus border and its 1px ring are the full accent: the old
            // accent/40 border was ~2:1 against the page, under the 3:1 a focus
            // indicator needs. The native cancel "x" is hidden (system blue,
            // flush against the text); the clear button below replaces it.
            className="peer w-full ps-9 pe-9 py-2.5 rounded-md bg-bg-elevated border border-border-faint text-fg placeholder:text-fg-tertiary font-sans text-[13px] focus:outline-none focus:border-cl-accent focus:ring-1 focus:ring-cl-accent [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute end-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-7 h-7 rounded text-fg-tertiary hover:text-fg hover:bg-fg/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="w-3.5 h-3.5"
                aria-hidden
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ) : (
            // The hint is for the unfocused field only: once focused it has
            // done its job, and it sat beside the typed text.
            <kbd className="absolute end-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-fg-tertiary px-1.5 py-0.5 rounded border border-border-faint bg-bg-base pointer-events-none peer-focus:hidden">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Sections. Section title and item rows share px-3 so the eyebrow
          and link copy left-align on the same vertical guide. */}
      <nav
        ref={navRef}
        className="flex-1 overflow-y-auto px-3 py-5 sidebar-scroll"
        aria-label="Documentation navigation"
        onKeyDown={(e) => onNavKeyDown(e, navRef, searchRef)}
      >
        {totalFiltered === 0 ? (
          <div className="px-3 py-6 text-center font-sans text-[13px] text-fg-tertiary">
            No results for &ldquo;{search}&rdquo;
          </div>
        ) : (
          filteredSections.map((section) => (
            <div key={section.id} className="mb-7 last:mb-0">
              <div className="px-3 mb-3 eyebrow text-fg-tertiary">
                {section.title}
              </div>
              <ul className="space-y-2 list-none m-0 p-0">
                {section.items.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={`/${item.path}`}
                      className={({ isActive }) =>
                        [
                          "flex items-center gap-2 px-3 py-2 rounded-md font-sans text-[14px] leading-[1.4] transition-colors",
                          isActive
                            ? "bg-accent text-cl-on-accent font-medium"
                            : "text-fg-secondary hover:text-fg hover:bg-fg/5",
                        ].join(" ")
                      }
                      aria-current={
                        location.pathname === `/${item.path}`
                          ? "page"
                          : undefined
                      }
                      data-track-event="docs_nav_click"
                      data-track-target={item.path}
                    >
                      <span className="truncate">{item.displayName}</span>
                      {item.isNew && (
                        <span className="ms-auto font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
                          New
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </nav>
    </div>
  );

  return (
    <div className="docs-surface min-h-screen flex flex-col bg-bg-base text-fg">
      <SiteHeader />

      {/* Search results, announced: the filtered list changes silently. */}
      <div role="status" className="sr-only">
        {search.trim()
          ? totalFiltered === 0
            ? `No results for \u201c${search.trim()}\u201d`
            : `${totalFiltered} ${totalFiltered === 1 ? "result" : "results"}`
          : ""}
      </div>

      <div className="flex-1 flex pt-[var(--header-height)] min-h-0">
        {/* Mobile sidebar drawer */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-bg-base/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        {/* Closed, the drawer is only translated off-screen, so it is also
            inert and hidden: its 36 controls stayed in the tab order at
            x = -264, and focus vanished for 36 presses. Closing delays the
            `visibility` flip to the end of the slide so the panel stays
            painted while it leaves; opening flips it at once, or the panel
            is still hidden — and unfocusable — when focus moves into it. */}
        <aside
          ref={drawerRef}
          id={DRAWER_ID}
          role="dialog"
          aria-modal="true"
          aria-label="Documentation menu"
          tabIndex={-1}
          inert={!sidebarOpen}
          className={`lg:hidden fixed top-[var(--header-height)] bottom-0 start-0 z-50 w-[280px] max-w-[85vw] bg-bg-base border-e border-border-faint outline-none duration-300 ease-out ${
            sidebarOpen
              ? "visible translate-x-0 transition-transform"
              : "invisible -translate-x-full rtl:translate-x-full transition-[transform,visibility]"
          }`}
        >
          {renderSidebar(mobileSearchRef, mobileNavRef, true)}
        </aside>

        {/* Desktop sidebar */}
        <aside
          className="hidden lg:block sticky top-[var(--header-height)] h-[calc(100vh-var(--header-height))] w-[260px] xl:w-[280px] shrink-0 border-e border-border-faint bg-bg-base"
        >
          {renderSidebar(desktopSearchRef, desktopNavRef, false)}
        </aside>

        {/* Mobile sidebar trigger — fixed bottom-left button. Hidden while an
            open popup overlaps it: a TimePicker clock or a two-month
            DatePicker on a phone reaches the bottom corner, and a pill drawn
            through the panel, or peeking out beside it, reads as part of it.
            Tucked below the viewport while the reader scrolls down, so it
            does not sit on the text being read; back on scroll-up or on
            keyboard focus. 44px tall on a touch screen. */}
        <button
          ref={menuPillRef}
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open documentation menu"
          aria-haspopup="dialog"
          aria-expanded={sidebarOpen}
          aria-controls={DRAWER_ID}
          data-tucked={menuPillTucked || undefined}
          className={`lg:hidden fixed bottom-5 start-5 z-30 ${menuPillCovered ? "invisible" : ""} flex items-center gap-2 px-4 py-2.5 pointer-coarse:min-h-11 rounded-full bg-fg text-bg-base font-medium text-[13px] shadow-lg border border-border-faint cursor-pointer transition-[translate,opacity] duration-200 motion-reduce:transition-none data-tucked:translate-y-[calc(100%+2rem)] data-tucked:opacity-0 data-tucked:focus-visible:translate-y-0 data-tucked:focus-visible:opacity-100`}
          data-track-event="docs_mobile_menu_open"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="14" x2="20" y2="14" />
            <line x1="4" y1="21" x2="20" y2="21" />
          </svg>
          Menu
        </button>

        {/* Main content */}
        <main
          ref={mainRef}
          id="main-content"
          className="flex-1 min-h-0 min-w-0 overflow-x-hidden overflow-y-auto bg-bg-base text-fg"
        >
          {/* Below lg the menu pill floats over the bottom-left corner: the
              extra bottom padding lets the last control scroll clear of it, and
              useKeepFocusClearOf scrolls a keyboard-focused control out from
              under it (WCAG 2.4.11). */}
          <div className="p-5 pb-24 sm:p-7 sm:pb-24 lg:p-10 w-full max-w-none min-w-0">
            {/* The page chunks are local and usually resolve inside a frame, so
                the fallback is invisible for its first 200ms (see
                `.suspense-delayed` in index.css): a fast load never paints it,
                and a slow one still gets something rather than a blank column.
                The shell around it — header, sidebar, scroll position — is
                outside the boundary and does not remount. */}
            <Suspense fallback={<DemoPageFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

export default Demo;
