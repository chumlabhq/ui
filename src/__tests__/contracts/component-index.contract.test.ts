/**
 * `ai/component-index.json` lists each component's real states.
 *
 * It listed `["idle"]` for all thirty from the day it was written (W1,
 * 2026-11-05): nothing generated the field and nothing compared it with the
 * code. The states are now written by `scripts/build-component-index.mjs`
 * from `statesOf` (the same source reading `state-docs.contract` holds against
 * the `.ai.md`), and this fails, by component, when the file and the source
 * disagree, so a hand edit or a new attribute left unwritten is named here.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { statesOf, type Read } from "../../test/emittedAttributes.js";

type Entry = { name: string; states: string[] };

const indexEntries = (text = readFileSync(resolve(process.cwd(), "ai/component-index.json"), "utf8")): Entry[] =>
  (JSON.parse(text) as { components: Entry[] }).components;

const disagreements = (entries: Entry[], read?: Read) =>
  entries
    .map((e) => ({ name: e.name, index: e.states, source: statesOf(e.name, read) }))
    .filter((r) => JSON.stringify(r.index) !== JSON.stringify(r.source))
    .map((r) => `${r.name}: index ${JSON.stringify(r.index)}, source ${JSON.stringify(r.source)}`);

describe("component index states", () => {
  const entries = indexEntries();

  it("lists every component's states as its source emits them", () => {
    const total = entries.reduce((n, e) => n + e.states.length, 0);
    const bad = disagreements(entries);
    console.log(`COMPONENT_INDEX components ${entries.length}, states ${total}, disagreeing ${bad.length}`);
    expect(bad, "run node scripts/build-component-index.mjs").toEqual([]);
  });

  it("no two components share a placeholder: thirty identical lists are a field nobody wrote", () => {
    const distinct = new Set(entries.map((e) => JSON.stringify(e.states)));
    expect(distinct.size).toBeGreaterThan(entries.length / 2);
  });

  it("self-check: names the HEAD shape, every component [\"idle\"], and an attribute planted in a component", () => {
    const idle = entries.map((e) => ({ ...e, states: ["idle"] }));
    expect(disagreements(idle)).toHaveLength(entries.length);

    const source = resolve(process.cwd(), "src/components/Switch/Switch.tsx");
    const planted: Read = (file) =>
      file === source ? readFileSync(file, "utf8").replace("data-checked=", "data-planted-state data-checked=") : readFileSync(file, "utf8");
    const bad = disagreements(entries.filter((e) => e.name === "Switch"), planted);
    expect(bad).toHaveLength(1);
    expect(bad[0]).toContain("planted-state");
  });
});
