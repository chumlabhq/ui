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
import { describe, expect, it, vi } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { ReactElement, ReactNode } from "react";
import { act } from "@testing-library/react";

import { COMPONENTS, type ComponentUnderContract } from "./registry.js";
import { fixturesFor, type Fixture } from "../fixtures/index.js";
import { fixtureSession } from "../fixtures/_act.contract.js";
import { setReducedMotion } from "../../test/matchMedia.js";
import { PROBES, defaultRead, probeContext, restoreProbeSpies, type Probe } from "./_default-probes.js";
import { EXCEPTIONS } from "./_default-exceptions.js";
import * as BrandLogo from "../../components/BrandLogo/index.js";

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
  const display = (c.Component as { displayName?: string }).displayName ?? c.typeId.split("/")[1] ?? base;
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
  // Run I: these schemas give a TS type name (`AvatarSize | undefined`) and no
  // `enum`, so the generic rule set "md-other", which every one of them maps
  // back to its default, and the check was blind. Each is a real member of
  // the prop's union, read from its `utils/types.ts`.
  "Accordion/AccordionShimmer.size": "lg",
  "Accordion/AccordionShimmer.variant": "bordered",
  "Avatar/AvatarShimmer.size": "lg",
  "Avatar/AvatarShimmer.shape": "square",
  "Avatar/AvatarGroup.size": "lg",
  "Avatar/AvatarGroup.layout": "grid",
  "Avatar/AvatarGroupCount.size": "lg",
  "Avatar/AvatarGroupCount.shape": "square",
  "Avatar/AvatarGroupCount.variant": "outline",
  "Avatar/AvatarBadge.size": "lg",
  "Avatar/AvatarBadge.variant": "outline",
  "Avatar/AvatarBadge.tone": "error",
  "Avatar/AvatarBadge.overlap": "rectangular",
  "Avatar/AvatarGroupShimmer.size": "lg",
  "Avatar/AvatarGroupShimmer.shape": "square",
  "Toast/ToastProvider.position": "top-start",
  "InternationalPhoneInput.defaultCountry": "gb",
  "Accordion/AccordionContent.keepMounted": true,
};

/** A value other than the default, of the same kind, or null when none can be invented. */
export const otherValue = (prop: SchemaProp): { value: unknown } | null => {
  const d = prop.default;
  if (typeof d === "boolean") return { value: !d };
  if (typeof d === "number") return { value: d === 0 ? 3 : d * 2 + 1 };
  if (prop.enum && prop.enum.length > 1) return { value: prop.enum.find((v) => v !== d) };
  // A preset-or-number prop (`Avatar.size`) keeps its presets in a `oneOf` branch.
  const nested = (prop as { oneOf?: { enum?: unknown[] }[] }).oneOf?.find((b) => (b.enum?.length ?? 0) > 1)?.enum;
  if (nested) return { value: nested.find((v) => v !== d) };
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
  // ToastProvider names a toast `toast-<n>-<Date.now()>`: the clock differs between renders.
  return html.replace(/(_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:|toast-\d+-\d+)/g, (m) => {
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

/** One render of a probe: fake timers from mount to read, so a duration is the probe's to spend. */
const runProbe = async (c: ComponentUnderContract, probe: Probe, extra: Record<string, unknown> | null, omit: string) => {
  const log: string[] = [];
  vi.useFakeTimers();
  try {
    const session = fixtureSession();
    const own = typeof probe.props === "function" ? probe.props(log) : (probe.props ?? {});
    const props: Record<string, unknown> = { ...c.props, ...own };
    delete props[omit];
    if (extra) Object.assign(props, extra);
    const children = typeof probe.children === "function" ? probe.children(log) : probe.children;
    const Component = c.Component;
    // An explicit undefined child would replace a `children` passed in props.
    const element = children === undefined ? <Component {...props} /> : <Component {...props}>{children as ReactNode}</Component>;
    const wrap = probe.wrap ?? c.wrap;
    const { container } = session.render((wrap ? wrap(element) : element) as ReactElement);
    const ctx = probeContext(container, log);
    await ctx.advance(0);
    await probe.act?.(ctx);
    const read = normalise((probe.read ?? defaultRead)(ctx));
    session.unmount();
    return read;
  } finally {
    vi.useRealTimers();
    // A probe that stubbed layout leaves no stub behind, and touches no other spy.
    restoreProbeSpies();
  }
};

/**
 * A default proved by its probe: omitted and set read the same, twice each
 * way, and the other value reads differently, twice. A probe that cannot tell
 * the other value apart is blind, and fails: it proved nothing.
 */
export async function measureProbe(c: ComponentUnderContract, prop: string, schema: SchemaProp, probe: Probe): Promise<Verdict> {
  setReducedMotion(false);
  const other = probe.other !== undefined ? { value: probe.other } : otherValue(schema);
  if (!other) return { kind: "unobservable", reason: `probe has no other value to set (${probe.why})` };
  const omitted = await runProbe(c, probe, null, prop);
  if (omitted !== (await runProbe(c, probe, null, prop))) return { kind: "unobservable", reason: `probe reads differently twice (${probe.why})` };
  const set = await runProbe(c, probe, { [prop]: schema.default }, prop);
  if (set !== omitted && set === (await runProbe(c, probe, { [prop]: schema.default }, prop))) {
    return { kind: "differs", fixture: `probe: ${probe.why}`, motion: false };
  }
  const changed = await runProbe(c, probe, { [prop]: other.value }, prop);
  if (changed === omitted || changed !== (await runProbe(c, probe, { [prop]: other.value }, prop))) {
    return { kind: "unobservable", reason: `probe is blind to ${JSON.stringify(other.value)} (${probe.why})` };
  }
  return { kind: "matches", fixture: `probe: ${probe.why}` };
}

/**
 * BrandLogo's three marks. Site-only: excluded from the npm package
 * (vite.config `EXCLUDED_COMPONENTS`), so not in the package roster the other
 * contracts iterate, but shipped on the site with a schema of its own and six
 * documented defaults. They have no fixture module; each default is proved by
 * its probe.
 */
const SITE_ONLY: ComponentUnderContract[] = (["LogoMark", "LogoWordmark", "LogoFull"] as const).map((exportName) => ({
  name: `BrandLogo/${exportName}`,
  indexName: "BrandLogo",
  constantName: "",
  Component: BrandLogo[exportName] as unknown as ComponentUnderContract["Component"],
  props: {},
  defaults: null,
  unstyled: null,
  allTokenCounts: new Map(),
  typeId: `BrandLogo/${exportName}`,
  supports: { asChild: false, unstyled: false, open: false, keepMounted: false, classes: false },
}));

const ROWS = [...COMPONENTS, ...SITE_ONLY].flatMap((c) =>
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

/**
 * A description that names a default (`Default: \`"sm"\``) is a second
 * statement of it, and nothing held the two together: run I found AvatarBadge's
 * `size` described as defaulting to "sm" while its schema and runtime say "md".
 * Every description naming a default must name the schema's.
 */
export const descriptionDisagreements = (): string[] => {
  const out: string[] = [];
  const unquote = (x: string) => x.replace(/^"|"$/g, "");
  const walk = (node: Schema | undefined, path: string) => {
    if (!node) return;
    for (const [key, prop] of Object.entries(node.properties ?? {})) {
      const said = /(?:\bDefault:|\b[Dd]efaults to|\b[Dd]efault is)\s*`([^`]+)`/.exec((prop as { description?: string }).description ?? "")?.[1];
      if (said === undefined) continue;
      const actual = "default" in prop ? JSON.stringify(prop.default) : "(none)";
      if (unquote(said) !== unquote(actual)) out.push(`${path}.${key}: the description says ${said}, the schema ${actual}`);
    }
    for (const [name, sub] of Object.entries(node.subComponents ?? {})) walk(sub as Schema, `${path}/${name}`);
    (node.oneOf ?? []).forEach((branch, i) => walk(branch as Schema, `${path}#${branch.title ?? i}`));
  };
  for (const dir of readdirSync("src/components")) {
    const path = `src/components/${dir}/${dir}.schema.json`;
    if (existsSync(path)) walk(JSON.parse(readFileSync(path, "utf8")) as Schema, dir);
  }
  return out;
};

describe("documented defaults", () => {
  it("every description that names a default names the schema's", () => {
    const bad = descriptionDisagreements();
    for (const b of bad) console.log(`DEFAULTS_DESCRIPTION ${b}`);
    expect(bad).toEqual([]);
  });

  it("every .ai.md All Props Default cell is the schema's default", () => {
    const bad = tableDisagreements();
    for (const b of bad) console.log(`DEFAULTS_TABLE ${b}`);
    expect(bad).toEqual([]);
  });

  const results: { id: string; verdict: Verdict }[] = [];

  for (const row of ROWS) {
    const id = `${row.c.name}.${row.prop}`;
    it(`${id} = ${JSON.stringify(row.p.default)}`, async () => {
      const probe = PROBES[id];
      let verdict = await measureDefault(row.c, row.prop, row.p);
      // A probe proves what rendering could not. It never overrides a
      // fixture's verdict: a fixture that sees the prop has already checked it.
      if (verdict.kind === "unobservable" && probe) verdict = await measureProbe(row.c, row.prop, row.p, probe);
      results.push({ id, verdict });
      expect(verdict.kind, JSON.stringify(verdict)).not.toBe("differs");
      if (probe) expect(verdict.kind, `the probe for ${id} must observe it: ${JSON.stringify(verdict)}`).not.toBe("unobservable");
    }, 60_000);
  }

  it("checks every documented default, apart from the measured exceptions", () => {
    const checked = results.filter((r) => r.verdict.kind === "matches").length;
    const unobservable = results.filter((r) => r.verdict.kind === "unobservable");
    const excepted = unobservable.filter((r) => EXCEPTIONS[r.id]);
    console.log(
      `DEFAULTS documented ${ROWS.length} (W1 floor ${W1_FLOOR}), checked ${checked}, unobservable ${unobservable.length}, ` +
        `of them excepted with a measured reason ${excepted.length}: ` +
        `${checked + excepted.length === ROWS.length ? "checked + excepted = documented" : "NOT ALL CHECKED"}`,
    );
    for (const r of unobservable) {
      console.log(`DEFAULTS_UNOBSERVABLE ${r.id}: ${(r.verdict as { reason: string }).reason}${EXCEPTIONS[r.id] ? ` — EXCEPTED: ${EXCEPTIONS[r.id]}` : ""}`);
    }
    expect(results.length, "every row ran before the count").toBe(ROWS.length);
    expect(unobservable.filter((r) => !EXCEPTIONS[r.id]).map((r) => r.id), "a default no test observes, with no measured reason").toEqual([]);
    const stale = Object.keys(EXCEPTIONS).filter((id) => !unobservable.some((r) => r.id === id));
    expect(stale, "an exception for a default that is checked, or no longer documented").toEqual([]);
  });
});
