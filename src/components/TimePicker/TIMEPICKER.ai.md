# TimePicker

> A time input with dropdown list or analog clock variant, smart parsing, 12/24-hour formats, min/max constraints, clearable, keyboard navigation, and full accessibility.

**Category:** form
**Keywords:** time picker, time input, clock, dropdown, 12h, 24h, AM PM, time selection, clock face, time format

---

## Quick Answer

Use `<TimePicker />` for time selection. Supports dropdown (list) and clock (analog) variants, 12h/24h formats, min/max constraints, smart parsing, clearable, and portal-based positioning. Works out-of-the-box with built-in Tailwind styles.

---

## Import

```tsx
import { TimePicker } from "@chumlab/ui/time-picker";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { TimePicker } from "@chumlab/ui/time-picker";
import { useState } from "react";

export default function Example() {
  const [time, setTime] = useState<string | null>(null);
  return <TimePicker label="Start time" value={time} onValueChange={(t) => setTime(t)} />;
}
```

---

## Prop Constraints (critical for correct usage)

| Prop | Constraint |
|------|-----------|
| `mode` | `"dropdown"` (default) shows a list; `"clock"` shows an analog clock face. |
| `format` | `"24h"` (default) or `"12h"`. Affects display, parsing, and option generation. |
| `minuteStep` | Clamped to 1-60. Invalid values (0, NaN, negatives) are auto-corrected. |
| `minTime` / `maxTime` | Format: `"HH:MM"`. Dims/disables out-of-range options in both variants, and a typed time outside them is not committed: the field shows its error state with `aria-invalid`. |
| `keepMounted` | Only affects dropdown variant. Clock always remounts to reset selection mode. |
| `open` + `onOpenChange` | For controlled open state. Don't mix with `defaultOpen`. |
| `value` + `onValueChange` | For controlled mode. Don't mix with `defaultValue`. |
| `forceDropdownSide` | When true, locks to `dropdownSide` without auto-flipping. |
| `lockScroll` | Prevents body scroll when dropdown/clock is open. |
| `fullWidth` | Applies `width: 100%` to root and trigger, overriding class widths. |

---

## Data Attributes (for CSS selectors and testing)

- `data-disabled` — on root and trigger when `disabled`
- `data-error` — on root and trigger when `error`, or when the typed time is outside `minTime`/`maxTime`, or when typed text that is not a time was reverted
- `data-valid` — on root and trigger when `success` and not `error`
- `data-open` — on root and trigger when dropdown/clock is open
- `data-loading` — on root, and on the control holding the trigger, when `loading`; the control dims and takes no pointer input
- `data-selected` — on selected option
- `data-highlighted` — on keyboard-focused option
- `data-position` — on dropdown portal (`"top"` or `"bottom"`)
- `data-side` — on the dropdown's surface, the side it was placed on after any flip
- `data-active` — on active clock display button and period button; `data-state="active"` on the same buttons
- `data-inner` — on a clock number in the inner (13–24) ring of the 24-hour face
- `data-sheet` — on the clock's surface while it opens as a centred sheet instead of anchored to the trigger (see Accessibility)
- `data-loading-indicator` — on the spinner shown in place of the trigger's end icon while `loading`
- `data-invalid` on the error message, `data-valid` on the success message

DOM nesting: `root > label + description + wrapper(trigger(input + clear + chevron) + portal(dropdown|clock)) + error/success`

---

## All Props

<!-- generated from TimePicker.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | string \| null | — | Current time value (e.g. '14:30' or '2:30 PM'). |
| `defaultValue` | string \| null | — | Default time value for uncontrolled usage. |
| `onValueChange` | `(time: string \| null, timeValue: TimeValue \| null) => void` | — | Called when the selected time changes. |
| `onBlur` | `(event: FocusEvent<HTMLInputElement, Element>) => void` | — | Fires once focus has left the whole time picker, with the input's native blur event. |
| `format` | `"12h"` \| `"24h"` | `"24h"` | Time display format. |
| `minuteStep` | number | `15` | Minute interval for dropdown options and clock snapping. Clamped to 1-60. |
| `minTime` | string | — | Minimum selectable time (e.g. '09:00'). A typed time before it is not committed, and the field shows its error state with aria-invalid. |
| `maxTime` | string | — | Maximum selectable time (e.g. '17:00'). A typed time after it is not committed, and the field shows its error state with aria-invalid. |
| `name` | string | — | Name for the hidden input for form submission. |
| `placeholder` | string | — | Placeholder text for the input. |
| `disabled` | boolean | `false` | Disables the component. |
| `error` | boolean | `false` | Marks the component as having an error. |
| `errorMessage` | `ReactNode` | — | Error message displayed below the input. |
| `description` | `ReactNode` | — | Helper text displayed below the label. |
| `success` | boolean | — | Success state. |
| `successMessage` | `ReactNode` | — | Success message text. |
| `loading` | boolean | — | Loading state. |
| `label` | `ReactNode` | — | Label displayed above the input. |
| `required` | boolean | `false` | Shows a required indicator on the label. |
| `showEndIcon` | boolean | `true` | Show the chevron/end icon in the trigger. |
| `endIcon` | `ReactNode` | — | Custom end icon element replacing the default chevron. |
| `showSelectedIcon` | boolean | `true` | Show a check icon on the selected option. |
| `selectedIcon` | `ReactNode` | — | Custom selected icon element. |
| `renderOptionContent` | `(time: string, isSelected: boolean) => ReactNode` | — | Custom renderer for dropdown option content. |
| `fullWidth` | boolean | `false` | Expand the picker to fill its parent container. |
| `mode` | `"dropdown"` \| `"clock"` | `"dropdown"` | How a time is picked: a dropdown list or an analog clock face. |
| `clearable` | boolean | `true` | Show a clear button when a value is selected. |
| `onClear` | `() => void` | — | Called when the clear button is clicked. |
| `open` | boolean | — | Controlled open state. |
| `defaultOpen` | boolean | `false` | Default open state (uncontrolled). |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the open state changes. |
| `lockScroll` | boolean | `false` | Lock body scroll when dropdown is open. |
| `dropdownSide` | `"top"` \| `"bottom"` | `"bottom"` | Position of the dropdown relative to the trigger. |
| `forceDropdownSide` | boolean | `false` | When true, locks the dropdown to the specified position without auto-flipping. |
| `dropdownZIndex` | number | `50` | Z-index for the dropdown. |
| `dropdownOffset` | number | `4` | Gap between trigger and dropdown in pixels. |
| `keepMounted` | boolean | `false` | Keep dropdown DOM mounted when closed (dropdown mode only). |
| `portalContainer` | `HTMLElement \| null` | — | Custom container element for the dropdown portal. |
| `classes` | `TimePickerClasses` | — | CSS class overrides for all sub-elements. |
| `unstyled` | boolean | `false` | Omits built-in layout helpers so layout comes entirely from classes. |
| `reduceMotion` | boolean \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS prefers-reduced-motion setting. |
| `onCancel` | `() => void` | — | Called when the clock cancel button is pressed. |
| `onConfirm` | `() => void` | — | Called when the clock confirm button is pressed. |
| `cancelText` | string | `"Cancel"` | Text for the clock cancel button. |
| `confirmText` | string | `"OK"` | Text for the clock OK button. |

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### How class merging works

1. **Default** (no `classes`, no `unstyled`) — uses `DEFAULT_TIMEPICKER_CLASSES`
2. **Partial override** (`classes` without `unstyled`) — your classes compose with that slot's defaults; slots you don't name keep theirs.

**A plain utility of yours wins over every default in its group on that slot, states included.**
`classes={{ control: "bg-green-500" }}` paints green in every state, where a default
`data-[state=checked]:` background would otherwise keep winning. To restyle one state only,
pass that state's own variant (`data-[state=checked]:bg-green-500`). Defaults in other groups stay.

3. **Unstyled** (`unstyled={true}`) — all slots empty, you provide everything

```tsx
// `clockNumber` carries the base AND 2 state variants. Overriding it
// replaces all of them, so write them together:
<TimePicker
  classes={{
    clockNumber:
      "rounded-cl-md px-2 py-1 " +           // base
      "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed " +
      "data-[selected]:bg-cl-accent/15 data-[selected]:text-cl-accent ",
  }}
/>

// Passing only `clockNumber: "data-[disabled]:…"` drops the base and the other
// 1 states.
```

### Key slots

| "I want to change..." | Slot to use |
|------------------------|-------------|
| Root container | `root` |
| Label text | `label` |
| Trigger button area | `trigger` |
| Text input | `input` |
| Chevron icon | `icon` |
| Clear button | `clearTrigger` |
| Dropdown panel | `content` |
| Option list container | `list` |
| Individual option | `item` |
| Selected option highlight | `optionSelected` |
| Focused option highlight | `optionFocused` |
| Check icon in option | `itemIndicator` |
| Error message | `message` |
| Description text | `description` |
| Clock container | `clockContent` |
| Clock face circle | `clockFace` |
| Clock numbers | `clockNumber` |
| Clock hand | `clockHand`, `clockHandLine`, `clockHandDot` |
| AM/PM buttons | `periodTrigger` |
| OK/Cancel buttons | `confirmTrigger`, `cancelTrigger` |

### Dark mode

Defaults use Tailwind `dark:` prefix, activated by `<html class="dark">`. When overriding a slot, always provide both light and dark variants.

### Responsive behavior

Default trigger has `w-56` (224px). Use `fullWidth` prop or override `trigger` class with `w-full` for fluid layouts. Clock face is `w-52 h-52` by default.

---

## Patterns

### Controlled state

```tsx
const [time, setTime] = useState<string | null>(null);
<TimePicker label="Start time" value={time} onValueChange={(t) => setTime(t)} />
```

### 12-hour format with constraints

```tsx
<TimePicker format="12h" minTime="09:00" maxTime="17:00" minuteStep={30} />
```

### Clock variant

```tsx
<TimePicker
  mode="clock"
  format="12h"
  onConfirm={() => console.log("confirmed")}
  onCancel={() => console.log("cancelled")}
/>
```

### Force dropdown position

```tsx
<TimePicker dropdownSide="bottom" forceDropdownSide lockScroll />
```

### Form submission

```tsx
<form onSubmit={handleSubmit}>
  <TimePicker name="meetingTime" label="Meeting Time" required />
  <button type="submit">Submit</button>
</form>
```

---

## Forms

- **Submitted value.** With `name`, it submits one entry, the time as the field holds it (`09:30`, or `2:30 PM` in 12-hour format), or an empty string when there is none.
- **Reset.** A form reset — a `type="reset"` button or `form.reset()` — restores an uncontrolled time to `defaultValue` (or no time), clearing any out-of-range error from a typed time, and the submitted value with it. Like a native input it fires no change callback: `onValueChange` is not called. A controlled TimePicker is left alone: it keeps the `value` you pass and calls nothing, as a controlled React `<input>` does. Reset your own state in the form's `onReset` if you want the field cleared.
- **Required.** An empty `required` TimePicker blocks the form's submit, and the browser's validation moves focus to the time input. The field shows an error state only when you pass `error` and `errorMessage`.
- **Disabled.** A disabled TimePicker submits nothing, as a disabled native control doesn't.

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| Typing | Sets the time: `hh:mm` on a 24-hour picker, `hh:mm am` or `hh:mm pm` on a 12-hour one, committed on `Enter`, `Tab` or leaving the field. Any minute can be typed, not only the `minuteStep` ones the list and the clock offer: the step is the increment offered, not a constraint. A time outside `minTime` and `maxTime` is not committed: the field keeps the text, shows its error state with `aria-invalid`, and `onValueChange` is not called. Typing opens the panel; `Space` is a character, the one between the time and AM/PM. |
| `Backspace` | Deleting the whole value and committing it clears the time. So does the clear button, which `Tab` reaches. |
| `Enter` | In the dropdown list, picks the highlighted time. Otherwise commits what was typed and closes the panel. On the clock's face, moves from hours to minutes, then confirms the time, as OK does (not while it is outside `minTime` and `maxTime`). |
| `Tab` | Commits what was typed. In the dropdown list, and on a closed clock, closes the panel and moves to the next control. On an open clock, moves focus into it, onto the face; inside the clock, `Tab` and `Shift+Tab` move through the hours, minutes, AM/PM, the face, Cancel and OK, and wrap rather than leave it. `Shift+Tab` from the input closes the panel and moves to the previous control. |
| `Escape` | Closes the panel; focus stays in the input. Text typed but not yet committed is dropped and the committed time comes back; an out-of-range or not-a-time message is cleared. Inside the clock, closes it without changing the time and gives focus back to the input. Always: there is no prop to turn it off, because the APG combobox pattern requires Escape to close the popup. |
| `ArrowDown`, `ArrowUp` | Opens the dropdown list and moves through its times. On the clock variant, `ArrowDown` opens the clock and neither key does anything else: there is no list to move through, so nothing is highlighted and `Enter` commits what was typed. |
| `Home`, `End` | Jumps to the first or last time in the dropdown list. In the input on the clock variant they move the caret. On the clock's face, sets the first or last hour (12 and 11 on a 12-hour clock, 00 and 23 on a 24-hour one) or minute (00, and the last `minuteStep` of the hour). |
| `ArrowLeft`, `ArrowRight`, `PageUp`, `PageDown` | Move the caret in the input. On the clock's face, which is a slider `Tab` reaches: `ArrowUp` and `ArrowRight` add an hour or one `minuteStep`, `ArrowDown` and `ArrowLeft` take one away, wrapping round the face; `PageUp` and `PageDown` move two hours or three steps. AM and PM are buttons beside the time. |

---

## Ref API

The ref lands on the trigger, which for TimePicker is the typed text `<input role="combobox">` a keyboard user tabs to, so `ref.current.focus()` focuses the field — which is what a form library calls on the first invalid field.

```tsx
const ref = useRef<HTMLInputElement>(null);
<TimePicker ref={ref} label="Time" />
// ref.current is the trigger <input>
```

## Accessibility

- `role="combobox"` with `aria-expanded`, `aria-haspopup`, `aria-controls`
- `aria-activedescendant` tracks focused option in dropdown
- `aria-autocomplete="list"` for dropdown variant
- `aria-required` when `required` is set
- `aria-invalid` when `error` is set, when a typed time outside `minTime`/`maxTime` is refused, or when typed text that is not a time is reverted (the field then says so: “25:00” is not a time. The time is still 09:07.); `errorMessage` without `error` does not set it
- `aria-describedby` connects description, error, and success messages
- `aria-pressed` on clock AM/PM and hours/minutes toggle buttons
- Clock variant is a `role="dialog"` (not `aria-modal`) that the input points at with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. Opening it leaves focus in the input, so typing still works; `Tab` moves focus into it, where `Tab` wraps, and OK, Cancel and `Escape` give focus back to the input
- Clock face uses `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, labelled "Select hours" or "Select minutes"; it takes keyboard focus, and the arrow keys, `PageUp`, `PageDown`, `Home` and `End` set it
- Keyboard: type the time into the input; in the dropdown list, arrow keys move through the times and Enter picks one; on the clock, `Tab` to the face, set the hour with the arrow keys, `Enter`, set the minutes, `Enter` to confirm; Escape closes the panel
- Typing: the input holds at most 11 characters (the length of `hh:mm AM/PM`). A paste keeps the time the pasted text starts with ("09:30 extra text" pastes as "09:30"), otherwise it drops the characters the field refuses, and is then cut to fit. An AM/PM marker is read in both formats ("4:45 pm" is 16:45 in 24h, "12 am" is 00:00); a marker that contradicts the hour ("14:30 AM", "0:30 PM") is refused with a message, not guessed at
- Clock placement keeps Cancel and OK reachable: the clock stays anchored to the input only when the room on the roomier side (measured past fixed headers and footers, the root's `scroll-padding`) would cut no more than the panel's bottom padding, never its Cancel/OK row; it then scrolls those few px. Otherwise it opens as a sheet centred in the viewport and capped to it (`data-sheet` on the surface), and re-checks on resize and when its content grows
- `prefers-reduced-motion` support via `reduceMotion` prop
- **Reduced motion:** `reduceMotion` defaults to `"auto"`, which follows the OS
  `prefers-reduced-motion` setting. `true` always reduces motion. `false` always
  animates — **including for a user who has asked their OS for less motion**, so
  pass it only when you know more than the OS setting does. The value governs the
  decorative classes as well as the animation timings.
---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Styles wrong after overriding one class | Your class composes with the slot's defaults; only a utility in the same group replaces a default | Pass the utility that conflicts (a plain one overrides every state too), or use `unstyled` to start from nothing |
| Dropdown opens in wrong direction | Auto-flip based on viewport | Use `forceDropdownSide` to lock position |
| minuteStep ignored | Value out of 1-60 range | Clamped automatically; use valid integer |
| Clock OK disabled | Time outside min/max range | Adjust selection or widen range |
| Value not updating | Using controlled mode without `onValueChange` | Always pair `value` with `onValueChange` |
| Input accepts invalid text | Smart parser tries to match | Validate on form submit; parser handles common formats |
| Dropdown behind other elements | z-index too low | Increase `dropdownZIndex` |
| Clock variant doesn't keep state | Clock remounts on close | Expected behavior; use `onConfirm` to capture value |

---

## Demo Reference

**File:** `src/pages/demo/TimePickerDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Basic 24h | `title="Basic Usage"` |
| 12-hour format | `title="12-Hour Format"` |
| Minute steps | `title="Minute Steps"` |
| Min/max constraints | `title="Min / Max Time"` |
| Clearable | `title="Clearable"` |
| Labels & errors | `title="Label, Required & Error States"` |
| Description | `title="With Description"` |
| Success state | `title="Success State"` |
| Loading | `title="Loading State"` |
| Disabled | `title="Disabled"` |
| Full width | `title="Full Width"` |
| Controlled open | `title="Controlled Open"` |
| Dropdown position | `title="Dropdown Position"` |
| Force position | `title="Dropdown Position"` (forceDropdownSide demos) |
| Clock 24h | `title="Clock Variant (24h)"` |
| Clock 12h | `title="Clock Variant (12h)"` |
| Clock themes | `title="Clock Color Themes"` |
| Scroll lock | `title="Scroll Behavior"` |
| Custom icons | `title="Custom End Icon & No End Icon"` |
| Theme examples | `title="Dropdown Theme Examples"` |
| Custom rendering | `title="Custom Option Rendering"` |
| Smart parsing | `title="Smart Parsing"` |
| Classes system | `title="Classes System"` |
| Reduce motion | `title="Reduce Motion"` |

### Source file index

| File | Contains |
|------|----------|
| `TimePicker.tsx` | Main component, portal positioning, dropdown + clock rendering |
| `ClockFace.tsx` | Analog clock variant with pointer/keyboard interaction |
| `useTimePicker.ts` | Hook for dropdown state, filtering, keyboard navigation |
| `utils.ts` | Time parsing, formatting, option generation utilities |
| `utils/types.ts` | TimePickerProps, TimePickerClasses, TimeValue, ClockFaceProps |
| `utils/constants.ts` | DEFAULT + UNSTYLED class maps |
| `icons.tsx` | ChevronDown, Clock, Check, Clear icons |
| `index.ts` | Public exports |
| `__tests__/` | Unit tests |
