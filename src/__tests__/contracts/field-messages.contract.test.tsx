/** @jsxImportSource react */
/**
 * S6: what a field says is attached to the control, and announced once.
 *
 * For each of the 15 fields, and each of its three messages (description,
 * error, success):
 *   described   the message's element is named by the control's
 *               `aria-describedby`, so a screen reader reads it on focus;
 *   region      an error or success arrives in a live region that was in the
 *               document before it: the same node, empty, then holding the
 *               message. A region inserted with its text already in it is
 *               announced by some readers and not others;
 *   once        the message sits in exactly one live region, not nested in a
 *               second, so it is not announced twice.
 *
 * W1 (2026-11-05) found the first rule broken by reading: success was in
 * `aria-describedby` for 4 of the 15 fields (Input, TextArea, TimePicker,
 * InternationalPhoneInput), and OtpInput linked no description at all.
 *
 * "The control" is named per field below: the element focus lands on, which is
 * what a reader announces the description with. Where a field renders several
 * (OtpInput's cells, a range Slider's thumbs) every one must carry it.
 */
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";

import { COMPONENTS, type ComponentUnderContract } from "./registry.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));
afterEach(cleanup);

/** The 15 fields, and the element focus lands on in each. */
export const FIELD_CONTROLS: Record<string, string> = {
  Input: "input",
  TextArea: "textarea",
  Checkbox: "input[type='checkbox']",
  Switch: "[role='switch']",
  RadioButton: "[role='radiogroup']",
  Slider: "[role='slider']",
  OtpInput: "input",
  TimePicker: "[aria-haspopup]",
  DatePicker: "[aria-haspopup]",
  InternationalPhoneInput: "input[type='tel']",
  Dropdown: "[role='combobox']",
  SearchableDropdown: "[role='combobox']",
  MultiSelectDropdown: "[role='combobox']",
  MultiSelectSearchableDropdown: "[role='combobox']",
  CascadingDropdown: "[aria-haspopup]",
};

const TEXT = { description: "S6 description text", error: "S6 error text", success: "S6 success text" };

const fieldNamed = (name: string): ComponentUnderContract => {
  const c = COMPONENTS.find((x) => x.name === name);
  if (!c) throw new Error(`${name} is not in the registry`);
  return c;
};

const element = (c: ComponentUnderContract, extra: Record<string, unknown>) => {
  const Component = c.Component;
  const node = <Component label="S6 field" {...c.props} {...extra} />;
  return (c.wrap ? c.wrap(node) : node) as ReactElement;
};

/** The innermost element whose own text is exactly the message. */
const holderOf = (text: string): HTMLElement | null => {
  const all = [...document.body.querySelectorAll<HTMLElement>("*")].filter((el) => el.textContent?.trim() === text);
  return all.find((el) => ![...el.children].some((child) => child.textContent?.trim() === text)) ?? all.at(-1) ?? null;
};

/** The element with an id that holds the message: itself or its nearest ancestor with one. */
const idOf = (el: HTMLElement | null): string | null => el?.closest<HTMLElement>("[id]")?.id ?? null;

const LIVE = "[role='alert'], [role='status'], [role='log'], [aria-live]:not([aria-live='off'])";

export type FieldFinding = string;

export async function fieldFindings(name: string): Promise<FieldFinding[]> {
  const c = fieldNamed(name);
  const selector = FIELD_CONTROLS[name];
  const out: FieldFinding[] = [];

  const describes = (kind: keyof typeof TEXT) => {
    const holder = holderOf(TEXT[kind]);
    if (!holder) return out.push(`${name}: the ${kind} is not rendered`);
    const id = idOf(holder);
    const controls = [...document.querySelectorAll<HTMLElement>(selector)];
    if (controls.length === 0) return out.push(`${name}: no control matches ${selector}`);
    if (!id) return out.push(`${name}: the ${kind} has no id, so nothing can point at it`);
    for (const control of controls) {
      const refs = (control.getAttribute("aria-describedby") ?? "").split(/\s+/);
      if (!refs.includes(id)) out.push(`${name}: the ${kind} (#${id}) is not in the control's aria-describedby`);
    }
    return undefined;
  };

  // Description: rendered with the field, nothing live about it.
  render(element(c, { description: TEXT.description }));
  describes("description");
  cleanup();

  for (const kind of ["error", "success"] as const) {
    const on = kind === "error" ? { error: true, errorMessage: TEXT.error } : { success: true, successMessage: TEXT.success };
    const off = kind === "error" ? { error: false, errorMessage: TEXT.error } : { success: false, successMessage: TEXT.success };
    const view = render(element(c, off));
    const before = [...document.querySelectorAll<HTMLElement>(LIVE)].filter((el) => !el.textContent?.trim());
    await act(async () => {
      view.rerender(element(c, on));
    });
    const holder = holderOf(TEXT[kind]);
    if (!holder) {
      out.push(`${name}: the ${kind} is not rendered`);
      cleanup();
      continue;
    }
    const regions: Element[] = [];
    for (let n: Element | null = holder; n; n = n.parentElement) if (n.matches(LIVE)) regions.push(n);
    if (regions.length === 0) out.push(`${name}: the ${kind} is in no live region`);
    if (regions.length > 1) out.push(`${name}: the ${kind} is in ${regions.length} nested live regions, announced more than once`);
    if (regions.length > 0 && !before.includes(regions[0] as HTMLElement)) {
      out.push(`${name}: the ${kind}'s live region was inserted with it, not present before it changed`);
    }
    describes(kind);
    cleanup();
  }
  return out;
}

describe("field messages", () => {
  it("covers the 15 fields that render a success status", () => {
    expect(Object.keys(FIELD_CONTROLS)).toHaveLength(15);
  });

  for (const name of Object.keys(FIELD_CONTROLS)) {
    it(name, async () => {
      const found = await fieldFindings(name);
      for (const f of found) console.log(`FIELD_MESSAGES ${f}`);
      expect(found).toEqual([]);
    });
  }
});
