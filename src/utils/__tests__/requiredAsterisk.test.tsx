import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { Checkbox } from "../../components/Checkbox/index.js";
import { CascadingDropdown } from "../../components/CascadingDropdown/index.js";
import { DatePicker } from "../../components/DatePicker/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";
import { Input } from "../../components/Input/index.js";
import { InternationalPhoneInput } from "../../components/InternationalPhoneInput/index.js";
import { MultiSelectDropdown } from "../../components/MultiSelectDropdown/index.js";
import { MultiSelectSearchableDropdown } from "../../components/MultiSelectSearchableDropdown/index.js";
import { OtpInput } from "../../components/OtpInput/index.js";
import { SearchableDropdown } from "../../components/SearchableDropdown/index.js";
import { Slider } from "../../components/Slider/index.js";
import { Switch } from "../../components/Switch/index.js";
import { TextArea } from "../../components/TextArea/index.js";
import { TimePicker } from "../../components/TimePicker/index.js";
import { FieldLabel } from "../FieldLabel.js";
import { setReducedMotion } from "../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const OPTIONS = [{ value: "a", label: "Apple" }];

/**
 * SD-20b: every field's required marker reads "Label *" — a space, then the
 * star, inside the aria-hidden span — so a row of mixed fields lines up.
 * Some fields rendered "Label*" while others rendered "Label *".
 */
const FIELDS: [string, ComponentType<Record<string, unknown>>, Record<string, unknown>][] = [
  ["FieldLabel", FieldLabel as never, {}],
  ["Input", Input as never, {}],
  ["TextArea", TextArea as never, {}],
  ["Checkbox", Checkbox as never, {}],
  ["Switch", Switch as never, {}],
  ["Slider", Slider as never, {}],
  ["OtpInput", OtpInput as never, { length: 4 }],
  ["TimePicker", TimePicker as never, {}],
  ["DatePicker", DatePicker as never, {}],
  ["InternationalPhoneInput", InternationalPhoneInput as never, { defaultCountry: "IN" }],
  ["Dropdown", Dropdown as never, { options: OPTIONS }],
  ["SearchableDropdown", SearchableDropdown as never, { options: OPTIONS }],
  ["MultiSelectDropdown", MultiSelectDropdown as never, { options: OPTIONS }],
  ["MultiSelectSearchableDropdown", MultiSelectSearchableDropdown as never, { options: OPTIONS }],
  ["CascadingDropdown", CascadingDropdown as never, { options: OPTIONS }],
];

describe("the required marker is ' *' in every field", () => {
  for (const [name, Field, props] of FIELDS) {
    it(name, () => {
      render(<Field label="Zebra field" required {...props} />);
      // The element whose own text is the label (DatePicker isolates it in a
      // <bdi>); the marker is its next sibling or its child.
      const text = screen.getByText("Zebra field");
      const star = text.querySelector('[aria-hidden="true"]') ?? text.parentElement?.querySelector(':scope > [aria-hidden="true"]');
      expect(star?.textContent).toBe(" *");
    });
  }
});
