import { Link } from "react-router-dom";
import { forwardRef, useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../utils/useIsomorphicLayoutEffect.js";
import { BLOG_POSTS } from "./blog/blogData.js";
import { useReducedMotion } from "../utils/useReducedMotion.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { WhyChumlabSection } from "../components/WhyChumlabSection.js";
import { GetStartedSection } from "../components/GetStartedSection.js";
import { CatalogSection } from "../components/CatalogSection.js";
import { ChumlabComparisonSection } from "../components/ChumlabComparisonSection.js";
import Reveal from "../components/Reveal/Reveal.js";
import { Button } from "../components/ui/index.js";

const HOME_FAQS: Array<{ id: string; question: string; answer: string }> = [
  {
    id: "free",
    question: "Is Chumlab free to use?",
    answer:
      "Yes. Chumlab is fully open source under the MIT license. Use it in personal projects, side hustles, and commercial products without paying a cent or asking permission. The components and the docs are all free.",
  },
  {
    id: "nextjs",
    question: "Does it work with Next.js?",
    answer:
      'Yes. Every Chumlab component is SSR-safe and works in the Next.js App Router and Pages Router out of the box. We test against Next.js 14+ and React 18+. Server Components are fully supported — interactive primitives use the "use client" directive automatically.',
  },
  {
    id: "styles",
    question: "How do I customize component styles?",
    answer:
      "Three ways, ranked by effort. First: pass a className to override anything (Tailwind, CSS Modules, plain CSS — your choice). Second: theme via CSS variables for design tokens like --cl-radius, --cl-accent, --cl-text. Third: use the unstyled variants and bring your own visuals while keeping our accessibility logic.",
  },
  {
    id: "a11y",
    question: "Is Chumlab accessible?",
    answer:
      "WCAG 2.1 AA across every primitive. Full keyboard navigation, focus management, ARIA announcements, and respect for prefers-reduced-motion. We test with screen readers and run automated audits against every release. If something isn't accessible, treat it as a bug and tell us.",
  },
  {
    id: "components",
    question: "What components are included?",
    answer:
      "30 primitives covering forms (Input, TextArea, Checkbox, RadioButton, Switch, Slider, OtpInput, InternationalPhoneInput, DatePicker, TimePicker), selection (Dropdown, SearchableDropdown, MultiSelectDropdown, CascadingDropdown), overlays (Modal, Drawer, Tooltip), data (Table, Pagination, Avatar, CountryFlag), feedback (Toast, Loader), and layout and navigation (Accordion, TabPanel, Stepper, Breadcrumb, ResizablePanel), plus Button. The catalog grows every release — see our roadmap on GitHub.",
  },
];

const TYPED_WORDS = [
  "developers",
  "founders",
  "designers",
  "SaaS creators",
  "indie hackers",
  "product teams",
];

/** What a screen reader hears in place of the half-typed word. */
const TYPED_WORDS_SPOKEN = `${TYPED_WORDS.slice(0, -1).join(", ")} and ${
  TYPED_WORDS[TYPED_WORDS.length - 1]
}`;

const INSTALL_COMMAND = "npm i @chumlab/ui";

/**
 * The rotating word plus its cursor. `whitespace-nowrap` keeps multi-word
 * entries ("SaaS creators") on one line; the cursor sits right after the last
 * character. Rendered live and, invisibly, once per word as a sizer.
 */
function RotatorWord({ text, cursor }: { text: string; cursor: boolean }) {
  return (
    <span className="inline whitespace-nowrap">
      <span className="font-medium text-fg">{text}</span>
      <span
        aria-hidden
        className={`inline-block align-baseline ml-[1px] ${cursor ? "animate-cursor" : "invisible"}`}
        style={{ width: 2, height: "0.85em", background: "var(--accent)" }}
      />
    </span>
  );
}

/**
 * Types and deletes each of TYPED_WORDS in turn, at the end of a centred line
 * that starts with `prefix`. Under `prefers-reduced-motion: reduce` it shows
 * the first word, still, with no cursor: the typing is motion, not just the
 * blink.
 */
function TypedLine({ prefix }: { prefix: string }) {
  const reduced = useReducedMotion();
  const [text, setText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [shift, setShift] = useState(0);
  const lineRef = useRef<HTMLSpanElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const sizerRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const shownIdx = reduced ? 0 : wordIdx;

  useEffect(() => {
    if (reduced) return;
    const word = TYPED_WORDS[wordIdx];
    let charIdx = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!deleting) {
        charIdx++;
        setText(word.slice(0, charIdx));
        if (charIdx === word.length) {
          timer = setTimeout(() => {
            deleting = true;
            tick();
          }, 1400);
          return;
        }
        timer = setTimeout(tick, 75);
      } else {
        charIdx--;
        setText(word.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          timer = setTimeout(() => {
            setWordIdx((i) => (i + 1) % TYPED_WORDS.length);
          }, 200);
          return;
        }
        timer = setTimeout(tick, 35);
      }
    };

    timer = setTimeout(tick, 100);
    return () => clearTimeout(timer);
  }, [wordIdx, reduced]);

  // The slot is as wide as the widest word, so the centred line is too, and
  // with a shorter word its visible text sat left of centre (26 px on a
  // phone with "founders", against the centred lines under it). The line is
  // nudged by half the current word's spare width: a `translate`, which
  // moves no layout and so shifts nothing else, and which changes only
  // between words, while the slot is empty. When the slot wraps onto a line
  // of its own (below ~375 px) it centres its word itself, so no nudge.
  useIsomorphicLayoutEffect(() => {
    const line = lineRef.current;
    const slot = slotRef.current;
    if (!line || !slot) return;
    const measure = () => {
      const sizer = sizerRefs.current[shownIdx];
      if (!sizer) return;
      const wrapped =
        Math.abs(slot.getBoundingClientRect().top - line.getBoundingClientRect().top) > 1;
      setShift(wrapped ? 0 : Math.max(0, (slot.offsetWidth - sizer.offsetWidth) / 2));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(line);
    observer.observe(slot);
    let live = true;
    void document.fonts?.ready.then(() => {
      if (live) measure();
    });
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [shownIdx]);

  // The word sits in a slot as wide as the widest word: every word is laid
  // out invisibly in the same inline-grid cell. Sized to the typed text, the
  // slot changed the sentence's width on every keystroke; at phone widths
  // that wrapped the paragraph onto another line and back several times a
  // cycle, moving the buttons under it 27 px each time (CLS 0.43 at 390 px,
  // 1.55 at 320). Now nothing outside the slot moves.
  return (
    <span
      ref={lineRef}
      className="block translate-x-(--typed-shift) rtl:translate-x-[calc(var(--typed-shift)*-1)] transition-[translate] duration-300 ease-out motion-reduce:transition-none"
      style={{ "--typed-shift": `${shift}px` } as React.CSSProperties}
      data-testid="typed-line"
    >
      {prefix}{" "}
      <span
        ref={slotRef}
        aria-hidden
        className="inline-grid text-start max-[374px]:text-center"
        data-testid="typed-slot"
      >
        <span className="[grid-area:1/1]" data-testid="typed-word">
          <RotatorWord text={reduced ? TYPED_WORDS[0] : text} cursor={!reduced} />
        </span>
        {TYPED_WORDS.map((word, i) => (
          <span
            key={word}
            ref={(el) => {
              sizerRefs.current[i] = el;
            }}
            className="[grid-area:1/1] invisible justify-self-start"
          >
            <RotatorWord text={word} cursor={false} />
          </span>
        ))}
      </span>
      <span className="sr-only">{TYPED_WORDS_SPOKEN}</span>
    </span>
  );
}

const Home = () => {
  useDocumentTitle("Components that ship at the speed of thought");
  const [randomBlogs] = useState(() => {
    const shuffled = [...BLOG_POSTS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  });
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Awaited and caught: with clipboard permission denied (or no clipboard at
  // all, on plain http) writeText rejects, and the button used to say
  // "Copied" over an uncaught error. The timer is cleared on every click so a
  // second click restarts the 1.4s instead of being cut short by the first.
  const copyInstall = async () => {
    window.clearTimeout(copyTimer.current);
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
    } catch {
      next = "failed";
    }
    setCopyState(next);
    copyTimer.current = window.setTimeout(
      () => setCopyState("idle"),
      next === "copied" ? 1400 : 2400,
    );
  };

  const [featured, ...rest] = randomBlogs;
  const stackedPosts = rest.slice(0, 2);

  return (
    <div className="min-h-screen bg-bg-base text-fg">
      <SiteHeader />

      <main id="main">
        <section className="hero-section">
          <div
            className="flex flex-col items-center w-full text-center gap-6 sm:gap-8"
            style={{ maxWidth: 1100, padding: "0 24px" }}
          >
            {/* Announcement pill — chip-inside-a-pill. On screens below
                640px the message text collapses, leaving just the chip + arrow
                so the pill never wraps. */}

            {/* Headline — mixed weights + opacity hierarchy. Mobile allows
                natural wrapping (2-3 lines is fine); on `sm:` and up the lines
                stay locked via `sm:whitespace-nowrap` so the intended 2-line
                composition holds. `text-balance` evens the mobile wrap: at
                390 px line one broke as "Components that / ship", leaving
                one word alone on a line. */}
            <h1
              className="font-sans text-center mx-auto text-fg"
              style={{
                fontSize: "clamp(40px, 9vw, 104px)",
                lineHeight: 0.98,
                letterSpacing: "-0.045em",
                maxWidth: 1100,
              }}
            >
              <span className="hero-h1-line1 block text-balance sm:whitespace-nowrap">
                <span className="font-semibold text-fg">Components</span>{" "}
                <span className="font-light text-fg/55">that ship</span>
              </span>
              <span className="hero-h1-line2 block text-balance sm:whitespace-nowrap">
                <span className="font-light text-fg/55">at the</span>{" "}
                <span className="font-semibold text-fg">speed</span>{" "}
                <span className="font-light text-fg/55">of</span>{" "}
                <em className="font-serif italic font-normal text-accent text-[1.02em]">
                  thought.
                </em>
              </span>
            </h1>

            <p
              className="hero-descriptor mx-auto"
              style={{
                fontSize: 18,
                fontWeight: 400,
                lineHeight: 1.5,
                color: "var(--text-secondary)",
                maxWidth: 580,
              }}
            >
              {/* The rotator ends its own line. Its slot is as wide as the
                  widest word, and mid-sentence the spare width of a shorter
                  word read as a stray gap before "who". At the end of a line
                  the spare width is trailing space nobody sees as a gap.
                  Below 375 px the slot wraps onto a line of its own, so it
                  centres the word there instead. */}
              <TypedLine prefix="A component library for" />
              <span className="block text-balance">
                who care about craft. Customisable, accessible, and fast.
              </span>
            </p>

            {/* CTAs: primary button + inline npm pill. Stack on mobile and
                switch to inline at sm+. The Button component owns the
                w-full sm:w-auto rule — the wrapper just needs to allow
                stacking. The `max-w-[320px]` keeps each button capped on
                narrow screens so they don't span the full hero width. */}
            <div className="hero-ctas flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-[320px] sm:max-w-none mx-auto sm:mx-0">
              <Button
                variant="primary"
                size="lg"
                as="a"
                href="/accordion"
                className="group"
                data-track-event="cta_click"
                data-track-location="home_hero"
                data-track-target="browse_components"
                endIcon={
                  <span
                    aria-hidden
                    className="inline-block transition-transform duration-150 group-hover:translate-x-1 rtl:-scale-x-100"
                  >
                    →
                  </span>
                }
              >
                Browse components
              </Button>

              {/* The name keeps the visible command (WCAG 2.5.3, label in
                  name) and the outcome is announced through the status region
                  below, not by renaming the button. All three faces share one
                  grid cell so the button keeps its width: it shrank by 98 px
                  on "Copied" and slid the centred "Browse components" 49 px. */}
              <Button
                variant="secondary"
                size="lg"
                type="button"
                onClick={copyInstall}
                aria-label={`Copy install command: ${INSTALL_COMMAND}`}
                className="font-mono"
                data-track-event="cta_click"
                data-track-location="home_hero"
                data-track-target="copy_npm_install"
              >
                <span className="grid justify-items-center items-center text-[13px]">
                  <span
                    className={`[grid-area:1/1] inline-flex items-center gap-2.5 ${copyState === "idle" ? "" : "invisible"}`}
                  >
                    <span className="inline-flex items-baseline gap-1.5">
                      <span style={{ color: "var(--text-tertiary)" }}>$</span>
                      <span style={{ color: "var(--text-primary)" }}>npm i</span>
                      <span style={{ color: "var(--accent)" }}>@chumlab/ui</span>
                    </span>
                    <CopyIcon />
                  </span>
                  <span
                    className={`[grid-area:1/1] inline-flex items-center gap-2 ${copyState === "copied" ? "" : "invisible"}`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span style={{ color: "var(--accent)" }}>Copied</span>
                  </span>
                  <span
                    className={`[grid-area:1/1] ${copyState === "failed" ? "" : "invisible"}`}
                    style={{ color: "var(--danger)" }}
                  >
                    Couldn&rsquo;t copy
                  </span>
                </span>
              </Button>
              <span role="status" className="sr-only">
                {copyState === "copied"
                  ? "Install command copied to clipboard"
                  : copyState === "failed"
                    ? `Couldn't copy. The command is ${INSTALL_COMMAND}`
                    : ""}
              </span>
            </div>

          </div>
        </section>

        <WhyChumlabSection />

        <GetStartedSection />

        <CatalogSection />

        <ChumlabComparisonSection />

        <FaqSection />

        <BlogSection featured={featured} stackedPosts={stackedPosts} />

      </main>

      <SiteFooter />
    </div>
  );
};

type CopyState = "idle" | "copied" | "failed";

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: "var(--text-tertiary)" }}
      className="group-hover:[color:var(--text-primary)] transition-colors"
      aria-hidden
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
  };

  const handleKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      buttonRefs.current[(idx + 1) % HOME_FAQS.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      buttonRefs.current[
        (idx - 1 + HOME_FAQS.length) % HOME_FAQS.length
      ]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttonRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttonRefs.current[HOME_FAQS.length - 1]?.focus();
    }
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="relative py-8 sm:py-10 md:py-12 lg:py-14 xl:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-6 lg:px-8">
        {/* Title row — H2 + subtitle on the left, desktop CTA on the right.
            Same pattern as the blog section. */}
        <div className="mb-12 sm:mb-14 lg:mb-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div className="max-w-[640px]">
            <Reveal delay={0} translateY={12} duration={200}>
              <h2
                id="faq-heading"
                className="font-sans text-[clamp(40px,5.5vw,72px)] font-medium tracking-[-0.04em] leading-[1.0] text-fg"
              >
                Questions you{" "}
                <em className="font-serif italic font-normal text-accent">
                  might
                </em>{" "}
                have.
              </h2>
            </Reveal>
            <Reveal delay={80} translateY={8} duration={200}>
              <p className="font-sans text-[15px] sm:text-[16px] text-fg-secondary leading-[1.6] mt-5 sm:mt-6 max-w-[520px]">
                If you don&rsquo;t see yours here, we&rsquo;re at{" "}
                <a
                  href="mailto:hello@chumlab.com?subject=Question%20about%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                  className="text-fg hover:text-accent transition-colors underline-offset-4 hover:underline"
                >
                  hello@chumlab.com
                </a>
                . Actual humans reply.
              </p>
            </Reveal>
          </div>

          <Button
            variant="primary"
            size="md"
            as="a"
            href="/faq"
            fullWidthMobile={false}
            /* Desktop-only header CTA: lives next to the H2 in a flex row
               on sm+ and is hidden on mobile (the mobile equivalent
               renders below the accordion). Inline width is correct. */
            className="hidden sm:inline-flex self-start sm:self-end shrink-0"
            data-track-event="cta_click"
            data-track-location="home_faq_section"
            data-track-target="browse_all_faqs_desktop"
          >
            Browse all FAQs
            <span
              aria-hidden
              className="inline-block transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
            >
              →
            </span>
          </Button>
        </div>

        {/* Accordion — tight 50ms stagger keeps every item under the
            500ms delay cap so a fast scroller doesn't see blank rows. */}
        <ul className="border-t border-border-faint">
          {HOME_FAQS.map((faq, i) => (
            <Reveal
              key={faq.id}
              as="li"
              delay={100 + i * 30}
              translateY={12}
              duration={200}
              className="border-b border-border-faint group"
            >
              <FaqItem
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                index={i}
                question={faq.question}
                answer={faq.answer}
                isOpen={openId === faq.id}
                onToggle={() => toggle(faq.id)}
                onKeyNav={(e) => handleKey(e, i)}
                answerId={`faq-answer-${faq.id}`}
              />
            </Reveal>
          ))}
        </ul>

        {/* Mobile-only CTA below the accordion. The Button component
            owns the w-full sm:w-auto width rule for primary; we just
            keep the section-mobile-only visibility via sm:hidden. */}
        <Button
          variant="primary"
          size="md"
          as="a"
          href="/faq"
          className="sm:hidden mt-8"
          data-track-event="cta_click"
          data-track-location="home_faq_section"
          data-track-target="browse_all_faqs_mobile"
        >
          Browse all FAQs
          <span
            aria-hidden
            className="inline-block transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
          >
            →
          </span>
        </Button>
      </div>
    </section>
  );
}

interface FaqItemProps {
  index: number;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  onKeyNav: (e: React.KeyboardEvent) => void;
  answerId: string;
}

// FaqItem renders the trigger + collapsible region directly. The <li>
// element + entry stagger are provided by the surrounding <Reveal as="li">.
const FaqItem = forwardRef<HTMLButtonElement, FaqItemProps>(
  function FaqItemImpl(
    {
      index,
      question,
      answer,
      isOpen,
      onToggle,
      onKeyNav,
      answerId,
    },
    ref,
  ) {
    return (
      <>
        <button
          ref={ref}
          type="button"
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={onToggle}
          onKeyDown={onKeyNav}
          className="w-full flex items-start justify-between gap-3 sm:gap-6 py-5 sm:py-6 text-left transition-colors duration-200 hover:bg-fg/[0.015] focus-visible:bg-accent/[0.04] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-md cursor-pointer"
          data-track-event="faq_question_toggle"
          data-track-location="home"
          data-track-question={question}
          data-track-index={String(index)}
        >
          <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
            <span
              className={`font-mono text-[10px] sm:text-[11px] mt-1.5 shrink-0 transition-colors duration-200 ${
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
                isOpen
                  ? "text-accent rotate-45"
                  : "text-fg-secondary"
              }`}
              aria-hidden
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
        </button>

        {/* Grid-rows trick: smooth height animation without measuring DOM.
            A 0fr row only hides the answer from the eye: a screen reader in
            browse mode still read every closed answer, under a button saying
            aria-expanded="false". `inert` takes a closed answer out of the
            accessibility tree and the tab order, and `invisible` out of
            find-in-page. `visibility` is in the transition because it
            interpolates as "visible until the end", so the answer stays painted
            while it collapses and is hidden only once it is closed. */}
        <div
          id={answerId}
          inert={!isOpen}
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${isOpen ? "" : "invisible"}`}
          style={{
            gridTemplateRows: isOpen ? "1fr" : "0fr",
          }}
        >
          <div className="overflow-hidden">
            <div className="pl-9 sm:pl-11 pr-4 sm:pr-5 pb-6 sm:pb-7">
              <p className="font-sans text-[14px] sm:text-[15px] text-fg-secondary leading-[1.65]">
                {answer}
              </p>
            </div>
          </div>
        </div>
      </>
    );
  },
);

interface BlogPostLite {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
}

function BlogSection({
  featured,
  stackedPosts,
}: {
  featured?: BlogPostLite;
  stackedPosts: BlogPostLite[];
}) {
  if (!featured) return null;

  // Card delays — one Reveal per card, 100ms staggered to match the
  // section-4 3-column rhythm.
  const cards: Array<{ post: BlogPostLite; variant: CoverVariant }> = [
    { post: featured, variant: "accent" },
    ...stackedPosts.map((post, i) => ({
      post,
      variant: (i === 0 ? "dark-light" : "dark-accent") as CoverVariant,
    })),
  ];

  return (
    <section
      aria-labelledby="blog-heading"
      className="relative py-8 sm:py-10 md:py-12 lg:py-14 xl:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-6 lg:px-8">
        {/* Title row — H2 + subtitle on the left, desktop CTA on the right. */}
        <div className="mb-12 sm:mb-14 lg:mb-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div className="max-w-[640px]">
            <Reveal delay={0} translateY={12} duration={200}>
              <h2
                id="blog-heading"
                className="font-sans text-[clamp(40px,5.5vw,72px)] font-medium tracking-[-0.04em] leading-[1.0] text-fg"
              >
                <em className="font-serif italic font-normal text-accent">
                  Field
                </em>{" "}
                notes.
              </h2>
            </Reveal>
            <Reveal delay={80} translateY={8} duration={200}>
              <p className="font-sans text-[15px] sm:text-[16px] text-fg-secondary leading-[1.6] mt-5 sm:mt-6 max-w-[480px]">
                Practical guides on React architecture, performance patterns,
                and the craft of frontend engineering.
              </p>
            </Reveal>
          </div>

          <Button
            variant="primary"
            size="md"
            as="a"
            href="/blog"
            fullWidthMobile={false}
            /* Desktop-only header CTA: hidden on mobile (mobile equivalent
               renders below the cards). Inline width is correct. */
            className="hidden sm:inline-flex self-start sm:self-end shrink-0"
            data-track-event="cta_click"
            data-track-location="home_blog_section"
            data-track-target="all_articles_desktop"
          >
            All articles
            <span
              aria-hidden
              className="inline-block transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
            >
              →
            </span>
          </Button>
        </div>

        <h3 className="sr-only">Latest articles from the Chumlab team</h3>

        {/* Posts grid — equal-sized cards. The featured slot is distinguished
            by cover *colour*, not size: post 0 takes the accent-blue
            background, posts 1 and 2 stay dark with light / accent titles. */}
        {/* Three cards in the two-column tablet grid left the third alone
            beside an empty cell; between sm and lg it sits out. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {cards.map(({ post, variant }, i) => (
            <Reveal
              key={post.id}
              delay={100 + i * 30}
              translateY={16}
              duration={200}
              className={i === 2 ? "sm:max-lg:hidden" : undefined}
            >
              <BlogCard post={post} variant={variant} />
            </Reveal>
          ))}
        </div>

        {/* Mobile-only CTA below the grid. Button owns w-full sm:w-auto. */}
        <Reveal delay={200} translateY={12} duration={200}>
          <Button
            variant="primary"
            size="md"
            as="a"
            href="/blog"
            className="sm:hidden mt-8"
            data-track-event="cta_click"
            data-track-location="home_blog_section"
            data-track-target="all_articles_mobile"
          >
            All articles
            <span
              aria-hidden
              className="inline-block transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
            >
              →
            </span>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

type CoverVariant = "accent" | "dark-light" | "dark-accent";

function BlogCard({
  post,
  variant,
}: {
  post: BlogPostLite;
  variant: CoverVariant;
}) {
  const cover =
    variant === "accent"
      ? { bg: "bg-accent", title: "text-bg-base" }
      : variant === "dark-accent"
        ? { bg: "bg-bg-elevated", title: "text-accent" }
        : { bg: "bg-bg-elevated", title: "text-fg" };

  return (
    <Link
      to={`/blog/${post.id}`}
      className="group flex flex-col gap-4 sm:gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg-base rounded-lg"
      data-track-event="blog_card_click"
      data-track-location="home"
      data-track-target={post.id}
    >
      {/* Cover — solid colored block + centered serif italic title. A picture
          of the title, not a second heading: hidden from assistive tech, so the
          outline has one heading per post and the link's name reads the title
          once. */}
      <div
        aria-hidden
        className={`relative aspect-[4/3] rounded-lg overflow-hidden border border-border-faint flex items-center justify-center p-6 sm:p-8 transition-transform duration-300 group-hover:scale-[0.99] ${cover.bg}`}
      >
        <p
          className={`font-serif italic font-normal leading-[1.05] tracking-[-0.025em] text-center text-[clamp(22px,2.6vw,32px)] ${cover.title}`}
        >
          {post.title}
        </p>
      </div>

      {/* Body — category eyebrow + sans-serif title + excerpt + meta row. */}
      <div className="flex flex-col gap-2.5">
        <div className="inline-flex items-center gap-1.5 self-start">
          <span aria-hidden className="w-1 h-1 rounded-full bg-accent" />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-secondary">
            {post.category}
          </span>
        </div>

        <h3 className="font-sans text-[17px] sm:text-[18px] font-medium tracking-[-0.02em] leading-[1.35] text-fg group-hover:text-accent transition-colors duration-200 line-clamp-2">
          {post.title}
        </h3>

        <p className="font-sans text-[13px] sm:text-[14px] text-fg-secondary leading-[1.55] line-clamp-2">
          {post.excerpt}
        </p>

        <div className="flex items-center gap-3 mt-1 font-mono text-[11px] text-fg-tertiary">
          <span>{post.date}</span>
          <span aria-hidden className="text-fg-muted">
            ·
          </span>
          <span>{post.readTime}</span>
        </div>
      </div>
    </Link>
  );
}

export default Home;
