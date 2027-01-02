import {
  Link,
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from "react-router-dom";
import {
  useEffect,
  useLayoutEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import { BLOG_POSTS } from "./blogData.js";
import { Pagination } from "../../components/Pagination/index.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useJsonLd, useCanonical } from "../../hooks/useJsonLd.js";
import { SiteHeader } from "../../components/SiteHeader.js";
import { SiteFooter } from "../../components/SiteFooter.js";
import { TypographicCover } from "../../components/TypographicCover.js";
import Reveal from "../../components/Reveal/Reveal.js";
import { Button } from "../../components/ui/index.js";
import { trackEvent } from "../../lib/analytics.js";

const LISTING_TITLE = "Blog. Guides and articles";
const LISTING_DESCRIPTION =
  "Practical guides on React, Next.js, frontend architecture, accessibility, performance, and building modern web UIs with Chumlab. Updated regularly.";
const LISTING_URL = "https://chumlab.com/blog";

function buildBlogJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Chumlab Blog",
    url: LISTING_URL,
    description: LISTING_DESCRIPTION,
    inLanguage: "en",
    publisher: {
      "@type": "Organization",
      name: "Chumlab",
      url: "https://chumlab.com",
    },
    blogPost: SORTED_POSTS.slice(0, 20).map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `https://chumlab.com/blog/${p.id}`,
      datePublished: p.date,
      articleSection: p.category,
      keywords: p.tags.join(", "),
    })),
  };
}

const LISTING_BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://chumlab.com/" },
    { "@type": "ListItem", position: 2, name: "Blog", item: LISTING_URL },
  ],
};

const POSTS_PER_PAGE = 6;

/** Newest first. The data file is in writing order, which put an April 5
 * post on page 2 behind April 1 ones. Stable, so same-day posts keep theirs. */
const SORTED_POSTS = [...BLOG_POSTS].sort(
  (a, b) => Date.parse(b.date) - Date.parse(a.date),
);
const ALL_CATEGORIES = Array.from(new Set(SORTED_POSTS.map((p) => p.category)));

function categorySlug(cat: string): string {
  return cat.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function categoryFromSlug(slug: string | null): string | null {
  if (!slug) return null;
  return ALL_CATEGORIES.find((c) => categorySlug(c) === slug) ?? null;
}
function pageFromParam(value: string | null): number {
  const p = Math.floor(Number(value));
  return Number.isFinite(p) && p > 0 ? p : 1;
}

/** Where the reader was in the list, per query string, for browser Back. */
const SCROLL_KEY = "blog-listing-scroll";
function readSavedScroll(search: string): number | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(SCROLL_KEY) ?? "null");
    return saved && saved.search === search && typeof saved.y === "number"
      ? saved.y
      : null;
  } catch {
    return null;
  }
}
function saveScroll(search: string) {
  try {
    window.sessionStorage.setItem(
      SCROLL_KEY,
      JSON.stringify({ search, y: window.scrollY }),
    );
  } catch {
    // Storage blocked: Back lands at the top of the right page instead.
  }
}

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function BlogCard({
  post,
  listingSearch,
}: {
  post: (typeof BLOG_POSTS)[0];
  listingSearch: string;
}) {
  return (
    <Link
      to={`/blog/${post.id}`}
      state={{ listingSearch }}
      onClick={() => saveScroll(listingSearch)}
      className="group block"
      data-track-event="blog_card_click"
      data-track-location="blog_listing"
      data-track-target={post.id}
      data-track-category={post.category}
    >
      {/* aria-hidden: the cover repeats the category and title read below. */}
      <div aria-hidden className="aspect-[4/3] overflow-hidden">
        <TypographicCover
          title={post.title}
          seed={post.id}
          eyebrow={post.category}
        />
      </div>
      <div className="pt-5">
        <span className="inline-flex items-center gap-2 eyebrow text-fg-secondary">
          <span
            aria-hidden
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ background: "var(--accent)" }}
          />
          {post.category}
        </span>
        <h2 className="mt-3 font-sans text-[19px] font-medium leading-[1.3] text-fg group-hover:text-accent transition-colors">
          {post.title}
        </h2>
        <p className="mt-2 text-[14px] text-fg-secondary leading-[1.55] line-clamp-2">
          {post.excerpt}
        </p>
        <div className="mt-3 flex items-center gap-3 text-[12px] text-fg-tertiary">
          <span>{post.date}</span>
          <span aria-hidden>·</span>
          <span>{post.readTime}</span>
        </div>
      </div>
    </Link>
  );
}

export default function BlogListing() {
  useDocumentTitle(LISTING_TITLE, LISTING_DESCRIPTION);
  useCanonical(LISTING_URL);
  const blogJsonLd = useMemo(() => buildBlogJsonLd(), []);
  useJsonLd("blog-listing-jsonld", blogJsonLd);
  useJsonLd("blog-listing-breadcrumb", LISTING_BREADCRUMB_JSON_LD);
  // Page, search and category live in the URL (?page=&q=&cat=), so Back from
  // a post, a reload and a shared link all land on the same list. They were
  // component state only and every one of those reset to page 1, unfiltered.
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [currentPage, setCurrentPage] = useState(() =>
    pageFromParam(params.get("page")),
  );
  const [searchQuery, setSearchQuery] = useState(() => params.get("q") ?? "");
  const [activeCategory, setActiveCategory] = useState<string | null>(() =>
    categoryFromSlug(params.get("cat")),
  );
  const gridRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = searchQuery.trim();
  const filteredPosts = useMemo(() => {
    let posts = SORTED_POSTS;
    if (activeCategory) {
      posts = posts.filter((p) => p.category === activeCategory);
    }
    if (trimmedQuery) {
      const q = trimmedQuery.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.excerpt.toLowerCase().includes(q),
      );
    }
    return posts;
  }, [trimmedQuery, activeCategory]);

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
  // A stale ?page= beyond the end (fewer results, hand-edited URL) clamps.
  const page = Math.min(currentPage, Math.max(1, totalPages));

  const paginatedPosts = useMemo(() => {
    const start = (page - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [page, filteredPosts]);

  const [prevFilters, setPrevFilters] = useState({
    trimmedQuery,
    activeCategory,
  });
  if (
    prevFilters.trimmedQuery !== trimmedQuery ||
    prevFilters.activeCategory !== activeCategory
  ) {
    setPrevFilters({ trimmedQuery, activeCategory });
    setCurrentPage(1);
  }

  // Sync to the URL in place (replace: no history entry per keystroke).
  const listingSearch = useMemo(() => {
    const next = new URLSearchParams();
    if (trimmedQuery) next.set("q", trimmedQuery);
    if (activeCategory) next.set("cat", categorySlug(activeCategory));
    if (page > 1) next.set("page", String(page));
    const str = next.toString();
    return str ? `?${str}` : "";
  }, [trimmedQuery, activeCategory, page]);
  useEffect(() => {
    if (listingSearch !== location.search) {
      navigate({ search: listingSearch }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingSearch]);

  // The URL can also change from outside while the listing stays mounted:
  // the header or footer Blog link (/blog), or Back/Forward between list
  // states. The state above was read from the URL once, on mount, so the
  // screen kept the old filter and page under a bare /blog. When the URL
  // moves to something this component did not write, take it as the state.
  const [syncedSearch, setSyncedSearch] = useState(location.search);
  const [externalNavKey, setExternalNavKey] = useState<string | null>(null);
  if (location.search !== syncedSearch) {
    setSyncedSearch(location.search);
    if (location.search !== listingSearch) {
      const q = params.get("q") ?? "";
      const cat = categoryFromSlug(params.get("cat"));
      setSearchQuery(q);
      setActiveCategory(cat);
      setCurrentPage(pageFromParam(params.get("page")));
      // Keep the filter-change reset to page 1 from overriding ?page=.
      setPrevFilters({ trimmedQuery: q.trim(), activeCategory: cat });
      setExternalNavKey(location.key);
    }
  }
  // A new list arrived from outside: start at the top (or where the reader
  // left it, on Back), not a smooth scroll to the grid as a pager click does.
  useLayoutEffect(() => {
    if (externalNavKey === null) return;
    const saved =
      navigationType === "POP" ? readSavedScroll(location.search) : null;
    window.scrollTo(0, saved ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalNavKey]);

  // A pager click scrolls to the top of the grid. Not on mount, and not when
  // the page changed because the URL did (handled above).
  const lastPage = useRef(page);
  const lastNavKey = useRef(externalNavKey);
  useEffect(() => {
    const pageChanged = lastPage.current !== page;
    const fromUrl = lastNavKey.current !== externalNavKey;
    lastPage.current = page;
    lastNavKey.current = externalNavKey;
    if (!pageChanged || fromUrl) return;
    if (gridRef.current) {
      const y =
        gridRef.current.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [page, externalNavKey]);

  // Back (a POP) to the list returns to where the reader left it; any other
  // arrival starts at the top.
  useLayoutEffect(() => {
    const saved =
      navigationType === "POP" ? readSavedScroll(location.search) : null;
    window.scrollTo(0, saved ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCategoryClick = (category: string) => {
    setActiveCategory((prev) => (prev === category ? null : category));
  };

  const isFiltered = Boolean(trimmedQuery || activeCategory);
  const resultSummary = `${filteredPosts.length} ${
    filteredPosts.length === 1 ? "article" : "articles"
  } found`;

  const chipClass =
    "eyebrow px-3 py-1.5 pointer-coarse:min-h-11 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <div className="relative min-h-screen bg-bg-base text-fg">
      <SiteHeader />

      <main className="pt-[var(--header-height)]">
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-20 sm:pt-28 pb-10">
          <Reveal delay={0} translateY={12} duration={200}>
            <h1
              className="font-sans font-medium text-fg mb-6"
              style={{
                fontSize: "clamp(48px, 9vw, 96px)",
                lineHeight: 0.98,
                letterSpacing: "-0.045em",
              }}
            >
              <span className="serif-accent">Field</span> notes.
            </h1>
          </Reveal>
          <Reveal delay={80} translateY={8} duration={200}>
            <p className="text-[17px] text-fg-secondary leading-[1.55] max-w-[640px] mb-10">
              Practical articles on frontend development, component design, and
              building modern web experiences.
            </p>
          </Reveal>

          <Reveal delay={150} translateY={8} duration={200}>
            <div className="relative max-w-xl group">
              {/* Focus: a solid 2px accent underline (4.9:1 light, 7:1 dark);
                  the 1px line at 50% accent measured ~2.1:1. */}
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-fg-tertiary pointer-events-none transition-colors group-focus-within:text-accent">
                <SearchIcon />
              </span>
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={(e) => {
                  // Track only when the user commits the search — every
                  // keystroke fire would flood GA4 with low-signal events.
                  const q = e.target.value.trim();
                  if (q) trackEvent("blog_search", { query: q });
                }}
                placeholder="Search articles"
                aria-label="Search articles"
                className="w-full pl-7 pr-4 py-3 bg-transparent text-[16px] text-fg placeholder:text-fg-muted outline-none border-b-[0.5px] border-border-soft focus-visible:border-accent focus-visible:shadow-[inset_0_-2px_0_var(--accent)] transition-[border-color,box-shadow]"
              />
            </div>
          </Reveal>
        </section>

        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-8">
          <Reveal delay={200} translateY={8} duration={200}>
          {/* No overflow here: the row wraps, so it never scrolls, and an
              overflow box clipped the chips' focus outline (2px, offset 2px)
              on the top edge, and on the left of the first chip. */}
          <div className="flex flex-wrap gap-2 pb-2">
            {/* Toggle buttons: aria-pressed says which is on. The focus
                outline is the accent, not the browser default, which took
                the active chip's light text colour and vanished on it. */}
            <button
              type="button"
              aria-pressed={activeCategory === null}
              onClick={() => setActiveCategory(null)}
              className={chipClass}
              style={{
                background:
                  activeCategory === null ? "var(--text-primary)" : "transparent",
                color:
                  activeCategory === null ? "var(--bg-base)" : "var(--text-secondary)",
                border: "0.5px solid var(--border-faint)",
              }}
              data-track-event="blog_category_filter"
              data-track-category="all"
            >
              All
            </button>
            {ALL_CATEGORIES.map((cat) => {
              const count = SORTED_POSTS.filter((p) => p.category === cat).length;
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleCategoryClick(cat)}
                  className={chipClass}
                  style={{
                    background: isActive ? "var(--text-primary)" : "transparent",
                    color: isActive ? "var(--bg-base)" : "var(--text-secondary)",
                    border: "0.5px solid var(--border-faint)",
                  }}
                  data-track-event="blog_category_filter"
                  data-track-category={cat}
                >
                  {cat}
                  <span className="ml-1.5 opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          </Reveal>

          {/* The live region is always mounted so a new count is announced;
              a region that mounts with its text is often not read. */}
          <div
            className={`flex items-center gap-3 text-[13px] text-fg-tertiary ${isFiltered ? "mt-4" : ""}`}
          >
            <span role="status" className={isFiltered ? "" : "sr-only"}>
              {isFiltered ? resultSummary : ""}
            </span>
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory(null);
                  // The button unmounts; without this focus fell to <body>.
                  searchRef.current?.focus();
                }}
                data-track-event="blog_filters_clear"
              >
                Clear
              </Button>
            )}
          </div>
        </section>

        <section ref={gridRef} className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-8">
          {paginatedPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
              {/* No reveal on the cards. They are what the page is for, so
                  they paint with it: a scroll-triggered fade left the top row
                  invisible on landing, and it served a crawler markup the
                  reader could not see. */}
              {paginatedPosts.map((post) => (
                <BlogCard
                  key={post.id}
                  post={post}
                  listingSearch={listingSearch}
                />
              ))}
            </div>
          ) : (
            <Reveal delay={150} translateY={12} duration={200}>
              <div className="py-16 text-center">
                <p className="font-serif italic text-[28px] text-fg mb-3 break-words">
                  {trimmedQuery
                    ? `No articles match “${trimmedQuery}”${activeCategory ? ` in ${activeCategory}` : ""}.`
                    : `No articles in ${activeCategory ?? "this view"} yet.`}
                </p>
                <p className="text-[15px] text-fg-tertiary">
                  Try different keywords or clear the filter.
                </p>
              </div>
            </Reveal>
          )}
        </section>

        {totalPages > 1 && (
          <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-16">
            <div className="flex justify-center">
              <Pagination
                value={page}
                totalPages={totalPages}
                onValueChange={setCurrentPage}
                classes={{
                  root: "",
                  row: "flex items-center gap-2",
                  list: "flex items-center gap-1",
                  item:
                    "w-9 h-9 text-sm font-medium text-fg-tertiary hover:text-accent transition-colors flex items-center justify-center cursor-pointer",
                  navTrigger:
                    "w-9 h-9 text-fg-tertiary hover:text-accent transition-colors flex items-center justify-center cursor-pointer",
                  ellipsis:
                    "w-9 h-9 flex items-center justify-center text-fg-muted",
                  rowsPerPage: {
                    root: "",
                    trigger: "",
                    content: "",
                    positioner: "",
                    item: "",
                    icon: "",
                  },
                  label: "",
                  navIcon: "",
                  pageInfo: "",
                }}
              />
            </div>
          </section>
        )}

        <SiteFooter />
      </main>
    </div>
  );
}
