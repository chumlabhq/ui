# OtpInput

> A one-time password input with per-character fields, keyboard navigation, paste support, grouping, and validation.

**Category:** Form
**Keywords:** otp, one-time password, verification code, pin input, code input, 2fa, mfa

---

## Quick Answer

Use `<OtpInput value={otp} onValueChange={setOtp} />` for a 6-digit OTP input. Supports `length`, `inputPattern` (e.g. `"\\d*"` to restrict to digits), `inputType="password"` for masking, `groups` for visual grouping, and built-in error/success states.

---

## Import

```tsx
import { OtpInput } from "@chumlab/ui/otp-input";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { OtpInput } from "@chumlab/ui/otp-input";
import { useState } from "react";

export default function Example() {
  const [otp, setOtp] = useState("");
  return (
    <OtpInput
      label="Verification Code"
      description="Enter the 6-digit code sent to your phone"
      value={otp}
      onValueChange={setOtp}
    />
  );
}
```

---

## Prop Constraints

| Prop | Constraint |
|------|-----------|
| `length` | Defaults to 6. Controls number of input fields. |
| `inputPattern` | Regex string restricting allowed characters, e.g. `"\\d*"` for digits only. Without `validate` it is what a slot accepts: it sets the `pattern` attribute, **filters typed and pasted characters**, and so decides `inputMode` and whether the slots are named "Digit" or "Character". With `validate`, the default `"\\d*"` is dropped (no `pattern` attribute); a pattern you pass explicitly is still written to the attribute. |
| `inputType` | `"text"` (default), `"tel"`, or `"password"`. Use `"password"` to mask characters. |
| `groups` | Array like `[3, 3]` to visually group inputs with separators. Sum must equal `length`. |
| `validate` | Custom function `(char) => boolean`. Replaces `inputPattern` as the filter, and is what `inputMode` and the "Digit"/"Character" slot names are derived from. |

---

## Data Attributes (for CSS selectors and testing)

Every one of these is written or absent, never `"false"`, so the bare attribute
selector is the one to use: `[data-error]`, not `[data-error="true"]`.

- `data-error="true"` on the root and on each input — when `error={true}`
- `data-disabled="true"` on the root and on each input — when disabled
- `data-loading="true"` on the root — when `loading={true}`
- `data-valid="true"` on the root in the success state, and on the success message
- `data-invalid="true"` on the error message
- `data-index` on each input — its zero-based position, always present
- `data-filled="true"` on an input holding a character
- `data-group` on each group wrapper — the group's zero-based index, only when
  `groups` is set

DOM nesting: `root > label + description + control > (group > input…) + separator + message`

---

## All Props

<!-- generated from OtpInput.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `length` | number | `6` | Number of OTP input fields. |
| `value` | string | — | Controlled OTP value. |
| `defaultValue` | string | — | Initial OTP value for uncontrolled usage. |
| `onValueChange` | `(value: string) => void` | — | Fires when the OTP value changes. |
| `onComplete` | `(value: string) => void` | — | Fires when all fields are filled. |
| `label` | `ReactNode` | — | Label rendered above the input. |
| `id` | string | — | HTML id attribute. |
| `name` | string | — | Form field name. |
| `required` | boolean | `false` | Marks the field as required. |
| `description` | `ReactNode` | — | Helper text rendered below the label. |
| `error` | boolean | `false` | Displays the input in an error state. |
| `errorMessage` | `ReactNode` | — | Error message displayed below the input. |
| `success` | boolean | `false` | Displays the input in a success state. |
| `successMessage` | `ReactNode` | — | Success message displayed below the input. |
| `loading` | boolean | `false` | Shows a loading state. |
| `disabled` | boolean | `false` | Disables all input fields. |
| `groups` | `number[]` | — | Defines grouping of input fields (e.g. [3, 3] for two groups of 3). |
| `separator` | `ReactNode` | — | Content rendered between groups. |
| `allowPaste` | boolean | `true` | Enables pasting OTP values. |
| `autoFocusFirst` | boolean | `false` | Automatically focuses the first input on mount. |
| `inputType` | `"text"` \| `"password"` \| `"tel"` | `"text"` | HTML input type for each field. |
| `inputPattern` | string | `"\\d*"` | HTML pattern attribute for input validation. |
| `inputClassNames` | `(string \| undefined)[]` | — | Per-input CSS class overrides. |
| `fullWidth` | boolean | `false` | Makes the input span the full width of its container. |
| `renderInput` | `(props: OtpInputRenderProps) => ReactNode` | — | Custom render function for individual input fields. |
| `validate` | `(char: string) => boolean` | — | Custom validation function for each character. |
| `inputAriaLabel` | `(index: number, length: number) => string` | — | Function to generate aria-label for each input. |
| `classes` | `OtpInputClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

A restyle that drops the box, such as an underline, must also replace the focus ring: pass `focus-visible:ring-0` and mark focus on the edge you keep, or the default `focus-visible:ring-2` survives the merge and each cell focuses as a box.

### Slot → visual mapping

| Slot | Element |
|------|---------|
| `root` | The field and everything labelling it. |
| `label` | The label above the row. |
| `description` | The helper line under the label. |
| `control` | The row of boxes. |
| `group` | One run of boxes when `groups` splits the code up. |
| `input` | A single character box. |
| `separator` | What is drawn between two groups. |
| `message` | The error or hint line under the row. |

### The `input` slot carries the error and focus states

The box is painted by one class string holding four variants:
`data-[error]:border-cl-error` for the error state,
`focus-visible:border-cl-border-input-focus` for focus, and
`data-[error]:focus-visible:border-cl-border-input-focus` for **both at once**.
That third one is not redundant. Without it, a focused box in an error state
kept the error border and the focus ring landed on it at **1.30:1** — measured,
and below the 3:1 a focus indicator has to clear.

A plain utility of the same property drops all three, so
`classes={{ input: "border-gray-300" }}` leaves a field with no error border and
no focus indicator. Pass the states you want to keep:

```tsx
<OtpInput
  error
  classes={{
    input:
      "border-gray-300 data-[error]:border-red-600 focus-visible:border-blue-600 data-[error]:focus-visible:border-blue-600",
  }}
/>
```

---

## Changed behaviour

**A default `<OtpInput />` now rejects non-digits.**

`inputPattern` defaults to `"\\d*"` and has always set the `pattern` attribute,
`inputMode="numeric"` and the "Digit N of M" slot labels. It did not filter,
because `pattern` is form-validation metadata that browsers do not apply to
typing — so the component told the browser, the soft keyboard and the screen
reader that it wanted digits, and then accepted letters (E2E-TRIAGE.md). The
filter is now derived from the same pattern, so all four agree.

- **Digits-only consumers:** no change; this is what the labels already claimed.
- **Consumers relying on the permissive default** must now say so, with
  `inputPattern="[\\s\\S]"` or an explicit `validate`.
- **Alphanumeric codes:** `inputPattern="[A-Za-z0-9]"`, which also widens
  `inputMode` to `"text"` and relabels the slots "Character N of M".
- An explicit `validate` still wins outright, and it removes the default
  `pattern="\\d*"` attribute, so a letters-only `validate` is not flagged as a
  pattern mismatch and does not get a number pad.
- A pattern that will not compile falls back to accepting everything, matching
  what the browser does with the attribute.

---

## Forms

- **Submitted value.** With `name`, it submits one entry, the digits entered so far, or an empty string.
- **Reset.** A form reset — a `type="reset"` button or `form.reset()` — restores an uncontrolled code to `defaultValue` (or empty), and the submitted value with it. Like a native input it fires no change callback: `onValueChange` is not called. A controlled OtpInput is left alone: it keeps the `value` you pass and calls nothing, as a controlled React `<input>` does. Reset your own state in the form's `onReset` if you want the field cleared.
- **Required.** An empty `required` OtpInput blocks the form's submit, and the browser's validation moves focus to the first digit. A partly filled code counts as filled. The field shows an error state only when you pass `error` and `errorMessage`.
- **Disabled.** A disabled OtpInput submits nothing.

## The value has no gaps

Clearing a middle box (Backspace or Delete) leaves the other characters in
their boxes, and typing or pasting into a later box while earlier ones are
empty fills that box. The boxes can therefore show gaps — `12_456`, `__123_` —
but `value`, `onValueChange` and the submitted form entry are always the
characters joined **without** the gaps: `"12456"` and `"123"`.

- The positions live in the component's own state. They are kept only while
  they still join to the current `value`. A `value` the component did not
  produce (a reset, a Clear button, a parent that rewrites it) and any remount
  lay the characters out from the first box: `"12456"` shows as `12456_`.
- `onComplete` fires only when every box is filled, so a code with a gap never
  completes, even when its length would fit another field.
- Check `value.length === length` (or use `onComplete`) before submitting;
  do not treat a short value as positional.

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves to the next box. Every box is in the tab order — there is no roving tabindex, so tabbing out of the field takes as many presses as it has boxes. |
| `ArrowLeft`, `ArrowRight` | Moves between boxes. |
| `Home`, `End` | Jumps to the first or last box. |
| `Backspace` | On a filled box, clears it and stays there, so the next key refills it. On an empty box, steps back and clears the previous box. Later boxes keep their characters; the emitted value closes the gap (boxes showing 12_456 emit "12456"). |
| `Delete` | Clears the current box without moving focus. Later boxes keep their characters. |
| Printable characters | Fills the box and advances; on a filled box the character replaces it. |
| Paste | Fills from the focused box when the pasted code fits in the boxes from there to the end; a longer code — such as the full code pasted into a later box — fills from the first box. Characters the filter refuses are skipped. |

---

## Accessibility

- Each input has an `aria-label`: "Digit N of M" when the accepted characters
  (`validate`, else `inputPattern`) are digits only or `inputType="tel"`,
  "Character N of M" otherwise. `inputAriaLabel` replaces it.
- With a `label`, each input is named by `aria-labelledby` — the visible label,
  then its own `aria-label` — so a screen reader hears "Verification code
  Digit 1 of 6". The label's `htmlFor` points at the first input, so clicking
  it focuses the first box. The group is labelled by the same label unless
  you pass `aria-label`.
- `aria-invalid` set on error state
- `aria-describedby` links error/description
- Full keyboard navigation: Arrow keys, Backspace, Delete, Home, End. Tab also
  steps box to box — every box is focusable, not just the first.
- Paste fills from the focused box, or from the first box when the code does
  not fit there (see Keyboard Interactions)

---

## Demo Reference

**File:** `src/pages/demo/OtpInputDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Minimal | `title="Basic Usage"` |
| Label | `title="With Label"` |
| Error | `title="Error State"` |

| File | Contains |
|------|----------|
| `OtpInput.tsx` | Main component |
| `utils/types.ts` | OtpInputProps, OtpInputClasses |
| `utils/constants.ts` | DEFAULT + PRESET classes |
