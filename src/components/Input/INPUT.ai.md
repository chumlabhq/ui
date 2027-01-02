# Input

> A production-grade text input with labels, icons, prefix/suffix, clearable, character count, validation states, and full form integration.

**Category:** Form
**Keywords:** input, text input, text field, form, label, validation, clearable, prefix, suffix, password

---

## Quick Answer

Use `<Input label="Name" placeholder="Enter name..." />` for a labeled input. Built-in styles include dark mode, focus ring, error/success states. Use `onValueChange` for simple string callback or `onChange` for the DOM event.

---

## Import

```tsx
import { Input, InputLabel } from "@chumlab/ui/input";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { Input } from "@chumlab/ui/input";

export default function Example() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 380 }}>
      <Input label="Full Name" placeholder="Enter your name..." />
      <Input label="Email" placeholder="you@example.com" description="We'll never share your email" />
      <Input label="Password" type="password" placeholder="Enter password..." required />
    </div>
  );
}
```

---

## Prop Constraints

| Prop | Constraint |
|------|-----------|
| `onStartIconClick` | Requires `startIconAriaLabel` for accessibility |
| `onEndIconClick` | Requires `endIconAriaLabel` for accessibility |
| `showCount` | Requires `maxLength` to be set |
| `size` | Sets the control's padding and type: 28/40/52px fields, 30/42/54 with the border. On a coarse pointer (touch) sm and md use 16px type so iOS Safari does not zoom the page on focus, which makes them a few px taller there. Emits `data-size` as well, for CSS that wants it |
| `prefix` / `suffix` | For static text/elements. Use `startIcon`/`endIcon` for icons |
| `clearable` | Only shows clear button when input has a value |

---

## Data Attributes

- `data-size` on root — "sm", "md", "lg"
- `data-disabled` on root — when disabled
- `data-error` on root — when error state
- `data-valid` on root — when success state
- `data-readonly` on root — when readOnly
- `data-loading` on root — when loading: the field dims, takes no input, and shows a spinner
- `data-reduce-motion` on that spinner — while reduced motion is in force
- `data-default-track` on that spinner's track circle — while the track keeps its default colour (the arc's colour faded); absent once a track colour is passed
- `data-invalid` on the error message
- `data-slot="input"` on the input element
- `data-slot="count"` on the character count
- `data-near-limit` on the character count — once the length reaches 90% of `maxLength`
- `data-at-limit` on the character count — once the length reaches `maxLength`; the default count turns the error colour (`data-[at-limit]:text-cl-error`). A consumer `classes.count` replaces that slot, so add the variant to keep it

DOM nesting: `root > label + description + wrapper(prefix + startIcon + input + endIcon + suffix + clear + loader) + error/success + count`

---

## All Props

<!-- generated from Input.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | — | Label rendered above the input. |
| `description` | `ReactNode` | — | Helper text rendered below the label. |
| `error` | boolean | `false` | Displays the input in an error state. |
| `errorMessage` | `ReactNode` | — | Error message displayed below the input. |
| `success` | boolean | `false` | Green success state for validated fields. |
| `successMessage` | `ReactNode` | — | Success message displayed below the input. |
| `size` | `"sm"` \| `"md"` \| `"lg"` | — | Sets the control's padding and type size together: a 28, 40 and 52px field, 30/42/54 with its border. Also emits data-size on the root for CSS to target; the attribute is a hook beside the sizing, not the sizing itself. |
| `type` | `"text"` \| `"email"` \| `"password"` \| `"search"` \| `"tel"` \| `"url"` \| `"number"` | `"text"` | The native input type, one of the text-entry types. A checkbox, radio, range, file or date input is its own component (Checkbox, RadioButton, Slider, DatePicker). |
| `prefix` | `ReactNode` | — | Inline text or element rendered before the input (e.g. '$', 'https://'). |
| `suffix` | `ReactNode` | — | Inline text or element rendered after the input (e.g. 'USD', '.com'). |
| `startIcon` | `ReactNode` | — | Icon rendered before the input. Becomes a button when onStartIconClick is provided. |
| `endIcon` | `ReactNode` | — | Icon rendered after the input. Becomes a button when onEndIconClick is provided. |
| `onStartIconClick` | `(event: MouseEvent<HTMLButtonElement, MouseEvent>) => void` | — | Makes startIcon a clickable button, called with the native click event. Requires startIconAriaLabel for accessibility. |
| `onEndIconClick` | `(event: MouseEvent<HTMLButtonElement, MouseEvent>) => void` | — | Makes endIcon a clickable button, called with the native click event. Requires endIconAriaLabel for accessibility. |
| `startIconAriaLabel` | string | — | Accessible label for startIcon when it is clickable. Required with onStartIconClick. |
| `endIconAriaLabel` | string | — | Accessible label for endIcon when it is clickable. Required with onEndIconClick. |
| `onValueChange` | `(value: string) => void` | — | Fires with the current string value when the value changes. |
| `clearable` | boolean | `false` | Show a built-in clear button when the input has a value. Escape also clears a non-empty field. |
| `onClear` | `() => void` | — | Called after the field is cleared, by the clear button or by Escape (after onChange fires with an empty value). |
| `showCount` | boolean | `false` | Show character count (requires maxLength to be set). |
| `loading` | boolean | `false` | Shows a loading spinner inside the input. |
| `loader` | `ReactNode` | — | Custom loader element to replace the default spinner. |
| `loaderSize` | number | `16` | Size of the default CircularLoader in pixels. Ignored when a custom loader prop is provided. |
| `fullWidth` | boolean | `false` | Makes the input span the full width of its container. |
| `className` | string | — | CSS class for the root container element. |
| `classes` | `InputClasses` | — | Slot-based class overrides for internal elements. |
| `unstyled` | boolean | `false` | When true, all default classes are removed so you can style from scratch. |

## Sub-component Props

Generated from the types by `scripts/build-subcomponent-schemas.mjs`.

### InputLabel

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `ReactNode` | The label's content. |
| `required` | `boolean \| undefined` | Marks the field required and draws the required indicator. |
| `htmlFor` | `string \| undefined` | The id of the control this labels. Set automatically when the label is rendered by the field. |
| `className` | `string \| undefined` | Additional classes for the root element. |

---

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

A restyle that drops the box, such as an underline, must also replace the focus ring: pass `focus-within:ring-0` and mark focus on the edge you keep, or the default `focus-within:ring-2` survives the merge and the field focuses as a box.

### How class merging works

1. **Default** — uses `DEFAULT_INPUT_CLASSES` with dark mode, focus ring, rounded corners
2. **Partial override** — your classes compose with that slot's defaults; slots you don't name keep theirs.

**A plain utility of yours wins over every default in its group on that slot, states included.**
`classes={{ control: "bg-green-500" }}` paints green in every state, where a default
`data-[state=checked]:` background would otherwise keep winning. To restyle one state only,
pass that state's own variant (`data-[state=checked]:bg-green-500`). Defaults in other groups stay.

3. **Unstyled** — all slots empty

### Slot → visual mapping

```
root (flex flex-col)
├── label
├── description
├── control (border, focus ring, flex row)
│   ├── prefix
│   ├── startIcon
│   ├── input
│   ├── endIcon
│   ├── suffix
│   ├── clear button
│   └── loader
├── message / message
└── count
```

| "I want to change..." | Slot | Notes |
|------------------------|------|-------|
| Border/focus ring | `control` | Contains all input chrome |
| Input text | `input` | Font, color, placeholder |
| Label style | `label` | Font weight, size, color |
| Error text | `message` | Color, icon |
| The whole field and its labelling | `root` | The outer wrapper; `fullWidth` adds `w-full` here |
| The character counter | `count` | Shown under the field when `showCount` is set |

### Dark mode

Defaults include `dark:` variants for all slots. When overriding, provide both:

```tsx
classes={{ control: "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900" }}
```

---

## Patterns

### Password with toggle

```tsx
const [show, setShow] = useState(false);
<Input
  type={show ? "text" : "password"}
  label="Password"
  endIcon={show ? <EyeOff /> : <Eye />}
  onEndIconClick={() => setShow(!show)}
  endIconAriaLabel={show ? "Hide password" : "Show password"}
/>
```

### With validation

```tsx
<Input
  label="Email"
  error={!isValid}
  errorMessage="Please enter a valid email"
  success={isValid}
  successMessage="Looks good!"
/>
```

---

## Forms

- **Submitted value.** With `name`, it submits the text, from the native input.
- **Reset.** A form reset — a `type="reset"` button or `form.reset()` — restores an uncontrolled input to `defaultValue` (or empty), and the submitted value with it. Like a native input it fires no change callback: `onValueChange` is not called. A controlled Input is left alone: it keeps the `value` you pass and calls nothing, as a controlled React `<input>` does. Reset your own state in the form's `onReset` if you want the field cleared.
- **Required.** An empty `required` Input blocks the form's submit and the browser focuses it. The field shows an error state only when you pass `error` and `errorMessage`.

## Keyboard Interactions

A native `<input>`: the browser owns text entry and selection. With `clearable`, the component adds its own clear button and Escape-to-clear.

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus to the field. `disabled` removes it from the tab order; `readOnly` does not. |
| `Escape` | With `clearable` and a non-empty value, clears the field by the same path as the clear button (`onChange` with an empty value, then `onClear`) and stops the event there, so one press does not also close a dialog. Your `onKeyDown` runs first and can opt out with `preventDefault()`. An empty, disabled or read-only field lets Escape through. |

---

## Accessibility

- Native `<input>` element with proper `type`, `id`, `name`
- Label associated via `htmlFor` / `id` pairing
- `aria-invalid` set on error
- `aria-describedby` links error, success, description, and count
- `aria-required` set when required
- Icon buttons get `aria-label` via `startIconAriaLabel` / `endIconAriaLabel`
- The visible character count is not a live region (it is already in `aria-describedby`, and announcing every keystroke was noise); a visually hidden `role="status"` beside it stays empty until the length reaches `maxLength`, then announces the count (`N/N`) once

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| No focus ring | Overrode `control` without focus classes | Include `focus-within:ring-2` in your override |
| Character count not showing | Missing `maxLength` | Set both `showCount` and `maxLength` |
| Icon not clickable | Missing click handler | Pass `onStartIconClick` or `onEndIconClick` |
| Classes don't merge | Your class composes with the slot's defaults; only a utility in the same group replaces a default | Pass the utility that conflicts (a plain one overrides every state too), or use `unstyled` to start from nothing |
| Dark mode wrong | Overrode without dark variants | Add `dark:` classes to your override |

---

## Demo Reference

**File:** `src/pages/demo/InputDemo.tsx`

| Feature | Search for | What you'll find |
|---------|-----------|------------------|
| Minimal | `title="Basic Usage"` | Label + placeholder |
| Icons | `title="Icons"` | Start/end icons |
| Prefix/Suffix | `title="Prefix & Suffix"` | Static addons |
| Clearable | `title="Clearable"` | Clear button |
| Validation | `title="Validation States"` | Error + success |
| Password | `title="Password Toggle"` | Show/hide toggle |
| Custom themes | `title="Custom Themes"` | Full class override |

| File | Contains |
|------|----------|
| `Input.tsx` | Main component with forwardRef, InputLabel export |
| `utils/types.ts` | InputProps, InputClasses, InputSize |
| `utils/constants.ts` | DEFAULT + UNSTYLED classes |
| `index.ts` | Public exports |
