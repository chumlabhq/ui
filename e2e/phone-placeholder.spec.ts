import { test, expect } from "./_test";
import { gotoFixture } from "./_nav";

/**
 * Eye pass (run A2): InternationalPhoneInput's placeholder clipped at 320 px.
 *
 * Measured in run I on `InternationalPhoneInput/default` in Chromium: the
 * country picker holds its 110 px minimum, the phone field gets 154 px, and
 * its content box (128 px inside 12 px padding each side) is 2.5 px short of
 * "Enter phone number" (130.5 px), so the last letter was cut mid-glyph with
 * nothing to say the text went on. At 375 it fits with 52 px to spare.
 *
 * The field now ends an overflowing placeholder with an ellipsis, which holds
 * for a consumer's own placeholder and for any font a platform substitutes —
 * a few pixels shaved off the picker would not.
 */
for (const width of [320, 375]) {
  test(`${width}px: the phone field's placeholder fits or ends in an ellipsis`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await gotoFixture(page, "InternationalPhoneInput", "default");
    const field = page.locator('input:not([role="combobox"])').first();
    await expect(field).toBeVisible();

    const fit = await field.evaluate((input: HTMLInputElement) => {
      const cs = getComputedStyle(input);
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const text = ctx.measureText(input.placeholder).width;
      const box = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return { text: Math.round(text * 10) / 10, box: Math.round(box * 10) / 10, overflow: cs.textOverflow };
    });

    console.log(`PHONE_PLACEHOLDER ${width}px text ${fit.text} box ${fit.box} text-overflow ${fit.overflow}`);
    if (fit.text > fit.box) expect(fit.overflow, `"${fit.text}px" of placeholder in a ${fit.box}px box`).toBe("ellipsis");
    // The cut is the reason for the check: 320 must exercise it, or the
    // assertion above proves nothing on this fixture.
    if (width === 320) expect(fit.text, "320 no longer overflows: pick a narrower width or longer text").toBeGreaterThan(fit.box);
  });
}
