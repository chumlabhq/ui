import { Section } from "./components/index.js";

/** Body prose. `dir="auto"` keeps an English run's punctuation at its end in a right-to-left page. */
const PROSE =
  "text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right";
/**
 * Bulleted list. The `dir="auto"` goes on a span inside each item rather than
 * on the `<li>`: an item that resolved to left-to-right would put its marker
 * on the left, outside the padding the list reserves on the right.
 */
const LIST = `space-y-2 list-disc ps-5 marker:text-accent ${PROSE}`;
const CODE = "font-mono text-[12px] text-accent";
/**
 * Inline text link. Accent-as-text takes the hover stop, as the API tables do
 * (ADR 007), so it clears 4.5:1 in both themes.
 */
const LINK =
  "text-cl-accent-hover underline underline-offset-2 hover:text-cl-text rounded-cl-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

const AccessibilityDemo = () => {
  return (
    <div className="space-y-12">
      <header>
        <div className="eyebrow mb-3">Overview</div>
        <div className="rule rule-t mb-8" />
        <h1
          dir="auto"
          className="font-sans font-medium text-fg mb-5 leading-[1.05] rtl:text-right"
          style={{
            fontSize: "clamp(36px, 6vw, 56px)",
            letterSpacing: "-0.03em",
          }}
        >
          Accessibility.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Chumlab UI targets WCAG 2.2 AA across every primitive. If something
          isn&rsquo;t accessible, treat it as a bug —{" "}
          <a
            href="https://github.com/chumlabhq/ui/issues"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
            data-track-event="external_link_click"
            data-track-location="docs_accessibility"
            data-track-target="github_issues"
            data-track-url="https://github.com/chumlabhq/ui/issues"
          >
            open an issue
          </a>{" "}
          and we ship a fix.
        </p>
      </header>

      <Section
        title="Keyboard navigation"
        description="Every interactive primitive responds to the standard keyboard contract."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl text-[13px]">
          {[
            ["Tab / Shift+Tab", "Move focus between interactive elements."],
            ["Enter / Space", "Activate buttons, toggles, and triggers."],
            [
              "Arrow keys",
              "Navigate within composite widgets (tabs, menus, sliders).",
            ],
            ["Home / End", "Jump to first or last item in a list-like widget."],
            ["Esc", "Close overlays (Modal, Drawer, Tooltip, Dropdown)."],
            [
              "Type-ahead",
              "Jump to matching option in Dropdown and SearchableDropdown.",
            ],
          ].map(([key, desc]) => (
            <div
              key={key}
              className="p-3 bg-bg-elevated"
              style={{ border: "0.5px solid var(--border-faint)" }}
            >
              <kbd className="font-mono text-[11px] text-accent">{key}</kbd>
              <p
                dir="auto"
                className="mt-1 text-fg-secondary leading-[1.55] rtl:text-right"
              >
                {desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="ARIA & semantics"
        description="We use native HTML where we can and ARIA where we must."
      >
        <ul className={LIST}>
          <li>
            <span dir="auto">
              Roles & states (<code className={CODE}>aria-expanded</code>,{" "}
              <code className={CODE}>aria-selected</code>,{" "}
              <code className={CODE}>aria-current</code>) are wired on every
              composite widget.
            </span>
          </li>
          <li>
            <span dir="auto">
              Live regions announce toasts, errors, and dynamic feedback —{" "}
              <code className={CODE}>aria-live=&quot;polite&quot;</code> by
              default, <code className={CODE}>assertive</code> for errors.
            </span>
          </li>
          <li>
            <span dir="auto">
              Modals and Drawers trap focus on open and restore it to the
              invoking element on close.
            </span>
          </li>
          <li>
            <span dir="auto">
              Form primitives wire <code className={CODE}>label</code> /{" "}
              <code className={CODE}>aria-describedby</code> /{" "}
              <code className={CODE}>aria-invalid</code> correctly so screen
              readers announce errors and hints.
            </span>
          </li>
        </ul>
      </Section>

      <Section
        title="Reduced motion"
        description="Every animation respects the user's OS-level preference."
      >
        <p dir="auto" className={PROSE}>
          Components query{" "}
          <code className={CODE}>(prefers-reduced-motion: reduce)</code> and
          short-circuit transitions to instant snap-to-final-state. Drawers
          don&rsquo;t slide, toasts don&rsquo;t bounce, accordions don&rsquo;t
          animate height. Behaviour is identical; only the motion is removed.
        </p>
      </Section>

      <Section
        title="Color & contrast"
        description="Tokens are picked to meet AA contrast in both light and dark modes."
      >
        <p dir="auto" className={PROSE}>
          Body text on background passes 4.5:1. Interactive text on filled
          accents passes 3:1. Focus rings use a 2px{" "}
          <code className={CODE}>accent</code> halo with a 2px offset for
          visibility on any surface.
        </p>
      </Section>

      <Section title="Testing" description="What we run on every release.">
        <ul className={LIST}>
          <li>
            <span dir="auto">
              Automated axe-core scans over every component fixture — each
              component in each of its states, not just the pages in this site.
            </span>
          </li>
          <li>
            <span dir="auto">
              A keyboard-reachability contract over every fixture, plus
              per-widget end-to-end focus tests (Dropdown, Drawer, Table, menu
              focus).
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Not</span> tested with a
              screen reader. No NVDA, JAWS or VoiceOver run has ever been done.
              axe is a static rule engine — it cannot tell you whether an
              announcement makes sense, only whether the markup permits one.
            </span>
          </li>
        </ul>
      </Section>
    </div>
  );
};

export default AccessibilityDemo;
