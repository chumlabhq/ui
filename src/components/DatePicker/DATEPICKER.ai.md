# DatePicker

> A full-featured date picker supporting single, range, and multiple date selection with calendar popover, presets, markers, locale support, and keyboard navigation.

**Category:** Form Input
**Keywords:** datepicker, date, calendar, range, date-range, multiple-dates, presets, markers, locale, form, input

---

## Quick Answer

Use `<DatePicker />` for single date selection (default). Use `selectionMode="range"` for date ranges and `selectionMode="multiple"` for selecting several individual dates. Works out-of-the-box with built-in styles and sensible defaults.

---

## Import

```tsx
import { DatePicker } from "@chumlab/ui/date-picker";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";

export default function MyForm() {
  const [date, setDate] = useState<Date | null>(null);

  return (
    <DatePicker
      value={date}
      onValueChange={(d) => setDate(d)}
      label="Select a date"
      placeholder="Pick a date..."
    />
  );
}
```

This renders correctly with no additional props, classes, or setup.

---

## Prop Constraints (critical for correct usage)

These props have dependencies -- using them wrong causes silent bugs:

| Prop | Constraint |
|------|-----------|
| `selectionMode` | Determines `value` and `onValueChange` types. `"single"` = `Date \| null`, `"range"` = `DateRange \| null`, `"multiple"` = `Date[] \| null`. |
| `showPresets` | Only shows presets panel if `true`. Uses built-in presets unless `presets` is provided. |
| `presets` | Must match the mode. Single presets return `Date`, range presets return `DateRange`, multiple return `Date[]`. |
| `markers` | The dot shows when `showMarkerIndicator` is `true` (default). Tooltips require `showMarkerTooltip`. The line of marked days under the grid shows whenever the visible month has one, whatever either of those is set to. |
| `clearable` | Shows the clear button in the trigger when a value is set. Defaults to `true`. |
| `open` + `onOpenChange` | Controlled open state -- both are needed together. |
| `outsideDaysSelectable` | Only works when outside days are shown: `showOutsideDays` defaults to `true` with one month and `false` with `numberOfMonths` above 1. |
| `numberOfMonths` | Months sit side by side from 768px up and stack below it. Beside another month, outside days are hidden unless `showOutsideDays` is passed, and every grid is padded to the tallest month's rows. |
| `minDate` / `maxDate` | Also bound the month and year lists and the arrows, together with `disabledDates.before`, `after`, `disablePast` and `disableFuture`: months with no selectable day are not offered. |
| `dropdownSide` | Set to `"top"` or `"bottom"`. Use `forceDropdownSide` to prevent auto-flipping. |

---

## Data Attributes (for CSS selectors and testing)

### Root element
- `data-disabled` -- when picker is disabled
- `data-error` -- when error state is active
- `data-open` -- when calendar is open
- `data-loading` -- when loading state is active
- `data-valid` -- when success state is active

### Trigger
- `data-disabled`, `data-error`, `data-valid`, `data-open` -- as on the root
- `data-loading` -- while `loading`: the trigger is disabled, dims, and shows a spinner in place of the calendar icon
- `data-placeholder` -- while no date is selected and the trigger shows its placeholder (muted text)
- `data-reduce-motion` -- on that spinner, while reduced motion is in force
- `data-default-track` -- on that spinner's track circle, while it keeps its default colour

### Day cells
- `data-selected` -- selected day (accent fill; a range's start and end too)
- `data-today` -- today's date (underlined by default)
- `data-disabled` -- disabled day (dimmed and struck through, so it reads apart from an outside day)
- `data-outside` -- day outside current month (tertiary text)
- `data-range` -- `"start"`, `"middle"` or `"end"` of a selected range; the middle paints a tinted band with accent text, and while the end is still being chosen the day under the pointer is `"end"` and takes an accent ring
- `data-range-start` -- first day of range (companion of `data-range="start"`)
- `data-range-end` -- last day of range (companion of `data-range="end"`)
- `data-in-range` -- day within selected range (companion of `data-range`)
- `data-highlighted` -- keyboard-focused day
- `data-marked` -- day with a marker
- `data-marker-type` -- marker type string (e.g. `"meeting"`, `"deadline"`)
- `data-marker-list` -- the line under a month's grid listing its marked days; absent when the month has none
- `data-marker-entry` -- one run of marked days inside that line (a day, or a first–last range, with its label)

### Preset buttons
- `data-active` -- the preset matching the current value; it takes the accent fill
- `data-state="active"` -- the same preset, for a selector keyed to `data-state`

### Elsewhere
- `data-side` -- on the calendar's surface, the side it was placed on after any flip
- `data-pointer-opened` -- on the calendar's surface, while an opening made with the pointer has had no key pressed inside it; the focused day shows no ring until a key is pressed
- `data-invalid` -- on the error message

**DOM nesting:** root `<div>` -> trigger `<button>` -> calendar popover `<div>` -> month grid -> day grid `<div role="grid">`

---

## All Props

<!-- generated from DatePicker.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `selectionMode` | `"single"` \| `"range"` \| `"multiple"` | `"single"` | Selection mode: single date, date range, or multiple dates. |
| `value` | `Date \| null \| DateRange \| Date[]` | — | Controlled selected value. Type depends on `selectionMode`: Date \| null (single), DateRange \| null (range), Date[] \| null (multiple). |
| `onValueChange` | `((date: Date \| null, dateValue: DateValue \| null) => void) \| ((range: DateRange \| null, rangeValue: DateRangeValue \| null) => void) \| ((dates: Date[] \| null, dateValues: DateValue[] \| null) => void)` | — | Callback when the selected value changes. Signature depends on `selectionMode`. |
| `onClear` | `() => void` | — | Called when the clear button is clicked. |
| `onMonthChange` | `(month: Date) => void` | — | Called when the displayed month changes. |
| `open` | boolean | — | Controlled open state of the calendar popup. |
| `defaultOpen` | boolean | `false` | Initial open state for uncontrolled usage. |
| `defaultValue` | `Date \| null \| DateRange \| Date[]` | — | Initial selection for uncontrolled usage. Type depends on `selectionMode`: Date \| null (single), DateRange \| null (range), Date[] \| null (multiple). Use `value` instead for controlled usage. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the calendar opens or closes. |
| `minDate` | `Date` | — | Earliest selectable date. |
| `maxDate` | `Date` | — | Latest selectable date. |
| `disabledDates` | `DisabledDateOptions` | — | Configuration for disabling specific dates. |
| `weekStartsOn` | `0` \| `1` \| `2` \| `3` \| `4` \| `5` \| `6` | `0` | First day of the week (0=Sunday, 1=Monday, etc.). |
| `locale` | `Locale` | — | date-fns Locale object for internationalization. |
| `numberOfMonths` | number | `1` | Number of months to display simultaneously. |
| `dateFormat` | string | `"PP"` | Date format string (date-fns format). The default is the locale's medium date: `Jan 12, 2027` in English, `12 janv. 2027` with `fr`. A range joins its dates with an en dash and collapses to one date when both ends are the same day; a half-picked range shows `Jan 9, 2027 – …`; multiple dates show the first and a count, `Jan 12, 2027 +2 more`. |
| `showTodayIndicator` | boolean | `true` | Underlines today's date (2px, in the cell's text colour) and sets `data-today` on its cell, so the mark stays visible when today is also selected, in a range, focused or disabled. Restyle it with a `data-[today]:` variant in `classes.item`. Today's cell carries `aria-current="date"` either way. |
| `showTodayButton` | boolean | `false` | Shows a 'Today' button in the calendar footer. |
| `todayAction` | boolean | `false` | Whether clicking 'Today' selects today's date. |
| `showWeekNumbers` | boolean | `false` | Shows ISO 8601 week numbers in the calendar. With a `weekStartsOn` other than Monday, a row shows the ISO week holding most of its days (the week of its Thursday). |
| `showOutsideDays` | boolean | — | Shows days from adjacent months. Follows `numberOfMonths` when omitted: on with one month, off beside another, so no day appears twice. |
| `outsideDaysSelectable` | boolean | `true` | Whether outside days can be selected. |
| `fixedWeeks` | boolean | `false` | Always shows 6 weeks per month for consistent height. |
| `showPresets` | boolean | `false` | Shows preset date selection buttons. |
| `presets` | `DatePreset[]` | — | Array of date presets. |
| `markers` | `DateMarker[]` | — | Array of date markers to display on the calendar. A month with marked days lists them under its grid as plain text, each day with its label ("24 Release · 30 Freeze"), so a label can be read without hover or long-press. |
| `showMarkerIndicator` | boolean | `true` | Shows dots on marked dates. |
| `showMarkerTooltip` | boolean | `true` | Shows tooltips on marked dates. |
| `id` | string | — | HTML id attribute. |
| `name` | string | — | Form field name. Submits the selection through hidden inputs: a single date as `YYYY-MM-DD`; a range as one ISO 8601 interval, `YYYY-MM-DD/YYYY-MM-DD`, with an unpicked side left empty; multiple dates as one entry per date under this name, in date order. With nothing selected, single and range submit `""` and multiple submits no entry, as a native `<select multiple>` does. Nothing is submitted while disabled. |
| `placeholder` | string | — | Placeholder text for the trigger input. |
| `disabled` | boolean | `false` | Disables the date picker. |
| `error` | boolean | `false` | Displays error state. |
| `errorMessage` | `ReactNode` | — | Error message. |
| `label` | `ReactNode` | — | Label above the trigger. |
| `description` | `ReactNode` | — | Description text. |
| `success` | boolean | `false` | Displays success state. |
| `successMessage` | `ReactNode` | — | Success message. |
| `loading` | boolean | `false` | Shows loading state. |
| `clearable` | boolean | `true` | Shows a clear button. |
| `required` | boolean | `false` | Marks the field as required. |
| `fullWidth` | boolean | `false` | Stretches the date picker to fill its container width. |
| `showCalendarIcon` | boolean | `true` | Shows the calendar icon in the trigger. |
| `calendarIcon` | `ReactNode` | — | Custom calendar icon. |
| `clearIcon` | `ReactNode` | — | Custom clear icon. |
| `prevMonthIcon` | `ReactNode` | — | Custom previous month icon. |
| `nextMonthIcon` | `ReactNode` | — | Custom next month icon. |
| `prevYearIcon` | `ReactNode` | — | Custom previous year icon. |
| `nextYearIcon` | `ReactNode` | — | Custom next year icon. |
| `todayIcon` | `ReactNode` | — | Custom today button icon. |
| `monthDropdownSelectedIcon` | `ReactNode` | — | Icon for selected month in dropdown. |
| `yearDropdownSelectedIcon` | `ReactNode` | — | Icon for selected year in dropdown. |
| `classes` | `DatePickerClasses` | — | CSS class overrides for date picker sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |
| `portalContainer` | `HTMLElement \| null` | — | Portal container for the calendar popup. |
| `lockScroll` | boolean | `false` | Locks body scroll when the calendar is open. |
| `dropdownZIndex` | number | `50` | Z-index of the calendar popup. |
| `dropdownSide` | `"top"` \| `"bottom"` | `"bottom"` | Vertical placement of the calendar popup. |
| `forceDropdownSide` | boolean | `false` | Locks the calendar to the specified dropdownSide without auto-flipping. |
| `dropdownOffset` | number | `4` | Gap in pixels between trigger and calendar popup. |
| `keepMounted` | boolean | `false` | Keep the calendar DOM mounted when closed. |
| `reduceMotion` | boolean \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects OS setting. |

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### How class merging works

The component has three styling modes:

1. **Default** (`unstyled=false`, no `classes`): Uses `DEFAULT_DATEPICKER_CLASSES` -- fully styled with dark mode support.
2. **Partial override** (`unstyled=false`, partial `classes`) — your classes compose with that slot's defaults; slots you don't name keep theirs.

**A plain utility of yours wins over every default in its group on that slot, states included.**
`classes={{ control: "bg-green-500" }}` paints green in every state, where a default
`data-[state=checked]:` background would otherwise keep winning. To restyle one state only,
pass that state's own variant (`data-[state=checked]:bg-green-500`). Defaults in other groups stay.

3. **Unstyled** (`unstyled=true`): All slots start as empty strings. You must provide everything via `classes`.

```tsx
// Adds to the trigger's default classes; a conflicting utility replaces its default:
<DatePicker classes={{ trigger: "my-custom-trigger" }} />

// The other slots (content, item, etc.) still use their defaults.
```

```tsx
// `item` is the day cell. Its defaults paint each state with a variant:
//   data-[selected]       accent fill, on-accent text (a range's ends are selected too)
//   data-[range=middle]   accent text
//   data-[outside]        tertiary text (the adjacent month)
//   data-[today]          a 2px underline in the cell's text colour
//   data-[disabled]       50% opacity
//   :focus                the focus ring
// Your classes compose with these, so restyle one state with its own variant:
<DatePicker
  classes={{
    item: "data-[today]:decoration-cl-accent data-[selected]:bg-emerald-600",
  }}
/>
```

### Slot overview

| "I want to change..." | Slot to use | Notes |
|------------------------|-------------|-------|
| Trigger button appearance | `trigger` | The clickable input area |
| Trigger text | `input` | Text display inside trigger |
| Calendar/clear icons | `icon`, `clearTrigger` | Icons inside trigger |
| Label, description, error text | `label`, `description`, `message`, `message` | Form field elements |
| Calendar popover | `content` | Outer container of calendar |
| Month/year navigation | `header`, `row`, `navTrigger` | Calendar header area |
| Month/year dropdowns | `monthSelect`, `yearSelect`, `subContent`, `subItem` | Month/year selectors — the selected option carries `data-selected` |
| Weekday headers | `listHeader`, `weekday` | Day-of-week labels |
| Day cells | `item` | Individual calendar days |
| Range highlighting | `dayRangeStart`, `dayRangeEnd`, `dayRangeMiddle` | Range mode visual |
| Keyboard focus | — | The focused day carries `data-highlighted` |
| Marked days | `markerIndicator`, `markerList` | The dot, and the line under each month listing its marked days |
| Week numbers | `weekNumber` | Week number column |
| Presets | `presetGroup`, `presetTrigger` | Preset buttons panel |
| Footer / today button | `footer`, `todayTrigger` | Calendar footer |
| Multi-month layout | `listRow`, `list` | Side-by-side months |

### Dark mode

Default classes use Tailwind `dark:` prefix. When overriding, always provide both light and dark variants:

```tsx
<DatePicker classes={{
  trigger: "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100",
  item: "data-selected:bg-indigo-600 data-selected:text-white dark:data-selected:bg-indigo-500",
}} />
```

### Styling via data attributes

```tsx
// Tailwind arbitrary variants on item cells:
<DatePicker classes={{
  item: "[&[data-selected]]:bg-purple-600 [&[data-today]]:ring-purple-500 [&[data-disabled]]:opacity-30",
}} />
```

Or in plain CSS:

```css
[data-selected] { background-color: #7c3aed; color: white; }
[data-today] { box-shadow: inset 0 0 0 2px #8b5cf6; }
[data-marker-type="deadline"] { font-weight: bold; }
```

---

## Patterns

### Range selection

```tsx
const [range, setRange] = useState<DateRange | null>(null);

<DatePicker
  selectionMode="range"
  value={range}
  onValueChange={(r) => setRange(r)}
  placeholder="Start date – End date"
  clearable
/>
```

### Multiple dates

```tsx
const [dates, setDates] = useState<Date[] | null>(null);

<DatePicker
  selectionMode="multiple"
  value={dates}
  onValueChange={(d) => setDates(d)}
  placeholder="Pick multiple dates..."
  clearable
/>
```

### With presets

```tsx
<DatePicker
  selectionMode="range"
  value={range}
  onValueChange={(r) => setRange(r)}
  showPresets
/>
```

### Custom presets

```tsx
const presets = [
  { label: "Today", getValue: () => new Date() },
  { label: "Yesterday", getValue: () => subDays(new Date(), 1) },
  { label: "Start of Month", getValue: () => startOfMonth(new Date()) },
];

<DatePicker presets={presets} showPresets />
```

### With markers

```tsx
const markers = [
  { date: addDays(new Date(), 2), label: "Meeting", type: "meeting", color: "#6366f1" },
  { date: addDays(new Date(), 5), label: "Deadline", description: "Project due", color: "#ef4444" },
];

<DatePicker markers={markers} showMarkerIndicator showMarkerTooltip />
```

### Controlled open state

```tsx
const [open, setOpen] = useState(false);

<DatePicker open={open} onOpenChange={setOpen} />
```

### Disabled dates

```tsx
<DatePicker
  disabledDates={{
    disablePast: true,
    daysOfWeek: [0, 6], // disable weekends
    dates: [specificDate],
    custom: (date) => date.getDate() === 13,
  }}
/>
```

### Locale support

```tsx
import { fr } from "date-fns/locale";

<DatePicker locale={fr} weekStartsOn={1} dateFormat="d MMMM yyyy" />
```

### Multiple months

```tsx
<DatePicker selectionMode="range" numberOfMonths={2} />
```

### Form field with validation

```tsx
<DatePicker
  label="Start date"
  description="When should the project begin?"
  required
  error={!date}
  errorMessage="Please select a date"
/>
```

---

## Forms

- **Submitted value.** With `name`, it submits the formats in the `name` row above: `YYYY-MM-DD` for a single date, one `YYYY-MM-DD/YYYY-MM-DD` interval for a range, one entry per date (sorted) for multiple dates, and, with nothing picked, an empty string for a single date or a range and no entry at all for multiple dates, as a native `<select multiple>` does.
- **Reset.** A form reset — a `type="reset"` button or `form.reset()` — restores an uncontrolled selection to `defaultValue` (or no date), and the submitted value with it. Like a native input it fires no change callback: `onValueChange` is not called. A controlled DatePicker is left alone: it keeps the `value` you pass and calls nothing, as a controlled React `<input>` does. Reset your own state in the form's `onReset` if you want the field cleared.
- **Required.** An empty `required` DatePicker blocks the form's submit, and the browser's validation moves focus to the trigger. Multiple-date mode needs at least one date. The field shows an error state only when you pass `error` and `errorMessage`.
- **Disabled.** A disabled DatePicker submits nothing.

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Enter`, `Space` | Opens the calendar from the trigger, and selects the focused day. |
| `ArrowLeft`, `ArrowRight` | Moves a day. `ArrowUp`/`ArrowDown` move a week. Disabled days are stepped over rather than focused. |
| `Home`, `End` | Jumps to the start or end of the week, honouring `weekStartsOn`. |
| `PageUp`, `PageDown` | Changes month. With `Shift`, changes year. |
| `Escape` | Closes the calendar and returns focus to the trigger. Always: there is no prop to turn it off, because the APG date picker dialog pattern requires Escape to close the calendar. |
| `Tab` | Cycles within the panel, which is `role="dialog" aria-modal="true"` and traps focus in both directions. |

---

## Ref API

The ref lands on the trigger, the `<button role="combobox">` a keyboard user tabs to, so `ref.current.focus()` focuses the field — which is what a form library calls on the first invalid field.

```tsx
const ref = useRef<HTMLButtonElement>(null);
<DatePicker ref={ref} label="Date" />
// ref.current is the trigger <button>
```

## Accessibility

- **Keyboard:** Arrow keys navigate days, Home/End jump to the bounds of the week (honouring `weekStartsOn`), PageUp/PageDown change months, Shift+PageUp/PageDown change years, Enter/Space selects a day, Escape closes the calendar. Disabled days are stepped over rather than focused. The month and year menus are listboxes: arrows, Home/End, Enter to choose, Escape to close.
- **Naming:** the trigger is named by `label`, and falls back to the element showing the
  selected date or placeholder — `combobox` is not a name-from-content role. The clear
  control is a real `<button>` beside the trigger, not a `role="button"` span inside it.
- **ARIA:** Trigger has `aria-expanded` + `aria-haspopup`, calendar grid uses `role="grid"`, day cells use `role="gridcell"` with `aria-selected`/`aria-disabled`/`aria-current="date"`
- **Focus management:** Focus moves to the selected day (or today) when the reader opens the calendar — or, when that day is disabled or not in view, to the nearest enabled day in view — follows the roving tabindex as you navigate, and returns to the trigger on close without scrolling the page. Clearing with the clear button returns focus to the trigger. The panel is `role="dialog"`, `aria-modal="true"` once it holds the focus, and traps Tab in both directions. A calendar open at mount (`defaultOpen`, or `open` already true) takes no focus and does not scroll the page, like a native `<select>`; focus moves in the next time the reader opens it, or at once on ArrowDown from the trigger.
- **Marked days:** each month with marked days lists them under its grid as plain text, day then label (`24 Release · 30 Freeze`), so a label is readable without hover or long-press and no focus stop is added. Each entry is `dir="auto"`, so a label in another script keeps its digits in order in either page direction. Consecutive days with the same label and colour are one entry (`17–19 Vacation`), and each entry carries `data-marker-entry` and is an inline block, so the line wraps between entries rather than inside one.
- **Reduced motion:** `reduceMotion` defaults to `"auto"`, which follows the OS
  `prefers-reduced-motion` setting. `true` always reduces motion. `false` always
  animates — **including for a user who has asked their OS for less motion**, so
  pass it only when you know more than the OS setting does. The value governs the
  decorative classes as well as the animation timings.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Wrong `onValueChange` type | Selection mode mismatch | Ensure `value` and `onValueChange` types match the `selectionMode` |
| Presets not showing | `showPresets` not set | Add `showPresets` to the component |
| Outside days not clickable | `outsideDaysSelectable` set to `false` | Set `outsideDaysSelectable={true}` |
| Calendar flips position unexpectedly | Auto-flip behavior | Set `forceDropdownSide={true}` |
| Markers not visible | `showMarkerIndicator` is `false` | Set `showMarkerIndicator={true}` (it defaults to `true`) |
| Clear button missing | `clearable={false}` or no value | Ensure `clearable` is `true` and a value is selected |
| Styles wrong after overriding one slot | Your class composes with the slot's defaults; only a utility in the same group replaces a default | Pass the utility that conflicts (a plain one overrides every state too), or use `unstyled` to start from nothing |
| Full control needed | Size/variant defaults still apply | Use `unstyled` for full control |

---

## Demo Reference

**File:** `src/pages/demo/DatePickerDemo.tsx`

To find a specific demo implementation, search for these `title=` strings in the demo file:

| Feature | Search for | What you'll find |
|---------|-----------|------------------|
| Minimal example | `title="Basic Usage"` | Single date, zero config |
| Range selection | `title="Date Range Selection"` | `selectionMode="range"` pattern |
| Multiple dates | `title="Multiple Date Selection"` | `selectionMode="multiple"` pattern |
| Presets | `title="Date Presets"` | Built-in range presets |
| Markers and tooltips | `title="Date Markers"` | `markers`, `showMarkerIndicator`, `showMarkerTooltip` |
| Disabled dates | `title="Disabled Dates"` | `disabledDates` options |
| Multiple months | `title="Multiple Months"` | `numberOfMonths={2}` |
| Week numbers | `title="Week Numbers"` | `showWeekNumbers` |
| Today button | `title="Today Button & Indicator"` | `showTodayButton`, `showTodayIndicator` |
| Week start day | `title="Week Starts On Monday"` | `weekStartsOn={1}` |
| Error state | `title="Error State"` | `message`, `errorMessage` |
| Description text | `title="With Description"` | `description` prop |
| Success state | `title="Success State"` | `message`, `successMessage` |
| Loading state | `title="Loading State"` | `loading` prop |
| Clearable | `title="Clearable (Unified API)"` | `clearable` |
| Disabled | `title="Disabled"` | `disabled` prop |
| Controlled mode | `title="Controlled Mode"` | `value` + `onValueChange` |
| Controlled open | `title="Controlled Open"` | `open` + `onOpenChange` |
| Default open | `title="Default Open"` | `defaultOpen` prop |
| Full width | `title="Full Width"` | `fullWidth` prop |
| Events calendar | `title="Events Calendar (Holidays, Absences, Deadlines)"` | Rich marker examples |
| Custom presets (single) | `title="Custom Presets (Single)"` | Custom single-date presets |
| Custom range presets | `title="Custom Range Presets"` | Custom range presets |
| Locale support | `title="Locale Support"` | `locale`, `weekStartsOn` |
| Custom date format | `title="Custom Date Format"` | `dateFormat` prop |
| Outside days | `title="Outside Days"` | `showOutsideDays`, `outsideDaysSelectable` |
| Fixed weeks | `title="Fixed Weeks"` | `fixedWeeks` prop |
| Disable specific dates | `title="Disable Specific Dates"` | Granular `disabledDates` |
| Event callbacks | `title="Event Callbacks"` | `onValueChange`, `onMonthChange`, `onOpenChange`, `onClear` |
| Classes system | `title="Classes System"` | Per-slot class customization |
| Scroll behavior | `title="Scroll Behavior"` | `lockScroll` prop |
| Dropdown position | `title="Dropdown Position"` | `dropdownSide`, `forceDropdownSide` |
| Custom icons | `title="Custom Icons"` | Icon override props |
| Reduce motion | `title="Reduce Motion"` | `reduceMotion` prop |

**Source files:**

| File | Contains |
|------|----------|
| `DatePicker.tsx` | Main component, DayCell, PresetsPanel, CustomDropdown |
| `useDatePicker.ts` | Core hook: calendar generation, selection logic, keyboard handling |
| `utils/types.ts` | All TypeScript interfaces |
| `constants.ts` | Default and unstyled class maps |
| `utils/index.ts` | Date formatting, parsing, and utility functions |
| `icons.tsx` | Built-in SVG icons |
