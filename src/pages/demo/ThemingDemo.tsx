import { Section, CodeBlock } from "./components/index.js";

/** Inline code in the guides' prose. */
/** `whitespace-nowrap`: a token in prose never breaks at its hyphens ("--cl-" read as "-" then "-cl-"). */
const CODE = "font-mono text-[12px] text-accent whitespace-nowrap";

/**
 * Body copy. `dir="auto"` so an English sentence keeps its full stop and its
 * leading code run at the right ends when the demo direction is RTL.
 */
const NOTE = "mt-4 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right";

/**
 * Every token `@chumlab/ui/tokens.css` declares, in its order, with the purpose
 * its header gives. That file is what ships (also inside `styles.css`) and what
 * every component reads; the site's own `--bg-base` / `--accent` family lives in
 * `src/index.css` and does nothing for a consumer, which is what this table
 * used to list.
 */
const TOKEN_GROUPS: ReadonlyArray<{
  group: string;
  tokens: ReadonlyArray<readonly [name: string, purpose: string]>;
}> = [
  {
    group: "Surfaces",
    tokens: [
      ["--cl-bg", "The page ground; everything else sits on it."],
      ["--cl-bg-elevated", "A surface raised above the page (cards, frames)."],
      ["--cl-bg-hover", "A hovered surface's overlay, or a subtle resting surface set off its ground."],
      ["--cl-bg-panel", "A popup or panel surface: menus, dialogs, triggers."],
      ["--cl-bg-item-hover", "An overlay marking a hovered or highlighted item."],
      ["--cl-bg-skeleton", "A loading placeholder, an overlay on any surface."],
      ["--cl-bg-track", "The unfilled part of a range track."],
      ["--cl-bg-input", "The fill of a text field, a wash over its surface."],
      ["--cl-bg-recessed", "A surface set below the panel it sits in."],
    ],
  },
  {
    group: "Text",
    tokens: [
      ["--cl-text", "Content text, the primary step."],
      ["--cl-text-chrome", "Interface text: labels, headers, item and trigger text."],
      ["--cl-text-chrome-quiet", "Quieter interface text: hints, separators."],
      ["--cl-text-secondary", "Secondary content text."],
      ["--cl-text-tertiary", "Tertiary content text, still 4.5:1 or more."],
      ["--cl-text-disabled", "Disabled text; exempt from the contrast floors."],
    ],
  },
  {
    group: "Borders",
    tokens: [
      ["--cl-border", "A decorative border or divider."],
      ["--cl-border-strong", "A decorative border stronger than --cl-border."],
      ["--cl-border-input", "A field or selection control's resting boundary, 3:1 or more."],
      ["--cl-border-input-hover", "That boundary on hover."],
      ["--cl-border-input-focus", "That boundary when focused."],
    ],
  },
  {
    group: "Accent",
    tokens: [
      ["--cl-accent", "The accent: fills, links, indicators."],
      ["--cl-accent-hover", "The accent on hover, and accent text on accent tints."],
      ["--cl-accent-bg", "An accent tint marking a selected or active item."],
      ["--cl-accent-bg-hover", "That tint on hover."],
      ["--cl-accent-surface", "An accent-tinted container for --cl-text or --cl-accent-hover."],
      ["--cl-accent-halo", "A soft glow beside a focus border, never the only indicator."],
      ["--cl-on-accent", "Text and icons on an accent fill."],
      ["--cl-accent-fill", "An accent fill under a white mark (a switch's checked track)."],
    ],
  },
  {
    group: "Status",
    tokens: [
      ["--cl-success", "Success text, borders and fills."],
      ["--cl-success-bg", "A success tint behind --cl-text content."],
      ["--cl-warning", "Warning fills and borders, not text."],
      ["--cl-on-warning", "Text and icons on a warning fill, dark in both themes."],
      ["--cl-error", "Error text, borders and fills."],
      ["--cl-error-bg", "An error tint behind content."],
      ["--cl-on-error", "Text and icons on an error fill."],
    ],
  },
  {
    group: "Code, radius and shadow",
    tokens: [
      ["--cl-code-bg", "The ground of a code block."],
      ["--cl-code-text", "Text in a code block."],
      ["--cl-radius-sm", "The small corner radius."],
      ["--cl-radius-md", "The medium corner radius."],
      ["--cl-radius-lg", "The large corner radius."],
      ["--cl-shadow-sm", "A low elevation shadow."],
      ["--cl-shadow-md", "A raised elevation shadow."],
    ],
  },
];

/**
 * A purpose line, with any token it names kept whole and left to right: a
 * bare `--cl-border` in prose broke after `--cl-` and, under RTL, lost its
 * leading dashes to the far end.
 */
const Purpose = ({ text }: { text: string }) => (
  <>
    {text.split(/(--cl-[a-z-]*[a-z])/).map((part, i) =>
      i % 2 ? (
        <bdi key={i} dir="ltr" className="font-mono text-[12px] whitespace-nowrap">
          {part}
        </bdi>
      ) : (
        part
      ),
    )}
  </>
);

const TOKEN_COUNT = TOKEN_GROUPS.reduce((n, g) => n + g.tokens.length, 0);

const RULE = "0.5px solid var(--border-faint)";

const ThemingDemo = () => {
  return (
    <div className="space-y-12">
      <header>
        <div className="eyebrow mb-3">Guides</div>
        <div className="rule rule-t mb-8" />
        <h1
          dir="auto"
          className="font-sans font-medium text-fg mb-5 leading-[1.05] rtl:text-right"
          style={{
            fontSize: "clamp(36px, 6vw, 56px)",
            letterSpacing: "-0.03em",
          }}
        >
          Theming.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Chumlab UI reads {TOKEN_COUNT} CSS variables, all prefixed{" "}
          <code className={CODE}>--cl-</code>, for every surface, text, border,
          accent, radius and shadow. Override them once at the root and every
          component follows.
        </p>
      </header>

      <Section
        title="Getting the tokens"
        description="The tokens ship in the stylesheet. Import it once and every token below is available."
      >
        <CodeBlock code={`import "@chumlab/ui/styles.css";`} />
        <p dir="auto" className={NOTE}>
          Already running Tailwind? Import{" "}
          <code className={CODE}>@chumlab/ui/tokens.css</code> instead and let
          Tailwind generate the utilities. Import one or the other, never both.
        </p>
      </Section>

      <Section
        title="Light & dark out of the box"
        description="Set data-theme on <html> and the same tokens flip to their light values automatically."
      >
        <CodeBlock
          code={`<html data-theme="light">
  ...
</html>`}
        />
        <p dir="auto" className={NOTE}>
          Dark is the default, so{" "}
          <code className={CODE}>data-theme=&quot;dark&quot;</code> or no
          attribute at all gives you the dark values. A{" "}
          <code className={CODE}>class=&quot;dark&quot;</code> or{" "}
          <code className={CODE}>class=&quot;light&quot;</code> on{" "}
          <code className={CODE}>&lt;html&gt;</code> works too. The header in
          this site uses the global theme provider — clicking the sun/moon
          button writes the attribute and persists it to{" "}
          <code className={CODE}>localStorage</code>.
        </p>
      </Section>

      <Section
        title="Token reference"
        description="Every token the components read. Override any of them to retheme without touching component source."
      >
        {/* A token name never breaks (`--cl-border-` / `input` reads as two
            things and copies wrong). Below `sm` there is no room for two
            columns beside the longest name, so the purpose moves under the
            name, in the same cell; both copies switch by `display`, so a
            screen reader meets exactly one. */}
        <div className="overflow-hidden" style={{ border: RULE }}>
          <table className="w-full text-start [&_th]:text-start text-[13px]">
            <thead className="bg-bg-elevated">
              <tr>
                <th
                  className="px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-fg-tertiary"
                  style={{ borderBottom: RULE }}
                >
                  Token
                </th>
                <th
                  className="hidden sm:table-cell px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-fg-tertiary"
                  style={{ borderBottom: RULE }}
                >
                  Purpose
                </th>
              </tr>
            </thead>
            {TOKEN_GROUPS.map(({ group, tokens }) => (
              <tbody key={group}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={2}
                    className="px-4 pt-4 pb-1.5 eyebrow text-fg-tertiary font-normal"
                    style={{ borderBottom: RULE }}
                  >
                    {group}
                  </th>
                </tr>
                {tokens.map(([name, purpose]) => (
                  <tr key={name} style={{ borderBottom: RULE }}>
                    {/* An isolated LTR run: under dir="rtl" the bidi algorithm
                        moved the leading `--` to the end of every name. */}
                    <td className="px-4 py-2.5 align-top">
                      <bdi dir="ltr" className="font-mono text-accent whitespace-nowrap">
                        {name}
                      </bdi>
                      <span
                        dir="auto"
                        className="sm:hidden block mt-1 text-fg-secondary rtl:text-right"
                      >
                        <Purpose text={purpose} />
                      </span>
                    </td>
                    <td
                      dir="auto"
                      className="hidden sm:table-cell px-4 py-2.5 text-fg-secondary align-top rtl:text-right"
                    >
                      <Purpose text={purpose} />
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </Section>

      <Section
        title="Custom palettes"
        description="Theme to your brand by overriding the relevant tokens at the root."
      >
        <CodeBlock
          code={`/* app/globals.css */

:root,
:root[data-theme="dark"] {
  --cl-bg: #0b0d10;
  --cl-bg-elevated: #14171d;
  --cl-bg-panel: #14171d;
  --cl-accent: #22d3ee;
  --cl-accent-hover: #67e8f9;
  --cl-accent-fill: #0891b2;
  --cl-border-input-focus: #22d3ee;
}

:root[data-theme="light"] {
  --cl-bg: #fcfcfa;
  --cl-bg-elevated: #ffffff;
  --cl-bg-panel: #ffffff;
  --cl-accent: #0e7490;
  --cl-accent-hover: #155e75;
  --cl-accent-fill: #0e7490;
  --cl-border-input-focus: #0e7490;
}`}
        />
        <p dir="auto" className={NOTE}>
          Dark is declared on bare <code className={CODE}>:root</code> as well,
          so repeat that selector or your dark palette only applies once the
          attribute is set. An accent is a family, not one value: move{" "}
          <code className={CODE}>--cl-accent-hover</code>,{" "}
          <code className={CODE}>--cl-accent-fill</code> and the focus border
          with it, or hovers and checked switches stay the default blue.
        </p>
        <p dir="auto" className={NOTE}>
          The library declares its tokens inside the{" "}
          <code className={CODE}>chumlab.tokens</code> cascade layer, and any
          rule outside a layer beats every rule inside one. So your{" "}
          <code className={CODE}>:root</code> overrides win whichever
          stylesheet you import last.
        </p>
      </Section>
    </div>
  );
};

export default ThemingDemo;
