import { expect, test } from "./_test";
import type { Page } from "@playwright/test";
import { fixturePath, gotoFixtureIndex } from "./_nav";
import { staticFixtures } from "./_clipped-fixtures";

/**
 * No icon renders unbounded.
 *
 * `MultiSelectSearchableDropdown`'s chip X was `w-full h-full` with no size of
 * its own, so it took whatever its parent chain allowed. That was harmless
 * while the parent was 12px and became a 300x300 glyph the moment the parent
 * changed — found by measuring chip proportions afterwards, not by any gate.
 * axe cannot see it (a huge icon is not a violation), and no baseline covered
 * the fixture it happened in.
 *
 * A source scan finds the shape but not the defect: all seven relatively-sized
 * icons in the tree have pinned parents today, so a static list would record
 * seven safe sites and still miss the eighth written tomorrow. This asks the
 * question that actually matters — what did it render at — which is only
 * answerable in a browser.
 */
/**
 * Derived, not picked. Measured across all 307 icons every fixture renders:
 * min 12, p50 16, p90 20, p99 22, and the only things above 22 are Loader —
 * 28 for its default and 67 for `sized`, whose whole subject is the `size`
 * prop and which is exempt below. So 28 is the largest an icon in this library
 * is ever deliberately drawn, and 32 is the first round number clear of it.
 *
 * 64 was the first value here and it was a number that passed, not a number
 * anyone chose. It would have let an icon that took its size from a 40px
 * parent through; this will not. If a component ever legitimately draws an
 * icon above 32 it belongs in SIZED_ON_PURPOSE with its reason, which is the
 * point of naming them rather than widening this.
 */
const CEILING = 32;

/**
 * Fixtures that size an SVG on purpose. Named, not pattern-matched: "it is big"
 * and "it grew" look identical from the outside, and the difference is whether
 * anyone chose the number.
 */
const SIZED_ON_PURPOSE = new Set([
  "Loader/sized",
  /**
   * `<Button loading loaderSize={40}>` — the fixture chooses 40 to photograph
   * the loader on an accent ground, which is the test SIZED_ON_PURPOSE applies:
   * someone chose the number.
   *
   * It was red from the commit that created it, 082a9fb on 2026-09-11, and was
   * never once reported, because the gate's only runs in that slice happened
   * before the fixture was written: every green run measured 307 SVGs and this
   * one is the 308th. No gate list since named this spec, so nothing measured
   * it again until the delivery audit.
   */
  "Button/loading-on-accent",
]);

/**
 * The measurement, one copy: the self-check below plants into it and every
 * fixture's test reads through it. The self-check had its own copy of the loop,
 * which could have drifted from the sweep's without either noticing.
 */
async function measureIcons(page: Page, ceiling: number): Promise<{ out: string[]; n: number; collapsed: string[] }> {
  return page.evaluate((ceiling) => {
    const out: string[] = [];
    const collapsed: string[] = [];
    let n = 0;
    for (const svg of document.querySelectorAll<SVGElement>("[data-fixture] svg")) {
      /**
       * The UNTRANSFORMED box, in painted pixels.
       *
       * `getBoundingClientRect` returns the rect after transforms, and a
       * spinning loader is a square rotating about its centre: its rect
       * sweeps the diagonal, size x 1.414, whenever the animation is caught
       * off a right angle. `Button/loading-on-accent` reported 57x57 for a
       * loader the fixture sizes at 40.
       *
       * `getBBox` is NOT the fix and was briefly used as one: it returns the
       * SVG's own user units, so a 24-unit viewBox painted at 200px reports
       * 24 and the gate could never fail again. The used width and height
       * from the computed style are painted pixels and ignore the transform,
       * which is the measurement this gate has always meant.
       */
      const cs = getComputedStyle(svg);
      const usedW = parseFloat(cs.width);
      const usedH = parseFloat(cs.height);
      const rect = svg.getBoundingClientRect();
      const r = {
        width: Number.isFinite(usedW) ? usedW : rect.width,
        height: Number.isFinite(usedH) ? usedH : rect.height,
      };
      if (r.width === 0 && r.height === 0) {
        /**
         * A zero box is usually an icon nobody can see — inside a closed
         * panel, a `display: none` ancestor — and skipping those is right.
         * It is not right when the icon is the only content of a control
         * someone can tab to: TimePicker's clear button rendered 0x0 for a
         * month, its icon never sized, and this sweep skipped it as hidden.
         * So a 0x0 icon whose nearest focusable control is itself visible is
         * a collapsed control, not an absent one.
         */
        const control = svg.closest<HTMLElement>(
          "button, a[href], input, select, textarea, [role='button'], [tabindex]",
        );
        const focusable =
          !!control &&
          control.tabIndex >= 0 &&
          !control.hasAttribute("disabled") &&
          control.getAttribute("aria-disabled") !== "true" &&
          !control.closest("[inert], [aria-hidden='true']");
        if (focusable && control!.checkVisibility({ visibilityProperty: true })) {
          collapsed.push(
            `<${control!.tagName.toLowerCase()}${control!.getAttribute("aria-label") ? ` aria-label="${control!.getAttribute("aria-label")}"` : ""}> icon 0x0`,
          );
        }
        continue;
      }
      n += 1;
      // A decorative illustration would set its own size; an icon that has
      // grown past this took it from an ancestor.
      if (r.width > ceiling || r.height > ceiling) {
        out.push(`${Math.round(r.width)}x${Math.round(r.height)}`);
      }
    }
    return { out, n, collapsed };
  }, ceiling);
}

/**
 * The plant, in the suite rather than in a docblock.
 *
 * This gate shipped measuring `getBoundingClientRect`, which is the rect AFTER
 * transforms, and a spinning 40px loader swept a 57px diagonal. Nobody noticed
 * for a day because the only thing that would have noticed was a person
 * running it and reading the number. A plant that runs by hand is the same as
 * no plant: `Button/loading-on-accent` was red from the commit that created it
 * and named by nothing until someone went looking.
 *
 * One page, one injected icon, ~2s — it does not re-walk the 444 fixtures.
 */
test("the measurement notices an icon that takes its size from an ancestor", async ({ page }) => {
  await page.goto("/__fixtures/Button/default", { waitUntil: "domcontentloaded" });
  await page.locator("[data-fixture]").waitFor({ state: "attached", timeout: 15000 });

  const measure = async (ceiling: number) => (await measureIcons(page, ceiling)).out;

  expect(await measure(CEILING), "the page starts with an oversize icon").toEqual([]);

  // An icon with no size of its own, stretched by its parent — the exact shape
  // the ceiling exists to find.
  await page.evaluate(() => {
    const host = document.querySelector("[data-fixture]");
    const wrap = document.createElement("div");
    wrap.style.width = "200px";
    wrap.style.height = "200px";
    wrap.innerHTML = '<svg style="width:100%;height:100%" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>';
    host?.appendChild(wrap);
  });

  expect(
    await measure(CEILING),
    "a 200px icon did not register, so this gate is measuring nothing",
  ).toEqual(["200x200"]);

  // And the transform must NOT register: a rotation is not a size.
  await page.evaluate(() => {
    const svg = document.querySelector<SVGElement>("[data-fixture] div > svg");
    if (svg) { (svg as unknown as HTMLElement).style.width = "30px"; (svg as unknown as HTMLElement).style.height = "30px"; (svg as unknown as HTMLElement).style.transform = "rotate(45deg)"; }
  });
  expect(
    await measure(CEILING),
    "a rotated 30px icon registered as oversize — the gate is reading the transformed rect again",
  ).toEqual([]);
});

/**
 * One test per fixture, each at the project's default timeout.
 *
 * This was one test walking every fixture under `test.setTimeout(900_000)`, and
 * on CI's macOS Firefox it took 13.4 and 15.0 min against those 15 (run G, F2):
 * page-load speed on the runner decided the verdict, and a red named no fixture.
 * Each fixture is its own test now, so a slow runner costs time rather than the
 * verdict, and an oversize or collapsed icon fails under its fixture's name.
 *
 * The list comes from source (`staticFixtures`, the same reader the
 * focus-not-obscured floor uses), because test titles are fixed before a page
 * exists. The count test below holds it against the fixture index the browser
 * serves, which is the other reading: a fixture the source read missed, or one
 * it invented, fails there by id.
 */
const FIXTURES = staticFixtures().map((f) => {
  const slash = f.id.lastIndexOf("/");
  return { id: f.id, component: f.id.slice(0, slash), fixture: f.id.slice(slash + 1) };
});

test.describe("no icon renders unbounded", () => {
  test("the per-fixture tests cover the fixture index exactly", async ({ page }) => {
    await gotoFixtureIndex(page);
    const served = await page.locator("[data-fixture-index] li a").evaluateAll((els) =>
      els.map((e) => new URL((e as HTMLAnchorElement).href).pathname),
    );
    const listed = new Set(FIXTURES.map((f) => fixturePath(f.component, f.fixture)));
    const missing = served.filter((p) => !listed.has(p));
    const invented = [...listed].filter((p) => !served.includes(p));
    const verdict = missing.length === 0 && invented.length === 0 ? "covered" : "NOT covered";
    console.log(`ICON_BOUNDS tests ${FIXTURES.length}, fixture index ${served.length} (independent: the served index): ${verdict}`);
    expect(missing, "fixtures the index serves that have no icon-bounds test").toEqual([]);
    expect(invented, "icon-bounds tests for fixtures the index does not serve").toEqual([]);
    expect(FIXTURES.length).toBe(served.length);
  });

  for (const f of FIXTURES) {
    test(f.id, async ({ page }) => {
      await page.goto(fixturePath(f.component, f.fixture), { waitUntil: "domcontentloaded" });
      await page.locator("[data-fixture]").waitFor({ state: "attached", timeout: 15000 }).catch(() => {});
      const found = await measureIcons(page, CEILING);
      console.log(`ICON_BOUNDS ${f.id} measured=${found.n} oversize=${found.out.length} collapsed=${found.collapsed.length}`);
      if (!SIZED_ON_PURPOSE.has(f.id)) {
        expect(
          [...new Set(found.out)].map((size) => `svg ${size}`),
          `an icon wider or taller than ${CEILING}px has taken its size from an ` +
            "ancestor rather than carrying one — pin it",
        ).toEqual([]);
      }
      expect(
        [...new Set(found.collapsed)],
        "a focusable, visible control whose icon renders 0x0 — the control is a tab stop " +
          "with nothing to see; size the icon",
      ).toEqual([]);
    });
  }
});
