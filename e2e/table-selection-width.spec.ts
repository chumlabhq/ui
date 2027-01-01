import { test, expect } from "./_test";
import { gotoFixture, servedRtl } from "./_nav";

/**
 * Run J, item 2: Table's selection column takes the width of its box and the
 * cell's own padding, no more.
 *
 * Measured at 0343f9e1 in Chromium: no width reached the selection column's
 * cells, so the browser handed it a share of the table's spare width, the way
 * it shares width among columns with none: 253.5 px around a 24 px box at
 * 1024 (70.3 at 320, 486.7 at 1920). A resizable table is `table-fixed`, and
 * its selection header was the one cell with no width, so the column took all
 * the spare width (674 px at 1024), and at 320 it held its 40 px column size,
 * less than the box and the padding, so the box overflowed its cell.
 *
 * Every layout Table has: automatic (`selectable`), fixed (`selectable-resizable`),
 * split into a pinned part (`selectable-pinned`), and each density (`sm`, `lg`;
 * `selectable` is the default `md`), and `custom-checkbox`'s `renderCheckboxIcon`
 * box beside the default one, in both directions and both themes. Each
 * row's selection cell must be the box plus that cell's own padding, within
 * 1 px, and the box must sit inside the cell's content box. The box is the
 * square the Checkbox draws; its label stretched to fill a wide body cell.
 */
const FIXTURES = ["selectable", "selectable-resizable", "selectable-pinned", "selectable-sm", "selectable-lg", "custom-checkbox"];
const WIDTHS = [320, 768, 1024, 1920];

/*
 * One test per fixture, direction and theme (run K). Run J's four tests each
 * walked all six fixtures at four widths, 24 loads in one test: 20.4–30.8 s on
 * release-gates 52952396185's WebKit and Mobile Safari, and Mobile Safari 4/4's
 * `ltr dark` ran past the 30 s default once (passing on retry), which fails the
 * job. Split, each test loads four pages; the reads, the tolerance and the
 * cells counted are the same, and every case still fails on its own.
 */
for (const dir of ["ltr", "rtl"] as const) {
  for (const theme of ["light", "dark"] as const) {
    for (const fixture of FIXTURES) {
      test(`${dir} ${theme}: Table/${fixture}'s selection column is as wide as its box and the cell's padding`, async ({ page }) => {
        if (dir === "rtl") await servedRtl(page);
        const wrong: string[] = [];
        let cells = 0;
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          await gotoFixture(page, "Table", fixture);
          await page.evaluate((t) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.classList.toggle("dark", t === "dark");
          }, theme);
          const painted = await page.evaluate(() => getComputedStyle(document.documentElement).direction);
          expect(painted, `Table/${fixture} was served ${dir} and rendered ${painted}`).toBe(dir);

          const rows = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>("th, td")]
              .filter((cell) => cell.querySelector('[role="checkbox"], input[type="checkbox"]'))
              .map((cell) => {
                // The drawn box: the input's parent, the 24 px square the Checkbox
                // paints. Not its label, which stretched across a wide body cell
                // (221 px at 1024 at 0343f9e1) and would measure as the cell itself.
                const input = cell.querySelector<HTMLElement>('input[type="checkbox"], [role="checkbox"]')!;
                const hit = input.tagName === "INPUT" ? input.parentElement! : input;
                const cs = getComputedStyle(cell);
                const r = cell.getBoundingClientRect();
                const b = hit.getBoundingClientRect();
                const padStart = parseFloat(cs.paddingLeft);
                const padEnd = parseFloat(cs.paddingRight);
                return {
                  tag: cell.tagName.toLowerCase(),
                  width: r.width,
                  box: b.width,
                  padStart,
                  padEnd,
                  inside: b.left >= r.left + padStart - 1 && b.right <= r.right - padEnd + 1,
                };
              }),
          );
          expect(rows.length, `Table/${fixture} at ${width}px: no selection cell found`).toBeGreaterThanOrEqual(3);
          for (const row of rows) {
            cells += 1;
            const want = row.box + row.padStart + row.padEnd;
            const at = `Table/${fixture} ${dir} ${theme} @${width} ${row.tag}`;
            if (Math.abs(row.width - want) > 1) wrong.push(`${at}: ${row.width.toFixed(1)} px, want ${want} (box ${row.box} + padding ${row.padStart} + ${row.padEnd})`);
            if (!row.inside) wrong.push(`${at}: the box runs outside the cell's content box`);
          }
        }
        console.log(`TABLE_SELECTION_WIDTH ${dir} ${theme} ${fixture}: cells ${cells}, wrong ${wrong.length}`);
        for (const w of wrong) console.log(`TABLE_SELECTION_WIDTH_WRONG ${w}`);
        expect(wrong).toEqual([]);
      });
    }
  }
}
