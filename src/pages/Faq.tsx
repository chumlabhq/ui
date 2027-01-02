import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useJsonLd, useCanonical } from "../hooks/useJsonLd.js";
import {
  FAQ_DATA,
  FAQ_CATEGORIES,
  faqAnchor,
  type FaqCategory,
} from "./faqData.js";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { Pagination } from "../components/Pagination/index.js";
import Reveal from "../components/Reveal/Reveal.js";
import { trackEvent } from "../lib/analytics.js";

const PAGE_TITLE = "Frequently Asked Questions";
const PAGE_DESCRIPTION =
  "Answers to the most common questions about Chumlab. Installation, components, accessibility, theming, SSR, TypeScript, and testing. Production-grade React components, MIT licensed.";
const PAGE_URL = "https://chumlab.com/faq";
const FAQS_PER_PAGE = 10;

/**
 * The answers in faqData.ts mark code with Markdown backticks (the docs
 * contract scans them as code, so they stay in the source). The page renders
 * each span as <code>; structured data and search get the text without them,
 * so a search snippet never quotes a stray backtick.
 */
function plainAnswer(answer: string): string {
  return answer.replace(/`/g, "");
}
function renderAnswer(answer: string) {
  return answer.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="font-mono text-[0.88em] text-fg bg-fg/[0.06] rounded px-1 py-px [overflow-wrap:anywhere]"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/**
 * Anchors of questions whose wording changed, so a link shared before the
 * change still opens its question. Slugs come from the question text
 * (faqAnchor); the FAQ moved to US spelling.
 */
const LEGACY_ANCHORS: Record<string, string> = {
  "how-do-i-customise-component-styles": "how-do-i-customize-component-styles",
  "how-do-i-override-the-primary-brand-colour-globally":
    "how-do-i-override-the-primary-brand-color-globally",
};

/**
 * `?page=` as a whole page number. A fraction is rounded down (2.5 is page 2;
 * as-is it showed items 16–25, straddling two pages); anything below 1 or not
 * a number is page 1. Past the last page is clamped once the list is known.
 */
function pageFromParam(value: string | null): number {
  const p = Math.floor(Number(value));
  return Number.isFinite(p) && p > 0 ? p : 1;
}

/**
 * The question a URL hash names (legacy spellings mapped to today's anchor),
 * or null when the hash is not one of the FAQ's questions.
 */
function slugFromHash(hash: string): string | null {
  if (!hash || hash === "#") return null;
  let linked: string;
  try {
    linked = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return null;
  }
  const slug = LEGACY_ANCHORS[linked] ?? linked;
  return FAQ_DATA.some((f) => faqAnchor(f.question) === slug) ? slug : null;
}

function buildFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: PAGE_URL,
    inLanguage: "en",
    mainEntity: FAQ_DATA.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: plainAnswer(f.answer) },
    })),
  };
}

const FAQ_BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://chumlab.com/",
    },
    { "@type": "ListItem", position: 2, name: "FAQ", item: PAGE_URL },
  ],
};

function trackFaqExpand(question: string, category: FaqCategory) {
  type AnalyticsWindow = Window & {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };
  const w = window as AnalyticsWindow;
  const payload = {
    event: "faq_expand",
    faq_category: category,
    faq_question: question,
  };
  if (Array.isArray(w.dataLayer)) w.dataLayer.push(payload);
  if (typeof w.gtag === "function") {
    w.gtag("event", "faq_expand", {
      faq_category: category,
      faq_question: question,
    });
  }
}

function categorySlug(cat: FaqCategory): string {
  return cat.toLowerCase().replace(/\s+/g, "-");
}
function categoryFromSlug(slug: string | null): FaqCategory | null {
  if (!slug) return null;
  return FAQ_CATEGORIES.find((c) => categorySlug(c) === slug) ?? null;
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

const Faq = () => {
  useDocumentTitle(PAGE_TITLE, PAGE_DESCRIPTION);
  useCanonical(PAGE_URL);

  const faqJsonLd = useMemo(() => buildFaqJsonLd(), []);
  useJsonLd("faq-page-jsonld", faqJsonLd);
  useJsonLd("faq-breadcrumb-jsonld", FAQ_BREADCRUMB_JSON_LD);

  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState(() => params.get("q") ?? "");
  const [activeCategory, setActiveCategory] = useState<FaqCategory | null>(() =>
    categoryFromSlug(params.get("cat")),
  );
  const [currentPage, setCurrentPage] = useState(() =>
    pageFromParam(params.get("page")),
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    let list = FAQ_DATA;
    if (activeCategory) {
      list = list.filter((f) => f.category === activeCategory);
    }
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (f) =>
          f.question.toLowerCase().includes(q) ||
          plainAnswer(f.answer).toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q),
      );
    }
    return list;
  }, [searchQuery, activeCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredFaqs.length / FAQS_PER_PAGE),
  );
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedFaqs = useMemo(() => {
    const start = (currentPage - 1) * FAQS_PER_PAGE;
    return filteredFaqs.slice(start, start + FAQS_PER_PAGE);
  }, [filteredFaqs, currentPage]);

  // The question that is open AND on screen. A search, filter or page turn
  // that takes the open question off the visible page closes it, so the URL
  // never names a question the reader cannot see: a `#slug` left behind by a
  // filter made a reload run the deep link, which wiped that filter.
  const visibleOpenId =
    openId && paginatedFaqs.some((f) => faqAnchor(f.question) === openId)
      ? openId
      : null;
  useEffect(() => {
    if (openId && !visibleOpenId) setOpenId(null);
  }, [openId, visibleOpenId]);

  // Hash deep-linking — open + scroll to a specific question on arrival AND
  // whenever the hash changes in the same tab (typed in the address bar, or an
  // in-page link), bumping pagination so the question is on the visible page.
  // Keyed on the location, not just mount: a mount-only effect ignored a new
  // hash entirely. `ownHash` is the hash the page itself last wrote, so the
  // effect can tell it from one the reader typed or followed.
  const location = useLocation();
  const ownHash = useRef<string | null>(null);
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);
  useEffect(() => {
    const hash = location.hash;
    if (!hash || hash === ownHash.current) return;
    const slug = slugFromHash(hash);
    if (!slug) return;
    ownHash.current = hash;
    // Keep a search or filter that still shows the linked question: the page
    // writes `?q=…#slug` itself while the open question matches, so a reload
    // or shared link of that URL must come back filtered, not reset. Only a
    // filter that hides the question is cleared, and the page is counted in
    // whichever list the question is then shown in.
    const bySlug = (f: (typeof FAQ_DATA)[number]) =>
      faqAnchor(f.question) === slug;
    let idx = filteredFaqs.findIndex(bySlug);
    if (idx === -1) {
      idx = FAQ_DATA.findIndex(bySlug);
      setSearchQuery("");
      setActiveCategory(null);
    }
    setOpenId(slug);
    setCurrentPage(Math.floor(idx / FAQS_PER_PAGE) + 1);
    setScrollTarget(slug);
    // Runs on a location change only: `filteredFaqs` is read as it stands
    // then, and a later search must not re-run the deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, location.hash]);

  // Sync filters, page AND the open question to the URL, in one replace
  // navigation (no history clutter). Everything goes through the router:
  // writing the hash with history.replaceState behind its back left the
  // router's location stale, so the next filter navigation carried the old
  // `#slug` back in and the deep-link effect reopened it (the first page turn
  // after opening a question bounced back to page 1).
  useEffect(() => {
    // A hash the deep-link effect has not handled yet: leave the URL alone
    // this pass — it is about to open that question (and clear a filter that
    // hides it).
    if (
      location.hash &&
      location.hash !== ownHash.current &&
      slugFromHash(location.hash)
    ) {
      return;
    }
    const next = new URLSearchParams();
    // A whitespace-only query filters nothing, so it does not go in the URL.
    if (searchQuery.trim()) next.set("q", searchQuery);
    if (activeCategory) next.set("cat", categorySlug(activeCategory));
    if (currentPage > 1) next.set("page", String(currentPage));
    // No question open: keep a hash that is not one of ours (it is not ours
    // to drop); otherwise the hash is the open question, or nothing.
    const hash = visibleOpenId
      ? `#${visibleOpenId}`
      : slugFromHash(location.hash)
        ? ""
        : location.hash;
    ownHash.current = hash;
    if (next.toString() !== params.toString() || hash !== location.hash) {
      navigate({ search: next.toString(), hash }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, activeCategory, currentPage, visibleOpenId, location.key]);

  // `block: "start"` so the anchor's scroll margin and the page's header inset
  // (html scroll-padding-top) decide where the question lands: ~96px down,
  // with its answer below it. `center` ignored both and left the question
  // mid-screen with a long answer under the fold.
  useEffect(() => {
    if (!scrollTarget) return;
    const t = window.setTimeout(() => {
      document
        .getElementById(`faq-row-${scrollTarget}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setScrollTarget(null);
    }, 250);
    return () => window.clearTimeout(t);
  }, [scrollTarget]);

  // Smooth-scroll to the top of the FAQ list on page change, and close whatever
  // was open — but only when the READER turned the page.
  //
  // This used to skip on a "first render" ref instead, which the deep-link
  // effect ran straight into: it sets the page so the linked question is on the
  // visible one, that counted as a page change, and the effect closed the
  // question the link had just opened. StrictMode's double-invoke defeated the
  // ref as well, so even a question already on page 1 came back closed. The
  // page change now carries its own intent rather than being inferred from when
  // it happened.
  const listRef = useRef<HTMLDivElement>(null);
  const readerTurnedPage = useRef(false);
  useEffect(() => {
    if (!readerTurnedPage.current) return;
    readerTurnedPage.current = false;
    setOpenId(null);
    if (listRef.current) {
      const y =
        listRef.current.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [currentPage]);

  const toggle = (slug: string, faqCategory: FaqCategory, question: string) => {
    const opening = openId !== slug;
    if (opening) trackFaqExpand(question, faqCategory);
    setOpenId(opening ? slug : null);
  };

  // The Clear button goes away with the empty state it lives in, so focus
  // moves to the search field instead of falling to <body>.
  //
  // The focus waits for the commit that swaps the empty state for the list.
  // Focusing in the same tick as the state change left WebKit's deferred
  // focus scroll to run against the outgoing layout, and it was lost: focus
  // moved but the field stayed above the viewport (111-433px) on desktop and
  // iPhone. After the commit it scrolls into view like any other focus.
  const searchRef = useRef<HTMLInputElement>(null);
  const [focusSearch, setFocusSearch] = useState(false);
  useEffect(() => {
    if (!focusSearch) return;
    setFocusSearch(false);
    searchRef.current?.focus();
  }, [focusSearch]);
  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory(null);
    setCurrentPage(1);
    setFocusSearch(true);
  };

  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const handleKey = (e: KeyboardEvent, idx: number, total: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      buttonRefs.current[(idx + 1) % total]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      buttonRefs.current[(idx - 1 + total) % total]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttonRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttonRefs.current[total - 1]?.focus();
    }
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-fg">
      <SiteHeader />

      <main className="pt-[var(--header-height)]">
        {/* Hero — H1 + subtitle + search. Single-element max-width +
            padding so the left edge aligns with the category and list
            sections below. */}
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
              Questions you <span className="serif-accent">might</span> have.
            </h1>
          </Reveal>
          <Reveal delay={80} translateY={8} duration={200}>
            <p className="text-[17px] text-fg-secondary leading-[1.55] max-w-[640px] mb-10">
              Everything we get asked about Chumlab: installation, customization,
              accessibility, licensing. If your question isn&rsquo;t here,{" "}
              <a
                href="mailto:hello@chumlab.com?subject=Question%20about%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                className="text-fg hover:text-accent transition-colors underline underline-offset-4"
                data-track-event="email_click"
                data-track-location="faq_intro"
                data-track-target="hello"
              >
                hello@chumlab.com
              </a>{" "}
              goes to actual humans.
            </p>
          </Reveal>

          <Reveal delay={130} translateY={8} duration={200}>
            <div className="relative max-w-xl group">
              <span className="absolute start-0 top-1/2 -translate-y-1/2 text-fg-tertiary pointer-events-none transition-colors group-focus-within:text-accent">
                <SearchIcon />
              </span>
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                onBlur={(e) => {
                  const q = e.target.value.trim();
                  if (q) trackEvent("faq_search", { query: q });
                }}
                placeholder="Search questions"
                aria-label="Search FAQs"
                className="w-full ps-7 pe-4 py-3 bg-transparent text-[16px] text-fg placeholder:text-fg-muted outline-none border-b-[0.5px] border-border-soft focus:border-accent focus:shadow-[inset_0_-2px_0_0_var(--color-accent)] transition-[border-color,box-shadow]"
              />
            </div>
          </Reveal>
        </section>

        {/* Category tabs */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-8">
          <Reveal delay={180} translateY={8} duration={200}>
          {/* No overflow here: the chips wrap, and a scroll container
              (overflow-x-auto computes to auto on both axes) clipped the
              first row's outline-offset focus ring. */}
          <div className="flex flex-wrap gap-2 pb-2">
            <button
              type="button"
              onClick={() => {
                setActiveCategory(null);
                setCurrentPage(1);
              }}
              className="eyebrow inline-flex items-center min-h-11 sm:min-h-0 px-3 py-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              style={{
                background:
                  activeCategory === null
                    ? "var(--text-primary)"
                    : "transparent",
                color:
                  activeCategory === null
                    ? "var(--bg-base)"
                    : "var(--text-secondary)",
                border: "0.5px solid var(--border-faint)",
              }}
              aria-pressed={activeCategory === null}
              data-track-event="faq_category_filter"
              data-track-category="all"
            >
              All
              <span className="ms-1.5 opacity-70 tabular-nums">
                {FAQ_DATA.length}
              </span>
            </button>
            {FAQ_CATEGORIES.map((cat) => {
              const count = FAQ_DATA.filter((f) => f.category === cat).length;
              if (count === 0) return null;
              const isActive = activeCategory === cat;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setActiveCategory(isActive ? null : cat);
                    setCurrentPage(1);
                  }}
                  className="eyebrow inline-flex items-center min-h-11 sm:min-h-0 px-3 py-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  aria-pressed={isActive}
                  data-track-event="faq_category_filter"
                  data-track-category={cat}
                  style={{
                    background: isActive
                      ? "var(--text-primary)"
                      : "transparent",
                    color: isActive
                      ? "var(--bg-base)"
                      : "var(--text-secondary)",
                    border: "0.5px solid var(--border-faint)",
                  }}
                >
                  {cat}
                  <span className="ms-1.5 opacity-70 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          </Reveal>
        </section>

        {/* Accordion list — paginated, FAQS_PER_PAGE per page. No reveal on
            the rows: they are what the page is for, so they paint with it.
            The staggered version left every row below the fold invisible on
            landing and served a crawler markup the reader could not see. */}
        <section
          ref={listRef}
          className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-12"
        >
          {filteredFaqs.length === 0 ? (
            <Reveal delay={150} translateY={12} duration={200}>
              <div className="py-16 sm:py-20 text-center">
                <div className="font-serif italic font-normal text-[clamp(22px,3vw,32px)] text-fg-secondary mb-3">
                  No questions match.
                </div>
                <p className="font-sans text-[14px] text-fg-secondary max-w-[400px] mx-auto leading-[1.6]">
                  Try a different search term, clear the filters, or just email
                  us at{" "}
                  <a
                    href="mailto:hello@chumlab.com?subject=Question%20about%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                    className="text-fg hover:text-accent transition-colors underline underline-offset-4"
                    data-track-event="email_click"
                    data-track-location="faq_empty_state"
                    data-track-target="hello"
                  >
                    hello@chumlab.com
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="eyebrow inline-flex items-center min-h-11 sm:min-h-9 mt-6 px-4 text-fg-secondary hover:text-fg transition-colors cursor-pointer border-[0.5px] border-border-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  data-track-event="faq_clear_filters"
                >
                  Clear search and filters
                </button>
              </div>
            </Reveal>
          ) : (
            <ul className="border-t border-border-faint">
              {paginatedFaqs.map((faq, i) => {
                const slug = faqAnchor(faq.question);
                const absoluteIndex = (currentPage - 1) * FAQS_PER_PAGE + i;
                return (
                  <li key={slug} className="border-b border-border-faint group">
                    <FaqRow
                      ref={(el) => {
                        buttonRefs.current[i] = el;
                      }}
                      index={absoluteIndex}
                      question={faq.question}
                      answer={faq.answer}
                      isOpen={visibleOpenId === slug}
                      onToggle={() => toggle(slug, faq.category, faq.question)}
                      onKeyNav={(e) => handleKey(e, i, paginatedFaqs.length)}
                      answerId={`faq-answer-${slug}`}
                      rowId={`faq-row-${slug}`}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {totalPages > 1 && filteredFaqs.length > 0 && (
          <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-16">
            <div className="flex justify-center">
              <Pagination
                value={currentPage}
                totalPages={totalPages}
                onValueChange={(page) => {
                  readerTurnedPage.current = true;
                  setCurrentPage(page);
                }}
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
                  rowsPerPage: { root: "", trigger: "", item: "" },
                }}
              />
            </div>
          </section>
        )}

        {/* Bottom CTA — its own scroll-into-view event so delays reset
            from 0 here. */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-20 lg:py-24">
          <div className="rounded-xl border border-border-faint bg-bg-elevated p-7 sm:p-9 lg:p-11">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 lg:gap-12 items-start">
              {/* Left — pitch */}
              <div>
                <Reveal delay={0} translateY={12} duration={200}>
                  <h2 className="font-sans text-[clamp(28px,3.6vw,40px)] font-medium tracking-[-0.03em] leading-[1.05] text-fg">
                    Pick your
                    <br />
                    <em className="font-serif italic font-normal text-accent">
                      favorite channel.
                    </em>
                  </h2>
                </Reveal>

                <Reveal delay={80} translateY={8} duration={200}>
                  <p className="font-sans text-[13px] sm:text-[14px] text-fg-secondary leading-[1.6] mt-4 max-w-[320px]">
                    Both go to the same humans. Use whichever fits the
                    question; we read everything.
                  </p>
                </Reveal>
              </div>

              {/* Right — numbered channel list. Both rows extend their
                  border via -mx-2 px-2 so the top and bottom hairlines
                  span exactly the same width. */}
              <div>
                <Reveal
                  as="a"
                  delay={130}
                  translateY={12}
                  duration={200}
                  href="mailto:hello@chumlab.com?subject=Question%20about%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                  className="group flex items-center gap-4 sm:gap-5 py-4 sm:py-5 border-t border-b border-border-faint -mx-2 px-2 hover:bg-fg/[0.02] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent focus-visible:bg-accent/[0.04] transition-colors duration-200"
                  data-track-event="email_click"
                  data-track-location="faq_channels"
                  data-track-target="hello"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] text-fg-muted group-hover:text-accent/70 transition-colors w-6 shrink-0 tabular-nums">
                    01
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                      <span className="font-sans text-[16px] sm:text-[17px] font-medium text-fg group-hover:text-accent transition-colors duration-200">
                        Email
                      </span>
                      <span className="font-mono text-[12px] sm:text-[13px] text-accent truncate">
                        hello@chumlab.com
                      </span>
                    </div>
                    <p className="font-sans text-[14px] sm:text-[15px] text-fg-secondary mt-1.5 leading-[1.55]">
                      Best for general questions, customization help, account or
                      licensing stuff.
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="text-fg-muted group-hover:text-accent group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 transition-all duration-200 shrink-0"
                  >
                    →
                  </span>
                </Reveal>

                <Reveal
                  as="a"
                  delay={180}
                  translateY={12}
                  duration={200}
                  href="https://github.com/chumlabhq/ui/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 sm:gap-5 py-4 sm:py-5 -mx-2 px-2 hover:bg-fg/[0.02] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent focus-visible:bg-accent/[0.04] transition-colors duration-200"
                  data-track-event="external_link_click"
                  data-track-location="faq_channels"
                  data-track-target="github_issues"
                  data-track-url="https://github.com/chumlabhq/ui/issues"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] text-fg-muted group-hover:text-accent/70 transition-colors w-6 shrink-0 tabular-nums">
                    02
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                      <span className="font-sans text-[16px] sm:text-[17px] font-medium text-fg group-hover:text-accent transition-colors duration-200">
                        GitHub issue
                      </span>
                      <span className="font-mono text-[12px] sm:text-[13px] text-fg-tertiary truncate">
                        github.com/chumlabhq/ui/issues
                      </span>
                    </div>
                    <p className="font-sans text-[14px] sm:text-[15px] text-fg-secondary mt-1.5 leading-[1.55]">
                      Bugs, reproducible problems, and feature requests. Pull
                      requests welcome.
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="text-fg-muted group-hover:text-accent group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 transition-all duration-200 shrink-0"
                  >
                    →
                  </span>
                </Reveal>
              </div>
            </div>
          </div>
        </div>

        <SiteFooter />
      </main>
    </div>
  );
};

interface FaqRowProps {
  index: number;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  onKeyNav: (e: KeyboardEvent) => void;
  answerId: string;
  rowId: string;
}

// FaqRow renders its content as a fragment; the surrounding <li> + entry
// stagger come from <Reveal as="li"> in the parent.
const FaqRow = forwardRef<HTMLButtonElement, FaqRowProps>(function FaqRow(
  { index, question, answer, isOpen, onToggle, onKeyNav, answerId, rowId },
  ref,
) {
  // Anchor span for `/faq#<slug>` deep links. The page already insets every
  // scroll by its fixed header (html scroll-padding-top: header + 8px, 72px),
  // so scroll-mt-6 adds only 24px on top: the question lands ~96px down — the
  // deep-link effect scrolls with `block: "start"` so both margins apply.
  // scroll-mt-24 stacked on that inset and landed it at ~168px.
  return (
    <>
      <span id={rowId} className="block scroll-mt-6" aria-hidden />
      <button
        ref={ref}
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={onToggle}
        onKeyDown={onKeyNav}
        className="w-full flex items-start justify-between gap-3 sm:gap-6 py-5 sm:py-6 text-start transition-colors duration-200 hover:bg-fg/[0.015] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-xs focus-visible:bg-accent/[0.04] cursor-pointer"
        data-track-event="faq_question_toggle"
        data-track-location="faq_page"
        data-track-question={question}
        data-track-index={String(index)}
      >
        <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
          <span
            className={`font-mono text-[10px] sm:text-[11px] mt-1.5 w-5 shrink-0 transition-colors duration-200 tabular-nums ${
              isOpen
                ? "text-accent/70"
                : "text-fg-muted group-hover:text-accent/70"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-sans text-[16px] sm:text-[17px] font-medium text-fg leading-[1.45]">
            {question}
          </span>
        </div>

        <span
          aria-hidden
          className={`shrink-0 mt-0 sm:-mt-0.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center transition-all duration-300 ${
            isOpen
              ? "border-accent/50 rotate-90"
              : "border-border-soft group-hover:border-border-active group-hover:rotate-90"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={`w-3 h-3 transition-transform duration-300 ${
              isOpen ? "text-accent rotate-45" : "text-fg-secondary"
            }`}
            aria-hidden
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </span>
      </button>

      {/* No `role="region"`: the trigger's aria-expanded/aria-controls is the
          disclosure pattern, and 59 named landmarks on one page is the
          pollution the APG warns about rather than an aid. */}
      {/* Collapsed means gone, not just zero-height: `inert` takes the answer
          out of the accessibility tree, find-in-page and the tab order, and
          `invisible` (visibility, which transitions discretely) hides it once
          the collapse has finished rather than cutting the animation short.
          The indent matches the question text: a w-5 number + the gap. */}
      <div
        id={answerId}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${
          isOpen ? "visible" : "invisible"
        }`}
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="ps-8 sm:ps-9 pe-4 sm:pe-5 pb-6 sm:pb-7">
            <p className="font-sans text-[14px] sm:text-[15px] text-fg-secondary leading-[1.65]">
              {renderAnswer(answer)}
            </p>
          </div>
        </div>
      </div>
    </>
  );
});

export default Faq;
