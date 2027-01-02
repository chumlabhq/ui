// Copy-paste code for every demo on a component page, extracted from the page.
//
// The pages render eight to forty examples each and only Basic Usage carried a
// copy block, which reads as "the rest are not available". These snippets come
// out of the demo page's own JSX at build time, so the code shown is the code
// rendering above it and drift is impossible by construction. Basic Usage keeps
// its .ai.md source in `build-component-docs.mjs` — that one is also the
// codegen input and is compiled by the consumer matrix.
//
// A demo section is only worth a copy button if what it renders can be pasted
// and run. The extractor therefore resolves every free identifier in the
// section against the page, and emits nothing when it cannot:
//
//   library / react import  → an import in the snippet
//   pure const declaration  → inlined ahead of the component, transitively
//   `useState` pair         → hoisted into the snippet's body
//   `c.*` page styling      → the resolved class string, light theme
//   anything else           → no snippet, with the reason recorded
//
// The last line is the point. A snippet that references a handler defined
// three sections up compiles here and fails in the consumer's editor, which is
// worse than no copy button.
//
//   node scripts/build-demo-snippets.mjs           write
//   node scripts/build-demo-snippets.mjs --check   fail if the output drifted
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { resolve, dirname, join } from "node:path";
import { rmOwnedDir, writeOwnedManifest } from "./rm-owned-dir.mjs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const SELF_CHECK = process.argv.includes("--self-check");
const DEMOS = join(root, "src/pages/demo");
const OUT_SITE = join(root, "src/pages/demo/generated/demoSnippets.ts");
const OUT_SNIPPETS = join(root, "scripts/consumers/_app/snippets/demo");

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/**
 * The `classes` keys each component actually has, from its schema.
 *
 * The demo pages' styling objects carry keys the components ignore — dead
 * styling that has never applied. It is invisible on the page because
 * `classes={c.accordion}` is a variable, and TypeScript only excess-property
 * checks an object literal; inlining the object into a snippet is what makes
 * it visible. Fourteen distinct keys across the pages, `wrapper` on eight
 * components alone.
 *
 * They are dropped from the snippet rather than copied into it. A snippet is
 * teaching material, and `doc-truth.contract` already forbids a `classes`
 * example naming a key the component does not have — emitting one here would
 * be the same defect in a new place, and it would not compile for whoever
 * pasted it. `demoSnippets.skipped.json` records every one that was dropped.
 */
const CLASSES_KEYS = new Map();
for (const dir of readdirSync(join(root, "src/components"))) {
  const schemaPath = join(root, "src/components", dir, `${dir}.schema.json`);
  if (!existsSync(schemaPath)) continue;
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  // `oneOf` schemas keep their props in branches. Reading only the root meant
  // RadioButton and Loader were never validated at all, which is why seven
  // dead `classes` keys survived this check and only `satisfies` found them.
  const branches = [schema, ...(schema.oneOf ?? [])];
  for (const branch of branches) {
    const keys = Object.keys(branch.properties?.classes?.properties ?? {});
    if (!keys.length) continue;
    const target = branch.title && branch !== schema ? branch.title : dir;
    CLASSES_KEYS.set(target, new Set([...(CLASSES_KEYS.get(target) ?? []), ...keys]));
  }
}
const droppedKeys = [];

/** Same rule as build-component-docs.mjs: match on the component's own name. */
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

/** Peer dependencies: present in any app that uses the component needing them. */
const PEERS = new Set(Object.keys(pkg.peerDependencies ?? {}));

/**
 * A peer dependency, or one of its subpaths. `date-fns/locale` is date-fns, and
 * DatePicker's Locale Support had no Show code because only the bare package
 * name counted as one.
 */
const peerOf = (spec) => [...PEERS].find((p) => spec === p || spec.startsWith(`${p}/`)) ?? null;

/**
 * The published subpath for a page import of any library module, not only a
 * component's index: `../../components/InternationalPhoneInput/validators/index.js`
 * is `@chumlab/ui/phone-validators`. Read off the package's own exports table, so
 * a module that is not published maps to nothing rather than to a guess.
 */
function publishedPathOf(raw) {
  const m = /(components\/.+?)(?:\.js)?$/.exec(raw);
  if (!m) return null;
  const wanted = m[1].replace(/\/index$/, "/index");
  for (const [key, target] of Object.entries(pkg.exports)) {
    const file = typeof target === "string" ? target : target.import?.default ?? target.default ?? "";
    const built = String(file).replace(/^\.\/dist\//, "").replace(/\.js$/, "");
    if (built === wanted || built === `${wanted}/index`) return key.replace(/^\./, "@chumlab/ui");
  }
  return null;
}

/** Names a snippet may use without importing or declaring them. */
const GLOBALS = new Set([
  "console", "window", "document", "navigator", "Math", "Date", "JSON", "Object", "Array",
  "String", "Number", "Boolean", "Set", "Map", "WeakMap", "Promise", "Error", "RegExp",
  "setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame",
  "undefined", "NaN", "Infinity", "Fragment", "isNaN", "parseInt", "parseFloat", "alert", "prompt", "confirm",
  "FormData", "Symbol", "ResizeObserver", "getComputedStyle",
]);

/** React hooks a snippet can carry itself. Anything else is page machinery. */
const PORTABLE_HOOKS = new Set(["useState", "useMemo", "useCallback", "useRef", "useEffect", "useId"]);

/** Does `node` call a hook (`useX(…)` or `React.useX(…)`) outside any nested function? */
function containsHookCall(node, sf) {
  if (ts.isCallExpression(node) && /(^|\.)use[A-Z]\w*$/.test(node.expression.getText(sf))) return true;
  if (ts.isFunctionLike(node)) return false;
  return ts.forEachChild(node, (child) => containsHookCall(child, sf) || undefined) === true;
}

/**
 * Free identifiers of a node: what it uses and does not itself bind.
 *
 * JSX makes this fiddly in three specific ways, each of which produced a wrong
 * number while this was being written: lowercase tags are intrinsic elements
 * rather than references, attribute NAMES are not identifiers, and the right
 * side of a property access is a member name rather than a binding.
 */
function freeIdentifiers(nodes, sf, usedTypes = new Set()) {
  const bound = new Set();
  const used = new Set();
  // A type parameter binds its name the way a parameter does: `T` in
  // `function FloatingActions<T>(…)` is not a type the page has to declare,
  // and reading it as one dropped Table's With Floating Actions.
  const boundTypes = new Set();
  const seenTypes = new Set();

  const bind = (n) => {
    // Bound as a value too: the value walk reaches the declaration's own name.
    if (ts.isTypeParameterDeclaration(n)) { boundTypes.add(n.name.text); bound.add(n.name.text); }
    if (ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n)) {
      const name = (nm) => {
        if (!nm) return;
        if (ts.isIdentifier(nm)) bound.add(nm.text);
        else if (ts.isObjectBindingPattern(nm) || ts.isArrayBindingPattern(nm)) {
          nm.elements.forEach((e) => !ts.isOmittedExpression(e) && name(e.name));
        }
      };
      name(n.name);
    }
    ts.forEachChild(n, bind);
  };

  const use = (n) => {
    if (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) {
      const tag = n.tagName.getText(sf);
      if (/^[A-Z]/.test(tag)) used.add(tag.split(".")[0]);
      n.attributes.properties.forEach((p) => {
        if (ts.isJsxAttribute(p)) { if (p.initializer) use(p.initializer); }
        else if (ts.isJsxSpreadAttribute(p)) use(p.expression);
      });
      return;
    }
    if (ts.isJsxClosingElement(n)) return;
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) {
      n.typeArguments?.forEach((t) => use(t));
      use(n.expression);
      n.arguments?.forEach((a) => use(a));
      return;
    }
    // Type positions are not value references. `as const` puts an identifier
    // named `const` in one, and `Record` and `SVGProps` are types a snippet
    // never has to import. A type the page imported from the library is a
    // different matter — the snippet still names it, so it still needs the
    // import — and those are collected here rather than as values.
    if (ts.isTypeNode(n)) {
      const typeNames = (t) => {
        if (ts.isTypeReferenceNode(t)) seenTypes.add(t.typeName.getText(sf).split(".")[0]);
        // `interface ExtendedUser extends User` names `User` in a heritage
        // clause, which is not a type reference; missing it left Table's
        // Footer / Summary Row snippet with an undeclared `User`.
        if (ts.isExpressionWithTypeArguments(t)) seenTypes.add(t.expression.getText(sf).split(".")[0]);
        ts.forEachChild(t, typeNames);
      };
      typeNames(n);
      return;
    }
    // `x as StepTooltipConfig` — the expression AND the type it names, which
    // the snippet still has to import.
    if (ts.isAsExpression(n) || ts.isSatisfiesExpression?.(n)) { use(n.expression); if (n.type) use(n.type); return; }
    if (ts.isPropertyAccessExpression(n)) { use(n.expression); return; }
    // `{ className: classNameProp }` renames a property; `className` is not a
    // reference. Only a default value, or a nested pattern, can use anything.
    if (ts.isBindingElement(n)) {
      if (n.initializer) use(n.initializer);
      if (!ts.isIdentifier(n.name)) use(n.name);
      return;
    }
    if (ts.isPropertyAssignment(n) && !ts.isComputedPropertyName(n.name)) { use(n.initializer); return; }
    if (ts.isIdentifier(n)) { used.add(n.text); return; }
    ts.forEachChild(n, use);
  };

  nodes.forEach(bind);
  nodes.forEach(use);
  for (const t of seenTypes) if (!boundTypes.has(t)) usedTypes.add(t);
  return [...used].filter((id) => !bound.has(id) && !GLOBALS.has(id));
}

/** The page's declarations, wherever they sit, plus how each may be reused. */
function pageSymbols(sf) {
  const imports = new Map();   // name → module specifier, already public
  const defaultImports = new Set(); // which of those names came in as a default import
  const typeOnlyImports = new Set(); // names imported with `import type` or `type X`
  const localImports = new Map(); // name → { raw, file, exported } from a page-local module
  const decls = new Map();     // name → { kind, node, text }
  const stateOf = new Map();   // value or setter name → the whole declaration

  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !st.importClause) continue;
    const raw = st.moduleSpecifier.getText(sf).slice(1, -1);
    let spec = null;
    if (raw === "react") spec = "react";
    // A declared peer dependency is something the consumer already has —
    // `ColumnDef` comes from @tanstack/react-table, which anyone using Table
    // has installed. Treating it as unavailable cost 18 Table snippets.
    else if (peerOf(raw)) spec = raw;
    // A page-local module, or one of the shared demo helpers in ./components
    // imported by its own path (FormDemo). The ./components barrel is the
    // site's chrome — Section, DemoWrapper — and is not.
    else if (raw.startsWith(".") && (!/components\//.test(raw) || /^\.\/components\/(?!index\b)\w+(\.js)?$/.test(raw))) {
      // A page-local module. Its exports are not public, so a snippet can only
      // carry one by inlining it; `localExport` decides whether that is possible.
      const nb = st.importClause.namedBindings;
      const from = resolveLocalModule(sf.fileName, raw);
      if (nb && ts.isNamedImports(nb)) {
        // Types too: `type Country` from the same module has to travel with the
        // values typed by it, or the snippet names a type it never declares.
        nb.elements.forEach((e) => {
          localImports.set(e.name.text, { raw, file: from, exported: (e.propertyName ?? e.name).text });
        });
      }
      continue;
    } else {
      const m = /components\/([A-Za-z0-9]+)\/index(?:\.js)?$/.exec(raw);
      spec = m ? subpathOf(m[1]) : publishedPathOf(raw);
    }
    if (!spec) continue;
    const nb = st.importClause.namedBindings;
    if (nb && ts.isNamedImports(nb)) {
      nb.elements.forEach((e) => {
        imports.set(e.name.text, spec);
        if (st.importClause.isTypeOnly || e.isTypeOnly) typeOnlyImports.add(e.name.text);
      });
    }
    if (st.importClause.name) {
      imports.set(st.importClause.name.text, spec);
      defaultImports.add(st.importClause.name.text);
    }
  }

  const record = (node, kind) => {
    node.declarationList?.declarations.forEach((d) => {
      if (ts.isIdentifier(d.name)) {
        decls.set(d.name.text, { kind, node: d, text: d.getText(sf) });
        return;
      }
      // `const [value, setValue] = useState(…)` — both names point at the pair.
      if (ts.isArrayBindingPattern(d.name) && d.initializer && ts.isCallExpression(d.initializer)) {
        const callee = d.initializer.expression.getText(sf);
        if (!PORTABLE_HOOKS.has(callee)) return;
        d.name.elements.forEach((e) => {
          if (!ts.isOmittedExpression(e) && ts.isIdentifier(e.name)) {
            stateOf.set(e.name.text, { kind: "state", node: d, text: d.getText(sf), hook: callee });
          }
        });
      }
    });
  };

  for (const st of sf.statements) {
    if (ts.isVariableStatement(st)) record(st, "module");
    // `function getTableClasses(…)` and `function useDrawerState(…)` are
    // declarations too. Only variable statements were recorded at first, which
    // is why 36 sections were reported as depending on something "not declared
    // on the page" when it was declared twenty lines above them.
    if (ts.isFunctionDeclaration(st) && st.name) {
      decls.set(st.name.text, { kind: "function", node: st, text: st.getText(sf), whole: true });
    }
    // `interface User { … }` — a shape the example's data is typed with. The
    // snippet carries it or it does not compile.
    if ((ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) && st.name) {
      decls.set(st.name.text, { kind: "type", node: st, text: st.getText(sf), whole: true });
    }
  }

  // Declarations inside the page component, which is where state and the `c`
  // styling object live.
  const walkFn = (node) => {
    if (ts.isVariableStatement(node)) record(node, "component");
    ts.forEachChild(node, walkFn);
  };
  for (const st of sf.statements) {
    if (ts.isFunctionDeclaration(st) && st.body) walkFn(st.body);
    if (ts.isVariableStatement(st)) {
      st.declarationList.declarations.forEach((d) => {
        if (d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)) && d.initializer.body) {
          walkFn(d.initializer.body);
        }
      });
    }
  }

  return { imports, defaultImports, typeOnlyImports, decls, stateOf, localImports };
}

/** A page-local import's source file: `./lib/countryCatalog.js` is `lib/countryCatalog.ts`. */
function resolveLocalModule(pageFile, raw) {
  const base = resolve(dirname(join(DEMOS, pageFile)), raw).replace(/\.js$/, "");
  return [".ts", ".tsx", "/index.ts", "/index.tsx"].map((x) => base + x).find((f) => existsSync(f)) ?? null;
}

/**
 * A page-local helper, as source a snippet can carry, or the reason it cannot.
 *
 * The export and every module-level declaration it closes over are extracted
 * from the module's AST, in the module's order. That is only honest when the
 * helper is self-contained: one that reads `import.meta.env` or imports another
 * module depends on something only this site has, and a reader who copies it
 * gets code that does not run. The reason names the identifier, its module and
 * that dependency — "is not declared on the page" said none of the three for
 * thirteen sections whose helpers were imported three lines from the top.
 */
function localExport(name, info) {
  const where = `\`${name}\` comes from ${info.raw}`;
  if (!info.file) return { reason: `${where}, which does not resolve to a file` };
  const msf = ts.createSourceFile(info.file, readFileSync(info.file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const moduleDecls = new Map();
  const moduleImports = new Map();
  for (const st of msf.statements) {
    if (ts.isImportDeclaration(st) && st.importClause) {
      const from = st.moduleSpecifier.getText(msf).slice(1, -1);
      const nb = st.importClause.namedBindings;
      if (nb && ts.isNamedImports(nb)) nb.elements.forEach((e) => moduleImports.set(e.name.text, from));
      if (st.importClause.name) moduleImports.set(st.importClause.name.text, from);
    }
    if (ts.isVariableStatement(st)) {
      st.declarationList.declarations.forEach((d) => ts.isIdentifier(d.name) && moduleDecls.set(d.name.text, st));
    }
    if ((ts.isFunctionDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) && st.name) {
      moduleDecls.set(st.name.text, st);
    }
  }
  const root = moduleDecls.get(info.exported);
  if (!root) return { reason: `${where}, which exports no \`${info.exported}\`` };
  const exported = root.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  if (!exported) return { reason: `${where}, which declares \`${info.exported}\` but does not export it` };

  /**
   * What the helper imports, and where a snippet gets it: react's own exports,
   * and the library's components by their public subpath. Anything else is
   * this site's and the helper cannot travel.
   */
  const portable = new Map(); // name → public specifier
  const portableTypes = new Set(); // of those, the ones imported as types
  for (const st of msf.statements) {
    if (!ts.isImportDeclaration(st) || !st.importClause) continue;
    const from = st.moduleSpecifier.getText(msf).slice(1, -1);
    const lib = /components\/([A-Za-z0-9]+)\/index(?:\.js)?$/.exec(from);
    const spec = from === "react" ? "react" : lib ? subpathOf(lib[1]) : null;
    if (!spec) continue;
    const nb = st.importClause.namedBindings;
    if (nb && ts.isNamedImports(nb)) {
      nb.elements.forEach((e) => {
        portable.set(e.name.text, spec);
        if (st.importClause.isTypeOnly || e.isTypeOnly) portableTypes.add(e.name.text);
      });
    }
  }
  const carried = new Map(); // specifier → names
  const needed = new Set();
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    if (needed.has(node)) continue;
    needed.add(node);
    let meta = null;
    const findMeta = (n) => {
      if (meta) return;
      if (ts.isMetaProperty(n)) {
        let outer = n;
        while (ts.isPropertyAccessExpression(outer.parent)) outer = outer.parent;
        meta = outer.getText(msf);
        return;
      }
      ts.forEachChild(n, findMeta);
    };
    findMeta(node);
    if (meta) return { reason: `${where}, which reads \`${meta}\` — this site's own configuration, so the helper cannot run in a consumer app` };
    const types = new Set();
    for (const id of [...freeIdentifiers([node], msf, types), ...types]) {
      if (id === "meta" || id === "import") continue;
      if (portable.has(id)) {
        const spec = portable.get(id);
        if (!carried.has(spec)) carried.set(spec, new Set());
        carried.get(spec).add(id);
        continue;
      }
      if (moduleImports.has(id)) return { reason: `${where}, which imports \`${id}\` from ${moduleImports.get(id)}` };
      const d = moduleDecls.get(id);
      if (d) queue.push(d);
    }
  }
  const text = msf.statements
    .filter((st) => needed.has(st))
    .map((st) => st.getText(msf).replace(/^export\s+/, ""));
  return { inline: text, imports: carried, typeOnly: portableTypes };
}

/**
 * `c.label` and friends: the page's own caption styling, `getClasses(dark)`.
 *
 * Resolved to the light-theme string so the markup the snippet carries is the
 * markup on the page. Reading the object rather than dropping the wrapper
 * elements keeps the example's layout, which is usually the thing the section
 * is demonstrating.
 */
function classTable(sf) {
  const table = new Map();
  const referencesDark = (node) => {
    let found = false;
    const walk = (n) => {
      if (found) return;
      if (ts.isIdentifier(n) && n.text === "dark") { found = true; return; }
      ts.forEachChild(n, walk);
    };
    walk(node);
    return found;
  };

  /** The node's text with every `dark ? a : b` collapsed to `b`. */
  const resolveDark = (node) => {
    const edits = [];
    const walk = (n) => {
      if (ts.isConditionalExpression(n) && n.condition.getText(sf).trim() === "dark") {
        edits.push({ start: n.getStart(sf), end: n.getEnd(), text: resolveDark(n.whenFalse) ?? "" });
        return;
      }
      ts.forEachChild(n, walk);
    };
    walk(node);
    let text = node.getText(sf);
    const base = node.getStart(sf);
    for (const e of edits.sort((a, b) => b.start - a.start)) {
      text = text.slice(0, e.start - base) + e.text + text.slice(e.end - base);
    }
    return referencesDarkText(text) ? null : text;
  };
  /**
   * Comments first. This reads a node's own text, which carries the comments
   * written inside the object, and a class bag whose prose said "…in dark…"
   * was judged to reference the page's flag — dropping the whole entry and, on
   * TabPanel, 26 of its 27 sections' snippets. Same shape as the three scans
   * the tolerance rule already names: a number too big, argued over, and wrong.
   */
  const referencesDarkText = (text) =>
    /(^|[^\w.:-])dark($|[^\w:-])/.test(
      text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/.*$/gm, "$1 "),
    );
  const fromObject = (obj) => {
    obj.properties.forEach((p) => {
      if (!ts.isPropertyAssignment(p) || ts.isComputedPropertyName(p.name)) return;
      const key = p.name.getText(sf).replace(/["']/g, "");
      // `dark ? a : b` — the page renders light by default here.
      let init = p.initializer;
      if (ts.isConditionalExpression(init)) init = init.whenFalse;
      // `{ … } satisfies TextAreaClasses` — keep the literal, drop the
      // annotation. The literal is what makes the call site excess-property
      // check, which is where the dead `classes` keys show up; the annotation
      // would only drag a type import into every snippet.
      while (ts.isSatisfiesExpression?.(init) || ts.isAsExpression(init) || ts.isParenthesizedExpression(init)) {
        init = init.expression;
      }
      // A plain string becomes a string; anything else (a palette object, an
      // array of hexes) is inlined as the expression the page itself wrote.
      if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
        table.set(key, { literal: init.text });
      } else {
        // Not a substring test: `dark:bg-cl-bg` is a Tailwind variant, not a
        // reference to the page's `dark` flag, and testing the text rejected
        // every `classes` object on the page. A real `dark ? … : …` inside the
        // value is resolved to its light branch, at any depth — that is what
        // the page renders by default and what the snippet should carry.
        const resolved = resolveDark(init);
        if (resolved !== null) table.set(key, { expression: resolved });
      }
    });
  };
  // `const base = "…"` inside `getClasses`, used by the values it returns.
  // Substituted in, because a snippet cannot reach into that scope.
  const locals = new Map();
  const collectLocals = (body) => {
    const walk = (n) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
        locals.set(n.name.text, n.initializer.getText(sf));
      }
      ts.forEachChild(n, walk);
    };
    if (body) walk(body);
  };

  // Module-level consts count as locals too: `const base = "…"` sits beside
  // `getClasses` rather than inside it on several pages, and a value that
  // interpolates it is not self-contained until both are resolved.
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.initializer && !ts.isArrowFunction(d.initializer) && !ts.isFunctionExpression(d.initializer)) {
        locals.set(d.name.text, d.initializer.getText(sf));
      }
    }
  }

  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "getClasses") {
      const fn = node.initializer;
      const body = fn && (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) ? fn.body : null;
      collectLocals(body);
      if (body && ts.isParenthesizedExpression(body) && ts.isObjectLiteralExpression(body.expression)) fromObject(body.expression);
      else if (body && ts.isObjectLiteralExpression(body)) fromObject(body);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  for (const [key, entry] of table) {
    if (!entry || !("expression" in entry)) continue;
    let text = entry.expression;
    for (let pass = 0; pass < 3; pass += 1) {
      const before = text;
      for (const [name, value] of locals) {
        text = text.replace(new RegExp(`(?<![\\w.$])${name}(?![\\w$])`, "g"), `(${value})`);
      }
      if (text === before) break;
    }
    table.set(key, { expression: text });
  }
  return table;
}

/**
 * `dark` → `false`, as an identifier and nowhere else.
 *
 * Two textual attempts got this wrong in ways that only differ in whether the
 * compiler notices. `\bdark\b` rewrote the `dark` inside `dark:bg-cl-bg`,
 * turning 168 Tailwind variant classes into `false:bg-cl-bg` — valid
 * TypeScript, silently wrong output. Excluding `:` and `-` fixed that and then
 * hit `<StatusBadge dark={dark} />`, rewriting the ATTRIBUTE NAME to
 * `false={false}` — a syntax error, and the cause of all seventeen Table
 * snippets that would not parse.
 *
 * So it is done on the tree: identifiers only, never a JSX attribute name,
 * never anything inside a string.
 */
/**
 * `false ? a : b` is `b`.
 *
 * `dark` becomes the literal `false` on the way into a snippet, which leaves
 * 192 dead ternaries across 58 files — `className={false ? "text-cl-accent" :
 * "text-cl-accent"}` in pasteable code. Folded here rather than in the printer
 * because it also has to reach the inlined helper declarations, which are not
 * JSX and never pass through it.
 */
function foldConstantConditionals(text) {
  for (let pass = 0; pass < 5; pass += 1) {
    const sf = ts.createSourceFile("fold.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const cuts = [];
    const walk = (n) => {
      if (ts.isConditionalExpression(n)) {
        const kind = n.condition.kind;
        const taken =
          kind === ts.SyntaxKind.FalseKeyword ? n.whenFalse
          : kind === ts.SyntaxKind.TrueKeyword ? n.whenTrue
          : null;
        if (taken) {
          cuts.push({ start: n.getStart(sf), end: n.getEnd(), text: taken.getText(sf) });
          return;
        }
      }
      ts.forEachChild(n, walk);
    };
    walk(sf);
    if (!cuts.length) return text;
    for (const c of cuts.sort((a, b) => b.start - a.start)) {
      text = text.slice(0, c.start) + c.text + text.slice(c.end);
    }
  }
  return text;
}

/**
 * A backtick with nothing to substitute is a string.
 *
 * The demo pages write their class strings as template literals because most of
 * them interpolate a theme value; once `dark` is resolved away, 4520 of them
 * across 422 snippets hold nothing but text. Same shape as the wrapped literals
 * already folded, and the same reason: a reader is meant to paste this.
 *
 * Single-line only. A multi-line template would come back with `\n` escapes in
 * it, which is worse to read than the backticks.
 */
function foldConstantTemplates(text) {
  // To a fixpoint: folding an inner template can make the one around it
  // constant. `${(`${("a")} b`)} c` — a class string that went through two
  // substitutions — needs two passes to become "a b c".
  for (let pass = 0; pass < 6; pass += 1) {
    const before = text;
    text = foldTemplatesOnce(text);
    if (text === before) break;
  }
  return text;
}

/** A cooked string, written back as template-literal source. */
const templateRaw = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

function foldTemplatesOnce(text) {
  const sf = ts.createSourceFile("tpl.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const cuts = [];
  const walk = (n) => {
    if (
      ts.isNoSubstitutionTemplateLiteral(n) &&
      !n.text.includes("\n") &&
      !ts.isTaggedTemplateExpression(n.parent)
    ) {
      cuts.push({ start: n.getStart(sf), end: n.getEnd(), text: JSON.stringify(n.text) });
      return;
    }
    // A template whose substitutions are all constant is a string; one with
    // some constant substitutions has those merged into its text, so
    // `${"rounded-md border"} ${extra}` reads `rounded-md border ${extra}`.
    if (ts.isTemplateExpression(n) && !ts.isTaggedTemplateExpression(n.parent)) {
      const whole = foldConstantTemplate(n);
      if (whole !== null && !whole.includes("\n")) {
        cuts.push({ start: n.getStart(sf), end: n.getEnd(), text: JSON.stringify(whole) });
        return;
      }
      const spans = n.templateSpans.map((span) => {
        let inner = span.expression;
        while (ts.isParenthesizedExpression(inner)) inner = inner.expression;
        return { span, constant: foldConstantTemplate(inner) };
      });
      if (spans.some((x) => x.constant !== null && !x.constant.includes("\n"))) {
        let out = "`" + n.head.rawText;
        for (const { span, constant } of spans) {
          out += constant !== null && !constant.includes("\n")
            ? templateRaw(constant)
            : "${" + span.expression.getText(sf) + "}";
          out += span.literal.rawText;
        }
        cuts.push({ start: n.getStart(sf), end: n.getEnd(), text: out + "`" });
        return;
      }
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  for (const c of cuts.sort((a, b) => b.start - a.start)) {
    text = text.slice(0, c.start) + c.text + text.slice(c.end);
  }
  return text;
}

function replaceDarkIdentifier(text) {
  // Parsed as-is, not wrapped in a fragment: this runs over inlined `const`
  // declarations as well as JSX bodies, and wrapping a declaration in `<>…</>`
  // produced a parse with no identifiers in it at all, so `dark` survived in
  // six snippets. The parse only has to locate identifiers; it does not have
  // to be a valid program.
  const sf = ts.createSourceFile("frag.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const offset = 0;
  const cuts = [];
  /**
   * A reference, not a name. `dark` appears in the inlined page components as
   * a destructured parameter and as a member of its props type
   * (`{ status, dark = false }: { dark?: boolean }`), and rewriting those
   * produced `false = false` — the parse error behind the seventeen Table
   * snippets. The same guards `freeIdentifiers` uses, for the same reason.
   */
  const isDeclarationName = (n) => {
    const p = n.parent;
    if (!p) return false;
    if ((ts.isBindingElement(p) || ts.isParameter(p) || ts.isVariableDeclaration(p)) && p.name === n) return true;
    if (ts.isBindingElement(p) && p.propertyName === n) return true;
    if ((ts.isPropertySignature(p) || ts.isPropertyDeclaration(p)) && p.name === n) return true;
    if (ts.isPropertyAssignment(p) && p.name === n) return true;
    if (ts.isShorthandPropertyAssignment(p)) return true;
    if (ts.isPropertyAccessExpression(p) && p.name === n) return true;
    if ((ts.isFunctionDeclaration(p) || ts.isMethodDeclaration(p)) && p.name === n) return true;
    return false;
  };

  const walk = (n) => {
    if (ts.isJsxAttribute(n)) {
      // The attribute name is not a reference; its value is.
      if (n.initializer) walk(n.initializer);
      return;
    }
    if (ts.isIdentifier(n) && n.text === "dark") {
      if (!isDeclarationName(n)) cuts.push({ start: n.getStart(sf) - offset, end: n.getEnd() - offset });
      return;
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  let out = text;
  for (const cut of cuts.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, cut.start) + "false" + out.slice(cut.end);
  }
  return out;
}


/** ── printing JSX from its own tree ───────────────────────────────────── */
/**
 * A snippet has to agree with its own tree.
 *
 * `printBody` decides every line's depth from nesting, so re-reading an emitted
 * snippet and printing it again must produce the same text. Anything else means
 * the file on disk was not printed from its tree — hand-edited, or emitted by a
 * generator that computed depth some other way, which is the defect this
 * replaced. Checked as a fixpoint rather than by re-deriving a rule, so the
 * assertion cannot drift from the printer.
 */
function indentationDrift(code) {
  const sf = ts.createSourceFile("check.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  // The exported component's return, not the first one in the file. A snippet
  // may inline a helper that itself returns JSX, and that helper's JSX sits at
  // its own depth inside its own function, not at the component's.
  const exported = sf.statements.find(
    (st) =>
      ts.isFunctionDeclaration(st) &&
      st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
  );
  if (!exported?.body) return null;
  let ret = null;
  const find = (n) => {
    if (ret) return;
    if (ts.isReturnStatement(n) && n.expression) { ret = n.expression; return; }
    // Not into a nested function: its returns are not the component's.
    if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n)) return;
    ts.forEachChild(n, find);
  };
  exported.body.statements.forEach(find);
  if (!ret) return null;

  const body = unwrap(ret);
  // Only a JSX body has a tree to be indented against.
  if (!ts.isJsxElement(body) && !ts.isJsxFragment(body) && !ts.isJsxSelfClosingElement(body)) return null;
  // Printed at the depth it occupies in the file, so the comparison is against
  // the bytes on disk rather than against a normalised version of them.
  const printed = printJsxNode(body, sf, 2).join("\n").replace(/\n{3,}/g, "\n\n");

  // From the start of the line the expression opens on, so its own indent is
  // included rather than skipped by `getStart`.
  const lineStart = code.lastIndexOf("\n", body.getStart(sf)) + 1;
  const onDisk = code.slice(lineStart, body.getEnd());

  const tidy = (t) => t.split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trimEnd();
  return tidy(onDisk) === tidy(printed) ? null : { printed: tidy(printed), onDisk: tidy(onDisk) };
}


/**
 * Emit JSX at two spaces per level of nesting, taken from the tree.
 *
 * What this replaces derived depth from text: it took `node.getText()` out of
 * the demo page, then stripped the smallest indent any line happened to have.
 * That is only correct when every line kept the depth it had on the page — and
 * the extractor rewrites lines, so a parent that had been re-based to column 6
 * kept a child sitting at column 20, fourteen further in than its own opener.
 * 403 of 626 snippets had a jump of that shape.
 *
 * Depth here is the distance from the root of the tree being printed, so there
 * is nothing computed after the fact that can disagree with the structure.
 * `assertIndentation` re-reads the emitted text and checks it against the same
 * rule, so a snippet that drifts from its own tree fails `--check`.
 */
const PRINT_WIDTH = 96;
const pad = (depth) => "  ".repeat(depth);

/** A template literal whose every substitution is itself constant is a string. */
function foldConstantTemplate(expr) {
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return expr.text;
  if (!ts.isTemplateExpression(expr)) return null;
  let out = expr.head.text;
  for (const span of expr.templateSpans) {
    let inner = span.expression;
    while (ts.isParenthesizedExpression(inner)) inner = inner.expression;
    const folded = foldConstantTemplate(inner);
    if (folded === null) return null;
    out += folded + span.literal.text;
  }
  return out;
}

/** The expression a container holds, with parentheses and folding applied. */
function unwrap(expr) {
  let e = expr;
  while (ts.isParenthesizedExpression(e)) e = e.expression;
  return e;
}

/**
 * One attribute, at its own depth, absolutely padded.
 *
 * Every line this returns is final: the caller appends them verbatim. Returning
 * a mix of padded and unpadded lines is what put a `colors={` object two levels
 * deeper than its own attribute.
 */
function printAttribute(attr, sfx, depth) {
  const P = pad(depth);
  if (ts.isJsxSpreadAttribute(attr)) return [`${P}{...${attr.expression.getText(sfx)}}`];
  const name = attr.name.getText(sfx);
  if (!attr.initializer) return [P + name];
  // The source's own quoting, not a re-encoding of it: `.text` hands back
  // `\\u00e9` as five characters, and JSON.stringify then escapes the backslash.
  if (ts.isStringLiteral(attr.initializer)) return [`${P}${name}=${attr.initializer.getText(sfx)}`];
  if (!ts.isJsxExpression(attr.initializer)) return [`${P}${name}=${attr.initializer.getText(sfx)}`];

  const inner = unwrap(attr.initializer.expression);
  if (!inner) return [P + name];

  // `className={(`${("a b c")}`)}` is a string that survived three wrappers on
  // its way through the substitution pass. A reader is meant to paste this.
  if (ts.isStringLiteral(inner)) return [`${P}${name}=${inner.getText(sfx)}`];
  const folded = foldConstantTemplate(inner);
  if (folded !== null) return [`${P}${name}=${JSON.stringify(folded)}`];

  // A multi-line object literal is printed member by member at the
  // attribute's depth: `classes={{`, one slot per line, `}}`. Re-based as one
  // block it came out as `classes={` over a lone `{`, and any member that had
  // been substituted in from the page's styling object kept that object's
  // indent rather than this one's.
  if (ts.isObjectLiteralExpression(inner) && !containsJsx(inner) && inner.getText(sfx).includes("\n")) {
    return [`${P}${name}={{`, ...printObjectMembers(inner, sfx, depth + 1), `${P}}}`];
  }

  if (containsJsx(inner)) {
    const lines = printExpression(inner, sfx, depth + 1);
    if (lines.length === 1) return [`${P}${name}={${lines[0].trim()}}`];
    return [`${P}${name}={`, ...lines, `${P}}`];
  }
  const text = inner.getText(sfx);
  if (!text.includes("\n")) return [`${P}${name}={${text}}`];
  return [`${P}${name}={`, ...reindentBlock(text, depth + 1, columnOf(inner, sfx)), `${P}}`];
}

/** An object literal's members, one per line at `depth`, comments kept. */
function printObjectMembers(obj, sfx, depth) {
  const out = [];
  for (const p of obj.properties) {
    for (const r of ts.getLeadingCommentRanges(sfx.text, p.pos) ?? []) {
      const comment = sfx.text.slice(r.pos, r.end);
      const col = r.pos - (sfx.text.lastIndexOf("\n", r.pos - 1) + 1);
      out.push(...reindentBlock(comment, depth, col));
    }
    const lines = reindentBlock(p.getText(sfx), depth, columnOf(p, sfx));
    lines[lines.length - 1] += ",";
    out.push(...lines);
  }
  return out;
}

/** The column a node's first token sits at in its own file. */
function columnOf(node, sfx) {
  const start = node.getStart(sfx);
  return start - (sfx.text.lastIndexOf("\n", start - 1) + 1);
}

/** True when a node has JSX anywhere inside it. */
function containsJsx(node) {
  let found = false;
  const walk = (n) => {
    if (found) return;
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n)) { found = true; return; }
    ts.forEachChild(n, walk);
  };
  walk(node);
  return found;
}

/**
 * A pure-JavaScript block, moved to `depth` while keeping its own internal
 * shape. Its relative indentation is its own and is already consistent — it
 * came from one contiguous region of one file — so only the base moves.
 */
function reindentBlock(text, depth, firstCol = Infinity) {
  const lines = text.replace(/\t/g, "  ").split("\n");
  const rest = lines.slice(1).filter((l) => l.trim());
  // Measured against the column the block's first line opens at, when that is
  // known. Taking only the later lines' smallest indent put a ternary's `?`
  // and `:` level with its own condition, and a call's arguments level with
  // its callee, whenever nothing after the first line came back out to it.
  const base = rest.length ? Math.min(firstCol, ...rest.map((l) => l.match(/^ */)[0].length)) : 0;
  return lines.map((l, i) => (i === 0 ? pad(depth) + l.trim() : l.trim() ? pad(depth) + l.slice(base) : ""));
}

function printOpening(el, sfx, depth, selfClosing) {
  const tag = el.tagName.getText(sfx);
  // `data-demo-*` marks a control for the site's own contracts (which demo
  // button fires which callback); it means nothing in a reader's app, and 136
  // pasted examples carried it.
  const attrs = el.attributes.properties
    .filter((a) => !(ts.isJsxAttribute(a) && a.name.getText(sfx).startsWith("data-demo-")))
    .map((a) => printAttribute(a, sfx, depth + 1));
  const flat = attrs.map((a) => a.map((l) => l.trim()).join(" "));
  const oneLine = `<${tag}${flat.length ? " " + flat.join(" ") : ""}${selfClosing ? " />" : ">"}`;
  if (!attrs.some((a) => a.length > 1) && pad(depth).length + oneLine.length <= PRINT_WIDTH) {
    return [pad(depth) + oneLine];
  }
  const out = [pad(depth) + `<${tag}`];
  for (const attr of attrs) out.push(...attr);
  out.push(pad(depth) + (selfClosing ? "/>" : ">"));
  return out;
}

/** An expression inside `{ … }`, printed so nested JSX keeps structural depth. */
function printExpression(expr, sfx, depth) {
  const e = unwrap(expr);

  if (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e)) {
    return printJsxNode(e, sfx, depth);
  }

  // `items.map((item) => ( <X/> ))` — the callback's JSX is the part whose
  // depth matters, so it is printed rather than carried as text.
  if (ts.isCallExpression(e) && e.arguments.length === 1) {
    const [arg] = e.arguments;
    // An expression body only: a block body (`=> { const v = …; return <X/>; }`)
    // printed inside `=> (` … `)` is a syntax error, so it falls through and is
    // carried as text like any other JS block.
    if (ts.isArrowFunction(arg) && !ts.isBlock(arg.body) && containsJsx(arg.body)) {
      // The callee can be an inline array literal spanning lines, and its own
      // indentation is the demo page's. Re-based like any other JS block.
      const calleeText = e.expression.getText(sfx);
      const head = calleeText.includes("\n")
        ? reindentBlock(calleeText, depth, columnOf(e.expression, sfx))
        : [pad(depth) + calleeText];
      const params = arg.parameters.map((p) => p.getText(sfx)).join(", ");
      const inner = printExpression(unwrap(arg.body), sfx, depth + 1);
      head[head.length - 1] += `((${params}) => (`;
      return [...head, ...inner, `${pad(depth)}))`];
    }
  }

  if (ts.isConditionalExpression(e) && containsJsx(e)) {
    const cond = e.condition.getText(sfx);
    return [
      `${pad(depth)}${cond} ? (`,
      ...printExpression(e.whenTrue, sfx, depth + 1),
      `${pad(depth)}) : (`,
      ...printExpression(e.whenFalse, sfx, depth + 1),
      `${pad(depth)})`,
    ];
  }

  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && containsJsx(e.right)) {
    return [
      `${pad(depth)}${e.left.getText(sfx)} && (`,
      ...printExpression(e.right, sfx, depth + 1),
      `${pad(depth)})`,
    ];
  }

  const text = e.getText(sfx);
  return text.includes("\n") ? reindentBlock(text, depth, columnOf(e, sfx)) : [pad(depth) + text];
}

/**
 * A JSX child list, with the spaces JSX keeps kept.
 *
 * Printing every child on a line of its own reads well and is wrong: JSX drops
 * whitespace that contains a line break, so `Open: {x}` printed as `Open:` over
 * `{x}` renders "Open:false", and `Press <kbd>Tab</kbd> to move` came out as
 * "Press" / `<kbd>Tab</kbd>` / "to move", pasting as "PressTabto move". 246
 * seams across the pages had that shape, and the live page showed the space
 * the copied code did not.
 *
 * So the seams are read the way JSX reads them. A space that sits on one source
 * line with its neighbours (or an explicit `{" "}`) is significant; whitespace
 * holding a line break is not. Children joined by a significant space stay on
 * one line while it fits; past the print width the space becomes an explicit
 * `{" "}` at the end of the line, as Prettier writes it. Children that touch
 * with no whitespace at all stay touching when they fit. Whatever broke onto
 * its own line in the source still does, so a list of elements keeps its shape.
 *
 * Idempotent by construction: a `{" "}` this emits is read back as the same
 * significant space, and every decision is made against the same widths.
 */
function printChildren(children, sfx, depth) {
  const items = [];
  // "glue" (touching), "space" (a significant space) or "break" (whitespace
  // with a line break in it, which JSX discards).
  let pending = "glue";
  const seam = (kind) => {
    if (kind === "space") pending = "space";
    else if (kind === "break" && pending !== "space") pending = "break";
  };
  for (const c of children) {
    if (ts.isJsxText(c)) {
      const raw = c.text;
      if (!raw.trim()) { seam(raw.includes("\n") ? "break" : "space"); continue; }
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      if (lead) seam(lead.includes("\n") ? "break" : "space");
      const text = raw.split("\n").map((l) => l.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ");
      items.push({ lines: [pad(depth) + text], sep: pending });
      pending = "glue";
      if (trail) seam(trail.includes("\n") ? "break" : "space");
      continue;
    }
    if (ts.isJsxExpression(c) && c.expression && ts.isStringLiteral(c.expression) && c.expression.text === " ") {
      seam("space");
      continue;
    }
    const lines = printJsxNode(c, sfx, depth);
    // `{/* comment */}` prints nothing, and is not a seam of its own.
    if (!lines.length) { seam("break"); continue; }
    items.push({ lines, sep: pending });
    pending = "glue";
  }

  const SPACE = '{" "}';
  const out = [];
  let lastSingle = false;
  for (const it of items) {
    const single = it.lines.length === 1;
    if (!out.length) {
      if (it.sep === "space") out.push(pad(depth) + SPACE);
      out.push(...it.lines);
      lastSingle = single;
      continue;
    }
    if (it.sep === "break") {
      out.push(...it.lines);
      lastSingle = single;
      continue;
    }
    const joiner = it.sep === "space" ? " " : "";
    const prev = out[out.length - 1];
    if (lastSingle && single && prev.length + joiner.length + it.lines[0].trim().length <= PRINT_WIDTH) {
      out[out.length - 1] = prev + joiner + it.lines[0].trim();
      continue;
    }
    if (it.sep === "space") out[out.length - 1] = prev + SPACE;
    out.push(...it.lines);
    lastSingle = single;
  }
  if (pending === "space" && out.length) out[out.length - 1] += SPACE;
  return out;
}

function printJsxNode(node, sfx, depth) {
  if (ts.isJsxSelfClosingElement(node)) return printOpening(node, sfx, depth, true);

  if (ts.isJsxText(node)) {
    const text = node.text.replace(/\s+/g, " ").trim();
    return text ? [pad(depth) + text] : [];
  }

  if (ts.isJsxExpression(node)) {
    if (!node.expression) return [];
    const inner = printExpression(node.expression, sfx, depth + 1);
    if (inner.length === 1) return [pad(depth) + `{${inner[0].trim()}}`];
    return [pad(depth) + "{", ...inner, pad(depth) + "}"];
  }

  // Anything that is not JSX is carried as its own text rather than guessed at.
  if (!ts.isJsxElement(node) && !ts.isJsxFragment(node)) {
    const text = node.getText(sfx);
    return text.includes("\n") ? reindentBlock(text, depth, columnOf(node, sfx)) : [pad(depth) + text];
  }

  const isFragment = ts.isJsxFragment(node);
  const open = isFragment
    ? [pad(depth) + "<>"]
    : printOpening(node.openingElement, sfx, depth, false);
  const close = isFragment
    ? pad(depth) + "</>"
    : pad(depth) + `</${node.closingElement.tagName.getText(sfx)}>`;

  const children = printChildren(node.children, sfx, depth + 1);

  // `<Tag>text</Tag>` stays on one line when it all fits and holds one string.
  if (
    children.length === 1 &&
    open.length === 1 &&
    !children[0].trimStart().startsWith("<") &&
    !children[0].trimStart().startsWith("{") &&
    open[0].length + children[0].trim().length + close.trim().length <= PRINT_WIDTH
  ) {
    return [open[0] + children[0].trim() + close.trim()];
  }
  return [...open, ...children, close];
}

/**
 * The whole body, printed from the tree it was parsed into, at the depth it
 * will finally occupy.
 *
 * Not at depth 0 with the caller shifting afterwards: every decision about
 * whether a line fits is made against its real column, and a uniform shift
 * applied later moves lines past the width they were measured at. That made the
 * printer non-idempotent — re-printing an emitted snippet broke lines the first
 * pass had kept whole.
 */
function printBody(code, baseDepth) {
  const wrapped = ts.createSourceFile("snippet.tsx", `<>\n${code}\n</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let fragment = null;
  const find = (n) => {
    if (fragment) return;
    if (ts.isJsxFragment(n)) { fragment = n; return; }
    ts.forEachChild(n, find);
  };
  find(wrapped);
  if (!fragment) return code;
  const lines = printChildren(fragment.children, wrapped, baseDepth);
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").replace(/\s+$/, "");
}

/** Strip the common indent so a pasted snippet is not stair-stepped. */
function dedent(text) {
  const lines = text.replace(/\t/g, "  ").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n").trim();
}

/**
 * Remove `classes` keys the component does not have, from the emitted snippet.
 *
 * Parses what is about to be written rather than the page, because the object
 * only becomes a literal once `c.accordion` has been substituted in — before
 * that there is nothing for a checker to look at.
 */
function stripUnknownClassesKeys(code, componentName) {
  const sf = ts.createSourceFile("snippet.tsx", `<>${code}</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const offset = 2;  // the `<>` added to make the fragment parseable
  const cuts = [];

  const visit = (node) => {
    if (ts.isJsxAttribute(node) && node.name.getText(sf) === "classes" && node.initializer &&
        ts.isJsxExpression(node.initializer) && node.initializer.expression) {
      let expr = node.initializer.expression;
      while (ts.isParenthesizedExpression(expr)) expr = expr.expression;
      const owner = node.parent.parent;
      const tag = ts.isJsxSelfClosingElement(owner) ? owner.tagName.getText(sf) : owner.tagName?.getText(sf);
      // The TAG's own slots, never the page's component: `<CountryFlagGroup
      // classes={{ item, count }} />` on the CountryFlag page was judged
      // against CountryFlag's three slots and had both of its real keys cut
      // out of the snippet. A sub-component whose schema records no `classes`
      // properties is not checked at all — nothing known is not the same as
      // known to have none.
      const valid = tag && tag !== componentName ? CLASSES_KEYS.get(tag) : CLASSES_KEYS.get(componentName);
      if (valid && ts.isObjectLiteralExpression(expr)) {
        for (const prop of expr.properties) {
          if (!ts.isPropertyAssignment(prop) || ts.isComputedPropertyName(prop.name)) continue;
          const key = prop.name.getText(sf).replace(/["']/g, "");
          if (valid.has(key)) continue;
          let end = prop.getEnd();
          if (sf.text[end] === ",") end += 1;
          cuts.push({ start: prop.getStart(sf), end, key, tag: tag ?? componentName });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  let out = code;
  for (const cut of cuts.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, cut.start - offset) + out.slice(cut.end - offset);
    droppedKeys.push(`${cut.tag}.${cut.key}`);
  }
  // Whatever the cuts left behind: empty lines and a dangling comma.
  return out.replace(/,(\s*[}\]])/g, "$1").replace(/\n[ \t]*\n[ \t]*\n/g, "\n\n");
}

/**
 * `{ ...({ a: "x", b: "y" }), b: "z" }` is `{ a: "x", b: "z" }`.
 *
 * A page writes `classes={{ ...c.input, input: c.disabledInput }}`; once `c.input`
 * is substituted that is a spread of an object literal, which printed as
 * `...({` with its members at the styling object's own indent and a stray `}`
 * — 224 of them across the snippets. The members are spliced in instead, the
 * later of two same-named keys winning (as the spread did) in the earlier one's
 * place, so the slot order the reader sees is the component's.
 *
 * Done on the text, before the dead-key pass, so a key that arrived through a
 * spread is checked against the component's slots like any other.
 */
function flattenObjectSpreads(code, { jsx = true } = {}) {
  for (let pass = 0; pass < 5; pass += 1) {
    // A JSX body is parsed inside a fragment; a declaration as it is, since
    // wrapping one in `<>…</>` does not parse as anything useful.
    const sf = ts.createSourceFile("spread.tsx", jsx ? `<>${code}</>` : code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const offset = jsx ? 2 : 0;
    let target = null;
    const spreadOf = (p) => {
      if (!ts.isSpreadAssignment(p)) return null;
      let e = p.expression;
      while (ts.isParenthesizedExpression(e)) e = e.expression;
      return ts.isObjectLiteralExpression(e) ? e : null;
    };
    const find = (n) => {
      if (target) return;
      if (ts.isObjectLiteralExpression(n) && n.properties.some(spreadOf)) { target = n; return; }
      ts.forEachChild(n, find);
    };
    find(sf);
    if (!target) return code;

    /** A member as text whose later lines are relative to its first. */
    const rel = (text, col) => {
      const lines = text.split("\n");
      return [lines[0], ...lines.slice(1).map((l) => l.slice(Math.min(col, l.match(/^ */)[0].length)))].join("\n");
    };
    // The member and the comments written above it, which explain it.
    const memberText = (p) => {
      const comments = (ts.getLeadingCommentRanges(sf.text, p.pos) ?? []).map((r) =>
        rel(sf.text.slice(r.pos, r.end), r.pos - (sf.text.lastIndexOf("\n", r.pos - 1) + 1)));
      return [...comments, rel(p.getText(sf), columnOf(p, sf))].join("\n");
    };
    const keyOf = (p) =>
      (ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) && !ts.isComputedPropertyName(p.name)
        ? p.name.getText(sf).replace(/["']/g, "")
        : null;
    const members = [];
    const collect = (obj) => {
      for (const p of obj.properties) {
        const inner = spreadOf(p);
        if (inner) { collect(inner); continue; }
        const key = keyOf(p);
        const text = memberText(p);
        const at = key === null ? -1 : members.findIndex((m) => m.key === key);
        if (at >= 0) members[at] = { key, text };
        else members.push({ key, text });
      }
    };
    collect(target);
    const oneLine = !target.getText(sf).includes("\n") && members.every((m) => !m.text.includes("\n"));
    // Laid out from the indent of the line the object opens on: members one
    // level in, the brace back at it.
    const start = target.getStart(sf);
    const lineStart = sf.text.lastIndexOf("\n", start - 1) + 1;
    const base = sf.text.slice(lineStart, start).match(/^ */)[0];
    const inner = (m) => m.text.split("\n").map((l) => (l.trim() ? `${base}  ${l}` : l)).join("\n");
    const multi = `{\n${members.map((m) => `${inner(m)},`).join("\n")}\n${base}}`;
    const single = `{ ${members.map((m) => m.text).join(", ")} }`;
    const text = oneLine && single.length <= 80 ? single : multi;
    code = code.slice(0, target.getStart(sf) - offset) + text + code.slice(target.getEnd() - offset);
  }
  return code;
}

/**
 * `data-demo-*` attributes removed from code the printer does not re-print: an
 * inlined helper such as FormDemo carries its own markup as text. Same reason
 * as `printOpening`'s filter — the marker is for this site's contracts.
 */
function stripDemoAttributes(code, { jsx = true } = {}) {
  const sf = ts.createSourceFile("demo-attr.tsx", jsx ? `<>${code}</>` : code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const offset = jsx ? 2 : 0;
  const cuts = [];
  const walk = (n) => {
    if (ts.isJsxAttribute(n) && n.name.getText(sf).startsWith("data-demo-")) {
      // With the whitespace before it, so the tag does not keep a gap or an
      // empty line where the attribute was.
      let start = n.getStart(sf);
      while (start > 0 && /[ \t]/.test(sf.text[start - 1])) start -= 1;
      if (sf.text[start - 1] === "\n") {
        start -= 1;
        while (start > 0 && /[ \t]/.test(sf.text[start - 1])) start -= 1;
      }
      cuts.push({ start, end: n.getEnd() });
      return;
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  for (const c of cuts.sort((a, b) => b.start - a.start)) {
    code = code.slice(0, c.start - offset) + code.slice(c.end - offset);
  }
  return code;
}

/** ── extraction ───────────────────────────────────────────────────────── */

/**
 * Every titled `<Section>` on a page, with the demo wrappers inside it.
 *
 * The wrappers are found at any depth, not as direct children. A section that
 * shows several cases groups them — `<div className="space-y-4">` with a
 * caption and a wrapper per case — and reading only the direct children missed
 * every one of those: 44 sections across eight component pages, including all
 * of Avatar's groups, Accordion's sizes and Button's loading states, which is
 * why those pages carried a copy button on some sections and not others with no
 * pattern a reader could see.
 *
 * Worse than the missing button: a section found here but not built is recorded
 * in `demoSnippets.skipped.json` with its reason, and a section never found was
 * in no count at all. The caller records the ones with no wrapper too, so
 * "sections with no copy button" is now the whole of what it says.
 */
function sectionsOf(sf) {
  const out = [];
  /**
   * The library tags this page imports, so a surface rendered BESIDE the demo
   * wrapper can be recognised and kept.
   *
   * A trigger-driven component is written as two siblings inside one `Section`:
   * the button in the `DemoWrapper`, and the `<Drawer>` / `<Modal>` after it,
   * because the panel portals out and has no place in the wrapper's layout.
   * Reading the wrapper alone gave 33 snippets that were a styled button and
   * nothing else — Drawer's Form Drawer taught a reader to build a button and
   * stopped, with no Drawer, no fields and no sign of where the panel came
   * from. A snippet that omits the component the page documents reads as
   * complete, which is worse than having none.
   */
  const libraryTags = new Set();
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !st.moduleSpecifier) continue;
    if (!/components\//.test(st.moduleSpecifier.text ?? "")) continue;
    const clause = st.importClause;
    if (!clause || clause.isTypeOnly) continue;
    if (clause.name) libraryTags.add(clause.name.text);
    if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const el of clause.namedBindings.elements) {
        if (!el.isTypeOnly) libraryTags.add(el.name.text);
      }
    }
  }
  const visit = (node) => {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(sf) === "Section") {
      const titleAttr = node.openingElement.attributes.properties.find(
        (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "title",
      );
      const title =
        titleAttr && titleAttr.initializer && ts.isStringLiteral(titleAttr.initializer)
          ? titleAttr.initializer.text
          : null;
      const wrappers = [];
      /**
       * Bindings a wrapper is standing inside, from `.map()` over a literal.
       *
       * Seven sections render their cases as
       * `{(["sm","md","lg"] as const).map((size) => …<DemoWrapper>…))}`, and
       * lifting the wrapper's children out of that callback leaves `size`
       * unbound — they were rejected as "`size` is not declared on the page",
       * which is true and useless. The first element is bound as a const
       * instead, so the snippet is one concrete case: the section's heading
       * already says which values it iterates, and a copy-paste example is one
       * example.
       */
      const bindings = [];
      const findWrappers = (n) => {
        if (ts.isJsxElement(n) && /^Demo(Wrapper|Block)$/.test(n.openingElement.tagName.getText(sf))) {
          // Nested wrappers would emit their contents twice.
          wrappers.push({ node: n, children: true });
          return;
        }
        // A library surface standing beside the wrapper rather than inside it.
        const tag = ts.isJsxElement(n)
          ? n.openingElement.tagName.getText(sf)
          : ts.isJsxSelfClosingElement(n)
            ? n.tagName.getText(sf)
            : null;
        if (tag && libraryTags.has(tag)) {
          // One rendered inside a `.map()` is carried WITH the map: the whole
          // `{….map(…)}` expression around it, so the loop parameter stays
          // bound inside its own callback. Lifting the element out alone left
          // that parameter undeclared; skipping it instead (what this did
          // until SN4) shipped Drawer's Directions as four buttons that opened
          // nothing — the component the page documents, missing from its own
          // example. The outermost `.map()` is the one carried, so a nested
          // map keeps its outer parameter too.
          let mapCall = null;
          for (let up = n.parent; up && up !== node; up = up.parent) {
            if (
              (ts.isArrowFunction(up) || ts.isFunctionExpression(up)) &&
              up.parent &&
              ts.isCallExpression(up.parent) &&
              ts.isPropertyAccessExpression(up.parent.expression) &&
              up.parent.expression.name.getText(sf) === "map"
            ) mapCall = up.parent;
          }
          if (!mapCall) {
            wrappers.push({ node: n, children: false });
            return;
          }
          let carried = mapCall;
          while (carried && carried !== node && !ts.isJsxExpression(carried)) carried = carried.parent;
          if (carried && ts.isJsxExpression(carried)) {
            if (!wrappers.some((w) => w.node === carried)) wrappers.push({ node: carried, children: false });
            return;
          }
        }
        if (
          (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) &&
          n.parent &&
          ts.isCallExpression(n.parent) &&
          ts.isPropertyAccessExpression(n.parent.expression) &&
          n.parent.expression.name.getText(sf) === "map"
        ) {
          let source = n.parent.expression.expression;
          // `([2, 3, 4] as const).map(…)` and `(["a"] as const).map(…)`.
          while (ts.isParenthesizedExpression(source) || ts.isAsExpression(source)) {
            source = ts.isAsExpression(source) ? source.expression : source.expression;
          }
          const param = n.parameters[0];
          const first = ts.isArrayLiteralExpression(source) ? source.elements[0] : undefined;
          if (first && param && ts.isIdentifier(param.name)) {
            bindings.push({ name: param.name.text, value: first.getText(sf) });
          } else if (first && param && ts.isObjectBindingPattern(param.name)) {
            // `.map(({ label, duration }) => …)` over an array of objects: one
            // const per destructured name, from the first element. Accordion's
            // Animation Customization is the only one, and leaving it as the
            // last member of a "remaining" bucket is how buckets survive.
            const unwrap = (node) => {
              let inner = node;
              while (ts.isAsExpression(inner) || ts.isParenthesizedExpression(inner)) inner = inner.expression;
              return inner;
            };
            const objects = source.elements.map(unwrap).filter(ts.isObjectLiteralExpression);
            for (const element of param.name.elements) {
              if (!ts.isIdentifier(element.name)) continue;
              const wanted = (element.propertyName ?? element.name).getText(sf).replace(/["']/g, "");
              // The first element that HAS the key, not the first element: these
              // arrays are heterogeneous — Accordion's four animation cases set
              // `reduceMotion` on one of them only, so binding from element zero
              // left it unbound and the section skipped for a name it does
              // define. Each bound value is still a value the page wrote.
              let found = null;
              for (const object of objects) {
                const prop = object.properties.find(
                  (candidate) =>
                    ts.isPropertyAssignment(candidate) &&
                    !ts.isComputedPropertyName(candidate.name) &&
                    candidate.name.getText(sf).replace(/["']/g, "") === wanted,
                );
                if (prop) { found = prop.initializer.getText(sf); break; }
              }
              if (found !== null) bindings.push({ name: element.name.text, value: found });
            }
          }
        }
        ts.forEachChild(n, findWrappers);
      };
      for (const child of node.children) findWrappers(child);

      if (title) {
        const body = wrappers.flatMap((w) =>
          w.children
            ? w.node.children.filter((c) => !ts.isJsxText(c) || c.getText(sf).trim())
            : [w.node],
        );
        // A section the page marks code-less says why, and the generator
        // records that reason instead of guessing one from the markup.
        const codelessAttr = node.openingElement.attributes.properties.find(
          (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "codeless",
        );
        const codeless =
          codelessAttr && codelessAttr.initializer && ts.isStringLiteral(codelessAttr.initializer)
            ? codelessAttr.initializer.text
            : null;
        out.push({
          title,
          body,
          codeless,
          hasWrapper: wrappers.some((w) => w.children),
          bindings,
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/**
 * Resolve a section's dependencies, or explain why it has none worth shipping.
 * Returns { code, needsClient } or { reason }.
 */
function build(section, sf, symbols, classes, componentName) {
  const { imports, decls, stateOf } = symbols;

  /**
   * `<DemoLabel>Small</DemoLabel>` is the page's caption for an example, not
   * part of using the component — a reader copying an Accordion example wants
   * the Accordion. It is stripped wherever it appears, which is usually nested
   * inside a layout `div` rather than at the top of the demo.
   *
   * Stripped from the text, and the text is then re-parsed for the identifier
   * analysis. Filtering the nodes instead left the analysis looking at markup
   * the snippet would not carry, and 44 sections were rejected for depending
   * on a component that had already been removed from them.
   *
   * Except a caption with an `id`: something in the example names itself by
   * it (`aria-labelledby`), so it is part of using the component after all.
   * It ships as a plain `<p id>` holding the same text — the page's eyebrow
   * styling stays on the page — instead of leaving the reference dangling.
   */
  const labelCuts = [];
  const findLabels = (n) => {
    const tag =
      ts.isJsxElement(n) ? n.openingElement.tagName.getText(sf) :
      ts.isJsxSelfClosingElement(n) ? n.tagName.getText(sf) : null;
    if (tag === "DemoLabel") {
      const attributes = ts.isJsxElement(n) ? n.openingElement.attributes : n.attributes;
      const id = attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === "id");
      const text = ts.isJsxElement(n) ? n.children.map((c) => c.getText(sf)).join("") : "";
      labelCuts.push({
        start: n.getStart(sf),
        end: n.getEnd(),
        keep: id && id.initializer ? `<p id=${id.initializer.getText(sf)}>${text}</p>` : "",
      });
      return;
    }
    ts.forEachChild(n, findLabels);
  };
  section.body.forEach(findLabels);

  let bodyText = section.body.map((n) => n.getText(sf)).join("\n");
  if (labelCuts.length) {
    const base = section.body[0].getStart(sf);
    const pieces = section.body.map((n) => ({ start: n.getStart(sf), text: n.getText(sf) }));
    bodyText = pieces
      .map(({ start, text }) => {
        let t = text;
        for (const cut of labelCuts.filter((c) => c.start >= start && c.end <= start + text.length).sort((a, b) => b.start - a.start)) {
          t = t.slice(0, cut.start - start) + cut.keep + t.slice(cut.end - start);
        }
        return t;
      })
      .join("\n");
    void base;
  }

  // Analyse what will actually be emitted.
  const analysed = ts.createSourceFile("body.tsx", `<>${bodyText}</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const fragment = analysed.statements[0];
  const analysedBody =
    fragment && ts.isExpressionStatement(fragment) && ts.isJsxFragment(fragment.expression)
      ? [...fragment.expression.children]
      : section.body;
  const analysedSf = analysedBody === section.body ? sf : analysed;

  /**
   * A declaration's later lines, moved from the page's indent to the one it
   * will have in the snippet. Only its first line was placed: an array
   * declared inside the page component kept the component body's four or six
   * spaces on every line after the first, under a first line at zero.
   */
  const rebase = (text, node, toCol) => {
    const start = node.getStart(sf);
    const lineStart = sf.text.lastIndexOf("\n", start - 1) + 1;
    const from = sf.text.slice(lineStart, start).match(/^ */)[0].length;
    const lines = text.split("\n");
    return [
      lines[0],
      ...lines.slice(1).map((l) =>
        l.trim() ? " ".repeat(toCol) + l.slice(Math.min(from, l.match(/^ */)[0].length)) : l),
    ].join("\n");
  };

  const typeNames = new Set();
  const needed = freeIdentifiers(analysedBody, analysedSf, typeNames);
  // Types are resolved after the value queue, since inlined declarations add
  // their own annotations to the set as they are pulled in.
  const importsUsed = new Map();     // spec → Set(names)
  const inlined = [];                // declaration text, in dependency order
  const hoistedState = [];           // useState lines
  const hoistedStateAt = [];         // where the page declares each, for ordering
  const hoistedHooks = [];           // in-component declarations that call a hook
  const seen = new Set();
  const localTypeImports = new Set();  // types a carried helper imports
  const queue = [...needed];

  while (queue.length) {
    const id = queue.shift();
    if (seen.has(id)) continue;
    seen.add(id);

    if (id === "c") continue;          // resolved by `resolvePageScope`
    if (id === "dark") continue;                       // resolved to the light theme

    if (imports.has(id)) {
      const spec = imports.get(id);
      if (!importsUsed.has(spec)) importsUsed.set(spec, new Set());
      importsUsed.get(spec).add(id);
      continue;
    }

    if (stateOf.has(id)) {
      const st = stateOf.get(id);
      const stText = rebase(st.text, st.node, 2);
      if (!hoistedState.includes(stText)) {
        hoistedState.push(stText);
        hoistedStateAt.push(st.node.getStart(sf));
        // The annotation counts too: `useState<CascadingValue[]>([])` names a
        // library type the snippet has to import.
        const stateTypes = new Set();
        freeIdentifiers([st.node], sf, stateTypes).forEach((d) => queue.push(d));
        stateTypes.forEach((t) => typeNames.add(t));
      }
      // The hook itself has to come from react.
      if (!importsUsed.has("react")) importsUsed.set("react", new Set());
      importsUsed.get("react").add(st.hook);
      continue;
    }

    if (decls.has(id)) {
      const d = decls.get(id);
      const declTypes = new Set();
      const deps = freeIdentifiers([d.node], sf, declTypes);
      declTypes.forEach((t) => typeNames.add(t));
      // `const basic = useDrawerState()` cannot sit at module scope — a hook
      // call only runs inside a component. Whole function declarations go out
      // to module scope; everything else follows the page's own placement.
      //
      // Anywhere in the initializer, not only as it: Drawer's Directions wrote
      // `const directions = { left: useDrawerState(), … }`, which the old test
      // (initializer IS a hook call) sent to module scope, where it threw on
      // paste. A nested function is not searched — a hook inside one runs when
      // that function is called, not where it is declared.
      const callsHook = !!d.node.initializer && containsHookCall(d.node.initializer, sf);
      // A declaration that closes over page state goes INTO the snippet's
      // component, below the state it reads — it cannot go to module scope,
      // which is the only reason it was ever rejected.
      //
      // `useCallback` handlers were allowed through first, for Breadcrumb,
      // where twelve of seventeen sections wired one. Plain derived consts were
      // not, and they are the same thing one step simpler: `const userOk =
      // username.length >= 3` is what Input's Character Count, Live Validation
      // and Registration Form each hung on. Ordered by where the page declares
      // them, so a derived value that reads another still reads it.
      const closesOverState = deps.some((x) => stateOf.has(x));
      deps.forEach((x) => queue.push(x));
      if (callsHook || closesOverState) {
        const text = rebase(d.whole ? d.text : `const ${d.text};`, d.node, 2);
        if (!hoistedHooks.some((h) => h.text === text)) {
          hoistedHooks.push({ text, at: d.node.getStart(sf) });
        }
        continue;
      }
      const text = rebase(d.whole ? d.text : `const ${d.text};`, d.node, 0);
      if (!inlined.includes(text)) inlined.unshift(text);
      continue;
    }

    const bound = (section.bindings ?? []).find((b) => b.name === id);
    if (bound) {
      const text = `const ${bound.name} = ${bound.value};`;
      if (!inlined.includes(text)) inlined.unshift(text);
      continue;
    }

    if (symbols.localImports?.has(id)) {
      const local = localExport(id, symbols.localImports.get(id));
      if (local.reason) return { reason: local.reason };
      for (const text of local.inline) if (!inlined.includes(text)) inlined.push(text);
      for (const [spec, names] of local.imports ?? []) {
        if (!importsUsed.has(spec)) importsUsed.set(spec, new Set());
        for (const n of names) {
          importsUsed.get(spec).add(n);
          if (local.typeOnly?.has(n)) localTypeImports.add(n);
        }
      }
      continue;
    }

    return { reason: `\`${id}\` is not declared on the page` };
  }

  for (const t of typeNames) {
    if (symbols.localImports?.has(t)) {
      const local = localExport(t, symbols.localImports.get(t));
      if (local.reason) return { reason: local.reason };
      for (const text of local.inline) if (!inlined.includes(text)) inlined.unshift(text);
      continue;
    }
    if (imports.has(t)) {
      const spec = imports.get(t);
      if (!importsUsed.has(spec)) importsUsed.set(spec, new Set());
      importsUsed.get(spec).add(t);
      continue;
    }
    const d = decls.get(t);
    if (d?.kind === "type" && !inlined.includes(d.text)) {
      inlined.unshift(d.text);
      const nested = new Set();
      freeIdentifiers([d.node], sf, nested);
      for (const n of nested) {
        const nd = decls.get(n);
        if (nd?.kind === "type" && !inlined.includes(nd.text)) inlined.unshift(nd.text);
      }
    }
  }

  /**
   * The two page-scope values a snippet cannot reach, resolved to what the page
   * renders: the styling object and the theme flag.
   *
   * Applied to the inlined declarations and hoisted state as well as the body.
   * Substituting only the body left `const s = getTableClasses(dark)` sitting
   * above a snippet that had no `dark`, and 24 otherwise-good snippets were
   * dropped for it.
   */
  let missingKey = null;
  /**
   * One property out of an object-literal expression, by name.
   *
   * `c.accordion.root` used to substitute the whole of `c.accordion` and leave
   * the `.root` hanging off it, so a page writing seven slots that way emitted
   * the entire styling object seven times — DatePicker's Classes System snippet
   * was 18.5 KB of the same object repeated. It compiled, which is why nothing
   * caught it: this is teaching material, and the failure mode is unreadable
   * rather than broken.
   */
  const pickProperty = (expression, key) => {
    const parsed = ts.createSourceFile("_pick.ts", `const _ = ${expression};`, ts.ScriptTarget.Latest, true);
    const init = parsed.statements[0]?.declarationList?.declarations?.[0]?.initializer;
    if (!init || !ts.isObjectLiteralExpression(init)) return null;
    for (const prop of init.properties) {
      if (!ts.isPropertyAssignment(prop) || ts.isComputedPropertyName(prop.name)) continue;
      if (prop.name.getText(parsed).replace(/["']/g, "") === key) return prop.initializer.getText(parsed);
    }
    return null;
  };

  const resolvePageScope = (text) => {
    /**
     * `c` is the page's styling object everywhere except where the section
     * binds its own. Table's Inline Cell Editing maps `(c, i) => … c.value …`
     * over edited cells, and substituting there reported a missing styling key
     * and dropped an otherwise-good snippet. A section that binds `c` is
     * talking about its own value, not the page's.
     *
     * Only the `c.x` substitution is skipped there. Returning the text as it
     * came skipped the `dark` fold too, so Table's Row Grouping — whose
     * `prev.filter((c) => c !== col)` binds a `c` — shipped `dark` undeclared.
     */
    const bindsC = /(?:\(|,\s*)c\s*(?:[,:)]|=>)|\bconst\s+c\b/.test(text);
    // Any depth: `c.tabs.icon.item` is a string two objects down, and reading
    // one level pasted the whole `icon` object into a template with `.item`
    // hanging off it.
    let out = bindsC ? text : text.replace(/\bc\.([A-Za-z0-9_]+)((?:\.[A-Za-z0-9_]+)*)/g, (_m, key, path) => {
      const entry = classes.get(key);
      if (!entry) { missingKey = key; return _m; }
      const whole = "literal" in entry ? JSON.stringify(entry.literal) : `(${entry.expression})`;
      const keys = path ? path.slice(1).split(".") : [];
      if (!keys.length) return whole;
      if (!("expression" in entry)) return `${whole}.${keys.join(".")}`;
      let current = entry.expression;
      let i = 0;
      for (; i < keys.length; i += 1) {
        const picked = pickProperty(current, keys[i]);
        if (picked === null) break;
        current = picked;
      }
      if (i === 0) return `${whole}.${keys.join(".")}`;
      return i === keys.length ? current : `(${current}).${keys.slice(i).join(".")}`;
    });
    return foldConstantTemplates(foldConstantConditionals(replaceDarkIdentifier(out)));
  };

  let code = stripDemoAttributes(resolvePageScope(dedent(bodyText)));
  const declText = (t) => stripDemoAttributes(flattenObjectSpreads(resolvePageScope(t), { jsx: false }), { jsx: false });
  for (let i = 0; i < inlined.length; i += 1) inlined[i] = declText(inlined[i]);
  for (let i = 0; i < hoistedState.length; i += 1) hoistedState[i] = declText(hoistedState[i]);
  hoistedHooks.sort((a, b) => a.at - b.at);
  for (let i = 0; i < hoistedHooks.length; i += 1) {
    hoistedHooks[i] = { ...hoistedHooks[i], text: declText(hoistedHooks[i].text) };
  }
  if (missingKey) return { reason: `page styling \`c.${missingKey}\` could not be resolved` };

  code = stripUnknownClassesKeys(flattenObjectSpreads(code), componentName);

  // Last: re-read what every earlier pass produced and print it from its own
  // tree. Everything above edits text — label cuts by offset, `c.foo`
  // substitution, dead `classes` keys removed — and text edits do not keep
  // indentation true to structure. This is the only place depth is decided.
  const rawBody = code;

  /**
   * The provider a `useToast()` snippet is wrapped in, added before the import
   * list is built. It is not in the section's own JSX — the page mounts one
   * above every section — so nothing else would have added it.
   */
  const wantsToastProvider =
    imports.has("ToastProvider") &&
    [...hoistedHooks.map((h) => h.text), ...hoistedState, code].join("\n").includes("useToast(");
  if (wantsToastProvider) {
    const spec = imports.get("ToastProvider");
    if (!importsUsed.has(spec)) importsUsed.set(spec, new Set());
    importsUsed.get(spec).add("ToastProvider");
  }

  const importLines = [...importsUsed.entries()]
    .sort(([a], [b]) => (a === "react" ? -1 : b === "react" ? 1 : a.localeCompare(b)))
    .map(([spec, names]) => {
      // A default import stays one: `import { React } from "react"` names an
      // export react does not have (Table's pin and search sections, TS2724).
      const fallback = [...names].find((n) => symbols.defaultImports?.has(n));
      const named = [...names].filter((n) => n !== fallback).sort();
      if (fallback && !named.length) return `import ${fallback} from "${spec}";`;
      // A type stays a type import. Emitted as a value import, `ToastPosition`
      // fails a consumer's build under `verbatimModuleSyntax` — the default in
      // Vite's react-ts template — though it compiled here.
      const isType = (n) => symbols.typeOnlyImports?.has(n) || localTypeImports.has(n);
      if (!fallback && named.every(isType)) return `import type { ${named.join(", ")} } from "${spec}";`;
      const listed = named.map((n) => (isType(n) ? `type ${n}` : n));
      return `import ${fallback ? `${fallback}, ` : ""}{ ${listed.join(", ")} } from "${spec}";`;
    });

  // A snippet needs a client boundary in Next when it holds state or wires a
  // handler — derived from this snippet, not from the component.
  const needsClient =
    hoistedState.length > 0 ||
    hoistedHooks.length > 0 ||
    /\bon[A-Z][A-Za-z]*\s*=\s*\{/.test(code) ||
    /\buse[A-Z][A-Za-z]*\s*\(/.test(code);

  const parts = [];
  if (importLines.length) parts.push(importLines.join("\n"));
  if (inlined.length) parts.push(inlined.join("\n\n"));
  // A fragment unless the body is a single element. A lone `{items.map(…)}` is
  // a JSX child, not an expression, so returning it bare is a syntax error.
  //
  // Counted on the body as it will be printed, not on the section's nodes: a
  // stripped `<DemoLabel>` or a `{/* comment */}` (which the printer drops)
  // left one element wrapped in `<>…</>` for no reason.
  const printedRoots = (() => {
    const wrapped = ts.createSourceFile("roots.tsx", `<>\n${rawBody}\n</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const stmt = wrapped.statements[0];
    const frag = stmt && ts.isExpressionStatement(stmt) && ts.isJsxFragment(stmt.expression) ? stmt.expression : null;
    if (!frag) return null;
    return frag.children.filter((c) =>
      ts.isJsxText(c) ? c.text.trim() !== "" : !(ts.isJsxExpression(c) && !c.expression));
  })();
  const single = printedRoots
    ? printedRoots.length === 1 && (ts.isJsxElement(printedRoots[0]) || ts.isJsxSelfClosingElement(printedRoots[0]))
    : section.body.length === 1 &&
      (ts.isJsxElement(section.body[0]) || ts.isJsxSelfClosingElement(section.body[0]));
  // Printed straight into its final column: the root sits at depth 2, and a
  // fragment puts its children at depth 3.
  const inner = single
    ? printBody(rawBody, 2)
    : `${pad(2)}<>\n${printBody(rawBody, 3)}\n${pad(2)}</>`;
  // State and hook-calling declarations together, in the page's order. Two
  // blocks (all state first) broke Table's four Infinite Scroll snippets: the
  // page declares `allInfiniteData = useMemo(…)` above the `useState` whose
  // initializer reads it, and state-first put the read before the declaration,
  // a ReferenceError on the first render.
  /**
   * A state pair the snippet only half uses loses the other half. The page
   * reads `keyDownMessage` in a readout outside the demo wrapper, so the
   * snippet set it and never read it — an unused local, which fails the
   * `noUnusedLocals` build of Vite's react-ts template on paste.
   */
  const everythingElse = (self) =>
    [code, ...inlined, ...hoistedState.filter((h) => h !== self), ...hoistedHooks.map((h) => h.text)].join("\n");
  for (let i = 0; i < hoistedState.length; i += 1) {
    const h = hoistedState[i];
    const m = /^\[\s*(\w+)\s*,\s*(\w+)\s*\]/.exec(h);
    if (!m) continue;
    const others = everythingElse(h);
    const uses = (name) => new RegExp(`(?<![\\w$.])${name}(?![\\w$])`).test(others);
    const [, value, setter] = m;
    if (uses(value) && !uses(setter)) hoistedState[i] = h.replace(m[0], `[${value}]`);
    else if (!uses(value) && uses(setter)) hoistedState[i] = h.replace(m[0], `[, ${setter}]`);
  }
  const declared = [
    ...hoistedState.map((h, i) => ({ line: `  const ${h};`, at: hoistedStateAt[i] })),
    ...hoistedHooks.map((h) => ({ line: `  ${h.text.startsWith("const ") ? h.text : `const ${h.text}`}`, at: h.at })),
  ].sort((a, b) => a.at - b.at);
  const bodyLines = [
    ...declared.map((d) => d.line),
    `  return (`,
    ...inner.split("\n"),
    `  );`,
  ];
  /**
   * A snippet whose body calls `useToast()` needs the provider above it.
   *
   * `toast.success(...)` from `useToast()` is the right teaching and nobody
   * renders a `<Toast>` — but `useToast` THROWS outside a `ToastProvider`, so
   * all 20 of Toast's snippets were code that fails on paste with
   * "useToast must be used within a ToastProvider". The page mounts one
   * provider above every section, which is exactly why no section's own JSX
   * contained it.
   *
   * Emitted as two components because that is the shape the contract requires:
   * the hook has to run BELOW the provider, not beside it. `TOAST.ai.md`'s
   * Setup section shows the same two-component split, so the snippet and the
   * prose teach one thing.
   */
  if (wantsToastProvider) {
    parts.push(
      `function ${componentName}Trigger() {\n${bodyLines.join("\n")}\n}\n\n` +
        `export default function ${componentName}Example() {\n` +
        `  return (\n` +
        `    <ToastProvider>\n` +
        `      <${componentName}Trigger />\n` +
        `    </ToastProvider>\n` +
        `  );\n}`,
    );
  } else {
    parts.push(`export default function ${componentName}Example() {\n${bodyLines.join("\n")}\n}`);
  }

  return { code: `${parts.join("\n\n")}\n`, needsClient };
}

/** ── run ──────────────────────────────────────────────────────────────── */

const pages = readdirSync(DEMOS).filter((f) => f.endsWith("Demo.tsx") && f !== "Demo.tsx");
const result = {};
const skipped = [];
let considered = 0;
let emitted = 0;

for (const file of pages) {
  const componentName = file.replace(/Demo\.tsx$/, "");
  const sf = ts.createSourceFile(file, readFileSync(join(DEMOS, file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const symbols = pageSymbols(sf);
  const classes = classTable(sf);

  for (const section of sectionsOf(sf)) {
    considered += 1;
    if (section.codeless) {
      skipped.push({ component: componentName, title: section.title, reason: `code-less by decision: ${section.codeless}` });
      continue;
    }
    if (!section.hasWrapper) {
      skipped.push({ component: componentName, title: section.title, reason: "no demo wrapper in the section" });
      continue;
    }
    const built = build(section, sf, symbols, classes, componentName);
    if (built.reason) {
      skipped.push({ component: componentName, title: section.title, reason: built.reason });
      continue;
    }
    emitted += 1;
    result[componentName] ??= {};
    result[componentName][section.title] = {
      react: built.code,
      next: built.needsClient ? `"use client";\n\n${built.code}` : built.code,
      needsClientBoundary: built.needsClient,
    };
  }
}

/** ── output ───────────────────────────────────────────────────────────── */

const header = `// GENERATED by scripts/build-demo-snippets.mjs — do not edit.
//
// One copy-paste snippet per rendered demo section, extracted from the demo
// page's own JSX. The code here is the code rendering above it on the page.
//
// Regenerate: node scripts/build-demo-snippets.mjs
`;

const siteFileOf = () => `${header}
export interface DemoSnippet {
  react: string;
  next: string;
  needsClientBoundary: boolean;
}

export const DEMO_SNIPPETS: Record<string, Record<string, DemoSnippet>> = ${JSON.stringify(result, null, 2)};
`;

const slug = (title) => title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
const files = [];
for (const [component, sections] of Object.entries(result)) {
  for (const [title, snip] of Object.entries(sections)) {
    files.push([join("react", `${component}__${slug(title)}.tsx`), snip.react]);
    files.push([join("next", `${component}__${slug(title)}.tsx`), snip.next]);
  }
}

/**
 * Prune to a fixpoint, not in one pass.
 *
 * TypeScript reports syntax errors and then skips semantic checking for the
 * whole program, so a first run over a set containing one unparseable snippet
 * returns only the parse errors. That pass dropped 17 sections and declared
 * the rest clean, while the standalone gate — running afterwards on a
 * syntactically valid set — found 78 more files with type errors. Looping until
 * a run comes back clean is what makes the generator's guarantee the same one
 * the gate checks.
 */
for (let pass = 1; pass <= 6; pass += 1) {
  const failures = failingSnippets(files);
  if (!failures.size) break;
  for (const [rel, message] of failures) {
    const m = /^(react|next)[\\/](.+?)__(.+)\.tsx$/.exec(rel);
    if (!m) continue;
    const [, , component, titleSlug] = m;
    const sections = result[component];
    if (!sections) continue;
    const title = Object.keys(sections).find((t) => slug(t) === titleSlug);
    if (!title) continue;
    delete sections[title];
    if (!Object.keys(sections).length) delete result[component];
    skipped.push({ component, title, reason: `does not typecheck: ${message}` });
  }
  const kept = files.filter(([rel]) => {
    const m = /^(react|next)[\\/](.+?)__(.+)\.tsx$/.exec(rel);
    if (!m) return true;
    return result[m[2]] && Object.keys(result[m[2]]).some((t) => slug(t) === m[3]);
  });
  files.length = 0;
  files.push(...kept);
}
emitted = Object.values(result).reduce((n, sections) => n + Object.keys(sections).length, 0);

const siteFile = siteFileOf();

function compare(path, content) {
  return existsSync(path) && readFileSync(path, "utf8") === content;
}

/**
 * Drop anything that does not compile, before it can reach a copy button.
 *
 * This is the same rule as the sections that carry no button at all: a snippet
 * that will not typecheck against the published types is worse than an absent
 * one, because the reader only finds out after pasting it. Running the check
 * here rather than only in the gate means the button and the guarantee ship
 * together.
 */
function failingSnippets(entries) {
  const paths = {};
  for (const [key, target] of Object.entries(pkg.exports)) {
    const types = typeof target === "string" ? null : target.import?.types ?? target.types ?? null;
    if (types) paths[key.replace(/^\./, "@chumlab/ui")] = [types];
  }

  // Not `existsSync("dist")`. `npm run build` used to write the site there too,
  // so the directory existed, every subpath resolved to nothing, all but 35 of
  // 626 snippets failed to compile, and this script dutifully pruned them and
  // reported success. The site has its own outDir now; this checks the thing
  // that actually matters anyway — that the declarations are really there.
  const missing = Object.entries(paths)
    .filter(([, [types]]) => !existsSync(resolve(root, types)))
    .map(([subpath]) => subpath);
  if (missing.length) {
    process.stderr.write(
      `✗ the built library is not in dist/: ${missing.length} of ${Object.keys(paths).length} ` +
        `subpath(s) resolve to no declaration file (${missing.slice(0, 3).join(", ")}…).\n` +
        "  Run `npm run build:lib`. Typechecking snippets against a missing library " +
        "fails every one of them and would silently empty this set.\n",
    );
    process.exit(1);
  }

  // Written where they will finally live, and checked there. Checking copies
  // under flattened names in a temp directory meant the compiler's paths did
  // not match the ones being pruned, so 78 failing snippets survived the filter
  // and only the standalone gate saw them.
  rmOwnedDir(OUT_SNIPPETS, {
    owner: "build-demo-snippets",
    owns: entries.map(([rel]) => rel),
  });
  for (const flavour of ["react", "next"]) mkdirSync(join(OUT_SNIPPETS, flavour), { recursive: true });
  for (const [rel, content] of entries) writeFileSync(join(OUT_SNIPPETS, rel), content, "utf8");
  writeOwnedManifest(OUT_SNIPPETS, "build-demo-snippets", entries.map(([rel]) => rel));

  const dir = mkdtempSync(join(tmpdir(), "demo-snippets-build-"));
  const configPath = join(dir, "tsconfig.json");
  writeFileSync(configPath, JSON.stringify({
    compilerOptions: {
      target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], jsx: "react-jsx",
      module: "ESNext", moduleResolution: "bundler", strict: true, noEmit: true,
      skipLibCheck: true, esModuleInterop: true, baseUrl: root, paths,
      // What Vite's react-ts template turns on, so a snippet that compiles
      // here compiles in the app a reader pastes it into.
      verbatimModuleSyntax: true, noUnusedLocals: true,
      typeRoots: [join(root, "node_modules/@types")],
    },
    files: entries.map(([rel]) => join(OUT_SNIPPETS, rel)),
  }, null, 2), "utf8");

  const run = spawnSync("npx", ["tsc", "-p", configPath], {
    cwd: root,
    encoding: "utf8",
    // The default 1MB truncated the compiler's output, so this saw 34 of
    // the 78 failing files and let the rest through as passing.
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${run.stdout ?? ""}${run.stderr ?? ""}`;
  rmSync(dir, { recursive: true, force: true });

  const bad = new Map();
  for (const line of out.split("\n")) {
    const m = /^(.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line);
    if (!m) continue;
    const rel = m[1].replace(`${root}/`, "").replace("scripts/consumers/_app/snippets/demo/", "");
    if (!bad.has(rel)) bad.set(rel, `${m[4]} ${m[5]}`);
  }
  return bad;
}


if (SELF_CHECK) {
  // A snippet that is correct, and the same snippet with one child pushed in
  // four spaces. The first must pass and the second must fail: a check that
  // only ever sees well-formed input is not shown to be checking anything.
  const good = [
    'export default function Example() {',
    '  return (',
    '    <div className="wrap">',
    '      <span>ok</span>',
    '    </div>',
    '  );',
    '}',
  ].join("\n");
  const planted = good.replace('      <span>ok</span>', '          <span>ok</span>');

  const goodDrift = indentationDrift(good);
  const plantedDrift = indentationDrift(planted);

  process.stdout.write("\n── snippet indentation self-check ──────────────────────────────\n");
  process.stdout.write(`  well-formed snippet: ${goodDrift ? "REPORTED AS DRIFTED" : "accepted"}\n`);
  process.stdout.write(`  child pushed in 4:   ${plantedDrift ? "caught" : "PASSED — the check is blind"}\n`);
  if (plantedDrift) {
    process.stdout.write(`      on disk: ${JSON.stringify(plantedDrift.onDisk.split("\n")[1] ?? "")}\n`);
    process.stdout.write(`      printed: ${JSON.stringify(plantedDrift.printed.split("\n")[1] ?? "")}\n`);
  }
  /**
   * The printer keeps what JSX renders. Each case is a body as a page writes
   * it; its rendered text (JSX's whitespace rules applied to text and
   * expression children) must be the same after printing. The old printer put
   * every child on its own line and failed the first four: JSX drops
   * whitespace that holds a line break, so `Open: {x}` became "Open:{x}".
   */
  const rendered = (code) => {
    const sf = ts.createSourceFile("r.tsx", `<>\n${code}\n</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const parts = [];
    const text = (raw) => {
      const lines = raw.split("\n");
      return lines
        .map((l, i) => {
          let t = l;
          if (i > 0) t = t.replace(/^\s+/, "");
          if (i < lines.length - 1) t = t.replace(/\s+$/, "");
          return t;
        })
        .filter((l, i, all) => l !== "" || (all.length === 1))
        .join(" ");
    };
    const walk = (n) => {
      if (ts.isJsxText(n)) { parts.push(text(n.text)); return; }
      if (ts.isJsxExpression(n)) {
        if (n.expression && ts.isStringLiteral(n.expression)) parts.push(n.expression.text);
        else if (n.expression) parts.push(`{${n.expression.getText(sf)}}`);
        return;
      }
      if (ts.isJsxElement(n)) { parts.push(`<${n.openingElement.tagName.getText(sf)}>`); n.children.forEach(walk); parts.push("</>"); return; }
      if (ts.isJsxSelfClosingElement(n)) { parts.push(`<${n.tagName.getText(sf)}/>`); return; }
      ts.forEachChild(n, walk);
    };
    walk(sf);
    return parts.join("").replace(/ +/g, " ");
  };
  const seams = [
    ["text then expression", '<p className="x">\n  Open: {open ? "yes" : "no"}\n</p>'],
    ["inline element in prose", "<p>\n  Press <kbd>Tab</kbd> to move, then <kbd>Enter</kbd>.\n</p>"],
    ["expression then text", "<span>{count} items selected</span>"],
    ["a seam past the print width", `<p>\n  ${"word ".repeat(18)}then {someLongIdentifierName} and {anotherLongIdentifier} end\n</p>`],
    ["explicit space kept", '<p>\n  Selected:{" "}\n  {value}\n</p>'],
    ["children on their own lines", "<div>\n  <A />\n  <B />\n</div>"],
  ];
  const seamFailures = [];
  for (const [label, code] of seams) {
    const printed = printBody(code, 2);
    const again = printBody(printed, 2);
    if (rendered(printed) !== rendered(code)) seamFailures.push(`${label}: renders ${JSON.stringify(rendered(printed))}, source ${JSON.stringify(rendered(code))}`);
    else if (again !== printed) seamFailures.push(`${label}: printing the printed body changes it`);
  }
  process.stdout.write(`  JSX text seams:      ${seamFailures.length ? "BROKEN" : `${seams.length} cases render as written and print idempotently`}\n`);
  for (const f of seamFailures) process.stdout.write(`      ${f}\n`);

  const flat = flattenObjectSpreads('<X classes={{ ...({ a: "x", b: "y" }), b: "z" }} />');
  const flatOk = !flat.includes("...") && /a: "x"/.test(flat) && /b: "z"/.test(flat) && !/b: "y"/.test(flat);
  process.stdout.write(`  spread of a literal: ${flatOk ? "flattened, later key wins" : `NOT FLATTENED: ${flat}`}\n`);
  const demoAttr = printBody('<button data-demo-action="save" onClick={save}>Save</button>', 2);
  const demoOk = !demoAttr.includes("data-demo-");
  process.stdout.write(`  data-demo-* marker: ${demoOk ? "stripped" : `KEPT: ${demoAttr}`}\n`);

  const ok = !goodDrift && Boolean(plantedDrift) && !seamFailures.length && flatOk && demoOk;
  process.stdout.write(
    ok
      ? "  RESULT: the check accepts a tree-indented snippet and refuses a mis-indented one\n"
      : "  RESULT: FAILED\n",
  );
  process.stdout.write("════════════════════════════════════════════════════════════════\n");
  process.exit(ok ? 0 : 1);
}

if (CHECK) {
  const drifted = [];
  if (!compare(OUT_SITE, siteFile)) drifted.push(OUT_SITE);
  for (const [rel, content] of files) if (!compare(join(OUT_SNIPPETS, rel), content)) drifted.push(join(OUT_SNIPPETS, rel));
  if (drifted.length) {
    process.stderr.write(`✗ demo snippets drifted from the pages (${drifted.length} file(s)). Run: node scripts/build-demo-snippets.mjs\n`);
    process.exit(1);
  }
  // Drift from the pages is one failure; drift from its own tree is another.
  // A snippet can match what the generator last wrote and still be indented
  // wrongly, which is exactly the state 403 of these were in.
  const misindented = [];
  for (const [rel, content] of files) {
    const drift = indentationDrift(content);
    if (drift) misindented.push({ rel, drift });
  }
  if (misindented.length) {
    process.stderr.write(
      `✗ ${misindented.length} snippet(s) are not indented to their own tree:\n`,
    );
    for (const { rel, drift } of misindented.slice(0, 5)) {
      process.stderr.write(`    ${rel}\n`);
      const a = drift.onDisk.split("\n");
      const b = drift.printed.split("\n");
      for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
        if (a[i] === b[i]) continue;
        process.stderr.write(`      on disk: ${JSON.stringify(a[i] ?? "")}\n`);
        process.stderr.write(`      printed: ${JSON.stringify(b[i] ?? "")}\n`);
        break;
      }
    }
    if (misindented.length > 5) process.stderr.write(`    … and ${misindented.length - 5} more\n`);
    process.exit(1);
  }

  /**
   * A tally nobody acts on is a number, not a gate.
   *
   * This stood at 11 — `tabList`, `tab`, `tabActive`, `tabInactive`,
   * `tabFocus`, `tabDisabled`, `iconActive`, `iconInactive`, `countActive`,
   * `countInactive` and `panel` on the TabPanel page, over 22 and 14 sections
   * — and it was printed on every build for months. Every styled section on
   * that page rendered library defaults instead of what the page wrote, which
   * is how the count badges shipped as bare numbers. It is zero now, so it
   * fails at one.
   */
  if (droppedKeys.length) {
    const tally = new Map();
    droppedKeys.forEach((k) => tally.set(k, (tally.get(k) ?? 0) + 1));
    process.stderr.write(
      `✗ ${tally.size} dead \`classes\` key(s) on the demo pages, ${droppedKeys.length} use(s). ` +
        "A key the component does not have styles nothing — use the real slot, or the state " +
        "variant on it:\n",
    );
    for (const [k, n] of [...tally.entries()].sort((a, b) => b[1] - a[1])) {
      process.stderr.write(`    ${String(n).padStart(4)}  ${k}\n`);
    }
    process.exit(1);
  }

  process.stdout.write(
    `✓ demo snippets in step: ${emitted} of ${considered} sections, each indented to its own tree\n`,
  );
  process.exit(0);
}

mkdirSync(dirname(OUT_SITE), { recursive: true });
writeFileSync(OUT_SITE, siteFile, "utf8");
rmOwnedDir(OUT_SNIPPETS, { owner: "build-demo-snippets", owns: files.map(([rel]) => rel) });
for (const flavour of ["react", "next"]) mkdirSync(join(OUT_SNIPPETS, flavour), { recursive: true });
for (const [rel, content] of files) writeFileSync(join(OUT_SNIPPETS, rel), content, "utf8");
writeOwnedManifest(OUT_SNIPPETS, "build-demo-snippets", files.map(([rel]) => rel));

/**
 * A collapsed set is a failure, not a pass.
 *
 * Everything above prunes: a section without a button, a snippet that will not
 * compile. Pruning is normal, and pruning EVERYTHING is the failure this gate
 * exists to catch — it has no floor of its own, so a run that emitted 35 of 626
 * rewrote the record down to 35 and printed a tick. The floor is a fraction of
 * the recorded count rather than the count itself, so ordinary churn passes and
 * a collapse cannot.
 */
const SNIPPET_FLOOR = 590;
if (emitted < SNIPPET_FLOOR) {
  process.stderr.write(
    `✗ only ${emitted} snippet(s) survived, against a floor of ${SNIPPET_FLOOR}.\n` +
      `  ${skipped.length} section(s) were dropped. A drop this size is a broken input, not churn —\n` +
      "  check that dist/ holds the library build and not the site.\n",
  );
  const byReason = new Map();
  for (const s of skipped) {
    const key = s.reason.replace(/`[^`]+`/g, "`…`");
    byReason.set(key, (byReason.get(key) ?? 0) + 1);
  }
  for (const [reason, n] of [...byReason.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    process.stderr.write(`    ${String(n).padStart(4)}  ${reason}\n`);
  }
  process.exit(1);
}

process.stdout.write(`✓ ${emitted} snippet(s) from ${considered} demo section(s) across ${pages.length} pages\n`);
process.stdout.write(`  ${skipped.length} section(s) carry no copy button\n`);
const byReason = new Map();
for (const s of skipped) {
  const key = s.reason.replace(/`[^`]+`/g, "`…`");
  byReason.set(key, (byReason.get(key) ?? 0) + 1);
}
for (const [reason, n] of [...byReason.entries()].sort((a, b) => b[1] - a[1])) {
  process.stdout.write(`    ${String(n).padStart(4)}  ${reason}\n`);
}
if (droppedKeys.length) {
  const tally = new Map();
  droppedKeys.forEach((k) => tally.set(k, (tally.get(k) ?? 0) + 1));
  process.stdout.write(`\n  ${tally.size} \`classes\` key(s) the components do not have, dropped from the snippets:\n`);
  for (const [k, n] of [...tally.entries()].sort((a, b) => b[1] - a[1])) {
    process.stdout.write(`    ${String(n).padStart(4)}  ${k}\n`);
  }
  process.stdout.write("  These are dead styling on the demo pages themselves — they render nothing there either.\n");
}
writeFileSync(
  join(root, "src/pages/demo/generated/demoSnippets.skipped.json"),
  `${JSON.stringify({ sections: skipped, droppedClassesKeys: [...new Set(droppedKeys)].sort() }, null, 2)}\n`,
  "utf8",
);
