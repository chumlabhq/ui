/**
 * A demo field holds what such a field holds, not a note about its own state.
 *
 * N1 (run of 2026-10-21) renamed 257 demo fields named for their variant, and
 * where a field had no real value it invented one; the eye pass found the
 * same habit in the values themselves. A field labelled "Username" showing
 * "Cannot edit", an "Account ID" reading "Read-only value", a radio named
 * "Disabled option": a reader learns nothing about the component from them,
 * and a screen reader announces the note as if it were the data. The section
 * around the field already says what state it is in: its title and
 * description are where state words belong, and this check never reads them.
 *
 * Read: every string-literal `value`, `defaultValue`, `placeholder`, `label`
 * and `aria-label` on a JSX element in `src/pages/demo/*Demo.tsx`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const DIR = "src/pages/demo";
const PAGES = readdirSync(DIR).filter((f) => f.endsWith("Demo.tsx"));

/** A state, where the field should hold data: "Cannot edit", "Disabled option". */
const STATE_WORD = /\b(cannot edit|can't edit|not editable|read-?only|disabled|enabled|locked|this (content|field|text|is a))\b/i;
/** A prop by its own name: "lockScroll enabled". Case-sensitive: camelCase is the tell. */
const PROP_NAME = /\b[a-z]+[A-Z][A-Za-z]*\b/;
/**
 * The variant being shown, in what a field displays as its content — a
 * placeholder or a value, not an option label (Toast's "Default (500ms)" is a
 * real choice): "Default (scrollable)", "Forced bottom + scroll locked",
 * "Custom nav". Run I replaced 32 such placeholders.
 */
const VARIANT = /^Default \(|\b(forced|scrollable|outside days|custom (nav|icons?|empty|portal|search))\b/i;
const isNote = (prop: string, text: string) =>
  STATE_WORD.test(text) || PROP_NAME.test(text) || ((prop === "placeholder" || prop === "value" || prop === "defaultValue") && VARIANT.test(text));

const FIELD_PROP = /\s(value|defaultValue|placeholder|label|aria-label)="([^"]*)"/g;

const offenders = (): string[] => {
  const out: string[] = [];
  for (const page of PAGES) {
    const lines = readFileSync(`${DIR}/${page}`, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const m of line.matchAll(FIELD_PROP)) {
        if (isNote(m[1], m[2])) out.push(`${page}:${i + 1} ${m[1]}="${m[2]}"`);
      }
    });
  }
  return out;
};

describe("demo field content", () => {

  it("no demo field holds a note about its own state", () => {
    const bad = offenders();
    console.log(`DEMO_FIELD_CONTENT pages ${PAGES.length}, state notes ${bad.length}`);
    for (const b of bad) console.log(`DEMO_FIELD_CONTENT ${b}`);
    expect(bad).toEqual([]);
    // Control, folded in.
    // 29 component pages plus the styling pages: a glob that matched nothing
    // would pass the check below on no input.
    expect(PAGES.length).toBeGreaterThanOrEqual(29);
  });
});
