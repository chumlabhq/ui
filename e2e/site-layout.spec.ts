import { readFileSync } from "node:fs";
import { test, expect, type Page } from "./_test";
import { appRoutes, paintPending } from "./_demo-routes";
import { BLOG_POSTS } from "../src/pages/blog/blogData";

/**
 * Every site page at phone and tablet widths: no sideways scroll, the header
 * where a thumb expects it, and the home headline near the top.
 *
 * Two defects shipped on the site and were found by eye, not by a gate:
 * - the home page scrolled sideways by 8 px at 320-414 (the get-started
 *   terminal card's `-inset-6` glow reached past the viewport;
 *   `GetStartedSection.tsx` now clips it with `overflow-x-clip`);
 * - below 768 px the header's actions sat mid-header, with the right column
 *   empty: the nav is `display:none` there and takes no grid cell, so
 *   auto-placement moved the actions into the middle column
 *   (`SiteHeader.tsx` now pins each child to its column).
 * Both are in 1c69fa07. This spec fails on a37b7425's versions of the two
 * files, and on a planted 10 px overflow (run L, REPORT "GATE CHANGES").
 *
 * WHAT IS MEASURED, per page and width:
 * - `documentElement.scrollWidth` equals `documentElement.clientWidth`, the
 *   layout viewport's width. Not element rects: the docs pages park their
 *   closed off-canvas sidebar at negative x, which is clipped and scrolls
 *   nothing, and a rect sweep reports it as 130-odd overflowing elements.
 *   The document's own scroll width is what a reader's sideways swipe moves.
 * - below 768: the logo's left edge within 24 px of the left, and the menu
 *   button's right edge within 24 px of the right (both inside the viewport);
 * - at 768 and up: the header's nav is visible.
 * - home only, at 320, 375 and 414: the headline's top is in the first
 *   viewport's upper half, and the band between the header and the headline
 *   is no taller than the header itself (64 px). The upper-half rule alone
 *   cannot fail for a centred hero: centred in the viewport under a 64 px
 *   header, the headline's top is above the middle whenever the content is
 *   taller than 64 px. The band is the defect: 107 px at 375 x 667 and 222 at 414 x 896 before
 *   the hero stopped forcing the viewport's height below 768 (run L).
 *
 * Motion is left on, as a reader has it: a `<Reveal>` below the fold keeps its
 * start offset (CatalogSection's slide in by 16 px) until scrolled to, and an
 * overflow it causes is an overflow a reader sees. Finite animations (the hero's
 * 200 ms fade-up) are waited out before the headline is read.
 *
 * THE PAGES come from App.tsx, read two ways that are kept apart:
 * - the walk: every `<Route>` with a path (`appRoutes`, the JSX), with
 *   `/blog/:id` expanded to every post in `BLOG_POSTS`;
 * - the floor: every `path="..."` in App.tsx's text, the same exclusions, the
 *   one parameter route replaced by the post count.
 * Left out, with why: `/__fixtures/*` (component fixtures, not site pages;
 * measured by the fixture gates), `/preview/:component/:example` (one demo
 * example with no site chrome, loaded inside a docs page's phone frame), and
 * `*` (the not-found catch-all). A route with a parameter other than `:id`
 * under `/blog` fails the walk rather than being skipped.
 */

const WIDTHS = [
  // Heights are real phones' at each width. The band over a centred headline
  // shrinks as the screen gets shorter, so 320 x 568 and 375 x 667 are the hard
  // cases for the band check; 414 x 896 is the common tall phone at that width.
  { width: 320, height: 568 }, // iPhone SE (1st)
  { width: 375, height: 667 }, // iPhone SE (2nd, 3rd)
  { width: 414, height: 896 }, // iPhone 11, XR
  { width: 768, height: 1024 }, // iPad portrait, the md breakpoint
] as const;
/** Tailwind's `md`: the header shows its nav from here up. */
const MD = 768;
/** How close to its edge a header control must sit below `md`. */
const EDGE_PX = 24;
/** The header's own height (`--header-height`): the tallest empty band allowed over the home headline. */
const BAND_PX = 64;

const EXCLUDED: ReadonlyArray<[RegExp, string]> = [
  [/^\/?__fixtures/, "component fixtures, measured by the fixture gates"],
  [/^\/preview\//, "a demo example with no site chrome, loaded inside a docs page's phone frame"],
  [/^\*$|^\/\*$/, "the not-found catch-all"],
];
const excluded = (path: string) => EXCLUDED.some(([re]) => re.test(path));
const BLOG_DETAIL = "/blog/:id";

/** The walk: App.tsx's routes from its JSX, parameters expanded. */
function sitePages(): string[] {
  const pages: string[] = [];
  for (const { path } of appRoutes()) {
    if (path === null || excluded(path)) continue;
    const normal = path.startsWith("/") ? path : `/${path}`;
    if (normal === BLOG_DETAIL) pages.push(...BLOG_POSTS.map((p) => `/blog/${p.id}`));
    else if (normal.includes(":")) throw new Error(`route ${normal} has a parameter this spec does not know how to expand`);
    else pages.push(normal);
  }
  return pages;
}

/** The floor: App.tsx's text, read without the JSX walk. */
function floorFromRouteList(): { floor: number; routes: number; posts: number } {
  const text = readFileSync("src/App.tsx", "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  const paths = [...text.matchAll(/\bpath="([^"]+)"/g)].map((m) => m[1]).filter((p) => !excluded(p));
  const params = paths.filter((p) => p.includes(":"));
  return { floor: paths.length - params.length + BLOG_POSTS.length, routes: paths.length, posts: BLOG_POSTS.length };
}

const PAGES = sitePages();

interface Reading {
  scrollWidth: number;
  clientWidth: number;
  logoLeft: number | null;
  menuRightGap: number | null;
  menuShown: boolean;
  navShown: boolean;
  h1Top: number | null;
  headerBottom: number | null;
}

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path, { waitUntil: "networkidle" });
  // Every site page renders its header and one h1: a page measured before
  // its lazy chunk lands is a Suspense fallback. The h1 is looked for only in
  // a document without the not-found page's marker, so a route that answers
  // not-found fails here as a missing page, with no absence assertion.
  await expect(page.locator("header").first()).toBeVisible();
  await expect(
    page.locator("body:not(:has([data-route-404])) main h1").first(),
    `${path}: no page h1, or the not-found page answered`,
  ).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => page.evaluate(paintPending, null), { message: `${path} did not finish painting` }).toEqual([]);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.effect?.getTiming().iterations === Infinity || a.playState !== "running"),
  );
}

const read = (page: Page) =>
  page.evaluate((): Reading => {
    const root = document.documentElement;
    const header = document.querySelector("header");
    const rect = (el: Element | null | undefined) => (el ? el.getBoundingClientRect() : null);
    const shown = (el: Element | null | undefined) => {
      const r = rect(el);
      return !!el && !!r && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
    };
    const logo = header?.querySelector('a[aria-label="Chumlab home"]');
    const menu = header?.querySelector('button[aria-label="Open menu"]');
    const nav = header?.querySelector("nav");
    const h1 = document.querySelector("main h1");
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      logoLeft: rect(logo)?.left ?? null,
      menuRightGap: shown(menu) ? root.clientWidth - rect(menu)!.right : null,
      menuShown: shown(menu),
      navShown: shown(nav),
      h1Top: rect(h1)?.top ?? null,
      headerBottom: rect(header)?.bottom ?? null,
    };
  });

/** The rules for one page at one width, as failure strings; empty when it passes. */
function judge(path: string, size: (typeof WIDTHS)[number], r: Reading): string[] {
  const at = `${path} at ${size.width}`;
  const wrong: string[] = [];
  if (r.scrollWidth !== r.clientWidth) wrong.push(`${at}: scrolls sideways, scrollWidth ${r.scrollWidth} against a ${r.clientWidth} px viewport`);
  if (size.width < MD) {
    if (r.logoLeft === null) wrong.push(`${at}: no logo link in the header`);
    else if (r.logoLeft < 0 || r.logoLeft > EDGE_PX) wrong.push(`${at}: logo's left edge at ${r.logoLeft.toFixed(1)}, not within ${EDGE_PX} px of the left`);
    if (!r.menuShown || r.menuRightGap === null) wrong.push(`${at}: no visible menu button in the header`);
    else if (r.menuRightGap < 0 || r.menuRightGap > EDGE_PX) wrong.push(`${at}: menu button's right edge ${r.menuRightGap.toFixed(1)} px from the right, not within ${EDGE_PX}`);
  } else if (!r.navShown) wrong.push(`${at}: the header's nav is not visible`);
  if (path === "/" && size.width < MD) {
    if (r.h1Top === null || r.headerBottom === null) wrong.push(`${at}: no headline or header to measure`);
    else {
      if (r.h1Top > size.height / 2) wrong.push(`${at}: headline's top at ${r.h1Top.toFixed(1)}, below the first viewport's middle (${size.height / 2})`);
      const band = r.h1Top - r.headerBottom;
      if (band > BAND_PX) wrong.push(`${at}: ${band.toFixed(1)} px of empty band between the header and the headline, over ${BAND_PX}`);
    }
  }
  return wrong;
}

test.describe("site layout at phone and tablet widths", () => {
  test("walks every site page App.tsx routes, and no fewer", () => {
    const { floor, routes, posts } = floorFromRouteList();
    console.log(
      `SITE_LAYOUT pages=${PAGES.length} (floor ${floor}: ${routes} routed paths in src/App.tsx outside ` +
        `${EXCLUDED.map(([re]) => re.source).join(", ")}, /blog/:id as ${posts} posts) x ${WIDTHS.length} widths ` +
        `${WIDTHS.map((w) => `${w.width}x${w.height}`).join(" ")}`,
    );
    expect(new Set(PAGES).size, "a page is walked twice").toBe(PAGES.length);
    expect(PAGES.length, "the walk covers fewer pages than App.tsx routes").toBeGreaterThanOrEqual(floor);
    for (const must of ["/", "/faq", "/blog", `/blog/${BLOG_POSTS[0].id}`, "/guides/styling", "/accordion"]) {
      expect(PAGES, `${must} is a site page and the walk left it out`).toContain(must);
    }
  });

  /**
   * One test per page and width, not one per page. A page's four widths in one
   * test ran out the 30 s test timeout on CI: /table took about 12 s a width on
   * release-gates 53164278733's chromium 4/4 (load 2.5 s, heading 4.5 s, paint
   * 3.5 s), so the test died in its third width on all three attempts, with
   * nothing stuck. Each width is its own load either way; split, every test
   * gets the same timeout for a quarter of the work.
   */
  for (const path of PAGES) {
    for (const size of WIDTHS) {
      test(`${path} at ${size.width}x${size.height}`, async ({ page }) => {
        await page.setViewportSize(size);
        await open(page, path);
        const r = await read(page);
        const row =
          `scroll ${r.scrollWidth}/${r.clientWidth}` +
          (size.width < MD ? ` logo ${r.logoLeft?.toFixed(1)} menuGap ${r.menuRightGap?.toFixed(1)}` : ` nav ${r.navShown}`) +
          (path === "/" && r.h1Top !== null && r.headerBottom !== null ? ` h1Top ${r.h1Top.toFixed(1)} band ${(r.h1Top - r.headerBottom).toFixed(1)}` : "");
        const wrong = judge(path, size, r);
        console.log(`SITE_LAYOUT ${path} ${size.width}: ${row} wrong ${wrong.length}`);
        expect(wrong).toEqual([]);
      });
    }
  }
});
