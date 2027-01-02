import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Section, CodeBlock } from "./components/index.js";

type Method = "npm" | "cdn";
const METHODS: readonly Method[] = ["npm", "cdn"];
const METHOD_LABEL: Record<Method, string> = {
  npm: "Install via NPM",
  cdn: "Include via CDN",
};
/** `?install=cdn` keeps the chosen tab across a reload and in a shared link. */
const METHOD_PARAM = "install";

/** Notes under a step: the same measure as the section descriptions above them. */
const NOTE = "text-[13px] mt-3 text-fg-tertiary max-w-2xl rtl:text-right";

const TabButton = ({
  method,
  active,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  method: Method;
  active: boolean;
  onSelect: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    role="tab"
    id={`install-tab-${method}`}
    aria-selected={active}
    aria-controls={`install-panel-${method}`}
    // Roving tabindex: Tab enters the list on the selected tab, arrows move.
    tabIndex={active ? 0 : -1}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className="relative px-4 py-2 pointer-coarse:min-h-11 text-[13px] font-medium transition-colors cursor-pointer focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg"
    style={{
      background: active ? "var(--text-primary)" : "transparent",
      color: active ? "var(--bg-base)" : "var(--text-secondary)",
      border: "0.5px solid var(--border-faint)",
    }}
  >
    {METHOD_LABEL[method]}
  </button>
);

const StepNumber = ({ n }: { n: number }) => (
  <span
    className="font-serif italic shrink-0 inline-block leading-none"
    style={{ color: "var(--accent)", fontSize: 22 }}
  >
    {String(n).padStart(2, "0")}
  </span>
);

const CDN_SNIPPET = `<script type="importmap">
  {
    "imports": {
      "react": "https://esm.sh/react@19",
      "react-dom": "https://esm.sh/react-dom@19",
      "react-dom/client": "https://esm.sh/react-dom@19/client",
      "react/jsx-runtime": "https://esm.sh/react@19/jsx-runtime",
      "clsx": "https://esm.sh/clsx@2",
      "tailwind-merge": "https://esm.sh/tailwind-merge@3"
    }
  }
</script>

<div id="root"></div>

<script type="module">
  import { createElement } from "react";
  import { createRoot } from "react-dom/client";
  import { Button } from "https://cdn.jsdelivr.net/npm/@chumlab/ui/dist/components/Button/index.js";

  createRoot(document.getElementById("root")).render(
    createElement(
      Button,
      {
        className: "px-4 py-2 rounded-cl-md bg-cl-accent text-cl-on-accent",
        onClick: () => console.log("Clicked!"),
      },
      "Click me",
    ),
  );
</script>`;

/**
 * The catalogue, grouped exactly as the Introduction page groups it and by
 * export name: all 30 entries, each once. Keep the two lists in step —
 * `assert-guide-claims` reads the Introduction's, which is JSX text, but not
 * this array.
 */
const CATALOGUE: { label: string; names: string }[] = [
  {
    label: "Forms",
    names:
      "Input, TextArea, Checkbox, RadioButton, Switch, Slider, Dropdown, SearchableDropdown, MultiSelectDropdown, MultiSelectSearchableDropdown, CascadingDropdown, OtpInput, DatePicker, TimePicker, InternationalPhoneInput",
  },
  { label: "Actions", names: "Button" },
  { label: "Overlays", names: "Modal, Drawer, Tooltip, Toast" },
  {
    label: "Data display",
    names: "Table, Pagination, Avatar, Breadcrumb, CountryFlag",
  },
  {
    label: "Layout & feedback",
    names: "Accordion, TabPanel, Stepper, ResizablePanel, Loader",
  },
];

const InlineCode = ({ children }: { children: React.ReactNode }) => (
  <code className="text-[13px]" style={{ color: "var(--accent)" }}>
    {children}
  </code>
);

const GettingStartedDemo = () => {
  const [params, setParams] = useSearchParams();
  const method: Method = params.get(METHOD_PARAM) === "cdn" ? "cdn" : "npm";
  const tabRefs = useRef<Partial<Record<Method, HTMLButtonElement | null>>>(
    {},
  );

  const select = (next: Method) => {
    setParams(
      (prev) => {
        const out = new URLSearchParams(prev);
        if (next === "npm") out.delete(METHOD_PARAM);
        else out.set(METHOD_PARAM, next);
        return out;
      },
      { replace: true },
    );
  };

  // Automatic activation: an arrow key moves focus and selects, as the
  // library's own TabPanel does. Left and right follow the visual order, so
  // they swap in a right-to-left page.
  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const at = METHODS.indexOf(method);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = at + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = at + (rtl ? 1 : -1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = METHODS.length - 1;
    if (next === null) return;
    e.preventDefault();
    const target = METHODS[(next + METHODS.length) % METHODS.length];
    select(target);
    tabRefs.current[target]?.focus();
  };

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
          Getting <span className="serif-accent">started.</span>
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Get started with @chumlab/ui by including it in your project using NPM
          or CDN: 30 production-ready, accessible React components whose styles
          ship precompiled, so Tailwind is optional.
        </p>
      </header>

      <Section
        title="Prerequisites"
        description="Make sure you have the following installed before getting started."
      >
        <div className="flex flex-wrap gap-3">
          {[
            { name: "Node.js", version: "18+" },
            { name: "React", version: "18 or 19" },
          ].map(({ name, version }) => (
            <div
              key={name}
              dir="auto"
              className="inline-flex items-center gap-2 px-3 py-2 text-[13px] bg-bg-elevated text-fg"
              style={{ border: "0.5px solid var(--border-faint)" }}
            >
              <span className="font-medium">{name}</span>
              <span className="text-fg-tertiary">{version}</span>
            </div>
          ))}
        </div>
        <p dir="auto" className={NOTE}>
          Tailwind CSS is not required. You only need Tailwind v4 if you take the{" "}
          <InlineCode>tokens.css</InlineCode> route in step 02 to generate the
          utilities in your own build.
        </p>
      </Section>

      <div>
        <div
          className="flex gap-0 mb-6"
          role="tablist"
          aria-label="Installation method"
        >
          {METHODS.map((m) => (
            <TabButton
              key={m}
              method={m}
              active={method === m}
              onSelect={() => select(m)}
              onKeyDown={onTabKeyDown}
              buttonRef={(el) => {
                tabRefs.current[m] = el;
              }}
            />
          ))}
        </div>

        <div
          className="space-y-10"
          role="tabpanel"
          id="install-panel-npm"
          aria-labelledby="install-tab-npm"
          hidden={method !== "npm"}
        >
          <Section
            title={
              <span className="inline-flex items-center gap-3">
                <StepNumber n={1} />
                Install the package
              </span>
            }
            description="Install @chumlab/ui as a dependency using your package manager."
          >
            <CodeBlock code="npm install @chumlab/ui" />
            <p dir="auto" className={NOTE}>
              Or use <InlineCode>yarn add @chumlab/ui</InlineCode> /{" "}
              <InlineCode>pnpm add @chumlab/ui</InlineCode>
            </p>
          </Section>

          <Section
            title={
              <span className="inline-flex items-center gap-3">
                <StepNumber n={2} />
                Import the stylesheet
              </span>
            }
            description="Required. Without this the components render structurally correct but completely unstyled."
          >
            <CodeBlock code={`import "@chumlab/ui/styles.css";`} />
            <p dir="auto" className={NOTE}>
              Import it once, at your app entry. It is precompiled — it carries
              the design tokens and the layout rules the components are built
              from, so they work with no Tailwind in your project. It contains
              no CSS reset, so your own page styling is untouched.
            </p>
            <p dir="auto" className={NOTE}>
              Already running Tailwind? Import{" "}
              <InlineCode>@chumlab/ui/tokens.css</InlineCode> instead and point
              Tailwind at the package so it generates the utilities alongside
              your own:
            </p>
            <div className="mt-3">
              <CodeBlock
                code={`@import "tailwindcss";\n@import "@chumlab/ui/tokens.css";\n\n@source "../node_modules/@chumlab/ui/dist";`}
              />
            </div>
            <p dir="auto" className={NOTE}>
              Import one or the other, not both. The{" "}
              <InlineCode>@source</InlineCode> path resolves relative to your
              CSS file.
            </p>
          </Section>

          <Section
            title={
              <span className="inline-flex items-center gap-3">
                <StepNumber n={3} />
                Import and use components
              </span>
            }
            description="Import any component from its subpath. Tree-shaking is automatic."
          >
            <CodeBlock
              code={`import { Button } from "@chumlab/ui/button";\nimport { Input } from "@chumlab/ui/input";\nimport { Modal } from "@chumlab/ui/modal";`}
            />
          </Section>
        </div>

        <div
          className="space-y-10"
          role="tabpanel"
          id="install-panel-cdn"
          aria-labelledby="install-tab-cdn"
          hidden={method !== "cdn"}
        >
          <Section
            title={
              <span className="inline-flex items-center gap-3">
                <StepNumber n={1} />
                Include the stylesheet
              </span>
            }
            description="Add the CSS file inside your <head> tag."
          >
            <CodeBlock
              code={`<link\n  href="https://cdn.jsdelivr.net/npm/@chumlab/ui/dist/styles.css"\n  rel="stylesheet"\n/>`}
            />
          </Section>

          <Section
            title={
              <span className="inline-flex items-center gap-3">
                <StepNumber n={2} />
                Include the JavaScript
              </span>
            }
            description="The build imports react by bare specifier, so the browser needs an import map to resolve it. This renders a styled button into the page."
          >
            <CodeBlock code={CDN_SNIPPET} />
            <p dir="auto" className={NOTE}>
              Each component has its own file under{" "}
              <InlineCode>dist/components/</InlineCode>: swap Button in the URL
              for the one you need. Avoid the root barrel,{" "}
              <InlineCode>dist/index.js</InlineCode>: it loads every component,
              and Table and DatePicker additionally need{" "}
              <InlineCode>@tanstack/react-table</InlineCode> and{" "}
              <InlineCode>date-fns</InlineCode> in the map.
            </p>
          </Section>

          {/* dir="auto" sits on the inner span, not the box: on the box it
              resolves the English copy to LTR and flips borderInlineStart to
              the left edge of an RTL page while rtl:text-right pushes the
              text to the right, away from the bar. */}
          <div
            className="p-4 text-[13px] leading-relaxed bg-bg-elevated text-fg max-w-2xl rtl:text-right"
            style={{ borderInlineStart: "2px solid var(--accent)" }}
          >
            <span dir="auto">
              <span
                className="font-medium me-2"
                style={{ color: "var(--accent)" }}
              >
                Note
              </span>
              The CDN method is best for prototyping. For production use,
              install via NPM to get tree-shaking, TypeScript types, and
              subpath imports.
            </span>
          </div>
        </div>
      </div>

      <Section
        title="Quick example"
        description="Copy this verbatim. Following the three steps above, it renders a styled button."
      >
        <CodeBlock
          code={`import "@chumlab/ui/styles.css";\nimport { Button } from "@chumlab/ui/button";\n\nexport default function App() {\n  return (\n    <Button\n      className="px-4 py-2 rounded-cl-md bg-cl-accent text-cl-on-accent"\n      onClick={() => console.log("Clicked!")}\n    >\n      Click me\n    </Button>\n  );\n}`}
        />
        <p dir="auto" className={NOTE}>
          The stylesheet carries the utilities the components themselves use —
          the <InlineCode>cl-</InlineCode> token scale plus their layout
          classes. It is not a general Tailwind build, so arbitrary utilities of
          your own still need Tailwind or your own CSS. Anything you pass via{" "}
          <InlineCode>className</InlineCode> wins over the component&apos;s
          defaults.
        </p>
      </Section>

      <Section
        title="What's included"
        description="All 30 components, each importable from its own subpath and tree-shakeable."
      >
        {/* Two columns, Forms across both: it holds half the catalogue, and
            in a three-column row it left its neighbours mostly empty. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CATALOGUE.map(({ label, names }, i) => (
            <div
              key={label}
              className={`p-4 bg-bg-elevated${i === 0 ? " sm:col-span-2" : ""}`}
              style={{ border: "0.5px solid var(--border-faint)" }}
            >
              <div
                dir="auto"
                className="text-[14px] font-medium text-fg mb-2 rtl:text-right"
              >
                {label}
              </div>
              <p
                dir="auto"
                className="text-[12.5px] leading-relaxed text-fg-tertiary break-words rtl:text-right"
              >
                {names}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export default GettingStartedDemo;
