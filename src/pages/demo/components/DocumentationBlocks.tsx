import type { FC } from "react";
import { Section } from "./Section.js";
import { Inline } from "./inlineMarkdown.js";

/**
 * Documentation cards rendered inside every demo (Controlled, Edge cases,
 * Do/Don't). All surfaces and text use brand tokens so they auto-theme
 * with the rest of the docs and read clean in both modes — the previous
 * `text-gray-600` body type rendered too washed out on the cream paper
 * surface in light mode.
 */
const cardClass = "rounded-2xl border border-border-faint bg-bg-elevated p-5";
const bodyClass = "text-sm leading-relaxed text-fg-secondary";
// The copy is English on every page, RTL included: `dir="auto"` / `<bdi>`
// keep its own direction, so a trailing period stays at the end, while each
// list keeps the page's direction for its bullets.
// The library's status tokens, not the marketing pair: `--success` is 3.30:1
// on the light card, `--cl-success` 5.02:1, and both are already gated by
// contrast.contract in each theme.
const eyebrowDoClass =
  "text-xs font-semibold uppercase tracking-wider mb-3 text-cl-success";
const eyebrowDontClass =
  "text-xs font-semibold uppercase tracking-wider mb-3 text-cl-error";

interface DocControlledPatternProps {
  /** Kept for API compatibility — tokens auto-theme so this is unused. */
  isDarkMode?: boolean;
  summary: string;
}

export const DocControlledPattern: FC<DocControlledPatternProps> = ({
  summary,
}) => (
  <Section title="Controlled vs uncontrolled">
    <div className={cardClass}>
      <p dir="auto" className={`${bodyClass} rtl:text-right`}>
        <Inline text={summary} />
      </p>
    </div>
  </Section>
);

interface DocEdgeCasesProps {
  isDarkMode?: boolean;
  items: string[];
}

export const DocEdgeCases: FC<DocEdgeCasesProps> = ({ items }) => (
  <Section
    title="Edge cases"
    description="Situations that need explicit handling in product code."
  >
    <div className={cardClass}>
      <ul className={`list-disc ps-5 space-y-2 ${bodyClass}`}>
        {items.map((item) => (
          <li key={item}>
            <bdi>
              <Inline text={item} />
            </bdi>
          </li>
        ))}
      </ul>
    </div>
  </Section>
);

interface DocDoDontProps {
  isDarkMode?: boolean;
  dos: string[];
  donts: string[];
}

export const DocDoDont: FC<DocDoDontProps> = ({ dos, donts }) => (
  <Section
    title="Do and don't"
    description="Practical guidance for production usage."
  >
    <div className={cardClass}>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <p className={eyebrowDoClass}>Do</p>
          <ul className={`list-disc ps-5 space-y-2 ${bodyClass}`}>
            {dos.map((t) => (
              <li key={t}>
                <bdi>
                  <Inline text={t} />
                </bdi>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={eyebrowDontClass}>Don&apos;t</p>
          <ul className={`list-disc ps-5 space-y-2 ${bodyClass}`}>
            {donts.map((t) => (
              <li key={t}>
                <bdi>
                  <Inline text={t} />
                </bdi>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </Section>
);
