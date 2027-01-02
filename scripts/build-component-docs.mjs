// One source for the component pages.
//
// The site's pages were demos with hand-written prop tables beside them: 1595
// `<PropRow>`s, of which 263 named neither a prop, a `classes` slot nor a data
// attribute, and 223 real props had no row at all. The .ai.md files do not
// drift like that — `All Props` is generated from the schema and
// `doc-truth.contract` fails on a prop the type does not have — so the pages
// read from the same place now rather than from a second copy.
//
// What it emits:
//   src/pages/demo/generated/componentDocs.ts   the site's four doc sections
//   scripts/consumers/_app/snippets/{react,next}/*.tsx   the copy-paste code,
//                                               compiled by the consumer matrix
//
// Sources, per component:
//   <Name>.schema.json          props and sub-component props (API reference)
//   <NAME>.ai.md  Basic Usage   the copy-paste snippet, and the anatomy derived
//                               from its element tree
//   <NAME>.ai.md  Accessibility  the accessibility notes
//   <NAME>.ai.md  Keyboard Interactions  the key table
//
// Anatomy is derived rather than written: it is the Basic Usage example's tree
// of library tags with attributes and text removed, so it cannot describe a
// composition the example does not actually use.
//
//   node scripts/build-component-docs.mjs           write
//   node scripts/build-component-docs.mjs --check   fail if the output drifted
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { slotElements } from "./slot-elements.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const SELF_CHECK = process.argv.includes("--self-check");
const RECORD_SECTIONS = process.argv.includes("--record-sections");
const SRC = join(root, "src/components");
const OUT_SITE = join(root, "src/pages/demo/generated/componentDocs.ts");
const OUT_SNIPPETS = join(root, "scripts/consumers/_app/snippets");

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const index = JSON.parse(readFileSync(join(root, "ai/component-index.json"), "utf8"));
const COMPONENTS = index.components.map((c) => c.name);

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The public subpath, matched on the component's own name rather than on the
 *  first export that points into its directory — `phone-validators` lives in
 *  InternationalPhoneInput's folder and is a different entry. */
function subpathOf(name) {
  const wanted = `./${kebab(name)}`;
  if (pkg.exports[wanted]) return `@chumlab/ui/${kebab(name)}`;
  for (const key of Object.keys(pkg.exports)) {
    const target = pkg.exports[key];
    const file = typeof target === "string" ? target : target.import?.default ?? target.default ?? "";
    if (new RegExp(`components/${name}/index`).test(String(file))) return key.replace(/^\./, "@chumlab/ui");
  }
  return null;
}

const aiPath = (name) => join(SRC, name, `${name.toUpperCase()}.ai.md`);

function section(text, heading) {
  const parts = text.split(/^## /m);
  const found = parts.find((s) => s.startsWith(heading));
  return found ? found.slice(found.indexOf("\n") + 1).trim() : null;
}

/** ── the copy-paste snippet ───────────────────────────────────────────── */

function basicUsage(name) {
  const body = section(readFileSync(aiPath(name), "utf8"), "Basic Usage");
  if (!body) return null;
  const fence = /```tsx\n([\s\S]*?)```/.exec(body);
  return fence ? fence[1].trimEnd() : null;
}

/**
 * Whether the consumer's own file needs `"use client"`.
 *
 * Not "is this component interactive": every one of the thirty entries already
 * ships the directive, propagated up the import graph by the build (see
 * `useClientDirective` in vite.config.ts), so importing one never obliges the
 * consumer to declare a boundary. What obliges them is their own code — a
 * hook or an event handler in the file they paste.
 */
function needsClientBoundary(code) {
  const sf = ts.createSourceFile("s.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let needs = false;
  const visit = (node) => {
    if (needs) return;
    if (ts.isCallExpression(node) && /^use[A-Z]/.test(node.expression.getText(sf))) needs = true;
    if (ts.isJsxAttribute(node) && /^on[A-Z]/.test(node.name.getText(sf))) needs = true;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return needs;
}

/** ── anatomy, from the example's element tree ─────────────────────────── */

function anatomyOf(code, tags) {
  const sf = ts.createSourceFile("s.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const roots = [];

  const collect = (node, into) => {
    let target = into;
    const element =
      ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null;
    if (element) {
      const tag = element.tagName.getText(sf);
      if (tags.has(tag)) {
        const entry = { tag, children: [] };
        into.push(entry);
        target = entry.children;
      }
    }
    ts.forEachChild(node, (child) => collect(child, target));
  };
  collect(sf, roots);

  // Repeated siblings are one line: three <AccordionItem>s in an example are
  // one part in an anatomy.
  const dedupe = (nodes) => {
    const seen = new Map();
    for (const node of nodes) {
      const existing = seen.get(node.tag);
      if (existing) existing.children.push(...node.children);
      else seen.set(node.tag, { ...node, children: [...node.children] });
    }
    return [...seen.values()].map((n) => ({ ...n, children: dedupe(n.children) }));
  };

  const render = (nodes, depth = 0) =>
    nodes.flatMap((node) => {
      const pad = "  ".repeat(depth);
      if (node.children.length === 0) return [`${pad}<${node.tag} />`];
      return [`${pad}<${node.tag}>`, ...render(node.children, depth + 1), `${pad}</${node.tag}>`];
    });

  const tree = dedupe(roots);
  return tree.length ? render(tree).join("\n") : null;
}

/** Every tag a component's entry exports as a value, which is what an example
 *  can render and therefore what an anatomy may name. */
function tagsOf(name) {
  const tags = new Set([name]);
  const file = join(SRC, name, "index.ts");
  if (!existsSync(file)) return tags;
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (node) => {
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause) && !node.isTypeOnly) {
      for (const el of node.exportClause.elements) {
        if (el.isTypeOnly) continue;
        const n = el.name.text;
        if (/^[A-Z]/.test(n) && !/^[A-Z0-9_]+$/.test(n)) tags.add(n);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return tags;
}

/** ── the parts a page draws: a tag tree, a usage pattern, the slots ──────
 *
 * The narrow rule. A component COMPOSES only when a consumer must place a
 * second public tag for it to work: Accordion does nothing without
 * AccordionItem, AccordionTrigger and AccordionContent; RadioButton throws
 * outside a RadioGroup; useToast() throws outside a ToastProvider. Those get a
 * tag tree with each tag marked required or optional.
 *
 * Sub-tags that are optional do not make a component compose: Modal renders a
 * title and children with none of ModalHeader, ModalBody and ModalFooter, and
 * Drawer its children with none of DrawerHeader and the rest. Those get a
 * short usage pattern, every part marked optional. Sibling exports placed on
 * their own (AvatarGroup, ButtonGroup, CountryFlagGroup) are neither.
 *
 * Declared here, with the reason, and re-proved at runtime by
 * demo-anatomy.contract: the evidence is the throw or the empty render, so a
 * component that stops needing its parts fails there rather than keeping a
 * tree it no longer needs.
 */
const COMPOSING = {
  Accordion: {
    required: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
    why: "Accordion alone renders an empty container; its parts throw outside it.",
  },
  RadioButton: {
    required: ["RadioGroup", "RadioButton"],
    why: "RadioButton throws outside a RadioGroup, and a RadioGroup without one offers no choice.",
  },
  Toast: {
    required: ["ToastProvider"],
    why: "useToast() throws outside a ToastProvider, and toasts render inside it.",
    wraps: "your app: call useToast() anywhere inside it",
  },
};

/** The maps the public `classes` props are typed with, in the order declared. */
function classesPropMaps(name) {
  const maps = new Set();
  for (const file of walkSource(join(SRC, name))) {
    if (!/types\.tsx?$/.test(file)) continue;
    const sf = parse(file);
    const visit = (node) => {
      if (ts.isPropertySignature(node) && node.name.getText(sf) === "classes" && node.type) {
        for (const m of node.type.getText(sf).matchAll(/\b(\w+Classes)\b/g)) maps.add(m[1]);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return maps;
}

/** A tag line of an anatomy, with its tag, for marking. */
const tagOfLine = (line) => /<\/?([A-Z]\w*)/.exec(line)?.[1] ?? null;

function partsOf(name, anatomy, classes) {
  const lines = (anatomy ?? "").split("\n").filter(Boolean);
  const declared = COMPOSING[name];
  let tree = null;
  let usage = null;
  if (declared) {
    if (declared.wraps) {
      const [root] = declared.required;
      tree = [
        { code: `<${root}>`, mark: "required" },
        { code: `  {/* ${declared.wraps} */}`, mark: "" },
        { code: `</${root}>`, mark: "" },
      ];
    } else {
      tree = lines.map((line) => {
        const tag = tagOfLine(line);
        const closing = /^\s*<\//.test(line);
        return { code: line, mark: closing || !tag ? "" : declared.required.includes(tag) ? "required" : "optional" };
      });
    }
  } else if (lines.length > 1 && tagOfLine(lines[0]) === name && /^\s+</.test(lines[1])) {
    // Optional sub-tags inside the component's own tag.
    usage = lines.map((line, i) => ({
      code: line,
      mark: i === 0 || /^\s*<\//.test(line) || !tagOfLine(line) ? "" : "optional",
    }));
  }
  const maps = classesPropMaps(name);
  const slots = [];
  for (const map of classes.filter((c) => maps.has(c.map))) {
    const others = [...maps].filter((m) => m !== map.map);
    const elements = slotElements(join(SRC, name), map.map, map.keys.map((k) => k.name), others);
    for (const key of map.keys) {
      slots.push({
        part: map.map.replace(/Classes$/, ""),
        slot: key.name,
        element: (elements[key.name] ?? []).join(", "),
        description: key.description,
      });
    }
  }
  return { composing: !!declared, why: declared?.why ?? null, tree, usage, slots };
}

/** ── the API reference, from the schema ───────────────────────────────── */

/**
 * `| undefined` is what the required column already says, and carrying it in
 * the type made one prop render two ways: `unstyled` was `boolean` on a root
 * and `boolean | undefined` on a sub-component, for no difference a reader
 * could act on.
 */
const dropUndefined = (type) =>
  type
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part !== "undefined")
    .join(" | ") || type;

/**
 * `((value: number) => void)` — parentheses around the whole type, which the
 * declaration needed only to sit in a union with `undefined`.
 */
function outerParens(t) {
  if (!t.startsWith("(") || !t.endsWith(")")) return false;
  let depth = 0;
  for (let i = 0; i < t.length; i += 1) {
    if (t[i] === "(") depth += 1;
    else if (t[i] === ")") { depth -= 1; if (depth === 0 && i < t.length - 1) return false; }
  }
  return true;
}

function renderType(schema) {
  if (!schema) return "—";
  // The types carry a name where JSON Schema only has "object".
  if (schema["x-tsType"]) {
    const type = dropUndefined(schema["x-tsType"]);
    return outerParens(type) ? type.slice(1, -1) : type;
  }
  // `array` names nothing a reader can build; the item type does.
  if (schema.type === "array" && schema.items) {
    const item = renderType(schema.items);
    if (item === "—") return "array";
    // `minItems` = `maxItems` is a tuple: Slider's range value is
    // `[number, number]`, and `number[]` would invite a third thumb.
    const n = schema.minItems;
    if (Number.isInteger(n) && n > 0 && n === schema.maxItems && n <= 4) return `[${Array(n).fill(item).join(", ")}]`;
    return `${/\s/.test(item) ? `(${item})` : item}[]`;
  }
  if (schema.enum) return schema.enum.map((v) => JSON.stringify(v)).join(" | ");
  if (schema.const !== undefined) return JSON.stringify(schema.const);
  if (schema.oneOf) {
    const parts = schema.oneOf.map(renderType).filter((t) => t !== "—");
    return parts.length ? [...new Set(parts)].join(" | ") : "—";
  }
  if (Array.isArray(schema.type)) return schema.type.join(" | ");
  return schema.type ?? "—";
}

/**
 * ARIA attributes the schema declares are rows, like every other prop.
 *
 * They were filtered out once, because a table listing six of fifty taught
 * that the other forty-four were unsupported. The rows were the wrong thing
 * to remove: a declared `aria-*` prop carries a description the schema wrote
 * for it (which part it lands on, what it announces), and the filter hid all
 * 44 of them. The page's sentence now says the rest are forwarded too, and
 * `--check` holds every declared one to a row (rule 6).
 */
function propsFrom(properties = {}, required = []) {
  const req = new Set(required);
  return Object.entries(properties)
    .map(([prop, value]) => ({
    name: prop,
    type: dropUndefined(renderType(value)),
    required: req.has(prop),
    default:
      value.default !== undefined
        ? JSON.stringify(value.default)
        : (value["x-defaultSource"] ?? null),
    description: (value.description ?? "").replace(/\s*\n\s*/g, " ").trim(),
  }));
}

/** ── accessibility and keyboard, from the prose ───────────────────────── */

function accessibilityOf(name) {
  const body = section(readFileSync(aiPath(name), "utf8"), "Accessibility");
  if (!body) return [];
  return body
    .split(/\n(?=- )/)
    .map((line) => line.replace(/^- /, "").replace(/\s*\n\s*/g, " ").replace(/-{3,}$/, "").trim())
    .filter((line) => line && !line.startsWith("|") && !line.startsWith("```"));
}

function keyboardOf(name) {
  const body = section(readFileSync(aiPath(name), "utf8"), "Keyboard Interactions");
  if (!body) return null;

  // Cells first, then decide what each row is. The previous version tried to
  // skip the `| Key | Behaviour |` header with a `(?!Key\b)` lookahead placed
  // after `\s*`, and `\s*` backtracks to zero length — which moves the lookahead
  // to the space BEFORE `Key`, where it passes. Every one of the 28 tables
  // carried its own header as its first data row. The separator was dropped
  // correctly, because there is no whitespace in front of `-` to backtrack
  // through, so only the header survived. Judging a trimmed cell cannot fail
  // that way.
  const cells = (line) =>
    line
      .replace(/^\||\|\s*$/g, "")
      .split(/(?<!\\)\|/)
      .map((c) => c.replace(/\\\|/g, "|").trim());

  const rows = body
    .split("\n")
    .filter((l) => /^\s*\|/.test(l))
    .map((l) => cells(l.trim()))
    .filter((c) => c.length === 2 && c[0])
    .filter((c) => !c.every((x) => /^:?-{2,}:?$/.test(x)))
    .filter((c) => !(/^keys?$/i.test(c[0]) && /^(behaviour|behavior|action|description)$/i.test(c[1])))
    .map(([keys, description]) => ({ keys, description }));

  // Up to the table, or to the `---` that closes a section with no table: a
  // prose-only note (CountryFlag's, Loader's) carried the rule as its last
  // line, and the page printed "---" under it.
  const note = body.split(/\n\|/)[0].replace(/\n\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, "").trim();
  return { note: note.startsWith("|") ? "" : note, rows };
}

/** ── the three reference tables, derived from the source ──────────────── */

const walkSource = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return path.includes("__tests__") ? [] : walkSource(path);
        return /\.tsx?$/.test(entry.name) && !path.includes("__tests__") ? [path] : [];
      })
    : [];

const parse = (file) =>
  ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    /\.tsx$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );

/** The JSDoc text on a declaration, as one line, or "". */
function docOf(node) {
  const jsDoc = node.jsDoc?.[node.jsDoc.length - 1];
  const comment = jsDoc?.comment;
  const text = typeof comment === "string" ? comment : (comment ?? []).map((c) => c.text).join("");
  return text.replace(/\s*\n\s*/g, " ").trim();
}

function membersOf(decl, sf) {
  const members = ts.isInterfaceDeclaration(decl)
    ? decl.members
    : ts.isTypeLiteralNode(decl.type ?? {})
      ? decl.type.members
      : [];
  return [...members]
    .filter((m) => m.name)
    .map((m) => ({
      name: m.name.getText(sf).replace(/^["']|["']$/g, ""),
      type: m.type ? m.type.getText(sf).replace(/\s*\n\s*/g, " ") : "unknown",
      required: !m.questionToken,
      description: docOf(m),
    }));
}

/**
 * Every `*Classes` interface a component declares.
 *
 * The same derivation `doc-truth.contract` reads its key names from, with the
 * JSDoc on each key carried through — so a slot's description lives on the type
 * that owns it rather than in a table beside it. A key with no JSDoc renders
 * with an empty description, which is the honest state and says where to fix it.
 */
function classesOf(name) {
  const maps = [];
  for (const file of walkSource(join(SRC, name))) {
    if (!/types\.tsx?$/.test(file)) continue;
    const sf = parse(file);
    ts.forEachChild(sf, (node) => {
      if (!ts.isInterfaceDeclaration(node) || !/Classes$/.test(node.name.text)) return;
      maps.push({ map: node.name.text, keys: membersOf(node, sf) });
    });
  }
  return maps.sort((a, b) => a.map.localeCompare(b.map));
}

/**
 * The data shapes a consumer has to build: an exported interface or type alias
 * a prop's own type names, which is not a props bag and not a class map.
 *
 * Reached by name from the props rather than listed: `Tab` is documentation
 * because `tabs: Tab[]` asks for one, and `DropdownTriggerRenderProps` is not
 * because nothing takes it as input.
 *
 * The names come from the TypeScript props interfaces, not from the schema:
 * the schema renders `tabs: Tab[]` as `array`, so nothing there says `Tab`.
 */
function shapesOf(name) {
  const declared = new Map();
  for (const file of walkSource(join(SRC, name))) {
    const sf = parse(file);
    ts.forEachChild(sf, (node) => {
      const isExported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (!isExported) return;
      if (ts.isInterfaceDeclaration(node)) declared.set(node.name.text, { node, sf });
      else if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type))
        declared.set(node.name.text, { node, sf });
    });
  }

  const namesIn = (value) => {
    const text = typeof value === "string" ? value : "";
    const out = [];
    for (const m of text.matchAll(/\b([A-Z][A-Za-z0-9]*)\b/g)) {
      if (/Props$|Classes$/.test(m[1])) continue;
      if (declared.has(m[1])) out.push(m[1]);
    }
    return out;
  };

  const wanted = new Set();
  for (const file of walkSource(join(SRC, name))) {
    const sf = parse(file);
    ts.forEachChild(sf, (node) => {
      // The props bags a consumer fills in.
      if (
        (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
        /Props$/.test(node.name.text)
      ) {
        for (const tag of namesIn(node.getText(sf))) wanted.add(tag);
      }
      // What an exported hook hands back — `useToast()` returns the object the
      // "useToast Methods" table used to describe by hand.
      const decl = ts.isVariableStatement(node) ? node.declarationList.declarations[0] : node;
      const isHook =
        decl?.name &&
        /^use[A-Z]/.test(decl.name.getText?.(sf) ?? "") &&
        node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (isHook) {
        const returns =
          decl.type?.getText(sf) ??
          (ts.isVariableDeclaration(decl) && decl.initializer?.type?.getText?.(sf)) ??
          "";
        for (const tag of namesIn(returns)) wanted.add(tag);
      }
    });
  }

  // A shape can name another — `Step.tooltip` is a `StepTooltipConfig` — so
  // follow the references until nothing new appears.
  for (let added = true; added; ) {
    added = false;
    for (const tag of [...wanted]) {
      const entry = declared.get(tag);
      for (const next of namesIn(entry.node.getText(entry.sf))) {
        if (!wanted.has(next)) {
          wanted.add(next);
          added = true;
        }
      }
    }
  }

  // Public is the same test doc-truth uses: re-exported from the component's
  // own entry. An internal helper type a prop happens to name is the
  // component's business, not the consumer's.
  const entryFile = join(SRC, name, "index.ts");
  const entry = existsSync(entryFile) ? readFileSync(entryFile, "utf8") : "";

  return [...wanted]
    .filter((tag) => new RegExp(`\\b${tag}\\b`).test(entry))
    .sort()
    .map((tag) => {
      const { node, sf } = declared.get(tag);
      return { name: tag, description: docOf(node), members: membersOf(node, sf) };
    })
    .filter((shape) => shape.members.length > 0);
}

/**
 * Every `data-*` attribute the component renders, and when.
 *
 * Read off the JSX rather than out of a record: `002-state-attribute-catalogue`
 * classifies the eighty-six attribute NAMES the library emits, which is a
 * different question from which of them this component puts on the page. The
 * two emission shapes carry their own answer — `x || undefined` is present
 * while `x` holds, and a ternary of two literals is an enumerated value — and
 * anything else reports as always present rather than being guessed at.
 */
/**
 * `schema` supplies the values the syntax cannot reach. The walk below only
 * resolves a string literal or a two-branch ternary, so `data-shape={shape}` —
 * an identifier whose type is a union of literals — recorded no values and the
 * table printed an em dash for a prop with a fixed set. Where a data attribute
 * is named after a prop that the schema enumerates, those are its values.
 */
/** `type StepStatus = "pending" | …` across the component being read, by name. */
let literalAliases = new Map();
function literalAliasesOf(name) {
  const out = new Map();
  for (const file of walkSource(join(SRC, name))) {
    const sf = parse(file);
    ts.forEachChild(sf, (node) => {
      if (!ts.isTypeAliasDeclaration(node)) return;
      const lit = literalUnion(node.type.getText(sf));
      if (lit) out.set(node.name.text, lit);
    });
  }
  return out;
}

/** A type's literals, through one alias: `StepStatus` or `StepStatus | undefined`. */
function literalsOfType(text) {
  const direct = literalUnion(text);
  if (direct) return direct;
  const named = text.split("|").map((p) => p.trim()).filter((p) => p && p !== "undefined" && p !== "null");
  if (named.length !== 1) return null;
  return literalAliases.get(named[0]) ?? null;
}

function dataAttributesOf(name, schema) {
  literalAliases = literalAliasesOf(name);
  const enums = new Map();
  for (const props of [
    schema?.properties,
    ...Object.values(schema?.subComponents ?? {}).map((sc) => sc?.properties),
  ]) {
    for (const [prop, def] of Object.entries(props ?? {})) {
      if (Array.isArray(def?.enum) && def.enum.length) enums.set(prop, def.enum);
      // A sub-component prop's type is the declaration's text, and
      // `"vertical" | "horizontal" | undefined` names its values as plainly
      // as an `enum` does (ButtonGroup's `data-orientation`).
      else if (typeof def?.type === "string") {
        const literals = literalUnion(def.type);
        if (literals) enums.set(prop, literals);
      }
    }
  }
  /** attribute → every site that sets it, each with its own reading. */
  const sites = new Map();
  /**
   * The shared parts a component renders from `src/utils` (`<ErrorAlert>`,
   * `<SuccessStatus>` from FormValue.tsx): the attributes those put on the
   * page are the component's too. Read from each one's own declaration, so a
   * util file's other exports add nothing. The walk read the component's
   * folder alone, which left every field's `data-valid` out of this table,
   * and would have dropped `data-invalid` when run H moved the error region
   * into FormValue.
   */
  const utilParts = [];
  const scanned = new Set();
  const queueUtilParts = (sf) => {
    const imported = new Map();
    for (const st of sf.statements) {
      if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
      const spec = st.moduleSpecifier.text;
      if (!/\/utils\//.test(spec)) continue;
      const bindings = st.importClause?.namedBindings;
      if (!bindings || !ts.isNamedImports(bindings)) continue;
      const file = resolve(dirname(sf.fileName), spec.replace(/\.js$/, "")) + ".tsx";
      if (!existsSync(file)) continue;
      for (const el of bindings.elements) imported.set(el.name.text, { file, exported: el.propertyName?.text ?? el.name.text });
    }
    const v = (node) => {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
        const hit = imported.get(node.tagName.text);
        const key = hit && `${hit.file}#${hit.exported}`;
        if (hit && !scanned.has(key)) {
          scanned.add(key);
          utilParts.push(hit);
        }
      }
      ts.forEachChild(node, v);
    };
    v(sf);
  };

  /**
   * One site, read. The two emission shapes carry their own answer —
   * `x || undefined` is present while `x` holds, and a ternary of literals is
   * an enumerated value — and anything else reports as always present. The
   * same reading for a JSX attribute and for a quoted `"data-x"` key in an
   * object spread onto an element: Button writes `"data-loading": loading ||
   * undefined` in a props object, and that branch recorded no condition.
   */
  const scan = (sf, root, where) => {
    const declarations = declarationsOf(sf);
    const record = (attribute, expr, element) => {
      const reading = readEmission(expr, sf, declarations);
      if (!reading.values.length) {
        reading.values =
          (reading.identifier && enums.get(reading.identifier)) ?? enums.get(attribute.replace(/^data-/, "")) ?? [];
      }
      if (!sites.has(attribute)) sites.set(attribute, []);
      sites.get(attribute).push({ ...reading, ...where, element: where.element ?? element ?? null });
    };
    const visit = (node) => {
      /**
       * A `data-` key written as a quoted property in an object literal that is
       * later spread onto an element counts: it reaches the DOM exactly like a
       * JSX attribute does. Reading JSX attributes alone missed `data-index`
       * and `data-filled` on every OtpInput box — present in the rendered DOM,
       * absent from this list, and invisible to `doc-truth` because it checks
       * the docs against this same extraction.
       */
      if (ts.isPropertyAssignment(node) && ts.isStringLiteral(node.name) && /^data-/.test(node.name.text)) {
        record(node.name.text, node.initializer, propsObjectLabel(node, sf));
      }
      if (ts.isJsxAttribute(node) && /^data-/.test(node.name.getText(sf))) {
        const init = node.initializer;
        record(node.name.getText(sf), init && ts.isJsxExpression(init) ? init.expression : init, elementLabel(node.parent.parent, sf));
      }
      ts.forEachChild(node, visit);
    };
    visit(root);
  };
  for (const file of walkSource(join(SRC, name))) {
    if (!/\.tsx$/.test(file)) continue;
    const sf = parse(file);
    // A file under `components/` is a part the consumer places (DrawerHeader):
    // an attribute set there is on that part, not on every render.
    const part = /\/components\/(\w+)\.tsx$/.exec(file)?.[1] ?? null;
    scan(sf, sf, { util: false, part });
    queueUtilParts(sf);
  }
  for (let i = 0; i < utilParts.length; i += 1) {
    const { file, exported } = utilParts[i];
    const sf = parse(file);
    const decl = sf.statements.find(
      (st) =>
        (ts.isFunctionDeclaration(st) && st.name?.text === exported) ||
        (ts.isVariableStatement(st) && st.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && d.name.text === exported)),
    );
    // A shared part is named for what a reader sees: FormValue's ErrorAlert
    // and SuccessStatus are the field's message.
    if (decl) scan(sf, decl, { util: true, part: null, element: /Alert|Status|Message/.test(exported) ? "message" : exported });
  }

  const out = [];
  for (const [attribute, all] of sites) {
    // The component's own sites decide the condition. A shared part's
    // (FormValue's `message ? true : undefined` for `data-valid`) is a second
    // element carrying the same name, and letting it disagree turned every
    // form field's `data-valid` into "varies".
    const own = all.filter((x) => !x.util);
    const deciding = own.length ? own : all;
    const phrases = [...new Set(deciding.map((x) => presentPhrase(x, name)))];
    let when;
    if (phrases.length === 1) when = phrases[0];
    else if (deciding.every((x) => !x.condition)) {
      const parts = phrases.filter((p) => p.startsWith("on ")).map((p) => p.slice(3));
      when = phrases.includes("always") ? "always" : `on ${parts.join(", ")}`;
    } else when = perElement(all, name);
    out.push({
      name: attribute,
      values: [...new Set(all.flatMap((x) => x.values))].filter((v) => v !== "").sort(),
      when,
    });
  }
  for (const [attribute, fact] of Object.entries(DATA_ATTRIBUTE_FACTS[name] ?? {})) {
    const row = out.find((r) => r.name === attribute);
    if (!row) {
      problems.push(`${name}: DATA_ATTRIBUTE_FACTS names ${attribute}, which the component no longer renders`);
      continue;
    }
    Object.assign(row, fact);
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** `"a" | "b" | undefined` → ["a", "b"]; anything that is not only literals → null. */
function literalUnion(text) {
  const parts = text.split("|").map((p) => p.trim()).filter((p) => p && p !== "undefined" && p !== "null");
  if (!parts.length || !parts.every((p) => /^"[^"]*"$|^'[^']*'$/.test(p))) return null;
  return parts.map((p) => p.slice(1, -1));
}

/** `const x = …` and `const [x] = useState<…>(…)` in a file, by name. */
function declarationsOf(sf) {
  const out = new Map();
  const visit = (node) => {
    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name)) {
        if (!out.has(node.name.text)) out.set(node.name.text, node);
      } else if (ts.isArrayBindingPattern(node.name)) {
        const first = node.name.elements[0];
        if (first && !ts.isOmittedExpression(first) && ts.isIdentifier(first.name) && !out.has(first.name.text)) {
          out.set(first.name.text, node);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/** Parentheses, `as` casts, `!` and `satisfies` removed. */
function bare(expr) {
  let e = expr;
  while (
    e && (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) ||
      ts.isSatisfiesExpression?.(e) || ts.isTypeAssertionExpression?.(e))
  ) e = e.expression;
  return e;
}

const isUndefined = (e) => !!e && (e.kind === ts.SyntaxKind.UndefinedKeyword || (ts.isIdentifier(e) && e.text === "undefined"));

/** Every literal a value can take: `a ? "x" : b ? "y" : "z"` → x, y, z; null if any branch is not one. */
function literalLeaves(expr) {
  const e = bare(expr);
  if (!e) return null;
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return [e.text];
  if (ts.isConditionalExpression(e)) {
    const a = literalLeaves(e.whenTrue);
    const b = literalLeaves(e.whenFalse);
    return a && b ? [...a, ...b] : null;
  }
  return null;
}

/**
 * A destructured prop's literals, from the props interface, often through an
 * alias (`status: StepStatus`). Stepper's `data-status` printed an em dash for
 * an attribute with four fixed values.
 */
function propertyLiterals(id, sf) {
  let found = null;
  const visit = (node) => {
    if (found) return;
    if (ts.isPropertySignature(node) && node.name?.getText(sf) === id && node.type) {
      found = literalsOfType(node.type.getText(sf));
      if (found) return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

/** The literals a function declared in the file says it returns. */
function returnLiterals(callee, sf) {
  let found = null;
  const visit = (node) => {
    if (found) return;
    const named =
      (ts.isFunctionDeclaration(node) && node.name?.text === callee) ||
      (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === callee);
    if (named) {
      const fn = ts.isVariableDeclaration(node) ? bare(node.initializer) : node;
      if (fn?.type) found = literalsOfType(fn.type.getText(sf));
      if (found) return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

/**
 * The literal values an identifier can hold, read from where the file declares
 * it: a union in its annotation or in `useState<…>`, a ternary of literals, or
 * another identifier that does. TabPanel's `data-overflow={overflowingEdge ||
 * undefined}` holds `"start" | "end" | "both"` two declarations away, and the
 * table printed an em dash for it.
 */
function valuesOfIdentifier(id, declarations, sf, depth = 0) {
  if (depth > 3) return null;
  const decl = declarations.get(id);
  const fromProps = () => propertyLiterals(id, sf);
  if (!decl) return fromProps();
  if (decl.type) {
    const lit = literalsOfType(decl.type.getText(sf));
    if (lit) return lit;
  }
  const init = bare(decl.initializer);
  if (!init) return fromProps();
  if (ts.isCallExpression(init) && /(^|\.)useState$/.test(init.expression.getText(sf)) && init.typeArguments?.length) {
    return literalUnion(init.typeArguments[0].getText(sf));
  }
  if (ts.isCallExpression(init) && ts.isIdentifier(init.expression)) {
    const returned = returnLiterals(init.expression.text, sf);
    if (returned) return returned;
  }
  const leaves = literalLeaves(init);
  if (leaves) return leaves;
  if (ts.isConditionalExpression(init)) {
    const branch = isUndefined(bare(init.whenFalse)) ? bare(init.whenTrue) : isUndefined(bare(init.whenTrue)) ? bare(init.whenFalse) : null;
    if (branch && ts.isIdentifier(branch)) return valuesOfIdentifier(branch.text, declarations, sf, depth + 1);
    const lit = branch && literalLeaves(branch);
    if (lit) return lit;
  }
  if (ts.isIdentifier(init)) return valuesOfIdentifier(init.text, declarations, sf, depth + 1) ?? fromProps();
  return fromProps();
}

/** What one emission site says: its literal values, and the condition it is present under. */
function readEmission(expr, sf, declarations) {
  const e = bare(expr);
  const reading = { values: [], condition: null, conditionAlias: null, identifier: null };
  if (!e) return reading;
  const leaves = literalLeaves(e);
  if (leaves) { reading.values = leaves; return reading; }
  const conditionOf = (c) => {
    const inner = bare(c);
    reading.condition = inner.getText(sf).replace(/\s+/g, " ");
    // `isValid` where the file says `const isValid = !error && success`: the
    // expression it names, so two sites that say one thing two ways agree.
    if (ts.isIdentifier(inner)) {
      const d = declarations.get(inner.text);
      const init = d && ts.isIdentifier(d.name) ? bare(d.initializer) : null;
      // Not through a call or a string fallback: `code?.toLowerCase() || ""`
      // reads worse than the name it was given.
      const computes = (n) => ts.isCallExpression(n) || ts.forEachChild(n, computes) === true || undefined;
      const stringFallback = init && ts.isBinaryExpression(init)
        && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(init.operatorToken.kind)
        && ts.isStringLiteral(bare(init.right));
      if (init && !computes(init) && !stringFallback && !ts.isArrowFunction(init) && !ts.isFunctionExpression(init)) {
        const text = init.getText(sf).replace(/\s+/g, " ");
        if (text.length <= 48 && !text.includes("\n")) reading.conditionAlias = text;
      }
    }
  };
  if (ts.isConditionalExpression(e)) {
    const t = bare(e.whenTrue);
    const f = bare(e.whenFalse);
    if (isUndefined(f)) {
      conditionOf(e.condition);
      reading.values = literalLeaves(t) ?? (ts.isIdentifier(t) ? valuesOfIdentifier(t.text, declarations, sf) ?? [] : []);
    } else if (isUndefined(t)) {
      reading.condition = `!(${bare(e.condition).getText(sf)})`;
      reading.values = literalLeaves(f) ?? [];
    }
    return reading;
  }
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.BarBarToken && isUndefined(bare(e.right))) {
    conditionOf(e.left);
    const left = bare(e.left);
    if (ts.isIdentifier(left)) {
      reading.values = valuesOfIdentifier(left.text, declarations, sf) ?? [];
      reading.identifier = left.text;
    }
    return reading;
  }
  if (ts.isIdentifier(e)) {
    // `data-error={invalid}` where `const invalid = error || rangeError || undefined`:
    // the declaration is the emission shape, one name away. Read as written it
    // reported "always" for an attribute that is absent most of the time.
    const d = declarations.get(e.text);
    const init = d && ts.isIdentifier(d.name) ? bare(d.initializer) : null;
    const optional = init && (
      (ts.isBinaryExpression(init) && init.operatorToken.kind === ts.SyntaxKind.BarBarToken && isUndefined(bare(init.right))) ||
      (ts.isConditionalExpression(init) && (isUndefined(bare(init.whenTrue)) || isUndefined(bare(init.whenFalse)))));
    if (optional) {
      const inner = readEmission(init, sf, declarations);
      if (inner.condition) return { ...inner, conditionAlias: inner.conditionAlias ?? null, identifier: inner.identifier ?? e.text };
    }
    reading.values = valuesOfIdentifier(e.text, declarations, sf) ?? [];
    reading.identifier = e.text;
  }
  return reading;
}

/**
 * Conditions in the words a reader uses. The extraction reads a condition off
 * the JSX, which names the component's locals — `when atOrNearLimit`, `when
 * isResizing`, `when prefersReducedMotion` — and a consumer has none of those.
 * Keyed by the expression as written (after an alias is followed), so a
 * condition not listed here still prints as the expression it is rather than
 * as a guess.
 */
const PRESENT_PROSE = {
  "!error && success": "when success is set and error is not",
  "message": "while its message shows",
  "Boolean(message)": "while its message shows",
  "prefersReducedMotion": "when reduced motion applies",
  "loading": "while loading",
  "isLoading": "while loading",
  "disabled": "when disabled",
  "disabled || loading": "when disabled or loading",
  "readOnly": "when readOnly",
  "error": "when error is set",
  "isResizing": "while dragging",
  "isDragging": "while dragging",
  "isSelected": "when selected",
  "isFocused": "when highlighted",
  "isOpen": "while open",
  "isDropdownOpen": "while the menu is open",
  "isChecked": "when checked",
  "indeterminate": "when indeterminate",
  "isActive": "when active",
  "isExpanded": "when expanded",
  "isEditing": "while editing",
  "!hasValue": "while empty",
  "!selectedOption": "while no option is selected",
  "fullWidth": "when fullWidth",
  "fullScreen": "when fullScreen",
  "swipeable": "when swipeable",
  "modal": "when modal",
  "centered": "when centered",
  "expandOnPrint": "when expandOnPrint",
  "maxLength != null && currentLength >= maxLength": "when the length reaches maxLength",
  "maxLength != null && currentLength >= maxLength * 0.9": "at 90% of maxLength or more",
  "atOrNearLimit": "at 90% of maxLength or more",
  "isDisabled": "when disabled",
  "size": "when size is set",
  "shape": "when shape is set",
  "highlighted": "on the highlighted option",
  "hasSelection": "while a value is selected",
  "separatorBefore": "when the option sets separatorBefore",
  "invalid": "when error is set",
  "error || nativeInvalid": "when error is set or the native field is invalid",
  "showError": "when error is set",
  "striped": "when striped",
  "selectedOptions.length === 0": "while nothing is selected",
};

/** Per component, where one name means something narrower than the shared reading. */
const PRESENT_PROSE_BY_COMPONENT = {
  TabPanel: { overflowingEdge: "while a horizontal tab row overflows, naming the edge(s) with more tabs" },
  Accordion: { "context.pendingItem === value": "while its preventClose promise is pending" },
  Loader: {
    'trackBg === "currentColor"': "on CircularLoader's track circle, while no trackColor is passed",
    prefersReducedMotion: "while motion is reduced (reduceMotion or the OS setting; unstyled too, except on CircularLoader)",
  },
  Table: {
    isGroupRow: "on a group header row",
    "getColumnFilterValues(columnId).length > 0": "while the column has a filter applied",
    active: "while the column has a filter applied",
    isPinned: "while the column is pinned",
    pinned: "while the column is pinned",
    'iconPos !== "none"': "while the cell shows its icon",
    isStriped: "on every second row, when striped",
    "striped && rowIndex % 2 === 1": "on every second row, when striped",
    sortDir: "while the column is sorted; holds asc or desc",
    canEdit: "on a cell that can be edited",
    isExpanded: "on an expanded row",
    expanded: "on an expanded row",
    isGrouped: "on a cell in a grouped column",
    onRowClick: "when onRowClick is set",
    "dragRowIndex === rowIndex": "on the row being dragged",
    "header.column.getIsResizing()": "on a header while its column is being resized",
    "dragRowIndex !== null && dropRowIndex === rowIndex && dragRowIndex !== rowIndex": "on the row a dragged row would drop beside; holds which side",
  },
  Checkbox: { 'typeof size === "string"': "when size is a preset (sm, md or lg), not a number" },
  OtpInput: { "valueArray[index]": "on a box holding a character", "!!valueArray[index]": "on a box holding a character", filled: "on a box holding a character" },
  Avatar: { "src && !imageError": "while a src is set and has not failed to load" },
  Toast: { "toast.evicted": "while a toast pushed out by maxToasts fades out" },
  Breadcrumb: {
    shouldTruncate: "while the trail is collapsed behind the ellipsis",
    "!isDisabled && (!!item.onClick || !!onItemClick)": "on a crumb that can be clicked (it has onClick, or onItemClick is set) and is not disabled",
  },
  CascadingDropdown: {
    isFocused: "on the highlighted option",
    "children.length > 0 || option.hasChildren": "on an option that opens a submenu",
  },
  CountryFlag: {
    normalizedCode: "when code is set; holds it lower-cased",
    hasError: "when the flag image fails to load",
    "!showFallback && !isImageLoaded": "while the flag image loads",
  },
  DatePicker: {
    isActive: "on the preset matching the current value",
    isDisabled: "on a day that cannot be picked",
    "day.isDisabled": "on a day that cannot be picked",
    atFirstMonth: "on the previous-month button, at the earliest month minDate allows",
    atLastMonth: "on the next-month button, at the latest month maxDate allows",
    isInRange: "on a day inside the selected range",
    isMarked: "on a day with a marker",
    "marker?.type": "on a day with a marker; holds its type",
    isOutside: "on a day from the previous or next month",
    isRangeEnd: "on the range's last day",
    isRangeStart: "on the range's first day",
    "isToday && showTodayIndicator": "on today, when showTodayIndicator is on",
  },
  Dropdown: { isDisabled: "on a disabled option", "option.disabled": "on a disabled option" },
  InternationalPhoneInput: {
    "error || hasValidationError": "when error is set or the number fails validation",
    "success && !displayError": "when success is set and no error shows",
    "displayError && displayErrorMessage": "error, on the message while an error message shows",
    "displaySuccess && displaySuccessMessage": "success, on the message while a success message shows",
  },
  Pagination: {
    "activeOptionIndex === index": "on the highlighted option",
    "selectedValue === option": "on the selected option",
    "safeCurrentPage === item": "on the current page button",
    "disabled || isFirstPage": "on the previous button, when disabled or on the first page",
    "disabled || isLastPage": "on the next button, when disabled or on the last page",
  },
  RadioButton: {
    isDisabled: "when the radio or its group is disabled",
    "disabledProp || ctx.disabled": "when the radio or its group is disabled",
    valid: "when the group's success is set and error is not",
  },
  Slider: {
    inRange: "on a mark inside the selected range",
    onFillEdge: "on a mark at the edge of the filled range",
  },
  Stepper: {
    'status === "error"': "on a step whose status is error",
    'labelPosition === "bottom"': "when labelPosition is bottom",
    rootDisabled: "when disabled",
    isDisabled: "when the Stepper or the step is disabled",
    isClickable: "on a step that can be clicked",
  },
  TimePicker: {
    "error || rangeError || !!revertedText": "when error is set, a typed time is out of range, or typed text that is not a time was reverted",
    "clockSheet !== null": "while the clock opens as a sheet centred in the viewport",
    isInner: "on an hour on the inner ring of the 24-hour clock",
    isDisabled: "on a clock number outside minTime/maxTime",
    'selectionMode === "hours"': "on the hours control while picking hours",
    'selectionMode === "minutes"': "on the minutes control while picking minutes",
    'displayValue.period === "AM"': "on the AM button while AM is selected",
    'displayValue.period === "PM"': "on the PM button while PM is selected",
  },
};

/**
 * `item.disabled` in AccordionTrigger and `disabled` in AccordionItem are one
 * condition read through a different object: the context or the option a part
 * was handed. Compared as written they disagreed and the row said "varies".
 */
const OWNER = /^(!?)(?:item|context|ctx|config|props|state|group|groupCtx|groupContext|option|opt|step|tab|cell|row|column|day)(?:\?)?\./;
const withoutOwner = (text) => text?.replace(OWNER, "$1") ?? null;

function presentPhrase(site, component) {
  if (!site.condition) return site.part ? `on ${site.part}` : "always";
  const local = PRESENT_PROSE_BY_COMPONENT[component] ?? {};
  // The component's own wording first, whatever form it is keyed on. In the
  // shared table the alias wins: Button's `isDisabled` is `disabled || loading`,
  // and the generic reading of the name would drop the loading half.
  const asWritten = [site.condition, withoutOwner(site.condition)];
  const aliased = [site.conditionAlias, withoutOwner(site.conditionAlias)];
  for (const key of [...asWritten, ...aliased]) if (key && local[key]) return local[key];
  for (const key of [...aliased, ...asWritten]) if (key && PRESENT_PROSE[key]) return PRESENT_PROSE[key];
  return `when ${withoutOwner(site.conditionAlias ?? site.condition).replace(/^!!/, "")}`;
}

/**
 * Where the sites of one attribute disagree, each condition with the elements
 * it is on — "when disabled (on trigger); while open (on content)" — rather
 * than "varies", which told a reader there was an answer and withheld it.
 * Tooltip's `data-state` is on the trigger always and on the content only
 * while it is open; that is two facts, and both fit in the cell.
 */
function perElement(all, component) {
  const groups = new Map();
  for (const site of all) {
    const phrase = site.condition ? presentPhrase(site, component) : "always";
    const label = ELEMENT_NAMES[component]?.[site.part ?? site.element] ?? site.part ?? site.element;
    if (!groups.has(phrase)) groups.set(phrase, new Set());
    if (label) groups.get(phrase).add(label);
  }
  // Fewer labels first reads worse than the order the source has; keep it.
  return [...groups.entries()]
    .map(([phrase, labels]) => (labels.size && !/^on |, on /.test(phrase) ? `${phrase} (on ${[...labels].join(", ")})` : phrase))
    .join("; ");
}

/**
 * What the syntax cannot show, said once with its reason. Each entry names an
 * attribute the extraction must still find: one the component stops emitting
 * is a problem, not a row that quietly lives on.
 */
const DATA_ATTRIBUTE_FACTS = {
  Tooltip: {
    // The content element mounts only while open, so its literal `data-state="open"`
    // and its `data-side` read as "always" to a walk of the JSX.
    "data-state": { when: "always on the trigger (open or closed); on the content (role=tooltip) it is open, while open" },
    "data-side": { when: "on the content while open: the side it opened on, after any flip" },
  },
  Stepper: {
    // Both sites are connectors, rendered only between steps.
    "data-next-status": { when: "on the connector after each step except the last; holds the next step's status" },
    // The literal `data-clickable="true"` sites are the trigger buttons, which
    // render only for a step that can be clicked.
    "data-clickable": { when: "on a step that can be clicked: its item and its trigger buttons" },
  },
  OtpInput: {
    "data-group": { when: "on each group wrapper when groups is set; holds its index (0, 1, …)" },
  },
  TimePicker: {
    "data-position": { values: ["bottom", "top"], when: "on the list in dropdown mode: the side it opened on" },
    "data-loading-indicator": { when: "on the spinner, while loading" },
  },
  SearchableDropdown: {
    "data-error": { when: "when error is set, or the native field is invalid (on the trigger); on the load-failure message in the list" },
  },
  CascadingDropdown: {
    "data-error": { when: "when error is set (on the root and trigger); on the load-failure message in the menu" },
  },
};

/** Where a tag says less than the part it draws. */
const ELEMENT_NAMES = {
  Pagination: { MenuSurface: "the rows-per-page menu" },
};

/** What an element is called on the page: its `classes` slot, else its tag. */
function elementLabel(element, sf) {
  if (!element || !(ts.isJsxOpeningElement(element) || ts.isJsxSelfClosingElement(element))) return null;
  for (const attr of element.attributes.properties) {
    if (!ts.isJsxAttribute(attr) || attr.name.getText(sf) !== "className" || !attr.initializer) continue;
    let slot = null;
    const find = (n) => {
      if (slot) return;
      if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.name) && /(^|\.)(\w*[cC]lasses|cls)$/.test(n.expression.getText(sf))) {
        slot = n.name.text;
        return;
      }
      ts.forEachChild(n, find);
    };
    find(attr.initializer);
    if (slot) return slot;
  }
  const tag = element.tagName.getText(sf);
  return /^[a-z]/.test(tag) ? `<${tag}>` : tag;
}

/** `const triggerProps = { "data-state": … }` is the trigger's. */
function propsObjectLabel(node, sf) {
  let n = node.parent;
  while (n && !ts.isVariableDeclaration(n) && !ts.isReturnStatement(n) && !ts.isSourceFile(n)) n = n.parent;
  if (n && ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) {
    const label = n.name.text.replace(/(Props|Attrs|Attributes|DataAttrs)$/, "");
    return label && label !== n.name.text ? label : null;
  }
  return null;
}

/** CSS custom properties the component sets on its own elements. */
function cssVariablesOf(name) {
  const found = new Set();
  for (const file of walkSource(join(SRC, name))) {
    const text = readFileSync(file, "utf8");
    // A style-object key: `{ "--cl-foo": value }`
    for (const m of text.matchAll(/["'](--[a-z][a-z0-9-]*)["']\s*:/g)) found.add(m[1]);
    // …and a direct write: `el.style.setProperty("--cl-foo", value)`. Accordion
    // sets its content height that way, so the variable that is now the whole
    // animation contract was documented nowhere a consumer would look.
    for (const m of text.matchAll(/setProperty\(\s*["'](--[a-z][a-z0-9-]*)["']/g)) found.add(m[1]);
    // …and a name held in a constant map: `CSS_VARS = { thumbBg: "--switch-thumb-bg" }`.
    // Switch declares all seven of its variables that way and applies them
    // through that map, so neither pattern above saw them and its page showed
    // no CSS custom properties at all — while its own demo page has a section
    // theming the component with them.
    for (const m of text.matchAll(/:\s*["'](--[a-z][a-z0-9-]*)["']/g)) found.add(m[1]);
    // …and a name held in a constant: `const DIR_VAR = "--cl-linear-loader-dir"`,
    // which LinearLoader writes through a computed key the patterns above miss.
    for (const m of text.matchAll(/\bconst\s+[A-Z_a-z$][\w$]*\s*=\s*["'](--[a-z][a-z0-9-]*)["']/g)) found.add(m[1]);
  }
  return [...found].sort();
}

/** ── assembly ─────────────────────────────────────────────────────────── */

const docs = [];
const problems = [];

for (const name of COMPONENTS) {
  if (!existsSync(aiPath(name))) {
    problems.push(`${name}: no ${name.toUpperCase()}.ai.md`);
    continue;
  }
  const subpath = subpathOf(name);
  if (!subpath) problems.push(`${name}: no public subpath in package.json exports`);

  const schemaPath = join(SRC, name, `${name}.schema.json`);
  const schema = existsSync(schemaPath) ? JSON.parse(readFileSync(schemaPath, "utf8")) : {};
  const text = readFileSync(aiPath(name), "utf8");
  const summary = (/^>\s*(.+)$/m.exec(text)?.[1] ?? schema.description ?? "").trim();

  const code = basicUsage(name);
  if (!code) problems.push(`${name}: no Basic Usage tsx block`);

  const anatomy = code ? anatomyOf(code, tagsOf(name)) : null;
  if (!anatomy) problems.push(`${name}: the Basic Usage example renders no library tag`);

  const keyboard = keyboardOf(name);
  if (!keyboard) problems.push(`${name}: no "## Keyboard Interactions" section`);

  /**
   * A `oneOf` schema documents its props in branches, not at the root.
   *
   * Four components are shaped that way — Accordion, BrandLogo, Loader and
   * RadioButton — and reading only `schema.properties` showed the site an
   * empty API table for the two that have no flat root: `RadioButton`'s own
   * nine props, `classes` among them, were documented in the schema and
   * displayed nowhere. The branch named for the component is its root; any
   * other branch is a component in its own right, so it joins the
   * sub-component tables unless one is already there.
   */
  const branches = schema.oneOf ?? [];
  const ownBranch = branches.find((b) => b.title === name);
  const props = propsFrom(
    { ...(ownBranch?.properties ?? {}), ...(schema.properties ?? {}) },
    [...(ownBranch?.required ?? []), ...(schema.required ?? [])],
  );
  const subComponents = Object.entries(schema.subComponents ?? {}).map(([tag, sub]) => ({
    name: tag,
    props: propsFrom(sub.properties, sub.required),
  }));
  for (const branch of branches) {
    if (!branch.title || branch.title === name) continue;
    if (subComponents.some((sc) => sc.name === branch.title)) continue;
    subComponents.push({ name: branch.title, props: propsFrom(branch.properties, branch.required) });
  }

  const classes = classesOf(name);
  docs.push({
    name,
    subpath,
    summary,
    anatomy,
    parts: partsOf(name, anatomy, classes),
    props,
    subComponents,
    classes,
    shapes: shapesOf(name),
    dataAttributes: dataAttributesOf(name, schema),
    cssVariables: cssVariablesOf(name),
    accessibility: accessibilityOf(name),
    keyboard,
    snippets: code
      ? {
          react: code,
          next: needsClientBoundary(code) ? `"use client";\n\n${code}` : code,
          needsClientBoundary: needsClientBoundary(code),
        }
      : null,
  });
}

/** ── output ───────────────────────────────────────────────────────────── */

const siteFile = `// GENERATED by scripts/build-component-docs.mjs — do not edit.
//
// The component pages' Anatomy, API Reference, Accessibility and Keyboard
// Interactions, plus the copy-paste snippets, read out of the same schemas and
// .ai.md files that \`doc-truth.contract\` gates. Editing this file by hand puts
// the site back where it was: a second copy that drifts.
//
// Regenerate: node scripts/build-component-docs.mjs

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string;
}

export interface KeyboardRow {
  keys: string;
  description: string;
}

export interface MemberDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface DataAttributeDoc {
  name: string;
  /** The literal values it takes, when the source enumerates them. */
  values: string[];
  /** When it is present, in a reader's words; where its elements disagree, each condition with the elements it is on. */
  when: string;
}

export interface PartLine {
  code: string;
  /** \`required\`, \`optional\`, or empty for a closing tag. */
  mark: string;
}

export interface SlotDoc {
  /** The component the slot belongs to, \`Accordion\` or \`AccordionShimmer\`. */
  part: string;
  slot: string;
  /** The element(s) its class is applied to, read from the source. */
  element: string;
  description: string;
}

export interface PartsDoc {
  /** A consumer must place a second public tag for it to work. */
  composing: boolean;
  why: string | null;
  /** The required tag tree, for a composing component only. */
  tree: PartLine[] | null;
  /** Optional sub-tags inside the component's own tag. */
  usage: PartLine[] | null;
  slots: SlotDoc[];
}

export interface ComponentDoc {
  name: string;
  subpath: string;
  summary: string;
  anatomy: string;
  parts: PartsDoc;
  props: PropDoc[];
  subComponents: { name: string; props: PropDoc[] }[];
  classes: { map: string; keys: MemberDoc[] }[];
  shapes: { name: string; description: string; members: MemberDoc[] }[];
  dataAttributes: DataAttributeDoc[];
  cssVariables: string[];
  accessibility: string[];
  keyboard: { note: string; rows: KeyboardRow[] } | null;
  snippets: { react: string; next: string; needsClientBoundary: boolean } | null;
}

export const COMPONENT_DOCS: Record<string, ComponentDoc> = ${JSON.stringify(
  Object.fromEntries(docs.map((d) => [d.name, d])),
  null,
  2,
)};

export const documentedComponents = Object.keys(COMPONENT_DOCS);
`;

const snippetFiles = new Map();
for (const doc of docs) {
  if (!doc.snippets) continue;
  snippetFiles.set(`react/${doc.name}.tsx`, `${doc.snippets.react}\n`);
  snippetFiles.set(`next/${doc.name}.tsx`, `${doc.snippets.next}\n`);
}
// An index per flavour so the bundler compiles them, not only tsc.
for (const flavour of ["react", "next"]) {
  const names = docs.filter((d) => d.snippets).map((d) => d.name);
  snippetFiles.set(
    `${flavour}/index.ts`,
    `// GENERATED by scripts/build-component-docs.mjs — do not edit.\n` +
      `// Every copy-paste snippet the site offers, so the matrix compiles them.\n` +
      // Extensionless, unlike the repo's own imports: this file is scaffolded
      // into consumer apps, and Next resolves "./Accordion.js" literally
      // rather than mapping it to the .tsx the way tsc does.
      names.map((n) => `export { default as ${n} } from "./${n}";`).join("\n") +
      `\n`,
  );
}

function compare(path, content) {
  const existing = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (existing === content) return true;
  if (CHECK) return false;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf8");
  return true;
}

let drifted = [];
if (!compare(OUT_SITE, siteFile)) drifted.push(OUT_SITE);
for (const [rel, content] of snippetFiles) {
  if (!compare(join(OUT_SNIPPETS, rel), content)) drifted.push(join(OUT_SNIPPETS, rel));
}
if (!CHECK) {
  // A component that loses its snippet must lose its file too.
  for (const flavour of ["react", "next"]) {
    const dir = join(OUT_SNIPPETS, flavour);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (!snippetFiles.has(`${flavour}/${file}`)) rmSync(join(dir, file));
    }
  }
}


/** ── what `--check` asserts beyond "the output matches its source" ───────
 *
 * `--check` regenerated the file and diffed it, so every defect that lived in
 * the source was reproduced faithfully and reported as being in step. It
 * passed on all seven of these:
 *
 *   1  32 hand-written Accessibility sections beside the generated one
 *   2  28 keyboard tables carrying their own header as row 1
 *   3  markdown that reached the page as literal asterisks and backticks
 *   4  internal rule numbers and ADR citations in the shipped types
 *   5  158 props showing "-" for a default the source defines
 *   6  one prop rendering two ways; and the schema's ARIA attributes with no row
 *   7  RTL claims days after RTL was recorded unsupported
 *   8  (a section silently disappearing — a guard, not something observed)
 */

const SECTION_RECORD = join(root, "docs/adr/002-doc-sections.json");
const GENERATED_SECTION_TITLES = [
  "Anatomy", "API Reference", "Class overrides", "Data attributes", "Types",
  "CSS custom properties", "Accessibility", "Keyboard Interactions",
  "Copy and paste", "Setup",
];
const INTERNAL_VOCABULARY =
  /\bADR\b|\bR\d+\b|precedent ledger|ancestor clause|migration table|part selector|waived key|\bNOVEL\b|\bVERIFIED\b|src\/__tests__|\.contract\b/;
/** What `Inline` renders. Anything else is markdown the reader will see raw. */
const RENDERED_MARKDOWN = /\*\*[^*]+\*\*|`[^`]+`/g;

/** The section set each component is expected to carry. */
const sectionsOf = (doc) => [
  "Anatomy",
  ...(doc.props.length || doc.subComponents.length ? ["API Reference"] : []),
  ...(doc.dataAttributes.length ? ["Data attributes"] : []),
  ...(doc.shapes.length ? ["Types"] : []),
  ...(doc.cssVariables.length ? ["CSS custom properties"] : []),
  ...(doc.accessibility.length ? ["Accessibility"] : []),
  ...(doc.keyboard ? ["Keyboard Interactions"] : []),
];

/** Every description a reader sees, labelled by where it is. */
const everyText = (doc) => {
  const out = [];
  for (const p of doc.props) out.push([`prop ${p.name}`, p.description]);
  for (const sc of doc.subComponents)
    for (const p of sc.props) out.push([`${sc.name}.${p.name}`, p.description]);
  for (const c of doc.classes)
    for (const k of c.keys) out.push([`${c.map}.${k.name}`, k.description]);
  for (const sh of doc.shapes) {
    out.push([`shape ${sh.name}`, sh.description]);
    for (const m of sh.members) out.push([`${sh.name}.${m.name}`, m.description]);
  }
  for (const a of doc.accessibility) out.push(["accessibility", a]);
  if (doc.keyboard) {
    out.push(["keyboard note", doc.keyboard.note]);
    for (const r of doc.keyboard.rows) out.push([`keyboard ${r.keys}`, r.description]);
  }
  return out.filter(([, t]) => t);
};

/** Destructuring defaults inside the declaration named `tag`. */
function sourceDefaults(tag, files) {
  for (const file of files) {
    const sf = parse(file);
    let out = null;
    const visit = (node) => {
      const isTag =
        (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === tag) ||
        (ts.isFunctionDeclaration(node) && node.name?.text === tag);
      if (isTag) {
        const found = new Set();
        const scan = (inner) => {
          if (ts.isBindingElement(inner) && ts.isIdentifier(inner.name) && inner.initializer)
            found.add(inner.name.text);
          ts.forEachChild(inner, scan);
        };
        scan(node);
        if (found.size) { out = found; return; }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    if (out) return out;
  }
  return new Set();
}

/** `Owner.aria-x` for every ARIA attribute a component's schema declares, read the way the tables are built. */
function declaredAriaOf(name) {
  const schemaPath = join(SRC, name, `${name}.schema.json`);
  if (!existsSync(schemaPath)) return [];
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const owners = [
    [name, schema.properties],
    ...Object.entries(schema.subComponents ?? {}).map(([tag, sub]) => [tag, sub?.properties]),
    ...(schema.oneOf ?? []).filter((b) => b.title).map((b) => [b.title, b.properties]),
  ];
  return [...new Set(owners.flatMap(([owner, properties]) =>
    Object.keys(properties ?? {}).filter((p) => /^aria-/.test(p)).map((p) => `${owner}.${p}`)))];
}

function auditDocs(docs, opts = {}) {
  const found = [];
  const add = (n, where, msg) => found.push({ n, where, msg });
  const pageTitles = opts.pageTitles ?? readPageTitles();
  const rtlUnsupported = opts.rtlUnsupported ?? /RTL is not supported/i.test(
    existsSync(join(root, "RELEASE-READINESS.md"))
      ? readFileSync(join(root, "RELEASE-READINESS.md"), "utf8")
      : "",
  );
  const record = opts.record ?? (existsSync(SECTION_RECORD)
    ? JSON.parse(readFileSync(SECTION_RECORD, "utf8"))
    : null);

  for (const doc of docs) {
    // 1. a page may not hand-write a section the generator emits
    for (const title of pageTitles.get(doc.name) ?? [])
      if (GENERATED_SECTION_TITLES.includes(title))
        add(1, doc.name, `the demo page hand-writes a "${title}" section the generator already emits`);

    // 2. a table row may not be its own header
    for (const row of doc.keyboard?.rows ?? [])
      if (/^keys?$/i.test(row.keys.trim()))
        add(2, doc.name, `the keyboard table carries its header as a data row ("${row.keys} | ${row.description}")`);

    for (const [where, text] of everyText(doc)) {
      // 3. markdown the renderer does not render
      const leftover = text.replace(RENDERED_MARKDOWN, "");
      if (/\*\*|`/.test(leftover))
        add(3, doc.name, `${where} carries markdown that will render literally: ${JSON.stringify(text.slice(0, 60))}`);

      // 4. internal vocabulary in something a consumer reads
      if (INTERNAL_VOCABULARY.test(text))
        add(4, doc.name, `${where} cites internal vocabulary: ${JSON.stringify(text.slice(0, 60))}`);

      // 7. a claim the release record contradicts
      if (rtlUnsupported && /\bfull RTL\b|\bRTL support\b|RTL-aware/i.test(text))
        add(7, doc.name, `${where} claims RTL support, which RELEASE-READINESS.md records as unsupported`);
    }

    // 5. "-" where the source defines a default
    const dir = join(SRC, doc.name);
    if (existsSync(dir)) {
      const files = walkSource(dir);
      const groups = [[doc.name, doc.props], ...doc.subComponents.map((sc) => [sc.name, sc.props])];
      for (const [tag, props] of groups) {
        const defaults = sourceDefaults(tag, files);
        for (const p of props)
          if (p.default === null && !p.required && defaults.has(p.name))
            add(5, doc.name, `${tag}.${p.name} renders "-" but the source assigns it a default`);
      }
    }

    // 6. one vocabulary for types, and a row for every ARIA attribute the
    // schema declares. The floor is the schema's own list, so a filter that
    // comes back fails here instead of reading as a clean regeneration.
    const declared = (opts.declaredAria ?? declaredAriaOf)(doc.name);
    const rows = new Set([
      ...doc.props.map((p) => `${doc.name}.${p.name}`),
      ...doc.subComponents.flatMap((sc) => sc.props.map((p) => `${sc.name}.${p.name}`)),
    ]);
    for (const at of declared)
      if (!rows.has(at)) add(6, doc.name, `${at} is declared in the schema and has no row`);
    //
    // Not "one rendering per prop name": two components may genuinely take
    // different types for a `size`, and flagging that would be noise. What made
    // one prop render two ways was a vocabulary split — root rows came from the
    // JSON schema and said `object`, sub-component rows came from the types and
    // said `ReactNode` — plus a `| undefined` the required column already
    // carries. Both are objective and neither fires on a real difference.
    const groups = [["", doc.props], ...doc.subComponents.map((sc) => [sc.name, sc.props])];
    for (const [sub, props] of groups)
      for (const p of props) {
        const at = `${sub ? sub + "." : ""}${p.name}`;
        if (p.type === "object")
          add(6, doc.name, `${at} renders as "object" — a JSON-Schema word that names nothing a reader can import`);
        // An em dash in the Type column says nothing about what to pass, and
        // "array" says only half. build-subcomponent-schemas fills both from
        // the declaration; one left means the schema has no type to read.
        if (p.type === "—" || p.type === "array" || /\barray\b/.test(p.type))
          add(6, doc.name, `${at} renders "${p.type}" as its type — give the schema a type or an x-tsType`);
        // Only a top-level `| undefined`, which is what the renderer strips.
        // A nested one inside a function or component type is part of that
        // type's own shape and is not this rule's business.
        if (dropUndefined(p.type) !== p.type)
          add(6, doc.name, `${at} renders "${p.type}"; the required column already says it is optional`);
      }

    // 8. a section the record says this component carries has gone
    if (record?.[doc.name]) {
      const now = new Set(sectionsOf(doc));
      for (const section of record[doc.name])
        if (!now.has(section)) add(8, doc.name, `has lost its "${section}" section`);
    }
  }

  return found;
}

/** Hand-written `<Section title="...">` titles, per demo page. */
function readPageTitles() {
  const titles = new Map();
  const dir = join(root, "src/pages/demo");
  if (!existsSync(dir)) return titles;
  for (const file of readdirSync(dir)) {
    const m = /^(.+)Demo\.tsx$/.exec(file);
    if (!m) continue;
    const text = readFileSync(join(dir, file), "utf8");
    titles.set(m[1], [...text.matchAll(/title="([^"]+)"/g)].map((x) => x[1]));
  }
  return titles;
}


/**
 * Each assertion, shown failing on a planted violation. A rule that stops
 * matching reports nothing, which reads exactly like a clean run — and this
 * whole audit exists because a check that only diffed its own output read
 * exactly like a clean run for seven real defects.
 */
function auditSelfCheck() {
  const base = {
    name: "Planted", subpath: "@chumlab/ui/planted", summary: "", anatomy: "",
    props: [], subComponents: [], classes: [], shapes: [], dataAttributes: [],
    cssVariables: [], accessibility: [], keyboard: null, snippets: null,
  };
  const run = (doc, opts) =>
    new Set(auditDocs([{ ...base, ...doc }], { pageTitles: new Map(), rtlUnsupported: true, record: null, ...opts }).map((f) => f.n));

  const bit = new Set();
  for (const n of run({}, { pageTitles: new Map([["Planted", ["Accessibility"]]]) })) bit.add(n);
  for (const n of run({ keyboard: { note: "", rows: [{ keys: "Key", description: "Behaviour" }] } })) bit.add(n);
  for (const n of run({ accessibility: ["a *lone* asterisk and an unclosed ` backtick"] })) bit.add(n);
  for (const n of run({ accessibility: ["ADR 002 R9 ancestor clause"] })) bit.add(n);
  for (const n of run({}, { declaredAria: () => ["Planted.aria-label"] })) bit.add(n);
  for (const n of run({ accessibility: ["Full RTL support with reversed keyboard navigation"] })) bit.add(n);
  for (const n of run({}, { record: { Planted: ["Anatomy", "Keyboard Interactions"] } })) bit.add(n);
  // 5 needs a real component: Accordion's own source assigns `loop`.
  const five = auditDocs(
    [{ ...base, name: "Accordion", props: [{ name: "loop", type: "boolean", required: false, default: null, description: "x" }] }],
    { pageTitles: new Map(), rtlUnsupported: true, record: null },
  ).map((f) => f.n);
  for (const n of five) bit.add(n);

  // Rule 6's type half on its own: the ARIA plant above already sets bit 6,
  // so a Type column reading an em dash or "array" is planted separately.
  for (const type of ["—", "array", "number | array"]) {
    const typed = run({ props: [{ name: "value", type, required: false, default: null, description: "x" }] });
    if (!typed.has(6)) {
      console.error(`✗ self-check: a prop typed "${type}" was not reported`);
      process.exit(1);
    }
  }

  // A DATA_ATTRIBUTE_FACTS entry for an attribute the component no longer
  // renders must be a problem, or the override outlives what it describes.
  {
    const saved = DATA_ATTRIBUTE_FACTS.Accordion;
    const before = problems.length;
    DATA_ATTRIBUTE_FACTS.Accordion = { "data-planted-gone": { when: "never" } };
    dataAttributesOf("Accordion", {});
    const caught = problems.length > before;
    problems.length = before;
    if (saved) DATA_ATTRIBUTE_FACTS.Accordion = saved; else delete DATA_ATTRIBUTE_FACTS.Accordion;
    if (!caught) {
      console.error("✗ self-check: a DATA_ATTRIBUTE_FACTS entry for an attribute the component does not render was not reported");
      process.exit(1);
    }
  }

  const missed = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => !bit.has(n));
  if (missed.length) {
    console.error(`✗ self-check: assertion(s) ${missed.join(", ")} did not fire on a planted violation`);
    process.exit(1);
  }
  console.log("✓ self-check: all eight assertions bite");
}

if (RECORD_SECTIONS) {
  const record = Object.fromEntries(docs.map((d) => [d.name, sectionsOf(d)]));
  writeFileSync(SECTION_RECORD, `${JSON.stringify(record, null, 2)}\n`, "utf8");
  console.log(`✓ recorded the section set for ${docs.length} component(s)`);
}

if (SELF_CHECK) auditSelfCheck();

const audit = auditDocs(docs);
if (audit.length) {
  const byRule = new Map();
  for (const f of audit) byRule.set(f.n, (byRule.get(f.n) ?? 0) + 1);
  console.error(`✗ ${audit.length} documentation defect(s) the generated file reproduces faithfully:`);
  for (const [n, count] of [...byRule.entries()].sort((a, b) => a[0] - b[0]))
    console.error(`    assertion ${n}: ${count}`);
  for (const f of audit.slice(0, 20)) console.error(`    [${f.n}] ${f.where}: ${f.msg}`);
  if (audit.length > 20) console.error(`    … and ${audit.length - 20} more`);
  process.exit(1);
}

if (problems.length) {
  console.error(`✗ ${problems.length} component(s) cannot be documented from their source:`);
  for (const p of problems) console.error(`    ${p}`);
  process.exit(1);
}

if (CHECK && drifted.length) {
  console.error(
    `✗ ${drifted.length} generated file(s) are out of date. Run \`node scripts/build-component-docs.mjs\`:\n` +
      drifted.map((f) => `    ${f.replace(`${root}/`, "")}`).join("\n"),
  );
  process.exit(1);
}

console.log(
  CHECK
    ? `✓ component docs in step: ${docs.length} components, ${snippetFiles.size - 2} snippets`
    : `✓ wrote docs for ${docs.length} components and ${snippetFiles.size - 2} snippets`,
);
