/**
 * The component roster every contract suite iterates.
 *
 * The list comes from ai/component-index.json rather than a literal in this
 * file, so a component added to the library is covered by these contracts
 * without anyone remembering to add it here. That is the whole point of the
 * tier: AUDIT-GAP.md §1.7 and §2.6 record two mechanisms — the cl-s marker and
 * server rendering — with zero coverage across 2,976 tests, because the suite
 * is organised strictly per component and a cross-cutting test had nowhere to
 * live.
 *
 * Only `props` below is hand-maintained, and only where a component cannot
 * render without one. A component absent from that map gets `{}`, so the
 * failure mode for a new component is a legible test error rather than silent
 * omission.
 */
import type { ComponentType, ReactNode } from "react";
import { expect, inject } from "vitest";
import type { Capability } from "../../test/capabilities.global.js";
import {
  EXPORT_ALIAS,
  REQUIRED_PROPS,
  REQUIRED_WRAPPER,
} from "./registryMaps.js";

export { EXPORT_ALIAS, REQUIRED_PROPS, REQUIRED_WRAPPER };
import index from "../../../ai/component-index.json";

interface IndexEntry {
  name: string;
  path: string;
}

const entries = (index as { components: IndexEntry[] }).components;

const barrels = import.meta.glob("../../components/*/index.ts", {
  eager: true,
}) as Record<string, Record<string, unknown>>;

const barrelFor = (name: string) =>
  barrels[`../../components/${name}/index.ts`];

/**
 * Constants modules are read directly, not through the barrel: variant and size
 * maps like Stepper's INDICATOR_SIZE are internal and never re-exported, yet
 * their tokens collide with slot defaults and must be counted.
 */
const constantModules = {
  ...(import.meta.glob("../../components/*/utils/constants.ts", {
    eager: true,
  }) as Record<string, Record<string, unknown>>),
  ...(import.meta.glob("../../components/*/constants.ts", {
    eager: true,
  }) as Record<string, Record<string, unknown>>),
};

const constantsFor = (name: string) => [
  constantModules[`../../components/${name}/utils/constants.ts`],
  constantModules[`../../components/${name}/constants.ts`],
];

/**
 * Constants source, read as text so a class set can be tied to the component
 * that owns it.
 *
 * A barrel can export several components — RadioButton ships `RadioGroup` and
 * `RadioButton`, CountryFlag ships the flag and its group, Loader ships four —
 * and each has its own `classes` prop backed by its own constant. Taking the
 * first one found meant RadioButton's nine radio-level keys were never checked
 * and fixtures.contract passed anyway (Task 2 finding).
 *
 * The owner is read from the declaration's type annotation,
 * `DEFAULT_RADIO_CLASSES: Required<RadioButtonClasses>`, which names it exactly.
 * Matching on the constant's own name would need an alias for RADIO -> RadioButton.
 */
const constantSources = {
  ...(import.meta.glob("../../components/*/utils/constants.ts", {
    eager: true,
    query: "?raw",
    import: "default",
  }) as Record<string, string>),
  ...(import.meta.glob("../../components/*/constants.ts", {
    eager: true,
    query: "?raw",
    import: "default",
  }) as Record<string, string>),
};

/**
 * `Dir/Export` → the capability props its props type declares, read by the
 * compiler in `src/test/capabilities.global.ts`. A sub-component's API is its
 * own: CountryFlagGroupProps declares no `unstyled`, and AvatarShimmerProps no
 * `asChild` that AvatarProps does.
 */
const declared = inject("declaredCapabilities");

/** `DEFAULT_RADIO_CLASSES` -> `RadioButton`, from the type annotation. */
const owners = (component: string): Map<string, string> => {
  const out = new Map<string, string>();
  for (const [path, source] of Object.entries(constantSources)) {
    if (!path.startsWith(`../../components/${component}/`)) continue;
    for (const m of source.matchAll(
      /export const (DEFAULT_\w+_CLASSES)\s*:\s*Required<(\w+)Classes>/g,
    )) {
      out.set(m[1], m[2]);
    }
  }
  return out;
};




export interface ComponentUnderContract {
  /** The component that owns this class set — the index name for the primary. */
  name: string;
  /** The ai/component-index.json entry this came from. */
  indexName: string;
  /** Which DEFAULT_*_CLASSES this entry covers. */
  constantName: string;
  /** The component itself, resolved from its own subpath barrel. */
  Component: ComponentType<Record<string, unknown>>;
  /** Minimal props needed to render. */
  props: Record<string, unknown>;
  /** DEFAULT_*_CLASSES from the same barrel, when the component ships one. */
  defaults: Record<string, string> | null;
  /** UNSTYLED_*_CLASSES from the same barrel, when the component ships one. */
  unstyled: Record<string, string> | null;
  /**
   * Every class token the barrel exports, from any constant — default sets,
   * variant maps, size maps. Used to tell whether a token identifies one slot:
   * Stepper's `label` and its `INDICATOR_SIZE.numbered` share
   * "text-xs sm:text-sm font-medium", and a check that only looked at the
   * default set would blame the wrong one.
   */
  allTokenCounts: Map<string, number>;
  /** Parent context this component cannot render without. */
  wrap?: (node: ReactNode) => ReactNode;
  /** `Dir/Export` of the component, as the props-type walk names it. */
  typeId: string;
  /** Whether the component's props type declares these props. */
  supports: {
    asChild: boolean;
    unstyled: boolean;
    open: boolean;
    keepMounted: boolean;
    classes: boolean;
  };
}

/** Token frequency across every string-valued class map the barrel exports. */
const countAllTokens = (modules: (Record<string, unknown> | undefined)[]) => {
  const counts = new Map<string, number>();
  for (const mod of modules) {
    if (!mod) continue;
    for (const value of Object.values(mod)) {
      if (!value || typeof value !== "object") continue;
      for (const entry of Object.values(value as Record<string, unknown>)) {
        if (typeof entry !== "string" || !entry.trim()) continue;
        for (const token of new Set(entry.split(/\s+/).filter(Boolean))) {
          counts.set(token, (counts.get(token) ?? 0) + 1);
        }
      }
    }
  }
  return counts;
};

/** Every class set a component's modules export, in declaration order. */
const pickConstants = (
  modules: (Record<string, unknown> | undefined)[],
  prefix: "DEFAULT" | "UNSTYLED",
): [string, Record<string, string>][] => {
  const out: [string, Record<string, string>][] = [];
  const seen = new Set<string>();
  for (const mod of modules) {
    if (!mod) continue;
    for (const [key, value] of Object.entries(mod)) {
      if (!key.startsWith(`${prefix}_`) || !key.endsWith("_CLASSES")) continue;
      if (!value || typeof value !== "object" || seen.has(key)) continue;
      seen.add(key);
      out.push([key, value as Record<string, string>]);
    }
  }
  return out;
};

const CLASS_SET_ENTRIES: ComponentUnderContract[] = entries.flatMap((entry) => {
  const barrel = barrelFor(entry.name);
  if (!barrel) {
    throw new Error(
      `ai/component-index.json lists ${entry.name} but src/components/${entry.name}/index.ts does not exist`,
    );
  }

  const primaryExport = EXPORT_ALIAS[entry.name] ?? entry.name;
  const modules = [barrel, ...constantsFor(entry.name)];
  const ownerOf = owners(entry.name);
  const defaults = pickConstants(modules, "DEFAULT");
  const unstyled = new Map(
    pickConstants(modules, "UNSTYLED").map(([key, value]) => [
      key.replace("UNSTYLED_", ""),
      value,
    ]),
  );
  const counts = countAllTokens(modules);

  const resolve = (exportName: string) => {
    const exported = barrel[exportName] ?? barrel.default;
    if (typeof exported !== "function" && typeof exported !== "object") {
      throw new Error(
        `src/components/${entry.name}/index.ts exports no component named ${exportName} and no default`,
      );
    }
    return exported as ComponentType<Record<string, unknown>>;
  };

  // One entry per class set, named for the component that owns it, so a barrel
  // exposing several components is covered rather than sampled.
  const sets = defaults.length ? defaults : [["", {} as Record<string, string>] as const];
  return sets.map(([constantName, values]) => {
    const owner = ownerOf.get(constantName) ?? primaryExport;
    const isPrimary = owner === primaryExport || !barrel[owner];
    const exportName = barrel[owner] ? owner : primaryExport;
    // `Index/Owner` for the extras. A bare owner name would collide whenever a
    // sub-component shares the index name, which RadioButton does.
    const name = isPrimary ? entry.name : `${entry.name}/${owner}`;
    const typeId = `${entry.name}/${exportName}`;
    if (!declared[typeId]) {
      throw new Error(`the props-type walk found no ${typeId} for ${name}`);
    }
    const has = (capability: Capability) => declared[typeId].includes(capability);
    return {
      name,
      indexName: entry.name,
      constantName,
      Component: resolve(exportName),
      props: REQUIRED_PROPS[name] ?? {},
      wrap: REQUIRED_WRAPPER[name],
      defaults: values,
      unstyled: unstyled.get(constantName.replace("DEFAULT_", "")) ?? null,
      allTokenCounts: counts,
      typeId,
      supports: {
        asChild: has("asChild"),
        unstyled: has("unstyled"),
        open: has("open"),
        keepMounted: has("keepMounted"),
        classes: has("classes"),
      },
    };
  });
});

/**
 * Every documented part that owns no class set of its own: the keys of a
 * schema's `subComponents` that the barrel exports and that no class-set entry
 * above already covers. AccordionItem, ModalHeader, ToastProvider and the rest
 * were in no contract until run I: S5 found 65 documented defaults on parts no
 * test rendered. Read from the schemas, so a part documented later joins the
 * roster without anyone editing this file.
 */
const schemaSources = import.meta.glob("../../components/*/*.schema.json", {
  eager: true,
  import: "default",
}) as Record<string, { subComponents?: Record<string, unknown> }>;

const PART_ENTRIES: ComponentUnderContract[] = entries.flatMap((entry) => {
  const barrel = barrelFor(entry.name)!;
  const schema = schemaSources[`../../components/${entry.name}/${entry.name}.schema.json`];
  const covered = new Set(
    CLASS_SET_ENTRIES.filter((c) => c.indexName === entry.name).map(
      (c) => (c.Component as { displayName?: string }).displayName ?? c.typeId.split("/")[1],
    ),
  );
  return Object.keys(schema?.subComponents ?? {})
    .filter((part) => !covered.has(part) && typeof barrel[part] !== "undefined")
    .map((part) => {
      const name = `${entry.name}/${part}`;
      const typeId = `${entry.name}/${part}`;
      if (!declared[typeId]) {
        throw new Error(`the props-type walk found no ${typeId} for ${name}`);
      }
      const has = (capability: Capability) => declared[typeId].includes(capability);
      return {
        name,
        indexName: entry.name,
        constantName: "",
        Component: barrel[part] as ComponentType<Record<string, unknown>>,
        props: REQUIRED_PROPS[name] ?? {},
        wrap: REQUIRED_WRAPPER[name],
        defaults: null,
        unstyled: null,
        allTokenCounts: countAllTokens([barrel, ...constantsFor(entry.name)]),
        typeId,
        supports: {
          asChild: has("asChild"),
          unstyled: has("unstyled"),
          open: has("open"),
          keepMounted: has("keepMounted"),
          classes: has("classes"),
        },
      };
    });
});

// eslint-disable-next-line react-refresh/only-export-components -- vitest only: nothing the dev server serves imports this file, so there is nothing to refresh
export const COMPONENTS: ComponentUnderContract[] = [...CLASS_SET_ENTRIES, ...PART_ENTRIES];

/**
 * The floor under a test gated on a capability: the entries whose props type
 * declares it, read from the walk rather than from `supports`, against the
 * entries the test actually ran for. Prints both and fails naming any entry on
 * one side only, so a flag that stops matching the types cannot turn a test
 * into a skip that passes in every run.
 */
// eslint-disable-next-line react-refresh/only-export-components -- vitest only: nothing the dev server serves imports this file, so there is nothing to refresh
export function expectRanAsDeclared(
  contract: string,
  capability: Capability,
  population: ComponentUnderContract[],
  ran: string[],
) {
  const expected = population
    .filter((c) => declared[c.typeId].includes(capability))
    .map((c) => c.name);
  console.log(
    `CAPABILITY ${contract} ${capability} expected=${expected.length} ran=${ran.length} skipped=${population.length - ran.length}`,
  );
  expect(
    {
      missing: expected.filter((n) => !ran.includes(n)),
      unexpected: ran.filter((n) => !expected.includes(n)),
    },
    `${contract}: the "${capability}" tests must run for exactly the components whose props type declares it`,
  ).toEqual({ missing: [], unexpected: [] });
}

/** Every class token in a subtree, deduplicated. */
// eslint-disable-next-line react-refresh/only-export-components -- vitest only: nothing the dev server serves imports this file, so there is nothing to refresh
export const classTokens = (root: Element | null): Set<string> => {
  const out = new Set<string>();
  if (!root) return out;
  for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
    const cls = el.getAttribute?.("class");
    if (cls) for (const token of cls.split(/\s+/)) if (token) out.add(token);
  }
  return out;
};
