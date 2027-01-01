import { test, expect, type Page } from "./_test";
import { gotoFixture } from "./_nav";

/**
 * Eye pass (run A2): a disabled Dropdown's placeholder at about 2:1.
 *
 * Measured in run I, painted, like for like — each field's placeholder with
 * its disabled opacity: 2.05:1 light and 2.06:1 dark for Input, TextArea,
 * Dropdown, SearchableDropdown and MultiSelectDropdown alike. The Dropdown
 * family is not dimmer than the text fields; every disabled placeholder is
 * the same tertiary text at the same 50% opacity. WCAG 1.4.3 sets no
 * contrast requirement for text in an inactive user interface component, so
 * the verdict is not a defect.
 *
 * What is held is the parity: a disabled dropdown's placeholder paints with
 * the colour and opacity a disabled Input's placeholder does, so it can never
 * drop below the fields it sits beside.
 */
const paint = async (page: Page, component: string, selector: string, pseudo: string | null) =>
  page.locator(selector).first().evaluate((el, pseudo) => {
    let opacity = 1;
    for (let n: Element | null = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    return { color: getComputedStyle(el, pseudo).color, opacity, component: "" };
  }, pseudo).then((p) => ({ ...p, component }));

/** The tertiary text token as this page resolves it, through an element that carries it inline. */
const tertiary = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--cl-text-tertiary)";
    (document.querySelector("[data-fixture-root], main, body") ?? document.body).appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });

for (const theme of ["light", "dark"] as const) {
  test(`${theme}: disabled dropdown placeholders paint as a disabled Input's does`, async ({ page, browserName }) => {
    // Transitions off first: the colours transition, and a read straight after
    // the theme flips returns the colour it is leaving.
    const setTheme = async () => {
      await page.addStyleTag({ content: "*,*::placeholder{transition:none!important;animation:none!important}" });
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t;
        document.documentElement.classList.toggle("dark", t === "dark");
      }, theme);
    };

    await gotoFixture(page, "Input", "disabled");
    await setTheme();
    // The fixture shows a value; the placeholder is what is compared.
    await page.locator("input").first().evaluate((i: HTMLInputElement) => {
      i.value = "";
      i.placeholder = "Placeholder";
    });
    const input = await paint(page, "Input", "input", "::placeholder");
    const token = await tertiary(page);
    // WebKit answers getComputedStyle(input, "::placeholder") with the input's
    // own colour, so there the placeholder is held to the token it is painted
    // with (Input's `placeholder:text-cl-text-tertiary`); Chromium and Firefox
    // read the pseudo-element itself, and must agree with the token too.
    if (browserName !== "webkit") expect(input.color, "Input's disabled placeholder is the tertiary token").toBe(token);

    for (const component of ["Dropdown", "SearchableDropdown", "MultiSelectDropdown"]) {
      await gotoFixture(page, component, "disabled");
      await setTheme();
      const dropdown = await paint(page, component, "[data-placeholder]", null);
      expect(dropdown.color, `${component}'s disabled placeholder colour`).toBe(token);
      expect(dropdown.opacity, `${component}'s disabled opacity`).toBeCloseTo(input.opacity, 3);
    }
  });
}
