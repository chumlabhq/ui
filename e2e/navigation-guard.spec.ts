import { test, expect } from "./_test";
import { gotoFixture, gotoGuarded, fixturePath } from "./_nav";

/**
 * The guard's own self-check.
 *
 * hydration.contract taught this lesson: a detector nobody has seen detect
 * anything is indistinguishable from one that is broken. Its console spy saw
 * nothing until it was shown a real mismatch. So before any spec relies on
 * gotoGuarded, prove it fires — including on the exact paths the suite used to
 * navigate to.
 */
test.describe("navigation guard", () => {
  test("passes on a route that exists", async ({ page }) => {
    await gotoFixture(page, "Dropdown", "open");
    await expect(page.locator('[data-fixture="Dropdown/open"]')).toBeVisible();
  });

  test("fails on a route that does not exist", async ({ page }) => {
    // Unmatched paths used to redirect to "/", which is what made the old
    // /demo/<name> URLs pass silently. They render the 404 page now, so the
    // guard has to recognise that page rather than a change of URL.
    const error = await gotoGuarded(page, "/no-such-route", "body").catch(
      (e: Error) => e,
    );
    expect(error, "the guard did not fire on a missing route").toBeInstanceOf(Error);
    expect(String(error)).toContain("/no-such-route");
  });

  test.describe("the paths the suite used to use", () => {
    for (const stale of ["/demo/button", "/demo/input", "/demo/pagination"]) {
      test(`fails on ${stale}`, async ({ page }) => {
        const error = await gotoGuarded(page, stale, "body").catch(
          (e: Error) => e,
        );
        expect(
          error,
          `${stale} did not trip the guard — it silently served another page for the whole suite`,
        ).toBeInstanceOf(Error);
        expect(String(error)).toContain(stale);
      });
    }
  });

  test("fails on a fixture name that does not exist", async ({ page }) => {
    const error = await gotoFixture(page, "Dropdown", "no-such-fixture").catch(
      (e: Error) => e,
    );
    expect(error, "a missing fixture resolved silently").toBeInstanceOf(Error);
  });

  test("builds the slug for a sub-component entry", () => {
    expect(fixturePath("RadioButton/RadioButton", "default")).toBe(
      "/__fixtures/RadioButton.RadioButton/default",
    );
  });

  /**
   * gotoFixture returns once the fixture says it has become the fixture, not
   * after a fixed window.
   *
   * It waited out a 1.5s redirect window on every call, measured from
   * `domcontentloaded`, though the route publishes when it is done:
   * `data-fixture-act` leaves "pending" once the fixture's act has run, and is
   * "none" from the first commit of a fixture without one. Read here from the
   * page's own clock: the call has to return before that window would have
   * closed, 1.5s after `domcontentloaded`, which the old wait never could. Not
   * a bound on the time after the act: that is 182-277 ms on an idle machine
   * and reached 715 ms in a loaded full firefox run. `open-clock` has no act;
   * `Table/cell-editing` has one, which must have run before the call returns.
   */
  test("gotoFixture returns once the fixture has rendered", async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        const act = document.querySelector("main[data-fixture-act]")?.getAttribute("data-fixture-act");
        if (!act || act === "pending") return;
        (window as unknown as { actAt: number }).actAt = performance.now();
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true, attributes: true });
    });
    // The window, when it was there, returned at 1.5s after `domcontentloaded`
    // whatever the page did; a wait on the route returns a settle after the act
    // (`LONGEST_AFTER_ACT`, the most measured). So a call shows the window only
    // when its act landed early enough that the two cannot coincide, before
    // 1500 - 715 ms. Run G measured why every call cannot be read: on a loaded
    // macOS runner Table/cell-editing's act alone landed 1496 ms after
    // `domcontentloaded`, and 254 ms later the call returned at 1750, failing
    // the old every-call read with no window in the code. Each kind of fixture,
    // with an act and without one, is loaded until one of its calls can be
    // read, at most `ROUNDS` times; none readable fails by name.
    const WINDOW = 1500;
    const LONGEST_AFTER_ACT = 715;
    const ROUNDS = 4;
    const calls: { fixture: string; act: number; after: number; sinceLoaded: number }[] = [];
    const readable = (fixture: string) =>
      calls.some((c) => c.fixture === fixture && c.act + LONGEST_AFTER_ACT < WINDOW);
    for (let round = 0; round < ROUNDS && !(readable("open-clock") && readable("cell-editing")); round++) {
      for (const [component, fixture] of [
        ["TimePicker", "open-clock"],
        ["Table", "cell-editing"],
      ]) {
        if (readable(fixture)) continue;
        await gotoFixture(page, component, fixture);
        const read = await page.evaluate(() => {
          const loadedAt = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming).domContentLoadedEventEnd;
          const actAt = (window as unknown as { actAt: number }).actAt;
          return {
            act: actAt - loadedAt,
            after: performance.now() - actAt,
            sinceLoaded: performance.now() - loadedAt,
            state: document.querySelector("main[data-fixture-act]")?.getAttribute("data-fixture-act"),
          };
        });
        calls.push({ fixture, act: Math.round(read.act), after: Math.round(read.after), sinceLoaded: Math.round(read.sinceLoaded) });
        if (fixture === "cell-editing") expect(read.state, "gotoFixture returned before the fixture's act had run").toBe("applied");
      }
    }
    console.log(
      `GOTO_FIXTURE_RETURNS ${calls.map((c) => `${c.fixture} act ${c.act} ms after domcontentloaded, returned ${c.after} ms later, ${c.sinceLoaded} after domcontentloaded`).join("; ")}`,
    );
    for (const fixture of ["open-clock", "cell-editing"]) {
      expect(readable(fixture), `no ${fixture} call in ${ROUNDS} had its act land ${LONGEST_AFTER_ACT} ms before the window closed, so none could show it`).toBe(true);
    }
    const shown = calls.filter((c) => c.act + LONGEST_AFTER_ACT < WINDOW && c.sinceLoaded >= WINDOW);
    expect(shown, "gotoFixture waited out the 1.5s window after its fixture had become the fixture").toEqual([]);
  });
});
