import { test, expect } from "./_test";
import { gotoFixture, servedRtl } from "./_nav";

/**
 * Run J: no frame paints an anchored surface from a width it no longer has.
 *
 * release-gates 52828800882's WebKit failed rtl-surfaces on 39 surfaces, every
 * one at 360 px after the walk resized the page from 1024: Dropdown,
 * MultiSelectDropdown, MultiSelectSearchableDropdown and CascadingDropdown,
 * each 16 px off its trigger, [40..352] against [24..336]. Sampled frame by
 * frame (run J, runs/rtl-resize-frames.log), the same frame showed locally in
 * WebKit and Chromium for one frame: the first measurement after the resize
 * read the surface's old 976 px width, clamped it as if it were still that
 * wide, and applied the trigger's new 312 px width with the inset worked out
 * for 976. The ResizeObserver's next frame corrected it here; on the CI
 * runner it never did.
 *
 * useAnchoredPosition now measures again in the commit that applied the width,
 * so the frame is never painted. This samples every animation frame across
 * the resize and fails on any frame where the trigger is at its new place and
 * the surface's inline-start edge is off it.
 *
 * Run K: the frames before the first measurement counted too. Run J left them
 * out as "the resize itself", and that frame was the defect release-gates
 * 52952396185's Mobile Safari failed on: the page at 360 with the surface
 * still where 1024 put it, [-640..336] against a [24..336] trigger, painted
 * in Chromium, Firefox and WebKit for one frame (runs/msafari-frames-tree*.log)
 * and on the runner for long enough that rtl-surfaces read it as settled. The
 * resize is now measured in its own event, before the frame. Two of the five
 * fixtures that runner reported are added beside run J's four.
 */
const FIXTURES: Array<[string, string]> = [
  ["Dropdown", "loading"],
  ["MultiSelectDropdown", "open"],
  ["MultiSelectSearchableDropdown", "loading"],
  ["CascadingDropdown", "open"],
  ["CascadingDropdown", "open-with-selection"],
  ["MultiSelectSearchableDropdown", "open-empty"],
];

for (const dir of ["ltr", "rtl"] as const) {
  test(`${dir}: an anchored surface is never painted off its trigger after a resize`, async ({ page }) => {
    if (dir === "rtl") await servedRtl(page);
    const wrong: string[] = [];
    let sampled = 0;
    for (const [component, fixture] of FIXTURES) {
      await page.setViewportSize({ width: 1024, height: 900 });
      await gotoFixture(page, component, fixture);
      const ready = await page.evaluate(() => {
        // The surface the fixture opened, and the element its component anchors
        // it to: the `trigger` or `triggerRef` prop, as rtl-surfaces reads it.
        const surface = [...document.querySelectorAll<HTMLElement>("[style*='inset-inline-start']")].find(
          (e) => getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().width > 2,
        );
        if (!surface) return "no anchored surface";
        const key = Object.keys(surface).find((k) => k.startsWith("__reactFiber$"));
        type Fiber = { memoizedProps?: Record<string, unknown>; return: Fiber | null };
        let fiber = key ? ((surface as unknown as Record<string, Fiber>)[key] ?? null) : null;
        let anchor: Element | null = null;
        for (let depth = 0; fiber && depth < 8 && !anchor; depth++, fiber = fiber.return) {
          const t = fiber.memoizedProps?.trigger ?? fiber.memoizedProps?.triggerRef;
          const el = t && typeof t === "object" && "current" in t ? (t as { current: unknown }).current : t;
          if (el instanceof Element) anchor = el;
        }
        if (!anchor) return "no anchor";
        const rtl = getComputedStyle(surface).direction === "rtl";
        const log: Array<{ s: [number, number]; a: [number, number] }> = [];
        (window as unknown as { __frames: typeof log }).__frames = log;
        const tick = () => {
          const s = surface.getBoundingClientRect();
          const a = anchor!.getBoundingClientRect();
          log.push({ s: [s.left, s.right], a: [a.left, a.right] });
          if (log.length < 60) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        return rtl ? "rtl" : "ltr";
      });
      expect(ready, `${component}/${fixture}: ${ready}`).toBe(dir);
      await page.setViewportSize({ width: 360, height: 900 });
      await page.waitForFunction(() => (window as unknown as { __frames: unknown[] }).__frames.length >= 60);
      const frames = await page.evaluate(
        () => (window as unknown as { __frames: Array<{ s: [number, number]; a: [number, number] }> }).__frames,
      );
      const final = frames[frames.length - 1];
      // The surface's own end state must be against its trigger, or the frames
      // say nothing.
      const startOf = (box: [number, number]) => (dir === "rtl" ? box[1] : box[0]);
      expect(Math.abs(startOf(final.s) - startOf(final.a)), `${component}/${fixture}: settled off its trigger`).toBeLessThanOrEqual(1);
      frames.forEach((f, i) => {
        // Every frame once the trigger is where it ends, whatever the
        // surface's width: a surface still at its old width there is the
        // stale frame, not the resize.
        // In RTL the stale frame's inline-start (right) edge sits on the
        // trigger's, so the edge alone passes it: [-640..336] against
        // [24..336]. Once the trigger is where it ends, the surface must be
        // where it ends too, both edges.
        if (Math.abs(f.a[0] - final.a[0]) > 0.5 || Math.abs(f.a[1] - final.a[1]) > 0.5) return;
        sampled += 1;
        const off = startOf(f.s) - startOf(f.a);
        if (Math.abs(off) > 1)
          wrong.push(`${component}/${fixture} frame ${i}: surface [${f.s[0]}..${f.s[1]}] against its trigger [${f.a[0]}..${f.a[1]}], inline-start edge ${off > 0 ? "+" : ""}${off} px off`);
        else if (Math.abs(f.s[0] - final.s[0]) > 1 || Math.abs(f.s[1] - final.s[1]) > 1)
          wrong.push(`${component}/${fixture} frame ${i}: surface [${f.s[0]}..${f.s[1]}] beside a trigger already at [${f.a[0]}..${f.a[1]}], where it settles at [${final.s[0]}..${final.s[1]}]`);
      });
    }
    console.log(`ANCHORED_RESIZE ${dir}: frames at the new width ${sampled}, wrong ${wrong.length}`);
    for (const w of wrong) console.log(`ANCHORED_RESIZE_WRONG ${w}`);
    expect(sampled, "no frame reached the surface's new width").toBeGreaterThan(FIXTURES.length * 20);
    expect(wrong).toEqual([]);
  });
}
