import { useLocation } from "react-router-dom";
import { Inline } from "./inlineMarkdown.js";
import { cn } from "../../../utils/cn.js";
import { DEMO_SNIPPETS } from "../generated/demoSnippets.js";
import { DemoSnippetBlock } from "./DemoSnippetBlock.js";
import { preClass, scrollableCode } from "./codeBlock.js";
import { useEdgeFade } from "./useEdgeFade.js";

/**
 * Which component page we are on, from the route.
 *
 * Read here rather than threaded through every `<Section>` because the demo
 * pages are hand-written and there are thirty-seven of them: a prop would mean
 * touching all of them to add one affordance, and forgetting one would put the
 * page back to having a copy button on some demos and not others.
 */
const BY_SLUG = new Map(
  Object.keys(DEMO_SNIPPETS).map((name) => [
    name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
    name,
  ]),
);

interface SectionProps {
  title: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  /** Kept for API compatibility; deep-space tokens follow the parent .demo-light scope. */
  isDarkMode?: boolean;
  /**
   * Why this section deliberately has no Show code. Read by
   * `build-demo-snippets.mjs`, which records it in the skipped list in place of
   * a generic reason; nothing renders it.
   */
  codeless?: string;
  /**
   * The section's anchor. Defaults to the title as a slug ("Setup" is
   * `#setup`); pass one where that slug would repeat on the page.
   */
  id?: string;
}

/** "Do and don't" -> "do-and-don-t". */
const sectionSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Section heading inside a demo page. Spec: 20-22 px font-medium, NOT a
 * clamp() — these are docs sub-headings, not marketing display type.
 * 12 px top margin between sections so each section reads as its own block.
 */
export const Section: React.FC<SectionProps> = ({
  title,
  description,
  children,
  id,
}) => {
  const { pathname } = useLocation();
  const component = BY_SLUG.get(pathname.replace(/^\//, ""));
  const heading = typeof title === "string" ? title : null;
  // Every titled section is deep-linkable. The root's scroll-padding-top
  // already clears the fixed header, so no scroll-margin of its own.
  const anchor = id ?? (heading ? sectionSlug(heading) : undefined);

  return (
    <section id={anchor} className="space-y-4 mt-12 first:mt-0">
      <div className="mb-2">
        <h2 dir="auto" className="font-sans font-medium text-cl-text text-[20px] sm:text-[22px] leading-[1.25] tracking-[-0.02em] rtl:text-right">
          {title}
        </h2>
        {description && (
          <p dir="auto" className="font-sans text-[14px] text-cl-text-secondary leading-[1.6] mt-2 max-w-[680px] rtl:text-right">
            <Inline text={description} />
          </p>
        )}
      </div>
      {children}
      {component && heading && <DemoSnippetBlock component={component} title={heading} />}
    </section>
  );
};

interface DocsHeroProps {
  /** Main heading word(s). For component pages, just the component name. */
  title: string;
  /**
   * Optional second word rendered in the serif-italic accent style. Used by
   * narrative pages like "Getting *started.*". Component pages typically
   * pass just `title` and skip this.
   */
  accent?: string;
  /** Subtitle paragraph below the heading. */
  description: string;
  /** Optional import statement rendered as a code block under the subtitle. */
  code?: string;
}

/**
 * Hero block for every component page: large display heading + subtitle +
 * optional import code, so every component page reads as one family. No
 * eyebrow — the sidebar already says which section the page is in.
 */
export const DocsHero: React.FC<DocsHeroProps> = ({
  title,
  accent,
  description,
  code,
}) => (
  <header className="mb-12">
    <h1
      className="font-sans font-medium text-fg mb-5 leading-[1.05]"
      style={{
        fontSize: "clamp(36px, 6vw, 56px)",
        letterSpacing: "-0.03em",
      }}
    >
      {title}
      {accent && (
        <>
          {" "}
          <span className="serif-accent">{accent}</span>
        </>
      )}
    </h1>
    <p dir="auto" className="text-[15px] sm:text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right">
      {description}
    </p>
    {code && (
      <div className="mt-8">
        {/* Scrolls like every other code block on the page rather than
            wrapping: break-all split tokens mid-word ("@chuml|ab/ui"). */}
        <pre className={preClass} {...scrollableCode}>
          <code>{code}</code>
        </pre>
      </div>
    )}
  </header>
);

interface CodeBlockProps {
  code: string;
  isDarkMode?: boolean;
}

/**
 * Compatibility alias — a thin wrapper that renders the spec-compliant
 * CodeFenced primitive (header + copy button). Existing demo imports of
 * `<CodeBlock>` keep working.
 */
import { CodeFenced } from "./primitives.js";
export const CodeBlock: React.FC<CodeBlockProps> = ({ code }) => (
  <CodeFenced code={code} />
);

interface DemoWrapperProps {
  children: React.ReactNode;
  isDarkMode?: boolean;
  className?: string;
  layout?: "flex-row" | "flex-col" | "block" | "inline";
}

export const DemoWrapper: React.FC<DemoWrapperProps> = ({
  children,
  className = "",
  layout = "flex-row",
}) => {
  const layoutClasses =
    layout === "flex-row"
      ? // Wrap only as a row. A wrapping column is a multi-line flex container,
        // so each line is as wide as its widest item: one wide child (a table)
        // widened every sibling past the card's clipped edge on phones.
        "flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-start gap-4"
      : layout === "flex-col"
        ? "flex flex-col gap-4"
        : layout === "inline"
          ? "flex flex-row flex-wrap items-center gap-4"
          : "";

  return (
    <div
      className={cn(
        "relative rounded-cl-lg border border-cl-border bg-cl-bg-elevated overflow-hidden",
        className,
      )}
    >
      <div className={`p-4 sm:p-5 ${layoutClasses}`}>{children}</div>
    </div>
  );
};

interface DemoLabelProps {
  children: React.ReactNode;
  isDarkMode?: boolean;
  /** For a field the caption names, by `aria-labelledby`. The snippet keeps it as a `<p id>`. */
  id?: string;
}

/** The caption is English on every page: isolated, so an RTL page keeps a closing `)` at its end. */
export const DemoLabel: React.FC<DemoLabelProps> = ({ children, id }) => (
  <p id={id} className="eyebrow text-fg-tertiary mb-3">
    <bdi>{children}</bdi>
  </p>
);

interface ComponentHeaderProps {
  title: string;
  description?: string;
  isDarkMode?: boolean;
}

export const ComponentHeader: React.FC<ComponentHeaderProps> = ({
  title,
  description,
}) => (
  <div className="mb-10 pb-6 rule rule-b">
    <h1
      className="font-sans font-medium text-fg mb-3 leading-[1.05]"
      style={{
        fontSize: "clamp(36px, 5vw, 48px)",
        letterSpacing: "-0.03em",
      }}
    >
      {title}
    </h1>
    {description && (
      <p dir="auto" className="text-[15px] text-fg-secondary leading-[1.55] max-w-2xl rtl:text-right">
        {description}
      </p>
    )}
  </div>
);

/** `type` with a break opportunity after each `|`, `,`, `<`, `(` and `&`. */
function typeWithBreaks(type: string): React.ReactNode {
  const pieces = type.split(/(?<=[|,<(&])/);
  if (pieces.length === 1) return type;
  return pieces.map((piece, i) => (
    <span key={i}>
      {piece}
      {i < pieces.length - 1 && <wbr />}
    </span>
  ));
}

interface PropRowProps {
  name: string;
  type: string;
  defaultVal?: string;
  description?: string;
  isDarkMode?: boolean;
}

export const PropRow: React.FC<PropRowProps> = ({
  name,
  type,
  defaultVal,
  description,
}) => (
  <tr className="rule rule-t">
    {/* Code cells are isolated LTR runs: in an RTL page a bare `"sm" | "md"` or
        `(value) => void` is reordered by the bidi algorithm, and the quotes and
        parentheses land at the wrong ends. `<bdi>` keeps the cell's own
        alignment while the code inside reads left to right. */}
    <td
      className="px-4 py-2 font-mono text-[13px] whitespace-nowrap align-top"
      // ADR 007's step: accent-as-text deepens one stop rather than sitting at
      // the resting accent. 8.91:1 dark and 6.70:1 light on the card, against
      // 7.02 and 5.17 for `--accent` itself at 13px.
      style={{ color: "var(--cl-accent-hover)" }}
    >
      <bdi dir="ltr">{name}</bdi>
    </td>
    {/* A type wraps at its own seams (after `|`, `,`, `<`, `(`) first, and
        mid-name only when one name is wider than the column
        (overflow-wrap:anywhere, which unlike break-word also lowers the auto
        table's minimum): an unbreakable signature held the column at its
        longest and pushed the table to 735px at 768. From md only: below it
        the table scrolls at its 600px minimum anyway, and anywhere let the
        description's 240px squeeze the type to "ReactNod|e". A one-token
        default (`var(--cl-bg)`) never breaks; a sentence default wraps at
        its spaces. */}
    <td className="px-4 py-2 font-mono text-xs break-words md:[overflow-wrap:anywhere] align-top text-fg-secondary">
      <bdi dir="ltr">{typeWithBreaks(type)}</bdi>
    </td>
    <td className="px-4 py-2 font-mono text-xs break-words align-top text-fg-tertiary">
      {defaultVal === undefined ? (
        "-"
      ) : (
        <bdi dir="ltr" className={/\s/.test(defaultVal) ? undefined : "whitespace-nowrap"}>
          {defaultVal}
        </bdi>
      )}
    </td>
    <td dir="auto" className="px-4 py-2 text-[13px] break-words align-top text-fg-secondary rtl:text-right">
      {description ? <Inline text={description} /> : "-"}
    </td>
  </tr>
);

interface TableScrollerProps {
  /** Names the region for a screen reader: "Button props", "Data attributes". */
  label: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * The horizontal scroller every docs table sits in. While it overflows it is
 * a tab stop (a keyboard reader can scroll it) and the edge hiding columns
 * fades, so a table cut off at 768px says it scrolls.
 */
export const TableScroller: React.FC<TableScrollerProps> = ({ label, className, children }) => {
  const { ref, fade, overflows } = useEdgeFade<HTMLDivElement>();
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={overflows ? 0 : undefined}
      data-fade={fade}
      className={cn(
        "edge-fade code-scroll overflow-x-auto w-full min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cl-accent",
        className,
      )}
    >
      {children}
    </div>
  );
};

interface PropsTableProps {
  children: React.ReactNode;
  isDarkMode?: boolean;
  /** The scroll region's name. */
  label?: string;
}

export const PropsTable: React.FC<PropsTableProps> = ({ children, label = "Props" }) => (
  <TableScroller label={label} className="-mx-4 px-4 sm:mx-0 sm:px-0">
    {/* Auto layout, not fixed: a prop name never breaks (`onValue|Change`
        read as two words), so its column grows to the longest name and the
        description takes what is left. The percentages are the widths it
        settles at when every name fits; past that the wrapper scrolls. The
        description keeps the 240px it had at the table's 600px minimum, so on
        a phone it is the table that widens, not the prose that narrows. */}
    <table className="w-full table-auto text-start [&_th]:text-start min-w-[600px]">
      <colgroup>
        <col className="w-[22%]" />
        <col className="w-[25%]" />
        <col className="w-[13%]" />
        <col className="w-[40%]" />
      </colgroup>
      <thead>
        <tr className="text-fg-tertiary rule rule-b">
          <th className="px-4 py-2 eyebrow">Prop</th>
          <th className="px-4 py-2 eyebrow">Type</th>
          <th className="px-4 py-2 eyebrow">Default</th>
          <th className="px-4 py-2 eyebrow min-w-[240px]">Description</th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </TableScroller>
);
