import { defineConfig, devices } from "@playwright/test";
import { guardRun } from "./e2e/_machine";

/**
 * WebKit and Mobile Safari: one worker, no video.
 *
 * This is an 8 GB Mac. One WebKit worker's browser alone peaks at 1.3 to
 * 1.8 GB, and with video on every page also pipes its frames to an ffmpeg. The
 * webkit project at 2 workers with video on pushed swap to 5.2 GB and the run
 * was killed (X1R), and the default here is 4 workers.
 *
 * Measured on forms + pagination + flex-shrink (100 tests), sampling every
 * 10 s. 2026-10-21, 4 workers with video: 4 WebContent + 6 ffmpeg, peak
 * 2.9 GB, swap +181 to +586 MB. 2026-10-26, 1 worker: with video, 98 passed,
 * peak load1 5.89, memory free 68% down to 32%; without, 98 passed, peak load1
 * 3.23, 69% down to 35%, swap +0. One worker is what keeps memory off the 25%
 * line; video at one worker costs load rather than memory (one ffmpeg, the
 * browser's own swing is larger), and load is what the flaky WebKit runs had
 * in common, so it stays off.
 *
 * Per project, so chromium and firefox keep their parallelism. Mobile Chrome
 * is Chromium and keeps it too: the same 100 tests at 4 workers with video,
 * 100 passed, peak load1 6.05, memory free 69% down to 42%, swap +0
 * (2026-10-26). The machine guard in `e2e/_machine.ts` still applies to it.
 *
 * Neither setting is what stalled WebKit every 64th test; that was a thread
 * leak in WebKit's browser process, fixed by `browser` in `e2e/_test.ts`.
 */
const ONE_AT_A_TIME = {
  workers: 1,
  use: { video: "off" as const },
};

/**
 * One address for the tests and for the server, so a run pointed at its own port
 * never starts or reuses a server on another. `e2e/_global-setup.ts` then proves
 * that what answers there is this repository.
 */
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:5173";

/**
 * Chromium on Linux rounds glyph advances to whole pixels unless hinting is off,
 * so Geist's "20" is 21 px there and 20.51 on macOS (run F, the font is the same
 * file on both). Pagination's row and every other width a gate reads then differ
 * by platform. A switch macOS ignores: visual baselines did not move.
 */
const SAME_TEXT_ON_EVERY_PLATFORM = { launchOptions: { args: ["--font-render-hinting=none"] } };

/**
 * release-gates' scroll-lock job, and nowhere else: a Firefox that draws a
 * classic scrollbar, so the lock has a gutter to pad.
 *
 * Headed, and with no emulated viewport. The prefs alone measured a gutter of 0
 * under every combination on the Windows runner (run 42048760472, with and
 * without Windows' "Always show scrollbars"), because Playwright's Firefox hides
 * scrollbars twice over, below any pref: headless, Juggler registers a user-agent
 * sheet `* { scrollbar-width: none !important }` (`Juggler.js`, "final-ui-startup"),
 * and an emulated viewport puts the page in Responsive Design Mode
 * (`TargetRegistry.js`, `inRDMPane = true`), where Firefox draws overlay
 * scrollbars. Measured on Linux Firefox in the Playwright image with these prefs
 * (run G, `scripts/measure-scrollbar-gutter.mjs`): 0 in both directions headless
 * with a viewport, 12 px headed with none; headed with none and no prefs, 0
 * (GTK's own overlay default, which the GTK pref turns off).
 * The spec leaves its own `setViewportSize` out under this switch for the same
 * reason. The GTK pref is Linux's switch, read only there.
 */
const CLASSIC_SCROLLBARS = process.env.E2E_FIREFOX_CLASSIC_SCROLLBARS
  ? {
      headless: false,
      viewport: null,
      // The device preset's 1, which Playwright refuses beside a null viewport.
      deviceScaleFactor: undefined,
      launchOptions: {
        firefoxUserPrefs: {
          "widget.windows.overlay-scrollbars.enabled": false,
          "widget.gtk.overlay-scrollbars.enabled": false,
          "ui.useOverlayScrollbars": 0,
        },
      },
    }
  : {};

const config = defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/_global-setup.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // CI: two, stated rather than inherited. At one, CI's chromium job never
  // finished: its 660 tests take 72.8 min on one worker (measured locally with
  // CI=true, 2026-10-31), and every run that reached them was killed by the
  // job's 30-minute timeout at about test 188 — the same test this machine had
  // reached at 30 minutes. Two is Playwright's own default on the 4-vCPU
  // runner, and the job is also sharded four ways in .github/workflows/ci.yml.
  // Locally, unset: half the cores.
  workers: process.env.CI ? 2 : undefined,
  // `_reconcile-reporter` is last so its one-line verdict is the final thing
  // printed. The summary of the `list` reporter puts `N failed` above a long
  // failure list and `N passed` at the very bottom, which is why reading the
  // tail of a run showed a passing count while 1191 tests were failing.
  reporter: [
    ["html", { open: "on-failure" }],
    ["list"],
    ["./e2e/_reconcile-reporter.ts"],
  ],
  // Stated, not inherited. Without this block every assertion carried
  // Playwright's own 5s expect timeout and every screenshot its own comparison
  // defaults — numbers nobody on this project chose, in gates whose whole
  // purpose is to hold a chosen number still.
  expect: {
    // Long enough for an anchored surface to settle on a cold dev server,
    // short enough that a genuinely stuck locator fails the run rather than
    // hanging it.
    timeout: 10_000,
    toHaveScreenshot: {
      // The per-call sites in visual.spec.ts restate both of these. Repeated
      // here so a NEW screenshot assertion written anywhere in e2e/ inherits a
      // number this project picked rather than Playwright's 0.2, which was
      // wide enough to hide an entire skeleton fill going transparent.
      //
      // One, not 30. The whole suite at `maxDiffPixels: 0` differs by exactly
      // zero pixels on 437 of 437 comparisons, so 30 was pure slack — enough
      // to hide a 14x14 check glyph (8 px), a 16x16 chevron (6) or a 20px
      // loader recoloured into its own background. `visual.spec.ts` carries
      // the full measurement and the four subjects this still cannot reach.
      maxDiffPixels: 1,
      threshold: 0.05,
      animations: "disabled",
    },
  },
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    /**
     * The full accessibility sweep: every fixture of every component, not one
     * per component. Minutes long, so it is its own project and every other
     * project ignores it — `npx playwright test --project=a11y-full`.
     *
     * It has its own project rather than a tag because the sweep needs a much
     * longer timeout than any behavioural spec should be allowed.
     */
    {
      name: "a11y-full",
      // The painted-contrast sweep runs here too: it walks the same 367 fixture
      // pages, twice each for the two themes, which is the same shape of cost.
      testMatch: /(accessibility-full|contrast-painted|default-state)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], ...SAME_TEXT_ON_EVERY_PLATFORM },
    },
    /**
     * Visual baselines. Its own project for the same reason `a11y-full` is:
     * 30 components x 6 widths x 2 themes is minutes, and running it in all
     * five browser projects would multiply the baselines by five for no extra
     * signal — a spacing change shows in one engine as well as in all of them.
     */
    {
      name: "visual",
      testMatch: /visual\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], ...SAME_TEXT_ON_EVERY_PLATFORM },
    },
    {
      name: "chromium",
      testIgnore: /(accessibility-full|contrast-painted|default-state|visual)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], ...SAME_TEXT_ON_EVERY_PLATFORM },
    },
    {
      name: "firefox",
      testIgnore: /(accessibility-full|contrast-painted|default-state|visual)\.spec\.ts/,
      /**
       * Two workers, measured on the whole project (661 tests), sampling
       * every 15 s, 2026-11-02. Each firefox worker runs about five content
       * processes, and at the default four the machine sat far above its 8
       * cores: load1 p50 13.7, p90 17.1, peak 21.1, and 5-6 tests failed that
       * pass alone, a different set each run (icon-bounds out of its 15 min,
       * table, rtl-keys, toast, disabled-acts). Three: p50 10.2, p90 13.4,
       * peak 24.2, icon-bounds, stepper and toast failing. Two: p50 5.5, p90
       * 6.5, peak 7.8, and every one of those passed. Memory is not what
       * changes: free sat at 30-38% at every count, as each worker's browser
       * grows over a longer run (1.4 to 2.5 GB at two). 1.2 h against 58 min.
       *
       * No video: recording is what grew that browser, and what hung its page
       * loads late in a run (FD-1). The same 100 tests of 8 page loads each, in
       * one browser, 2026-11-03: with video the parent process's malloc heap
       * reached 10,096 MB and its cycle collector's graph 4.16M GC things, each
       * test slowed from 3.9 to 5.1 s, and free memory fell to 31%; without,
       * 126 MB, 61,690, a flat 4.0 s and 75%. HMR off changed none of this
       * (7,833 MB, 4.16M). Closing the video's context does not return it, so
       * after 16-22 minutes the parent's main thread was busy for 5-14 s at a
       * time, most of it cycle collection, delivering nothing to the page. A
       * failure still leaves its screenshot and error context.
       */
      workers: 2,
      use: { ...devices["Desktop Firefox"], video: "off", ...CLASSIC_SCROLLBARS },
    },
    {
      name: "webkit",
      testIgnore: /(accessibility-full|contrast-painted|default-state|visual)\.spec\.ts/,
      ...ONE_AT_A_TIME,
      use: { ...devices["Desktop Safari"], ...ONE_AT_A_TIME.use },
    },
    // Mobile viewports
    {
      name: "Mobile Chrome",
      testIgnore: /(accessibility-full|contrast-painted|default-state|visual)\.spec\.ts/,
      use: { ...devices["Pixel 5"], ...SAME_TEXT_ON_EVERY_PLATFORM },
    },
    {
      name: "Mobile Safari",
      testIgnore: /(accessibility-full|contrast-painted|default-state|visual)\.spec\.ts/,
      ...ONE_AT_A_TIME,
      use: { ...devices["iPhone 12"], ...ONE_AT_A_TIME.use },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${new URL(BASE_URL).port} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 120000,
  },
});

guardRun(config.projects!.map((p) => p.name!));

export default config;
