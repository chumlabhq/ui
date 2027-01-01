import { test, expect } from "./_test";
import { gotoFixture, servedRtl } from "./_nav";

/**
 * Run K, item 2a: Table's expand and drag columns take the width of their
 * control and the cell's own padding, no more, as the selection column does
 * since run J (table-selection-width.spec).
 *
 * Measured at a37b7425 in Chromium: the `__expand` and `__dragHandle` columns
 * carry `size: 40`, but no width reached their cells, so the automatic layout
 * handed each a share of the table's spare width, 253 px around a 24 px button
 * at 1024 in `Table/expandable` and `Table/draggable`. In a resizable table
 * (`table-fixed`) their header was the one cell with no width and took all the
 * spare width.
 *
 * Every layout: automatic (`expandable`, `draggable`, `expandable-rtl`), fixed
 * (`-resizable`), split into a pinned part (`-pinned`), all three synthetic
 * columns in one resizable table (`synthetic-all-resizable`), at the six visual
 * widths, in both directions. Each synthetic cell must be its control plus its
 * own padding, within 1 px, and the control must sit inside its content box.
 * The header cells draw nothing, so they are held to the column's body control.
 */
const FIXTURES = [
  "expandable",
  "expandable-rtl",
  "expandable-resizable",
  "expandable-pinned",
  "draggable",
  "draggable-resizable",
  "draggable-pinned",
  "synthetic-all-resizable",
];
const WIDTHS = [320, 375, 768, 1024, 1440, 1920];

/*
 * One test per fixture and direction: six loads each, inside the 30 s default
 * on a one-worker WebKit runner (run J's single walk of every fixture took up
 * to 30.8 s there and timed out once; see table-selection-width.spec).
 */
for (const dir of ["ltr", "rtl"] as const) {
  for (const fixture of FIXTURES) {
    test(`${dir}: Table/${fixture}'s expand and drag columns are as wide as their control and the cell's padding`, async ({ page }) => {
      if (dir === "rtl") await servedRtl(page);
      const wrong: string[] = [];
      let cells = 0;
      const kinds = { expand: 0, drag: 0 };
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await gotoFixture(page, "Table", fixture);
        const painted = await page.evaluate(() => getComputedStyle(document.querySelector("[data-table-container]")!).direction);
        expect(painted, `Table/${fixture} was served ${dir} and rendered ${painted}`).toBe(fixture.endsWith("-rtl") ? "rtl" : dir);

        const rows = await page.evaluate(() => {
          const out: Array<{ kind: string; tag: string; width: number; box: number; padStart: number; padEnd: number; inside: boolean }> = [];
          // A body cell's control: the expand button, the drag handle.
          const control = (cell: Element) =>
            cell.querySelector<HTMLElement>('button[aria-expanded], [data-drag-handle]');
          const kindOf = (cell: Element): string | null => {
            const label = cell.getAttribute("aria-label");
            if (cell.tagName === "TH") return label === "Row details" ? "expand" : label === "Reorder" ? "drag" : null;
            const c = control(cell);
            if (!c) return null;
            return c.hasAttribute("data-drag-handle") ? "drag" : "expand";
          };
          // The width the header is held to: its column's first body control.
          const bodyBox: Record<string, number> = {};
          for (const td of document.querySelectorAll("td")) {
            const k = kindOf(td);
            if (k && bodyBox[k] === undefined) bodyBox[k] = control(td)!.getBoundingClientRect().width;
          }
          for (const cell of document.querySelectorAll("th, td")) {
            const kind = kindOf(cell);
            if (!kind) continue;
            const cs = getComputedStyle(cell);
            const r = cell.getBoundingClientRect();
            const padStart = parseFloat(cs.paddingLeft);
            const padEnd = parseFloat(cs.paddingRight);
            const c = cell.tagName === "TD" ? control(cell)!.getBoundingClientRect() : null;
            out.push({
              kind,
              tag: cell.tagName.toLowerCase(),
              width: r.width,
              box: c ? c.width : bodyBox[kind] ?? NaN,
              padStart,
              padEnd,
              inside: !c || (c.left >= r.left + padStart - 1 && c.right <= r.right - padEnd + 1),
            });
          }
          return out;
        });
        const want = { expand: fixture.startsWith("expandable") || fixture.startsWith("synthetic"), drag: fixture.startsWith("draggable") || fixture.startsWith("synthetic") };
        for (const k of ["expand", "drag"] as const) {
          const n = rows.filter((r) => r.kind === k).length;
          if (want[k]) expect(n, `Table/${fixture} at ${width}px: fewer than 3 ${k} cells`).toBeGreaterThanOrEqual(3);
        }
        for (const row of rows) {
          cells += 1;
          kinds[row.kind as "expand" | "drag"] += 1;
          const target = row.box + row.padStart + row.padEnd;
          const at = `Table/${fixture} ${dir} @${width} ${row.kind} ${row.tag}`;
          if (!(Math.abs(row.width - target) <= 1)) wrong.push(`${at}: ${row.width.toFixed(1)} px, want ${target} (control ${row.box} + padding ${row.padStart} + ${row.padEnd})`);
          if (!row.inside) wrong.push(`${at}: the control runs outside the cell's content box`);
        }
      }
      console.log(`TABLE_SYNTHETIC_WIDTH ${dir} ${fixture}: cells ${cells} (expand ${kinds.expand}, drag ${kinds.drag}), wrong ${wrong.length}`);
      for (const w of wrong) console.log(`TABLE_SYNTHETIC_WIDTH_WRONG ${w}`);
      // A floor, so a walk that finds no cells is not a pass: 6 widths x at least 3 cells.
      expect(cells, "the walk found fewer synthetic cells than the fixture holds").toBeGreaterThanOrEqual(WIDTHS.length * 3);
      expect(wrong).toEqual([]);
    });
  }
}

/**
 * Found on the way (run K): a pinned part is a table of its own, so its rows
 * share no height with the scrolling part beside them. The 24 px selection box
 * made the scrolling part's rows 45 px (md) while the pinned part's text rows
 * stayed at 41, so each row sat 4 px further off its neighbour, at a37b7425 in
 * run J's own `Table/selectable-pinned` and in the expand and drag twins added
 * here. Every row of every part must share its top and height with the same
 * row of each other part, within half a pixel.
 */
const PINNED = ["selectable-pinned", "expandable-pinned", "draggable-pinned"];

for (const dir of ["ltr", "rtl"] as const) {
  for (const fixture of PINNED) {
    test(`${dir}: Table/${fixture}'s pinned part's rows line up with the scrolling part's`, async ({ page }) => {
      if (dir === "rtl") await servedRtl(page);
      const wrong: string[] = [];
      let rows = 0;
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await gotoFixture(page, "Table", fixture);
        const parts = await page.evaluate(() =>
          [...document.querySelectorAll("[data-table-container] table")].map((t) =>
            [...t.querySelectorAll("tr")].map((r) => {
              const b = r.getBoundingClientRect();
              return [b.top, b.height];
            }),
          ),
        );
        expect(parts.length, `Table/${fixture} at ${width}px: no pinned part`).toBeGreaterThanOrEqual(2);
        const [first, ...rest] = parts;
        for (const part of rest) {
          if (part.length !== first.length) wrong.push(`Table/${fixture} ${dir} @${width}: ${part.length} rows beside ${first.length}`);
          for (let i = 0; i < Math.min(part.length, first.length); i++) {
            rows += 1;
            const [t1, h1] = first[i];
            const [t2, h2] = part[i];
            if (Math.abs(t1 - t2) > 0.5 || Math.abs(h1 - h2) > 0.5) {
              wrong.push(`Table/${fixture} ${dir} @${width} row ${i}: ${t2.toFixed(1)}+${h2.toFixed(1)} beside ${t1.toFixed(1)}+${h1.toFixed(1)}`);
            }
          }
        }
      }
      console.log(`TABLE_PART_ROWS ${dir} ${fixture}: rows ${rows}, wrong ${wrong.length}`);
      for (const w of wrong) console.log(`TABLE_PART_ROWS_WRONG ${w}`);
      expect(rows, "fewer row pairs than the fixture holds").toBeGreaterThanOrEqual(WIDTHS.length * 3);
      expect(wrong).toEqual([]);
    });
  }
}
