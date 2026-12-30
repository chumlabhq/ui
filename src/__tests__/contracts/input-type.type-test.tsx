/**
 * Input renders a text field around its native `<input>`, so its `type` is
 * limited to the text-entry types. Until run I it took every native `type`
 * (`InputHTMLAttributes`), and `type="checkbox"` drew a native box inside a
 * text-field frame (run H, H-D3's scan).
 *
 * `@ts-expect-error` is the assertion: `tsc --build` fails if a line below
 * stops being an error. This file is typechecked, never executed.
 */
import { Input } from "../../components/Input/index.js";

export const valid = (
  <>
    <Input aria-label="Name" type="text" />
    <Input aria-label="Email" type="email" />
    <Input aria-label="Password" type="password" />
    <Input aria-label="Search" type="search" />
    <Input aria-label="Phone" type="tel" />
    <Input aria-label="Website" type="url" />
    <Input aria-label="Quantity" type="number" />
    <Input aria-label="Name" />
  </>
);

export const invalid = (
  <>
    {/* @ts-expect-error a checkbox is the Checkbox component */}
    <Input aria-label="Agree" type="checkbox" />
    {/* @ts-expect-error a radio is the RadioButton component */}
    <Input aria-label="Plan" type="radio" />
    {/* @ts-expect-error a range is the Slider component */}
    <Input aria-label="Volume" type="range" />
    {/* @ts-expect-error a file input is not a text field */}
    <Input aria-label="Upload" type="file" />
  </>
);
