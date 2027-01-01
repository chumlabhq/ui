import { test, expect } from "./_test";
import { gotoFixture, servedRtl } from "./_nav";

/**
 * Run K, item 2b: each `size` paints its own padding and type.
 *
 * `size` is documented as "Cell padding and text size" (TABLE.ai.md,
 * Table.schema.json, `TableProps.size`), and Table.tsx's `sizePaddingMap`
 * says which: sm `px-2 py-1 text-xs`, md `px-3 py-2.5 text-sm`, lg
 * `px-5 py-4 text-base`. At a37b7425 none of it painted. The size's classes sat
 * beside the base cell's `px-4 py-3 text-sm`, and Tailwind's stylesheet order
 * decided: sm, md and lg painted 16 / 16 / 20 px of inline padding and
 * 12 / 12 / 16 px of block padding, and lg 14 px type (run J
 * `runs/table-padding.log`; run K `runs/table-pad-head.log`).
 *
 * Read from the painted cells, every header and body cell of each fixture.
 * The rows follow: a selection row holds the 24 px box, so it is the box plus
 * the block padding plus the 1 px row border, 33 / 45 / 57; a text row at md
 * is its 20 px line plus the same, 41.
 */
const CASES = [
  { fixture: "selectable-sm", inline: 8, block: 4, font: 12, row: 33 },
  { fixture: "selectable", inline: 12, block: 10, font: 14, row: 45 },
  { fixture: "selectable-lg", inline: 20, block: 16, font: 16, row: 57 },
  { fixture: "default", inline: 12, block: 10, font: 14, row: 41 },
];

for (const dir of ["ltr", "rtl"] as const) {
  test(`${dir}: each size paints its own padding, type and row height`, async ({ page }) => {
    if (dir === "rtl") await servedRtl(page);
    const wrong: string[] = [];
    let cells = 0;
    for (const want of CASES) {
      for (const width of [320, 1024]) {
        await page.setViewportSize({ width, height: 800 });
        await gotoFixture(page, "Table", want.fixture);
        const got = await page.evaluate(() => ({
          cells: [...document.querySelectorAll<HTMLElement>("[data-table-container] th, [data-table-container] td[role='gridcell']")].map((c) => {
            const cs = getComputedStyle(c);
            return {
              tag: c.tagName.toLowerCase(),
              inline: [parseFloat(cs.paddingInlineStart), parseFloat(cs.paddingInlineEnd)],
              block: [parseFloat(cs.paddingTop), parseFloat(cs.paddingBottom)],
              font: parseFloat(cs.fontSize),
            };
          }),
          rows: [...document.querySelectorAll("[data-table-container] tbody tr")].map((r) => r.getBoundingClientRect().height),
        }));
        expect(got.cells.length, `Table/${want.fixture} at ${width}px: no cells`).toBeGreaterThanOrEqual(6);
        const at = `Table/${want.fixture} ${dir} @${width}`;
        for (const c of got.cells) {
          cells += 1;
          if (c.inline.some((v) => v !== want.inline)) wrong.push(`${at} ${c.tag}: inline padding ${c.inline.join("/")}, want ${want.inline}`);
          if (c.block.some((v) => v !== want.block)) wrong.push(`${at} ${c.tag}: block padding ${c.block.join("/")}, want ${want.block}`);
          if (c.font !== want.font) wrong.push(`${at} ${c.tag}: ${c.font} px type, want ${want.font}`);
        }
        for (const h of got.rows) if (Math.abs(h - want.row) > 0.5) wrong.push(`${at}: a ${h.toFixed(1)} px row, want ${want.row}`);
      }
    }
    console.log(`TABLE_SIZE ${dir}: cells ${cells}, wrong ${wrong.length}`);
    for (const w of wrong) console.log(`TABLE_SIZE_WRONG ${w}`);
    expect(cells, "fewer cells than the four fixtures hold").toBeGreaterThanOrEqual(CASES.length * 2 * 6);
    expect(wrong).toEqual([]);
  });
}
