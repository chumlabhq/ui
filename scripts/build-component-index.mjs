/**
 * Writes `states` in `ai/component-index.json` from source.
 *
 *   node scripts/build-component-index.mjs           write
 *   node scripts/build-component-index.mjs --check   exit 1, naming each component, when the file disagrees
 *
 * The derivation is `statesOf` in `src/test/emittedAttributes.ts`, the reading
 * `state-docs.contract` and STATE_PAINT already use, so there is one copy of
 * it. That module is TypeScript; it imports only `typescript` and `node:*`, so
 * it is transpiled here rather than adding a TypeScript runner to the repo.
 *
 * Only `states` is written. The rest of each entry (`a11y.role`, `keyboard`)
 * is out of this slice; nothing else in the file moves.
 */
import ts from "typescript";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const INDEX = join(root, "ai/component-index.json");

const source = readFileSync(join(root, "src/test/emittedAttributes.ts"), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
// Under node_modules, so its `import "typescript"` resolves to the repo's copy.
mkdirSync(join(root, "node_modules/.cache"), { recursive: true });
const dir = mkdtempSync(join(root, "node_modules/.cache/component-index-"));
const file = join(dir, "emittedAttributes.mjs");
writeFileSync(file, js);
let statesOf;
try {
  ({ statesOf } = await import(pathToFileURL(file).href));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const text = readFileSync(INDEX, "utf8");
const index = JSON.parse(text);
const stale = [];
for (const entry of index.components) {
  const states = statesOf(entry.name);
  if (JSON.stringify(entry.states) !== JSON.stringify(states)) {
    stale.push(`${entry.name}: index ${JSON.stringify(entry.states)}, source ${JSON.stringify(states)}`);
    entry.states = states;
  }
}

// state-docs.contract's floor: 296 attributes across the thirty when first
// checked. A total far under it is the reader failing, not the library.
const total = index.components.reduce((n, entry) => n + entry.states.length, 0);
if (total < 250) throw new Error(`component-index states: ${total} read from source, under 250; the reader broke`);

if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(`component-index states: ${stale.length} of ${index.components.length} disagree with source. Run node scripts/build-component-index.mjs.`);
    for (const s of stale) console.error(`  ${s}`);
    process.exit(1);
  }
  console.log(`✓ component-index: ${total} states across all ${index.components.length} components match source`);
} else {
  const indent = /\n( +)"/.exec(text)?.[1].length ?? 2;
  // The file escapes everything past ASCII (`\u2014`); written the same way, so
  // only the states move.
  const ascii = JSON.stringify(index, null, indent).replace(
    /[\u007f-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
  writeFileSync(INDEX, `${ascii}\n`);
  console.log(`component-index states: ${stale.length} of ${index.components.length} rewritten`);
}
