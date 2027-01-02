// Generates the "## All Props" section of a component's .ai.md from its
// schema.json. The schema is the prop-complete source of truth; the hand-written
// .ai.md tables had drifted badly (Table documented 20 of 105 props), and .ai.md
// is what the codegen prompt reads — so drift there ships broken generated code.
//
//   node scripts/generate-ai-md-props.mjs Table
//   node scripts/generate-ai-md-props.mjs --all
//
// Rewrites only the block between the "## All Props" heading and the next
// "## " heading, so hand-written prose elsewhere in the file is untouched.

import { readFileSync, writeFileSync, readdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const componentsDir = resolve(root, "src/components");
const HEADING = "## All Props";

// Headings the All Props block is inserted before, in priority order, when a
// file has no All Props section yet. Falls back to appending at the end.
const INSERT_BEFORE = ["## Styling Guide", "## Patterns", "## Accessibility", "## Demo Reference", "## Troubleshooting"];

// Skipped: BrandLogo is site-only, not shipped as a public subpath.
const SKIP = new Set(["BrandLogo"]);

/**
 * The declared TypeScript type where the schema records one, as the site's
 * API tables already do: JSON Schema says `array` for `Table.columns` and
 * `object` for a callback, and the .ai.md is what the codegen prompt reads.
 * `| undefined` is left to the table's "(required)" flag, as on the site.
 */
/** `((v: T) => void)`: parentheses that wrap the whole type and nothing else. */
function outerParens(t) {
  if (!t.startsWith("(") || !t.endsWith(")")) return false;
  let depth = 0;
  for (let i = 0; i < t.length; i += 1) {
    if (t[i] === "(") depth += 1;
    else if (t[i] === ")") { depth -= 1; if (depth === 0 && i < t.length - 1) return false; }
  }
  return true;
}

function tsTypeOf(schema) {
  const raw = schema?.["x-tsType"];
  if (!raw) return null;
  const parts = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if ("([{<".includes(ch)) depth += 1;
    else if (")]}".includes(ch) || (ch === ">" && raw[i - 1] !== "=")) depth -= 1;
    if (depth === 0 && raw.startsWith(" | ", i)) { parts.push(cur); cur = ""; i += 2; continue; }
    cur += ch;
  }
  parts.push(cur);
  const kept = parts.map((p) => p.trim()).filter((p) => p && p !== "undefined");
  const type = kept.length === 1 && outerParens(kept[0]) ? kept[0].slice(1, -1) : kept.join(" | ");
  return `\`${type || raw}\``.replace(/\|/g, "\\|");
}

function renderType(schema) {
  if (!schema) return "—";
  const ts = tsTypeOf(schema);
  if (ts) return ts;
  if (schema.enum) return schema.enum.map((v) => `\`${JSON.stringify(v)}\``).join(" \\| ");
  if (schema.const !== undefined) return `\`${JSON.stringify(schema.const)}\``;
  if (schema.oneOf) {
    const parts = schema.oneOf.map(renderType).filter((t) => t !== "—");
    return parts.length ? [...new Set(parts)].join(" \\| ") : "—";
  }
  // As on the site: the item type, or a tuple when the length is fixed
  // (Slider's range value). A bare `array` tells the codegen prompt nothing.
  if (schema.type === "array" && schema.items) {
    const item = renderType(schema.items).replace(/^`|`$/g, "");
    if (item === "—") return "array";
    const n = schema.minItems;
    if (Number.isInteger(n) && n > 0 && n === schema.maxItems && n <= 4) return `\`[${Array(n).fill(item).join(", ")}]\``;
    return `\`${/\s/.test(item) ? `(${item})` : item}[]\``;
  }
  if (Array.isArray(schema.type)) return schema.type.join(" \\| ");
  return schema.type || "—";
}

// Pipes and newlines would break the markdown table this lands in.
function cell(text) {
  return String(text ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ").trim();
}

function propsTable(properties, required = []) {
  const req = new Set(required);
  const rows = Object.entries(properties).map(([name, def]) => {
    const dflt = "default" in def ? `\`${JSON.stringify(def.default)}\`` : "—";
    const flag = req.has(name) ? " **(required)**" : "";
    return `| \`${name}\`${flag} | ${renderType(def)} | ${dflt} | ${cell(def.description)} |`;
  });
  return ["| Prop | Type | Default | Description |", "|------|------|---------|-------------|", ...rows].join("\n");
}

// oneOf schemas model several distinct components (Loader → Circular/Linear/…);
// emit one titled sub-table per branch rather than a single flattened table.
function buildTable(schema) {
  if (schema.properties) return propsTable(schema.properties, schema.required);
  if (schema.oneOf) {
    return schema.oneOf
      .map((branch, i) => {
        const title = branch.title || `Variant ${i + 1}`;
        return `### ${title}\n\n${propsTable(branch.properties || {}, branch.required)}`;
      })
      .join("\n\n");
  }
  return null;
}

function generate(componentName) {
  const dir = resolve(componentsDir, componentName);
  const schemaPath = resolve(dir, `${componentName}.schema.json`);
  const aiMdPath = resolve(dir, `${componentName.toUpperCase()}.ai.md`);
  if (!existsSync(schemaPath) || !existsSync(aiMdPath)) return null;

  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const table = buildTable(schema);
  if (!table) return null;

  const source = readFileSync(aiMdPath, "utf8");
  const block = `${HEADING}\n\n<!-- generated from ${componentName}.schema.json — edit the schema, not this table -->\n\n${table}\n`;

  let next;
  const start = source.indexOf(HEADING);
  if (start !== -1) {
    // Replace the existing block up to the next top-level heading.
    const rest = source.indexOf("\n## ", start + HEADING.length);
    next = source.slice(0, start) + block + (rest === -1 ? "" : source.slice(rest));
  } else {
    // Insert before the first available anchor heading, else append.
    let anchor = -1;
    for (const h of INSERT_BEFORE) {
      anchor = source.indexOf(`\n${h}`);
      if (anchor !== -1) break;
    }
    const before = anchor === -1 ? source.trimEnd() : source.slice(0, anchor).trimEnd();
    // Reuse an existing trailing divider instead of stacking a second one.
    const divider = before.endsWith("---") ? "" : "\n\n---";
    const tail = anchor === -1 ? "" : `\n${source.slice(anchor + 1)}`;
    next = `${before}${divider}\n\n${block}${tail}`;
  }

  writeFileSync(aiMdPath, next);
  const count = schema.properties
    ? Object.keys(schema.properties).length
    : (schema.oneOf || []).reduce((n, b) => n + Object.keys(b.properties || {}).length, 0);
  return count;
}

const args = process.argv.slice(2);
const targets = args.includes("--all")
  ? readdirSync(componentsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : args;

if (!targets.length) {
  console.error("usage: generate-ai-md-props.mjs <Component> | --all");
  process.exit(1);
}

for (const name of targets) {
  if (SKIP.has(name)) {
    console.log(`[generate-ai-md-props] ${name}: SKIPPED (${name === "RadioButton" ? "broken schema — needs rebuild" : "site-only"})`);
    continue;
  }
  const count = generate(name);
  if (count) console.log(`[generate-ai-md-props] ${name}: ${count} props`);
}
