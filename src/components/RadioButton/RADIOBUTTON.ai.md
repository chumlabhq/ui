# RadioButton

> A radio button group with labels, descriptions, custom icons, sizes, orientations, and validation states.

**Category:** Form
**Keywords:** radio, radio button, radio group, option select, single select, form, choice

---

## Quick Answer

Use `<RadioGroup name="plan"><RadioButton value="a" label="Option A" />...</RadioGroup>` for a radio group. Uses native `<input type="radio">` — full keyboard support (arrow keys) out-of-the-box.

---

## Import

```tsx
import { RadioGroup, RadioButton } from "@chumlab/ui/radio-button";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { RadioGroup, RadioButton } from "@chumlab/ui/radio-button";

export default function Example() {
  return (
    <RadioGroup name="plan" label="Plan" defaultValue="basic">
      <RadioButton value="basic" label="Basic" />
      <RadioButton value="pro" label="Pro" />
      <RadioButton value="enterprise" label="Enterprise" />
    </RadioGroup>
  );
}
```

---

## All Props

<!-- generated from RadioButton.schema.json — edit the schema, not this table -->

### RadioGroup

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | string | — | Currently selected value. |
| `defaultValue` | string | `""` | Initial selected value for uncontrolled usage. |
| `onValueChange` | `(value: string) => void` | — | Fires when the selected value changes. |
| `onFocus` | `(event: FocusEvent<HTMLInputElement, Element>) => void` | — | Fires when a radio receives focus. |
| `onBlur` | `(event: FocusEvent<HTMLInputElement, Element>) => void` | — | Fires when a radio loses focus. |
| `label` | `ReactNode` | — | Text label for the group. |
| `description` | `ReactNode` | — | Helper text for the group. |
| `name` | string | — | Field name for form submission. Defaults to a generated name; pass one if the group is submitted in a form. |
| `required` | boolean | `false` | Required field indicator. |
| `disabled` | boolean | `false` | Disables all radio buttons in the group. |
| `error` | boolean | `false` | Displays the group in an error state. |
| `errorMessage` | `ReactNode` | — | Error message displayed below the group. |
| `success` | boolean | `false` | Displays the group in a success state. |
| `successMessage` | `ReactNode` | — | Success message displayed below the group. |
| `loading` | boolean | `false` | Loading state. |
| `size` | `"xs"` \| `"sm"` \| `"md"` \| `"lg"` \| `"xl"` \| number | `"md"` | Size of all radio indicators. |
| `orientation` | `"horizontal"` \| `"vertical"` | `"vertical"` | Layout orientation. |
| `classes` | `RadioGroupClasses` | — | CSS class overrides for group sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |
| `reduceMotion` | `true` \| `false` \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `children` **(required)** | `ReactNode` | — | Radio button children. |
| `className` | string | — | Additional class names applied to the group root. |

### RadioButton

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` **(required)** | string | — | Unique value for this radio option. |
| `label` | `ReactNode` | — | Text label rendered beside the radio. |
| `description` | `ReactNode` | — | Helper text rendered below the label. |
| `disabled` | boolean | `false` | Disables this radio option. |
| `size` | `"xs"` \| `"sm"` \| `"md"` \| `"lg"` \| `"xl"` \| number | — | Size of the radio indicator. Inherits the group's size when unset. |
| `checkedIcon` | `ReactNode` | — | Custom icon for the checked state. |
| `uncheckedIcon` | `ReactNode` | — | Custom icon for the unchecked state. |
| `classes` | `RadioButtonClasses` | — | CSS class overrides for radio sub-elements. |
| `className` | string | — | Additional class names applied to the radio root. |

## Class overrides (RadioButton item)

```tsx
// `control` carries the base AND 2 state variants. Overriding it
// replaces all of them, so write them together:
<RadioButton
  value="monthly"
  classes={{
    control:
      "rounded-full border w-4 h-4 " +      // base
      "data-[state=checked]:bg-cl-accent data-[state=checked]:border-cl-accent " +
      "data-[state=unchecked]:bg-transparent ",
  }}
/>

// Passing only `control: "data-[state=checked]:…"` drops the base and the other 1 states.
```

## Data Attributes (for CSS selectors and testing)

Each is written or absent, never `"false"`.

**RadioGroup root** (`role="radiogroup"`):
- `data-disabled` — when `disabled`
- `data-loading` — when `loading`; the group disables its radios, which dim, and a spinner shows beside the group `label`, or after the last radio when the group has no `label`
- `data-reduce-motion` on that spinner, too, while reduced motion is in force
- `data-default-track` on that spinner's track circle — while the track keeps its default colour (the arc's colour faded); absent once a track colour is passed
- `data-error` — when `error`
- `data-valid` — when `success` and not `error`
- `data-orientation="vertical" | "horizontal"` — from `orientation`
- `data-reduce-motion` — while reduced motion is in force

**RadioButton root** (the `<label>`):
- `data-state="checked" | "unchecked"` — always present
- `data-checked` — only while checked, for a selector that wants presence
- `data-disabled` — when the radio or its group is disabled or loading; it dims
- `data-loading` — when its group is loading; it dims as a disabled radio does
- `data-value` — the radio's `value`

**Control** (the circle): `data-state`, `data-checked`, `data-disabled` as on the root, and `data-error` / `data-valid` from the group. The checked control fills with the accent.

**Group message:** `data-invalid` on the error message, `data-valid` on the success message.

## Forms

- **Submitted value.** With `name`, it submits the checked radio's `value` under the group's `name`, and nothing when none is checked — the radios are native.
- **Reset.** A form reset — a `type="reset"` button or `form.reset()` — restores an uncontrolled group to `defaultValue` (or no selection), and the submitted value with it. Like a native input it fires no change callback: `onValueChange` is not called. A controlled RadioGroup is left alone: it keeps the `value` you pass and calls nothing, as a controlled React `<input>` does. Reset your own state in the form's `onReset` if you want the field cleared.
- **Required.** A `required` RadioGroup puts `required` on its radios: with none checked, it blocks the form's submit and the browser focuses the first radio. The field shows an error state only when you pass `error` and `errorMessage`.

## Keyboard Interactions

Native `<input type="radio">` elements in a group, so the browser owns the roving focus.

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves into the group, landing on the checked radio — or the first one when none is checked. |
| `ArrowDown`, `ArrowRight` | Moves to the next radio and selects it. `ArrowUp`/`ArrowLeft` move back. |
| `Space` | Selects the focused radio. |

---

## Ref API

`RadioButton`'s ref lands on its `<input type="radio">`, as Checkbox's does, so `ref.current.focus()` focuses the radio and a form library can register it. `className` and the other HTML attributes still go on the `<label>`. `RadioGroup`'s ref is the group's root `<div>`.

```tsx
const ref = useRef<HTMLInputElement>(null);
<RadioButton ref={ref} value="a" label="Apple" />
// ref.current is the <input type="radio">
```

## Accessibility

- Native `<input type="radio">` — browser handles arrow key navigation
- `<div role="radiogroup">` wrapper, named by `aria-labelledby` pointing at the `label` when one is given, otherwise by the `aria-label` / `aria-labelledby` you pass
- Labels associated via `htmlFor` / `id`
- `aria-invalid`, `aria-describedby` for errors
- Focus ring on the circle via `has-[:focus-visible]:ring-2`: the native input is transparent, so the ring is drawn on the control that contains it
- **Reduced motion:** `reduceMotion` defaults to `"auto"`, which follows the OS
  `prefers-reduced-motion` setting. `true` always reduces motion. `false` always
  animates — **including for a user who has asked their OS for less motion**, so
  pass it only when you know more than the OS setting does. The value governs the
  decorative classes as well as the animation timings.
---

## Demo Reference

**File:** `src/pages/demo/RadioButtonDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Basic | `title="Basic Usage"` |
| Descriptions | `title="With Labels and Descriptions"` |
| Sizes | `title="Sizes"` |
| Custom icons | `title="Custom Icons"` |

| File | Contains |
|------|----------|
| `RadioButton.tsx` | RadioGroup + RadioButton components |
| `utils/types.ts` | RadioButtonProps, RadioGroupProps, RadioButtonClasses |
| `utils/constants.ts` | DEFAULT + UNSTYLED classes, SIZE_MAP |
