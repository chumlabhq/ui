import { gotoFixture } from "./_nav";
import { conceal, reveal, skipWithoutTabTraversal } from "./_helpers";
import { holdClock, test, expect, type Page } from "./_test";

/**
 * An example on /tooltip, found by its own heading. The first section whose
 * text holds the title is not it: "Arrow" first matched Anatomy, which names
 * the arrow part, once the page gained that section.
 */
const sectionOf = (page: Page, title: string) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: title, exact: true }) });

/** Long past every delay the demo sets (1000 ms at most, `hideDelayDuration` 100). */
const PAST_ANY_DELAY = 5000;

test.describe("Tooltip Component - Cross-Browser Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tooltip");
    await page.waitForLoadState("domcontentloaded");
  });

  test.describe("Basic Functionality", () => {
    test("should render tooltip triggers on the page", async ({ page }) => {
      // `:visible` for the same reason button.spec needs it: the first
      // element of this kind in the document is site chrome, and on a mobile
      // viewport it has no box at all.
      const buttons = page.locator("button:visible");
      await expect(buttons.first()).toBeVisible();

      const count = await buttons.count();
      expect(count).toBeGreaterThan(0);
    });



    test("should show tooltip with arrow", async ({ page }) => {
      const arrowSection = sectionOf(page, "Arrow");
      const trigger = arrowSection.locator("button").filter({ hasText: "With Arrow" });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Arrow visible on this tooltip" });
      await expect(tooltip).toBeVisible();

      const arrow = tooltip.locator("svg");
      await expect(arrow).toBeVisible();
      await expect(arrow).toHaveAttribute("aria-hidden", "true");
    });

    test("should show tooltip without arrow when configured", async ({ page }) => {
      const arrowSection = sectionOf(page, "Arrow");
      const trigger = arrowSection.locator("button").filter({ hasText: "No Arrow" });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "No arrow on this tooltip" });
      await expect(tooltip).toBeVisible();

      const arrow = tooltip.locator("svg");
      await expect(arrow).toHaveCount(0);
    });
  });

  test.describe("Positioning", () => {
    test("should position tooltip on top", async ({ page }) => {
      const positionsSection = sectionOf(page, "Positions");
      const trigger = positionsSection.locator("button").filter({ hasText: /^Top$/ });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Top tooltip" });
      await expect(tooltip).toBeVisible();

      const triggerBox = await trigger.boundingBox();
      const tooltipBox = await tooltip.boundingBox();

      if (triggerBox && tooltipBox) {
        expect(tooltipBox.y + tooltipBox.height).toBeLessThan(triggerBox.y + triggerBox.height / 2);
      }
    });


    test("should position tooltip on right", async ({ page, isMobile }) => {
      const positionsSection = sectionOf(page, "Positions");
      const trigger = positionsSection.locator("button").filter({ hasText: /^Right$/ });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Right tooltip" });
      await expect(tooltip).toBeVisible();

      await expect(async () => {
        const triggerBox = await trigger.boundingBox();
        const tooltipBox = await tooltip.boundingBox();
        expect(triggerBox).toBeTruthy();
        expect(tooltipBox).toBeTruthy();
        if (isMobile) {
          expect(tooltipBox!.width).toBeGreaterThan(0);
        } else {
          expect(tooltipBox!.x).toBeGreaterThan(triggerBox!.x + triggerBox!.width / 2);
        }
      }).toPass({ timeout: 5000 });
    });

    test("should position tooltip on left", async ({ page }) => {
      const positionsSection = sectionOf(page, "Positions");
      const trigger = positionsSection.locator("button").filter({ hasText: /^Left$/ });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Left tooltip" });
      await expect(tooltip).toBeVisible();

      const triggerBox = await trigger.boundingBox();
      const tooltipBox = await tooltip.boundingBox();

      if (triggerBox && tooltipBox) {
        // Left placement only when there is room for it. On a 390px viewport
        // the trigger sits at x=37 and the tooltip is 82px wide, so the left
        // side would put it at x=-45; flipping is the correct behaviour and the
        // real requirement is that it stays on screen. Asserting the side
        // unconditionally was asserting a wide viewport.
        const viewport = page.viewportSize()!;
        if (triggerBox.x >= tooltipBox.width) {
          expect(tooltipBox.x + tooltipBox.width).toBeLessThan(
            triggerBox.x + triggerBox.width / 2,
          );
        } else {
          expect(tooltipBox.x).toBeGreaterThanOrEqual(0);
          expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(viewport.width);
        }
      }
    });
  });


  test.describe("Disabled State", () => {
    test("should not show tooltip when disabled", async ({ page }) => {
      const disabledSection = sectionOf(page, "Disabled");
      const trigger = disabledSection.locator("button").filter({ hasText: "Disabled Tooltip" });
      await trigger.scrollIntoViewIfNeeded();
      await holdClock(page);

      await reveal(page, trigger);
      await page.clock.runFor(PAST_ANY_DELAY);

      const tooltip = page.getByRole("tooltip", { name: "This won't show" });
      await expect(tooltip).toHaveCount(0);
    });
  });

  test.describe("Delay Duration", () => {
    test("should show tooltip instantly when delay is 0", async ({ page }) => {
      const delaySection = sectionOf(page, "Delay Duration");
      const trigger = delaySection.locator("button").filter({ hasText: "Instant" });
      await trigger.scrollIntoViewIfNeeded();
      await holdClock(page);

      await reveal(page, trigger);

      // No time passes on the page's clock, so this holds for 0 ms and for
      // nothing longer, on any machine: the 1000ms sibling below cannot pass it.
      //
      // A second assertion used to follow — `expect(Date.now() - startTime)
      // .toBeLessThan(400)` — and it was a stopwatch against the dev server,
      // stricter than the wait it followed, so a loaded machine failed it at
      // 696ms while the tooltip had in fact appeared. E2E-TRIAGE Appendix A
      // deleted fourteen of those; this one was inside a test that survived on
      // its other assertion, so it was missed. Trimmed the same way otpinput's
      // throughput assertion was.
      const tooltip = page.getByRole("tooltip", { name: "Instant appearance (0ms)" });
      await expect(tooltip).toBeVisible();
    });

    test("should show tooltip after configured delay", async ({ page }) => {
      const delaySection = sectionOf(page, "Delay Duration");
      const trigger = delaySection.locator("button").filter({ hasText: "Slow (1s)" });
      await trigger.scrollIntoViewIfNeeded();
      await holdClock(page);

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Slow appearance (1000ms)" });

      await page.clock.runFor(999);
      await expect(tooltip).not.toBeVisible();

      await page.clock.runFor(1);
      await expect(tooltip).toBeVisible();
    });
  });

  test.describe("Controlled State", () => {
    test("should toggle controlled tooltip via button", async ({ page }) => {
      const controlledSection = sectionOf(page, "Controlled State");
      const toggleButton = controlledSection.locator("button").filter({ hasText: /^Toggle:/ });
      await toggleButton.scrollIntoViewIfNeeded();

      const tooltip = page.getByRole("tooltip", { name: "This tooltip is controlled programmatically" });
      const initialVisible = await tooltip.isVisible().catch(() => false);
      if (initialVisible) await expect(tooltip).toBeVisible();

      await toggleButton.click();

      if (initialVisible) await expect(tooltip).toBeHidden();
      else await expect(tooltip).toBeVisible();
    });
  });

  test.describe("Hoverable Content", () => {
    test("should keep tooltip open when hovering tooltip content", async ({ page }) => {
      const hoverableSection = sectionOf(page, "Hoverable Content");
      const trigger = hoverableSection.locator("button").filter({ hasText: "Hoverable (default)" });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Move mouse to tooltip - it stays open" });
      await expect(tooltip).toBeVisible();
      await holdClock(page);

      await reveal(page, tooltip);
      await page.clock.runFor(PAST_ANY_DELAY);

      await expect(tooltip).toBeVisible();
    });

    test("should close tooltip when leaving trigger with hoverableContent={false}", async ({ page }) => {
      const hoverableSection = sectionOf(page, "Hoverable Content");
      const trigger = hoverableSection.locator("button").filter({ hasText: "Not Hoverable" });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.getByRole("tooltip", { name: "Tooltip closes when leaving trigger" });
      await expect(tooltip).toBeVisible();

      await conceal(page);

      await expect(tooltip).not.toBeVisible();
    });
  });

  test.describe("Rich Content", () => {
    test("should display rich HTML content in tooltip", async ({ page }) => {
      const richSection = sectionOf(page, "Rich HTML Content");
      const trigger = richSection.locator("button").filter({ hasText: "Rich Content" });
      await trigger.scrollIntoViewIfNeeded();

      await reveal(page, trigger);

      const tooltip = page.locator('[role="tooltip"]').filter({ hasText: "Pro Tip" });
      await expect(tooltip).toBeVisible();

      const strongText = tooltip.locator("strong");
      await expect(strongText.first()).toBeVisible();
    });
  });

});

test.describe("Tooltip - Mobile Interactions", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tooltip");
    await page.waitForLoadState("domcontentloaded");
  });


  test("should render tooltip triggers correctly on mobile", async ({ page }) => {
    // See above: first-in-document is the page chrome, not a tooltip trigger.
    const buttons = page.locator("button:visible");
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);

    const firstButton = buttons.first();
    await firstButton.scrollIntoViewIfNeeded();
    await expect(firstButton).toBeVisible();
  });
});


/**
 * The three of tooltip.spec.ts's twelve stale tests that need a browser
 * (E2E-TRIAGE.md). The other nine duplicated Tooltip.test.tsx, which covers
 * hover, focus, Escape, touch, the ARIA wiring and the portal in jsdom.
 */
test.describe("Tooltip (fixtures)", () => {
  test("places the tooltip below the trigger when side=bottom", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "bottom");

    const trigger = page.getByRole("button", { name: "Trigger" });
    await reveal(page, trigger);

    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();

    await expect(async () => {
      const t = (await trigger.boundingBox())!;
      const tip = (await tooltip.boundingBox())!;
      expect(tip.y).toBeGreaterThan(t.y + t.height / 2);
    }).toPass({ timeout: 5000 });
  });

  test("reaches the trigger by Tab", async ({ page, browserName }) => {
    skipWithoutTabTraversal(test, browserName);

    await gotoFixture(page, "Tooltip", "closed");

    const trigger = page.getByRole("button", { name: "Trigger" });
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      if (await trigger.evaluate((el) => document.activeElement === el)) break;
    }

    await expect(trigger).toBeFocused();
  });

  /**
   * Focus opens the tip only when the engine calls it `:focus-visible`, and
   * that heuristic is the engine's, which is why these run in all three.
   * `focus-only` puts hover out of reach, so whatever opens it opened from
   * focus. A focus-opened tip renders within a frame of the focus event; 500ms
   * is that with room for a loaded runner, and nothing else opens it later.
   */
  test("opens on Tab onto the trigger, and Escape still closes it", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "focus-only");
    const trigger = page.getByText("Trigger").locator("xpath=ancestor-or-self::*[@tabindex][1]");

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      if (await trigger.evaluate((el) => document.activeElement === el)) break;
    }
    await expect(trigger).toBeFocused();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(tooltip).toHaveCount(0);
  });

  test("stays shut when a click focuses the trigger", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "focus-only");
    const trigger = page.getByText("Trigger").locator("xpath=ancestor-or-self::*[@tabindex][1]");

    await holdClock(page);
    await trigger.click();
    await expect(trigger).toBeFocused();
    await page.clock.runFor(PAST_ANY_DELAY);

    await expect(page.getByRole("tooltip")).toHaveCount(0);
  });

  test("stays shut when a dialog closed by the mouse hands focus back to the trigger", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "restores-focus-from-modal");
    const trigger = page.getByRole("button", { name: "Open dialog" });

    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Close modal" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await holdClock(page);
    await page.clock.runFor(PAST_ANY_DELAY);

    await expect(page.getByRole("tooltip")).toHaveCount(0);
  });

  test("keeps the tooltip anchored to the trigger through a scroll", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "in-scroller");

    const trigger = page.getByRole("button", { name: "Trigger" });
    await trigger.scrollIntoViewIfNeeded();
    // Opened by focus, not hover: the scroll below moves the trigger out from
    // under the pointer, which would close a hover-opened tooltip and leave the
    // test measuring nothing.
    await trigger.focus();

    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();

    const offsetNow = async () => {
      const t = (await trigger.boundingBox())!;
      const tip = (await tooltip.boundingBox())!;
      return tip.y - t.y;
    };

    const before = await offsetNow();
    await page.evaluate(() => window.scrollBy(0, 200));

    // The tooltip is  and repositioned from a scroll listener,
    // so "still anchored" — not "still on screen" — is the assertion that fails
    // if that listener goes away.
    await expect(async () => {
      expect(Math.abs((await offsetNow()) - before)).toBeLessThan(4);
    }).toPass({ timeout: 5000 });
  });
});

/**
 * Eye pass (run A2): "tooltip bubble shows a focus ring on tap". Measured in
 * run I, it does not: a tap on the trigger and then on the bubble (which takes
 * focus, `tabIndex=-1`, so a pointer can hold it open) leaves `:focus-visible`
 * false and paints no outline in Mobile Chrome or Mobile Safari, and neither
 * does a click on a desktop project. Held here so a ring cannot come back: a
 * `:focus` rule on the bubble, rather than `:focus-visible`, is the shape that
 * would draw one on every tap.
 */
test.describe("Tooltip tap", () => {
  test("a tap on the trigger and then on the bubble paints no focus ring on either", async ({ page }) => {
    await gotoFixture(page, "Tooltip", "closed");
    const hasTouch = await page.evaluate(() => "ontouchstart" in window || navigator.maxTouchPoints > 0);
    const press = async (target: ReturnType<Page["locator"]>) => (hasTouch ? target.tap() : target.click());

    const trigger = page.getByRole("button", { name: "Trigger" });
    const bubble = page.getByRole("tooltip");
    await press(trigger);
    await expect(bubble).toBeVisible();
    const ring = (el: Element) => {
      const cs = getComputedStyle(el);
      return { outline: cs.outlineStyle === "none" ? "none" : `${cs.outlineStyle} ${cs.outlineWidth}`, shadow: cs.boxShadow, focusVisible: el.matches(":focus-visible") };
    };
    const bubbleAtRest = await bubble.evaluate(ring);

    await press(bubble);
    await expect(bubble).toBeVisible();
    for (const target of [trigger, bubble]) {
      const now = await target.evaluate(ring);
      expect(now.focusVisible, "a tap is not keyboard modality").toBe(false);
      expect(now.outline).toBe("none");
    }
    expect((await bubble.evaluate(ring)).shadow, "the bubble's shadow is its own, with no ring added").toBe(bubbleAtRest.shadow);
  });
});
