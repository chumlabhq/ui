/** @jsxImportSource react */
/**
 * A selectable Table mounts no live region per row.
 *
 * Since run H a multiple-selection row's box is the library's Checkbox, and a
 * Checkbox keeps an empty `role="status"` and an empty `role="alert"` mounted
 * so a message that arrives later is announced (S6). A table row never shows
 * one: Table passes the box no `error`, `success` or message. On the 100-row
 * fixture that was 202 empty live regions (100 rows and the header box, two
 * each), every one of them a node a screen reader watches.
 *
 * The count is held against the same table without selection, so whatever
 * live region Table has of its own is counted on both sides.
 */
import { beforeEach, describe, expect, it } from "vitest";
import type { ReactElement } from "react";

import { COMPONENTS } from "./registry.js";
import { fixturesFor } from "../fixtures/index.js";
import { fixtureSession } from "../fixtures/_act.contract.js";
import { Checkbox } from "../../components/Checkbox/index.js";
import { InternationalPhoneInput } from "../../components/InternationalPhoneInput/index.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const LIVE = '[role="alert"], [role="status"], [aria-live]';
const table = COMPONENTS.find((c) => c.name === "Table")!;
const fixture = fixturesFor("Table").find((f) => f.name === "selectable-many")!;

const liveRegions = async (props: Record<string, unknown>) => {
  const session = fixtureSession();
  const { Component } = table;
  const { container } = session.render((<Component {...table.props} {...props} />) as ReactElement);
  await session.act(fixture, container);
  const rows = container.querySelectorAll('input[type="checkbox"][aria-label^="Select row"]').length;
  const count = container.querySelectorAll(LIVE).length;
  session.unmount();
  return { rows, count };
};

describe("Table's selection boxes mount no live region", () => {
  it("the 100-row selectable fixture has as many live regions as the same table without selection", async () => {
    const props = fixture.props as Record<string, unknown>;
    const selectable = await liveRegions(props);
    const plain = await liveRegions({ ...props, selectionMode: undefined });
    console.log(
      `TABLE_LIVE_REGIONS rows ${selectable.rows}, with selection ${selectable.count}, without ${plain.count}`,
    );
    expect(selectable.rows).toBe(100);
    expect(selectable.count).toBe(plain.count);
    // Control, folded in.
    const session = fixtureSession();
    const { container } = session.render(<Checkbox aria-label="Agree" />);
    expect(container.querySelectorAll('[role="alert"]').length).toBe(1);
    expect(container.querySelectorAll('[role="status"]').length).toBe(1);
    session.unmount();
  });

});

/**
 * The same shape in the one other component that embeds a library field:
 * InternationalPhoneInput's country picker is a SearchableDropdown, and it
 * kept its own empty `role="alert"` and success `role="status"` beside the
 * phone field's (run I: 2 alerts and 2 success regions per field). The
 * picker is never given a message: the field's own regions speak for both.
 */
describe("InternationalPhoneInput's country picker mounts no message region", () => {
  it("one alert and one success region per field, the field's own", async () => {
    const session = fixtureSession();
    const { container } = session.render(<InternationalPhoneInput aria-label="Phone" />);
    const alerts = container.querySelectorAll('[role="alert"]').length;
    const success = container.querySelectorAll('[role="status"]:not([aria-live="polite"][class*="sr-only"])');
    const picker = container.querySelector('[role="combobox"]')!.closest("div[class]")!.parentElement!;
    const inPicker = picker.querySelectorAll('[role="alert"], [data-valid], [role="status"][id$="-success"]').length;
    console.log(`IPI_LIVE_REGIONS alerts ${alerts}, statuses ${success.length}, in the picker ${inPicker}`);
    expect(alerts).toBe(1);
    expect(inPicker).toBe(0);
    session.unmount();
  });
});
