/**
 * Shared by every code block on a component page. No ligatures: the mono font
 * joined `=>` and `!==` into single glyphs a reader cannot type back. The
 * focus ring is inset, inside the block's own border.
 */
export const preClass =
  "rounded-cl-lg border border-cl-border bg-cl-code-bg text-cl-code-text font-mono text-[12px] leading-[1.65] px-4 py-3 overflow-x-auto code-scroll [font-variant-ligatures:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent";

/**
 * A block that scrolls has to be reachable by keyboard, or the only way to read
 * the right-hand side of a long line is a mouse. axe reports it as
 * `scrollable-region-focusable`; `tabIndex={0}` is the whole fix.
 *
 * `dir="ltr"` because code reads left to right whatever the page does: under
 * an RTL root a `<pre>` inherits `rtl`, right-aligns every line and the bidi
 * algorithm moves trailing `;` `)` `}` to the start of it.
 */
export const scrollableCode = { tabIndex: 0, dir: "ltr" } as const;
