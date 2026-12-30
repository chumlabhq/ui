/** @jsxImportSource react */
/**
 * S5: the documented default is the runtime default.
 *
 * A prop's `default` in `<Name>.schema.json` is what the All Props table in
 * `<NAME>.ai.md` prints (generated from the schema), what the site shows, and
 * what `llms-full.txt` tells the code generator. Nothing held it against the
 * component: W1 (2026-11-05) found three wrong by reading, Tooltip's `zIndex`
 * (documented 9999, runtime 11000), TimePicker's `reduceMotion` (`false`
 * against `"auto"`) and Button's `loaderSize` (16 against 12 / 16 / 20 by
 * size).
 *
 * How each default is measured: every fixture of the component that renders
 * from props (a `render` fixture ignores them) is rendered three ways, under
 * both reduced-motion answers, and the whole document compared after its act:
 *   omitted    the fixture as written, without the prop;
 *   set        the same, with the prop at its documented default;
 *   other      the same, with the prop at a different value.
 * `omitted` and `set` differing in any fixture is a wrong default, named with
 * the fixture. `other` differing from `omitted` somewhere is what makes the
 * check mean something: a default whose prop changes nothing any fixture can
 * show is not checked by rendering, and is counted apart with the reason,
 * never counted as checked.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { ReactElement, ReactNode } from "react";
import { act } from "@testing-library/react";

import { COMPONENTS, type ComponentUnderContract } from "./registry.js";
import { fixturesFor, type Fixture } from "../fixtures/index.js";
import { fixtureSession } from "../fixtures/_act.contract.js";
import { setReducedMotion } from "../../test/matchMedia.js";

type SchemaProp = { default?: unknown; enum?: unknown[]; type?: string | string[]; "x-defaultUnverifiable"?: string };
type Schema = { properties?: Record<string, SchemaProp>; oneOf?: { title?: string; properties?: Record<string, SchemaProp> }[]; subComponents?: Record<string, { properties?: Record<string, SchemaProp> }> };

/** W1's count of top-level `default` keys across the 30 public schemas (PROPOSAL.md §1). */
const W1_FLOOR = 490;

/**
 * The schema props of one registry entry, by the component's display name:
 * the top level for the main export; a `oneOf` branch titled with the name
 * (`Loader` is `CircularLoader`, `RadioButton` is `RadioGroup`); or a
 * `subComponents` entry. Untitled branches (Accordion's single and multiple)
 * share their props and are merged.
 */
const schemaFor = (c: ComponentUnderContract): Record<string, SchemaProp> => {
  const base = c.name.split("/")[0];
  const path = `src/components/${base}/${base}.schema.json`;
  if (!existsSync(path)) return {};
  const schema = JSON.parse(readFileSync(path, "utf8")) as Schema & { title?: string; oneOf?: { title?: string; properties?: Record<string, SchemaProp> }[] };
  const display = (c.Component as { displayName?: string }).displayName ?? base;
  const titled = (schema.oneOf ?? []).find((b) => b.title === display);
  if (titled) return { ...(schema.properties ?? {}), ...(titled.properties ?? {}) };
  if (c.name.includes("/") || display !== base) {
    const sub = schema.subComponents?.[display];
    if (sub) return sub.properties ?? {};
    if (c.name.includes("/")) return {};
  }
  const props: Record<string, SchemaProp> = { ...(schema.properties ?? {}) };
  for (const branch of schema.oneOf ?? []) if (!branch.title) Object.assign(props, branch.properties ?? {});
  return props;
};

/** Values for props whose default no generic rule can vary: a date-fns pattern rejects a suffix. */
const OTHER: Record<string, unknown> = {
  "DatePicker.dateFormat": "yyyy-MM-dd",
};

/** A value other than the default, of the same kind, or null when none can be invented. */
export const otherValue = (prop: SchemaProp): { value: unknown } | null => {
  const d = prop.default;
  if (typeof d === "boolean") return { value: !d };
  if (typeof d === "number") return { value: d === 0 ? 3 : d * 2 + 1 };
  if (prop.enum && prop.enum.length > 1) return { value: prop.enum.find((v) => v !== d) };
  if (typeof d === "string") return { value: d === "" ? "x-other" : `${d}-other` };
  return null;
};

/**
 * React's `useId` values count up across renders, and a few components stamp
 * a counter of their own; both are renamed in order of appearance so two
 * renders of the same tree compare equal.
 */
const normalise = (html: string) => {
  const ids = new Map<string, string>();
  return html.replace(/(_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:)/g, (m) => {
    if (!ids.has(m)) ids.set(m, `ID${ids.size}`);
    return ids.get(m)!;
  });
};

const renderHtml = async (
  c: ComponentUnderContract,
  fixture: Fixture,
  extra: Record<string, unknown> | null,
  omit: string,
  settleMs = 0,
) => {
  const session = fixtureSession();
  const props: Record<string, unknown> = { ...c.props, ...(fixture.props as Record<string, unknown>) };
  delete props[omit];
  if (extra) Object.assign(props, extra);
  const Component = c.Component;
  const element = <Component {...props}>{fixture.children as ReactNode}</Component>;
  const wrapped = fixture.wrap ? fixture.wrap(element) : c.wrap ? c.wrap(element) : element;
  const { container } = session.render(wrapped as ReactElement);
  await session.act(fixture, container);
  if (settleMs) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, settleMs));
    });
  }
  const html = normalise(document.body.innerHTML);
  session.unmount();
  return html;
};

type Verdict =
  | { kind: "matches"; fixture: string }
  | { kind: "differs"; fixture: string; motion: boolean }
  | { kind: "unobservable"; reason: string };

/**
 * The fixture as written, rendered twice. A fixture whose two renders differ
 * (Drawer's `open` catches its panel's pointer-events mid-transition) cannot
 * tell a prop's effect from its own noise, so it is left out and counted; it
 * is never read as a match. Cached per fixture and motion answer: the prop is
 * absent from every fixture measured, so the baseline does not depend on it.
 */
const baselines = new Map<string, string | null>();
const baseline = async (c: ComponentUnderContract, f: Fixture, motion: boolean) => {
  const key = `${c.name}|${f.name}|${motion}`;
  if (!baselines.has(key)) {
    setReducedMotion(motion);
    const a = await renderHtml(c, f, null, "");
    const b = await renderHtml(c, f, null, "");
    baselines.set(key, a === b ? a : null);
  }
  return baselines.get(key)!;
};

/** A prop whose effect can depend on the reduced-motion answer by its name. */
const MOTION_PROP = /motion|animat|duration|transition|easing/i;

export async function measureDefault(c: ComponentUnderContract, prop: string, schema: SchemaProp): Promise<Verdict> {
  const fixtures = fixturesFor(c.name).filter(
    (f) => !f.render && !(prop in (f.props as object)) && !(prop in c.props),
  );
  const otherOverride = OTHER[`${c.name}.${prop}`];
  const other = otherOverride !== undefined ? { value: otherOverride } : otherValue(schema);
  let observedIn: string | null = null;
  let stable = 0;
  if (fixtures.length === 0) return { kind: "unobservable", reason: "every fixture sets it or renders on its own" };
  try {
    for (const motion of [false, true]) {
      for (const f of fixtures) {
        const omitted = await baseline(c, f, motion);
        if (omitted === null) continue;
        // The reduced-motion pass reads a fixture only where the answer can
        // matter: the fixture renders differently under it, or the prop is a
        // motion prop by name (a default of "auto" documented as false would
        // otherwise go unseen, as TimePicker's did).
        if (motion && !MOTION_PROP.test(prop) && omitted === (await baseline(c, f, false))) continue;
        setReducedMotion(motion);
        stable += 1;
        const set = await renderHtml(c, f, { [prop]: schema.default }, prop);
        if (set !== omitted) {
          // Confirmed, or noise. Three renders each way: a difference counts
          // only when no render with the prop equals any render without it.
          // CascadingDropdown's submenu fixtures catch the menu at opacity 0
          // mid-positioning in one render in three, which two samples each
          // read as a wrong default.
          // Each confirming render also waits 50 ms after the act, past the
          // frame a surface spends unpositioned at opacity 0.
          const withProp = new Set<string>();
          const without = new Set<string>();
          for (let i = 0; i < 3; i += 1) {
            withProp.add(await renderHtml(c, f, { [prop]: schema.default }, prop, 50));
            without.add(await renderHtml(c, f, null, prop, 50));
          }
          if (![...withProp].some((h) => without.has(h))) return { kind: "differs", fixture: f.name, motion };
          stable -= 1;
          continue;
        }
        if (!observedIn && other) {
          try {
            // Observed only when the other value renders the same twice and
            // unlike the fixture, so noise cannot count as an effect.
            const changed = await renderHtml(c, f, { [prop]: other.value }, prop);
            if (changed !== omitted) {
              const changedAgain = await renderHtml(c, f, { [prop]: other.value }, prop);
              const omittedAgain = await renderHtml(c, f, null, prop);
              if (changedAgain === changed && omittedAgain === omitted) observedIn = f.name;
            }
          } catch {
            // The other value is one the component refuses; it proves nothing.
          }
        }
      }
    }
  } finally {
    setReducedMotion(false);
  }
  if (observedIn) return { kind: "matches", fixture: observedIn };
  if (stable === 0) return { kind: "unobservable", reason: "no fixture without the prop renders the same twice" };
  return {
    kind: "unobservable",
    reason: other ? "no fixture renders differently at another value" : "no other value of its kind to set",
  };
}

const ROWS = COMPONENTS.flatMap((c) =>
  Object.entries(schemaFor(c))
    .filter(([, p]) => "default" in p)
    .map(([prop, p]) => ({ c, prop, p })),
);

/**
 * The `.ai.md` side. Each All Props table is generated from the schema
 * (`generate-ai-md-props.mjs`), and nothing ran that generator's output back
 * against the schema: an edited table, or a schema changed without
 * regenerating, would tell `llms-full.txt` a different default from the one
 * measured above. Every row's Default cell must be the schema's `default`.
 */
export const tableDisagreements = (): string[] => {
  const out: string[] = [];
  for (const c of COMPONENTS.filter((x) => !x.name.includes("/"))) {
    const base = c.name;
    const dir = `src/components/${base}`;
    const doc = readdirSync(dir).find((f) => f.endsWith(".ai.md"));
    if (!doc) continue;
    const text = readFileSync(`${dir}/${doc}`, "utf8");
    const section = /^## All Props[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text)?.[1] ?? "";
    // A `### Name` heading starts a variant's own table (Loader's four,
    // RadioButton's RadioGroup and RadioButton): read against that variant.
    let schema = schemaFor(c);
    for (const line of section.split("\n")) {
      const heading = /^### (\w+)/.exec(line)?.[1];
      if (heading) {
        const variant = COMPONENTS.find(
          (x) => x.name.split("/")[0] === base && (x.Component as { displayName?: string }).displayName === heading,
        );
        schema = variant ? schemaFor(variant) : schemaFor(c);
        continue;
      }
      // Cells split on unescaped pipes: a type cell holds `"a" \| "b"`.
      if (!line.startsWith("| `")) continue;
      const cells = line.split(/(?<!\\)\|/).map((x) => x.trim());
      const prop = /^`([^`]+)`/.exec(cells[1] ?? "")?.[1];
      const cell = cells[3];
      if (!prop || cell === undefined) continue;
      const prop_ = schema[prop];
      if (!prop_) continue;
      const want = "default" in prop_ ? `\`${JSON.stringify(prop_.default)}\`` : "—";
      if (cell !== want) out.push(`${base}.${prop}: ${doc} says ${cell}, the schema ${want}`);
    }
  }
  return out;
};

describe("documented defaults", () => {
  it("every .ai.md All Props Default cell is the schema's default", () => {
    const bad = tableDisagreements();
    for (const b of bad) console.log(`DEFAULTS_TABLE ${b}`);
    expect(bad).toEqual([]);
  });

  const results: { id: string; verdict: Verdict }[] = [];

  for (const row of ROWS) {
    it(`${row.c.name}.${row.prop} = ${JSON.stringify(row.p.default)}`, async () => {
      const verdict = await measureDefault(row.c, row.prop, row.p);
      results.push({ id: `${row.c.name}.${row.prop}`, verdict });
      expect(verdict.kind, JSON.stringify(verdict)).not.toBe("differs");
    }, 60_000);
  }

  it("prints the count against W1's floor", () => {
    const checked = results.filter((r) => r.verdict.kind === "matches").length;
    const unobservable = results.filter((r) => r.verdict.kind === "unobservable");
    console.log(`DEFAULTS documented ${ROWS.length} (W1 floor ${W1_FLOOR}), checked ${checked}, unobservable ${unobservable.length}`);
    for (const r of unobservable) console.log(`DEFAULTS_UNOBSERVABLE ${r.id}: ${(r.verdict as { reason: string }).reason}`);
  });
});
