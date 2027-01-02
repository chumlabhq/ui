import { Fragment, type FC, type ReactNode } from "react";

/**
 * Inline markdown as the .ai.md files write it: `code` and **strong**.
 *
 * The generated docs carry the source's own markdown — 408 strings with
 * backticks and 44 with `**` across props, class keys, shapes, the
 * accessibility notes and the keyboard tables. Every one of them used to reach
 * the page through `{text}`, so a reader saw the asterisks and backticks
 * themselves and `aria-expanded` was indistinguishable from prose.
 *
 * Rendered here rather than stripped in the generator: the markers carry the
 * distinction between a prop name and a sentence, and dropping them to get
 * plain text would lose exactly what they are for. The generator cannot make
 * React emit a <code>, and turning 2469 description strings into segment
 * arrays would move a presentation concern into the data for no gain.
 */
const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`)/g;
const CODE = /(`[^`]+`)/g;

/** `code` spans in `text`; with `bold`, **strong** spans too, whose own text may hold code. */
function parts(text: string, bold: boolean): ReactNode[] {
  return text
    .split(bold ? TOKEN : CODE)
    .filter(Boolean)
    .map((part, i) => {
      if (bold && part.startsWith("**") && part.endsWith("**"))
        return (
          // `**\`role="img"\`**` is a code span made strong: the inner text
          // goes through the code pass, or its backticks showed literally.
          <strong key={i} className="font-medium text-fg">
            {parts(part.slice(2, -2), false)}
          </strong>
        );
      if (part.startsWith("`") && part.endsWith("`"))
        return (
          <code key={i} className="font-mono text-[0.92em] text-accent">
            {part.slice(1, -1)}
          </code>
        );
      return <Fragment key={i}>{part}</Fragment>;
    });
}

/**
 * Isolated in a `<bdi>`: the copy is English on every page, RTL included, and
 * un-isolated the bidi algorithm moved a sentence's final full stop to its
 * start ('.Root container'). The `<bdi>` keeps the sentence's own direction
 * while the block around it keeps the page's alignment and bullet side —
 * `dir="auto"` on an `<li>` would move the bullet.
 */
export const Inline: FC<{ text: string }> = ({ text }) => <bdi>{parts(text, true)}</bdi>;
