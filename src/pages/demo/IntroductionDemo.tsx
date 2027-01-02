import { Section } from "./components/index.js";

/**
 * Inline text link. Accent-as-text takes the hover stop, as the API tables do
 * (ADR 007), so it clears 4.5:1 on the card in both themes.
 */
const LINK =
  "text-cl-accent-hover underline underline-offset-2 hover:text-cl-text rounded-cl-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg-elevated";

const IntroductionDemo = () => {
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
          Introduction.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Chumlab UI is an open-source React component library for builders who
          care about craft. 30 accessible, themeable primitives shipped with
          TypeScript types, full keyboard support, and zero vendor lock-in. MIT
          licensed, free forever.
        </p>
      </header>

      <Section
        title="What's inside"
        description="A growing catalog of composable primitives — not a kitchen sink."
      >
        <ul
          dir="auto"
          className="space-y-3 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          <li>
            <span className="text-fg font-medium">Forms</span> — Input,
            TextArea, Checkbox, RadioButton, Switch, Slider, Dropdown,
            SearchableDropdown, MultiSelectDropdown,
            MultiSelectSearchableDropdown, CascadingDropdown, OtpInput,
            DatePicker, TimePicker, InternationalPhoneInput.
          </li>
          <li>
            <span className="text-fg font-medium">Actions</span> — Button.
          </li>
          <li>
            <span className="text-fg font-medium">Overlays</span> — Modal,
            Drawer, Tooltip, Toast.
          </li>
          <li>
            <span className="text-fg font-medium">Data display</span> — Table
            (sorting + pagination + selection), Pagination, Avatar, Breadcrumb,
            CountryFlag.
          </li>
          <li>
            <span className="text-fg font-medium">Layout & feedback</span> —
            Accordion, TabPanel, Stepper, ResizablePanel, Loader.
          </li>
        </ul>
      </Section>

      <Section
        title="Design principles"
        description="The non-negotiables we apply to every primitive."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          {[
            {
              title: "Accessibility built in",
              body: (
                <>
                  Built to a WCAG 2.2 AA target, with every criterion&apos;s
                  status in{" "}
                  <a
                    href="https://github.com/chumlabhq/ui/blob/main/ACCESSIBILITY.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK}
                    data-track-event="external_link_click"
                    data-track-location="docs_introduction"
                    data-track-target="accessibility_md"
                    data-track-url="https://github.com/chumlabhq/ui/blob/main/ACCESSIBILITY.md"
                  >
                    ACCESSIBILITY.md
                  </a>
                  . Keyboard navigation, focus management, ARIA, and reduced
                  motion are not bolt-ons.
                </>
              ),
            },
            {
              title: "Themeable to the bone",
              body: "Override anything with className. Theme via CSS variables. Use unstyled variants when you want full control.",
            },
            {
              title: "Production-ready, day one",
              body: "Controlled and uncontrolled modes. SSR-safe. Strict TypeScript. Battle-tested edge cases.",
            },
            {
              title: "Built for speed",
              body: "Zero runtime CSS-in-JS. Tailwind v4 under the hood. Every component is its own subpath entry, so your bundle carries only the components you import.",
            },
          ].map((p) => (
            <div
              key={p.title}
              className="p-5 bg-bg-elevated"
              style={{ border: "0.5px solid var(--border-faint)" }}
            >
              <div
                dir="auto"
                className="text-[14px] font-medium text-fg mb-1.5 rtl:text-right"
              >
                {p.title}
              </div>
              <p
                dir="auto"
                className="text-[13px] text-fg-secondary leading-[1.55] rtl:text-right"
              >
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Who it's for"
        description="If any of these sound like you, Chumlab UI was built with you in mind."
      >
        <ul className="space-y-2 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl list-disc ps-5 marker:text-accent rtl:text-right">
          {/* `dir="auto"` on a span, not the <li>: an item resolved to
              left-to-right would move its marker outside the list's padding. */}
          <li>
            <span dir="auto">
              Engineers who want a working component library without
              re-inventing accessibility every project.
            </span>
          </li>
          <li>
            <span dir="auto">
              Founders shipping product features instead of plumbing — drop it
              in, move on.
            </span>
          </li>
          <li>
            <span dir="auto">
              Designers handing off to dev with a system whose CSS variables map
              cleanly to Figma tokens.
            </span>
          </li>
          <li>
            <span dir="auto">
              Teams adopting AI-assisted development who need primitives that
              are easy for an LLM to reason about.
            </span>
          </li>
        </ul>
      </Section>
    </div>
  );
};

export default IntroductionDemo;
