# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html) under the policy
in [VERSIONING.md](VERSIONING.md).

## [0.1.0] — unreleased

The first release. `@chumlab/ui` has never been published to npm, so there is nothing here
to upgrade from and no migration to perform.

Everything below is listed anyway. The package went through a long hardening pass before it
was published, and several defaults moved during it. If you have been building against a
branch or a local link, these are the changes that will reach you.

### Added

- A `Toast` shown with an `id` keeps it: `useToast()`'s methods return it and `onDismiss` reports it, and showing that id again replaces the toast on screen. It was generated regardless. New type `ToastOptions`.
- `--cl-on-warning`, the colour for text and icons on a warning fill: `#050608` in dark,
  `#0f1218` in light, dark in both themes because the warning fill is light in both.
- `useControllableState` (`@chumlab/ui`) returns a third element, `reset()`, which puts an
  uncontrolled value back to its default, does nothing when controlled, and returns whether it
  applied. The exported field hooks return `resetValue` with the same behaviour:
  `useCascadingDropdown` (`@chumlab/ui/cascading-dropdown`), `useMultiSelectDropdown`
  (`@chumlab/ui/multi-select-dropdown` and `@chumlab/ui/multi-select-searchable-dropdown`) and
  `useSearchableDropdown` (`@chumlab/ui/searchable-dropdown`). Both are what a form reset uses.
- 30 components, each with a subpath export (`@chumlab/ui/button`,
  `@chumlab/ui/date-picker`, …) alongside the root barrel. ESM and CJS, with declarations
  for both.
- `styles.css` — precompiled, no Tailwind required — and `tokens.css` for projects that
  would rather generate the utilities themselves. Import one or the other, never both.
- An `unstyled` prop and a `classes` map on every component, with `UNSTYLED_*_CLASSES` and
  `DEFAULT_*_CLASSES` exported from each subpath.
- `reduceMotion`, `keepMounted`, `asChild` and `portalContainer` where each applies.
- `.ai.md` knowledge files and `.schema.json` schemas per component, plus `llms.txt` and
  `llms-full.txt`.
- DatePicker lists the visible month's marked days and their labels under the grid
  ("24 Release · 30 Freeze"), so a marker's label can be read without hover or long-press.
  The line follows the month, is absent for a month with none, adds no focus stop, and each
  entry is `dir="auto"` so its day reads in order in either direction. Styled through
  `classes.markerList`; `[data-marker-list]` selects it.

### Changed

- The error message is now an always-present, empty `role="alert"` node in the same 15 fields, out of flow while empty and given the message's text when there is one, so the error is announced when it appears; it was inserted together with its text. Success message ids are now in the field's `aria-describedby` while a message shows, in all 15 (11 had none), and OtpInput's description has an id that every cell's `aria-describedby` names. `data-invalid` appears on the alert only with text.
- Table's multiple-selection boxes are the library's `Checkbox` (24 px) instead of a native `<input type="checkbox">`: each row's box is a Checkbox root with its `data-checked`, `data-indeterminate` and `data-state` attributes, wrapping a visually hidden native input, and it paints the theme's accent instead of the operating system's. `checkboxColor` now sets `--cl-accent` and `--cl-border-input-focus` on the box instead of `accent-color`, and `classes.control` styles the box. A row's box mounts no message regions. A `renderCheckboxIcon` table keeps its visually hidden native input under your icon.
- Button no longer writes `as` to the DOM: `as="button"` rendered an `as="button"` attribute.
- Documented defaults corrected to what the components do: Tooltip `zIndex` is 11000 (documented 9999), TimePicker `reduceMotion` is `"auto"` (documented `false`), and Button `loaderSize` follows `size` (12 at `sm`, 16 at `md`, 20 at `lg`; documented as a fixed 16).
- Input's `type` accepts the text-entry types only: `"text"` (the default), `"email"`, `"password"`, `"search"`, `"tel"`, `"url"` and `"number"`. It took any native type, and `type="checkbox"`, `"radio"`, `"range"` or `"file"` drew a native control inside a text field's frame; use Checkbox, RadioButton, Slider, DatePicker or TimePicker. New type `InputType`.
- InternationalPhoneInput's `data-slot="error"` element is present only while an error shows. Its country picker mounts no message regions of its own, so each phone field has one alert and one success region: it had two of each.
- Accordion's `defaultExpandAll` now expands every item on mount in `selectionMode="multiple"`; it expanded none. In single mode it still expands nothing.
- Breadcrumb's and Pagination's `keepMounted` now keep the closed menu in the DOM, hidden, with `data-state="closed"`; the menu was unmounted while closed whatever the prop said. Both menus now carry `data-state`.
- Table's `onSelectedRowIdsChange` reports data row ids only under `groupBy`; selecting through a group's box also reported the group row's own id.
- Table's `copyOnClick` fallback (no Clipboard API) removes its temporary textarea even when copying throws, and reports `execCommand`'s refusal as a failed copy: a throw left the textarea in the page, and a refusal counted as a copy.
- CascadingDropdown's submenu opens below the row that opened it, on the row's inline-start edge, when neither side has room; on a narrow screen the edge clamp pulled it back over its own menu.
- InternationalPhoneInput's phone field ends a placeholder too long for it with an ellipsis instead of cutting the last letter.
- ToastProvider's stack no longer animates a toast's arrival and departure under `prefers-reduced-motion` or `unstyled`, and Toast's close button drops its colour transition under `prefers-reduced-motion`; both moved regardless.
- Documentation corrected: Accordion `lazyLoad`, Table `manualPagination` and Table `filterable` are documented as having no effect, which is what they do; Table `selectAllMode` says what each mode selects; AvatarBadge `size` documents its `"md"` default.
- The success status is now an always-present, empty `role="status"` node in 15 fields: CascadingDropdown, Checkbox, DatePicker, Dropdown, Input, InternationalPhoneInput, MultiSelectDropdown, MultiSelectSearchableDropdown, OtpInput, RadioButton, SearchableDropdown, Slider, Switch, TextArea and TimePicker. It is out of flow while empty and takes the success message's text when there is one, so the message is announced when it appears. A selector for `[role="status"]` now finds the node with no message; `data-valid` and `data-slot` appear on it only with text.
- Switch submits no entry while off, as a native checkbox does; it submitted an empty value (name=). On, it submits its value, or "on".
- DatePicker in multiple mode with no dates submits no entry, as a native multiple control does; it submitted an empty string.
- MultiSelectDropdown and MultiSelectSearchableDropdown submit one entry per selected value, as a native
  <select multiple> does; they submitted one comma-joined entry, which split any value containing a comma.
  Read them with FormData.getAll(name).
- DrawerHeader requires children, matching ModalHeader; a title attribute with no children
  rendered an empty header.
- A disabled field no longer submits its value, as a disabled native control doesn't.
  Dropdown, SearchableDropdown, MultiSelectDropdown, MultiSelectSearchableDropdown,
  CascadingDropdown, TimePicker, Slider and InternationalPhoneInput did; a server reading the
  form now receives no entry for them, as it already did for DatePicker, Switch, OtpInput,
  RadioGroup, Checkbox, Input and TextArea.
- Modal takes its documented width (w-full max-w-lg, with the positioner's gutters) instead of
  shrinking to its content; a short Modal is wider than before, and its shadow is no longer
  clipped.
- **`Pagination` keeps prev, its pages and next on one row by showing fewer pages.** The page
  list no longer wraps. `siblingCount` is now the most sibling pages shown: when the row would
  overflow the space its host gives it (measured on the component and its host, not the
  window), siblings step down to 0, leaving the first, current and last pages with ellipses;
  then the list's gap and the ellipsis padding tighten from 8 px to 4 px; then the page
  buttons' padding from 12 px to 8 px, with a 24 px minimum width; and if that still does not
  fit, the page list scrolls inside the row while prev and next stay on it, with the current
  page scrolled into view. The `<nav>` no longer grows past its host. The server and first
  render show the full set; the step-down runs after mount.
- **`CascadingDropdown`: `submenuSide` takes `"start"` or `"end"`, not `"left"` or `"right"`.**
  `"end"` (the default) opens a submenu toward the end of the line: the right in a
  left-to-right page, the left in a right-to-left one, read from the closest `dir` attribute
  when the submenu opens. `submenuSide="right"` becomes `"end"` and `"left"` becomes
  `"start"`. RTL is still unsupported in 0.1.0; the values are logical so that supporting it
  later needs no second rename.
- **`Pagination`: the rows-per-page select is named by its visible text.** Its only name was
  the number it showed ("10"), so a screen reader announced "10, button" with nothing to say
  what it changes. The trigger is a `combobox` now, labelled by `rowsPerPagePrefix` and
  `rowsPerPageSuffix` ("Show rows"), with the number as its value; with both empty it is named
  "Rows per page". A test that found it as `getByRole("button", { name: "10" })` finds it as
  `getByRole("combobox", { name: "Show rows" })`.
- **`classes` now composes with a component's own defaults instead of replacing them.**
  Passing `classes={{ trigger: "px-6" }}` used to discard everything the library had put on
  that slot — including `cursor-pointer` and the focus ring, so any overridden interactive
  slot silently lost its visible focus indicator and with it WCAG 2.4.7. The library's
  classes are applied first and yours last, so a conflicting value of yours still wins
  through tailwind-merge: `classes={{ trigger: "cursor-default" }}` genuinely computes
  `cursor-default`, and `focus-visible:ring-4` genuinely replaces the library's `ring-2`.
  This matches how `className` has always behaved, and it applied at 386 sites across all
  30 components, so **any override you already have may now render additional classes it
  did not before** — most visibly a cursor, a focus ring and a transition.

  To get the old behaviour — no library styling on a slot at all — use `unstyled`, which
  strips the decorative defaults and keeps the structural ones, then add your own:

  ```tsx
  <Accordion selectionMode="single" unstyled classes={{ trigger: "px-6 py-3 my-own-styles" }}>{items}</Accordion>
  ```

  Nothing about `unstyled` changed.

- `InternationalPhoneInput` carries its 193 countries as a packed string unpacked at module
  load rather than as an array of object literals — 2.16 KB less gzipped, with the same data:
  the decoded array is identical row for row. `DEFAULT_COUNTRIES` is unchanged as an export
  and as a value.

- **`TimePicker`'s clock face, `DatePicker`'s presets and its marker tooltip load on demand.**
  Each is behind a prop that is off by default, and each is now a separate chunk fetched when
  that prop is set — so a consumer of the time dropdown no longer pays for the analog clock.
  TimePicker's exclusive cost falls from 10.50 KB to 7.93 and DatePicker's from 12.59 to
  12.03 — TimePicker is under its ceiling, DatePicker is 0.03 KB over it. The subtree is absent from the server HTML and
  from the first client render, exactly like a portal, and arrives on a later render; if you
  render `mode="clock"` or `showPresets` you may see one frame without it.

- **`dark:` variants are down to six**, from 361 before the retirement began and 76 at the
  start of this pass. Interface text moved onto two new tokens (`--cl-text-chrome`,
  `--cl-text-chrome-quiet`), the accent tints onto `--cl-accent-bg`, input surfaces onto
  `--cl-bg-input` — whose dark value was the page colour and is now the 4% wash its six call
  sites were writing by hand — and menu search bars onto `--cl-bg-recessed`. If you were
  overriding any of these through `classes`, the slot is unchanged; the value it resolves to
  in dark may not be. See `docs/adr/007-dark-variant-endpoint.md` for what got louder or
  quieter, per family, with the measurements.

These are the behavioural changes a consumer would notice. Each was made deliberately;
none is a bug fix that happened to move behaviour.

- **CascadingDropdown's submenu is portalled and anchored, and `classes.subPositioner`
  changed meaning with it.** The submenu was a `position: absolute` child of the menu item
  it opens from, which made it the only floating surface in the package with no viewport
  clamp and no flip: at 1024px it opened 199px past the right edge, and at 320px it painted
  nothing at all. It now renders through the same anchored portal as every other surface.
  `subPositioner` is still the key for that element and still defaults to `z-[9999]`, but it
  is the portal root rather than an absolutely-positioned wrapper, so positioning utilities
  written on it (`left-full`, `top-0`, `absolute`) no longer have any effect — the
  coordinates are inline styles. `submenuSide` picks the preferred side and the side
  actually used is published as `data-side`.
- **Error messages are painted in the error colour.** Every component's `message` class
  carried `text-cl-error text-cl-success` unconditionally, so the merge kept the last one and
  every error message rendered in the success green — in both themes, in fifteen components.
  The colour follows `data-invalid` / `data-valid` now. If you overrode `classes.message`
  with a colour of your own, nothing changes; if you relied on the default, your error text
  changes colour.
- **`--cl-error` and `--cl-success` are a step darker in the light theme** — red-700
  `#b91c1c` and green-700 `#15803d`. The previous values were 4.45:1 and 3.30:1 against
  surfaces this package puts them on, both under WCAG AA for text. Dark is unchanged.
- **Pagination's selected row in the rows-per-page list uses `--cl-accent-bg`**, not an alpha
  of the accent (`bg-cl-accent/15`, with a `dark:` override at `/60` that put accent text on
  a 60% accent wash at 2.2:1). A highlighted selected row keeps its tint and deepens its text
  rather than being repainted with the hover background.
- **Six dangling ARIA references are gone, and two invalid attributes with them.** A custom
  `renderTrigger` on `Dropdown`, `MultiSelectDropdown`, `MultiSelectSearchableDropdown` and
  `SearchableDropdown` left `aria-labelledby` pointing at the value element the library no
  longer renders; it is omitted now, so label your custom trigger with `label` or
  `aria-label`. `Modal` with `showHeader={false}` did the same with its title and
  description, and falls back to `aria-label` from a string `title`. `ButtonGroup` published
  `aria-orientation` on `role="group"`, which does not allow it — the orientation is
  `data-orientation` now. `CascadingDropdown`'s trigger published `aria-required`, which
  `button` does not allow; it is dropped, and `CascadingDropdownTriggerRenderProps` no longer
  carries the field.
- **Design tokens ship in a cascade layer.** `@layer chumlab.tokens` wraps the `--cl-*` block
  in both `styles.css` and `tokens.css`. A consumer's own `:root { --cl-accent: … }` now wins
  whatever order the stylesheets are imported in; before, it won only if the library's
  stylesheet was imported first, and lost silently otherwise. The utilities are deliberately
  NOT layered — they are `.flex:where(.cl-s)`, and a layered rule loses to any unlayered one,
  which would undo the scoping that keeps a consumer's own Tailwind from overriding them.
- **Four components warn when they mount with no accessible name**, joining the six that
  already did: `Drawer` (a dialog composed without a `DrawerHeader`), `RadioGroup` (a
  `radiogroup` takes no name from its radios), `InternationalPhoneInput` (the phone field's
  placeholder is not a name) and `TimePicker` (whose combobox is an `<input>`, which is why
  no axe rule ever faulted it). Development only, as before.
- **Breadcrumb's overflow menu is named.** The `role="menu"` it opens had no accessible name
  at all; it takes the trigger's own `ellipsisAriaLabel`.
- **Drawer no longer names a title that is not there.** The panel's `aria-labelledby` pointed
  at the `DrawerHeader`'s id unconditionally, so a drawer composed without a header claimed a
  name that resolved to nothing. The header registers itself now; a drawer without one is
  unnamed unless you pass `aria-label`.
- **DatePicker's marker tooltip uses the shadow token.** It was
  `boxShadow: "0 4px 12px rgba(0,0,0,0.25)"` inline — the dark theme's shadow painted in
  both, where `--cl-shadow-md` is a tenth of that weight in light.
- **Three raw whites now follow the theme.** `RadioButton`'s checked dot was `white` inline —
  invisible on a light background — and is `--cl-text`. `Table`'s selected checkmark was
  `stroke="white"`, 2.77:1 on the dark theme's accent, and is `--cl-on-accent`. `Avatar`'s
  and `AvatarShimmer`'s `ringColor` defaulted to `"white"`, which drew a halo in dark; the
  default is `var(--cl-bg)`, the page behind the avatars. Two `Table` hover washes that were
  `bg-black/…` with no dark counterpart use `--cl-bg-item-hover`.
- **AvatarBadge follows the theme.** All three variants were Tailwind's red ramp:
  `bg-red-500` under `text-white` is 3.76:1, the outline variant painted `bg-white` — a
  light-theme assumption — and the soft variant's `bg-red-100 text-red-700` stayed light in
  dark. They use `--cl-error`, `--cl-error-bg` and `--cl-on-error` now. The last two are new
  tokens; if you have overridden the `--cl-*` set, define them or the badge falls back to an
  unset colour.
- **Table's column-filter menu is tokenised.** It wrote `text-gray-500`, `text-gray-700` and
  three grey borders — Tailwind's palette in a component with tokens for all of them — which
  measured 4.02:1 and 1.88:1 on the dark panel.
- **Slider's value tooltip and DatePicker's marker tooltip write `--cl-text`,** not
  `text-white`. Their background is the panel token, which is white in the light theme, so
  the label was invisible there.
- **DatePicker's focused trigger draws the same border in both themes.** Dark used a
  different colour from light for the same state, so a trigger that read as focused on one
  theme read as merely hovered on the other.
- **Accordion's `flush` variant uses the same hover surface in both themes,** for the same
  reason.
- **Table's search box is one token on mobile and desktop.** The two breakpoints had
  drifted onto different background tokens, so the control changed colour when the viewport
  crossed `sm`.
- **ArrowUp opens a closed surface on SearchableDropdown, MultiSelectSearchableDropdown and
  TimePicker.** ArrowDown already did; these three ignored ArrowUp entirely. It now opens
  the surface and highlights the last option, matching the other six.
- **Space on the trigger commits the highlighted option.** ARIA treats Space as a selection
  key on a listbox or menu, and several surfaces ignored it. TimePicker opts out
  deliberately, because its trigger is itself a text input where Space has to stay a space.
  A search field inside a surface keeps its own key handling either way — this is the
  trigger only.
- **OtpInput filters typed characters against `pattern` by default.** `pattern` is
  form-validation metadata that browsers do not apply to typing, so a default OtpInput told
  the browser, the soft keyboard and the screen reader that it wanted digits and then
  accepted letters. `validate` is now derived from the same pattern when you do not supply
  one; an explicit `validate` still wins.
- **`reduceMotion={false}` animates even when the OS asks for reduced motion.** The prop
  used to be a floor that `prefers-reduced-motion` could override; it is now an explicit
  instruction in both directions. Omit the prop — the default — to keep following the OS.
- **`overlayOpacity` on `Modal` and `Drawer` is the tint's strength, not the overlay's
  opacity.** It used to be applied as the overlay element's CSS `opacity`, which composites
  the element's backdrop blur back against the unblurred page — at the default 0.32, two
  thirds of the sharp page showed through, and the blur (Modal's default `backdrop-blur-sm`,
  Drawer's `overlayBlur`) read as not working. It is now the alpha of `overlayColor` on the
  overlay's background, and the element stays fully opaque once open. Measured as detail
  remaining behind a default Modal: 1.414 before, 0.082 after, against 2.999 with no overlay.
  The same number gives the same tint over a plain background, so most overlays look
  unchanged; over detailed content the page is now actually blurred. If you read the
  overlay's `style.opacity` to find the prop's value, read its `background-color` alpha
  instead.

- `getDefaultStorageConfig()` (exported from `@chumlab/ui/accordion`) no longer returns a
  `storage` handle. It ran inside a `useMemo`, so reaching for `window.localStorage` there was
  a render-time branch on the environment; the default storage is resolved when a value is
  actually read or written. Passing your own `storage` in a `StorageConfig` is unchanged.

#### API names for 0.1.0

The last pass before publishing made the API consistent with itself: 145 props, 17
`classes` slots and 10 ref targets were renamed or moved to twelve conventions, written down
in `docs/adr/008-api-conventions.md`. Nothing was published under the old names, so there are
no aliases and no deprecation warnings: each old name below is simply gone, and
`api-names.contract` fails if one comes back. If you built against a branch, rename as the
tables say.

- **Callbacks that answer a native event now pass it.** `onFocus` and `onBlur` on the five
  dropdowns, and `onBlur` on `TimePicker`, receive the `FocusEvent`; `onStartIconClick` and
  `onEndIconClick` on `Input` and `TextArea` receive the `MouseEvent`; `Avatar`'s `onLoad`
  and `onError` receive the image's own event. They were called with no argument.
- **`Toast` has one dismiss callback, `onDismiss(id)`.** `onRemove(id)` and `onDismiss()`
  were two names for closing a toast.
- **`Table`'s `onPinnedColumnsChange` receives the whole new `pinnedColumns` array**, with the
  column added or removed; the callback it replaces passed only the column id and left the
  consumer to rebuild it (see the Table rename table below).
- **The loaders' `speed` (seconds) is `animationDuration` (milliseconds).** Defaults convert
  exactly: `CircularLoader` 750, `LinearLoader` 1500, `DotLoader` 1400, `PulseLoader` 1500.
  The CSS custom property is `--loader-duration`, not `--loader-speed`.
- **`keepMounted` takes `boolean | "visited"` on `AccordionContent` (default `"visited"`) and
  `TabPanel` (default `false`):** `true` keeps the content mounted always, `false` unmounts
  it when closed, `"visited"` mounts it on first open and keeps it. Every other
  `keepMounted` stays a boolean.
- **Icon props are camelCase and take a `ReactNode`, rendered as given.** Where the glyph
  itself changes with state, the prop is a render function of that state:
  `renderExpandIcon`, `renderFilterIcon` and `renderCheckboxIcon` on `Table`. `Pagination`'s
  `prevIcon`, `nextIcon` and `dropdownIcon`, `Stepper`'s `completedIcon` and `errorIcon` and
  each step's `icon`, `completedIcon` and `errorIcon`, and `Breadcrumb`'s `ellipsisIcon` take
  a `ReactNode` only; none takes a component any more.
- **Refs land on the element a keyboard user operates**, so `ref.current.focus()` focuses the
  field and a form library can focus it on an error. `Dropdown`, `SearchableDropdown`,
  `MultiSelectDropdown`, `MultiSelectSearchableDropdown`, `CascadingDropdown` and
  `DatePicker`: the trigger `<button>` (with `renderTrigger`, the element you attach
  `triggerProps.ref` to). `TimePicker`: its trigger `<input>`. `Slider`: the thumb, the first
  one on a range slider. `ResizablePanel`: the separator. `RadioButton`: its
  `<input type="radio">`. Each ref was the root element before (`RadioButton`'s, the
  `<label>`).
- **`id` and ARIA reach the primary control.** This breaks anything that selects
  `#<id>-trigger`:
  - On the five dropdowns, `id` is the trigger's own id. It used to become
    `` `${id}-trigger` `` on the trigger, and no element carried the id you passed.
  - `DatePicker` puts `id`, `aria-label`, `aria-labelledby` and `aria-describedby` on its
    trigger `<button>`, and `TimePicker` on its `<input>`. Both spread them onto the root
    `<div>`.
  - The five dropdowns take `aria-labelledby` and `aria-describedby` and put them on the
    trigger. A consumer's `aria-labelledby` wins over `label` and `aria-label`, as it does on a
    native control. A consumer's `aria-describedby` is joined with the component's own error
    and description ids, not replaced by them.
  - `Slider`'s `id` names the first thumb, and `<label for>` follows it.
  - `ResizablePanel`'s `id` names the separator; the panel keeps a generated id that the
    separator's `aria-controls` points at.
  - `CascadingDropdown`'s `classes.root` styles the root element, where `className` lands,
    and `classes.control` the box around the trigger. They were swapped. Both default to
    `relative`, so only an override moves.
- **`Toast`'s `dismissOnEscape` is `closeOnEscape`**, the name `Modal` and `Drawer` already
  used. A standalone `Toast` defaults to `false`; `ToastProvider` defaults to `true` and sets it
  on the newest toast only.
- **`renderTrigger` takes `(triggerProps, state)`** on `Dropdown`, `SearchableDropdown`,
  `MultiSelectDropdown`, `MultiSelectSearchableDropdown` and `CascadingDropdown`.
  `triggerProps` is exactly what the default trigger puts on its element: spread it onto
  yours. The state you draw from (`isOpen`, the selection, `placeholder`) arrives as the
  second argument. It used to sit inside the first, where spreading it put stray attributes
  on the DOM.
- **`TimePicker` is `clearable` by default**, matching `DatePicker`. Pass `clearable={false}`
  for the old behaviour.
- **`Modal`, `Drawer`: `className` and `style` land on the root** (the outer fixed layer,
  with `classes.root`); style the dialog surface with `classes.content`. `className` used to
  style the dialog, and `style` was dropped (`Modal`) or replaced by the layer's z-index
  (`Drawer`). `id` and `aria-*` land on the `role="dialog"` element.
- **`Checkbox`, `Input`, `TextArea`: `style` lands on the root, with `className`.** It went to
  the native field (`TextArea` dropped it). On `Checkbox` it replaced the hidden input's own
  positioning, so passing `style` uncovered the native box.
- **`AccordionContent`: `className` lands on the region**, the element that animates, not
  the wrapper inside it. Put padding in `classes.content` or `classes.body`: padding on the
  animated element makes it stick and then snap. Your `style` now merges with the panel's own
  instead of replacing its animation.
- **`Tooltip`: `style` lands on the trigger wrapper, with `className`.** It was dropped.
- **`Tooltip`: `id`, `aria-label`, `aria-labelledby` and `aria-describedby` land on the child
  it wraps** when that child takes focus (a button, a link, a component that renders one), and
  so does the tooltip's own `aria-describedby`. They sat on the wrapper `<span>`, which has no
  role, so the focused button was announced with no description. Each joins the child's own:
  your `id` and labels win where you pass them, and descriptions are listed child's first, then
  yours, then the tooltip's. A tooltip around plain text keeps them on its wrapper, which is
  then the element that takes focus. `asChild` joins the child's `aria-describedby` instead of
  replacing it.
- **`AccordionItem`: `id`, `aria-label` and `aria-labelledby` land on its trigger**, as
  `aria-describedby` already did. They sat on the item's `<div>`, which has no role. Your `id`
  becomes the trigger's id, and the panel's `aria-labelledby` follows it.

##### Accordion

| Old | New | Note |
|---|---|---|
| `onExpandedChange` | `onValueChange` | `onValueChange(value)`, value first; AccordionItem keeps its own `onExpandedChange(expanded)` |
| `AccordionExpandEvent` | — | type removed; `onValueChange` reports the same change |
| `type` | `selectionMode` |  |
| `AccordionType` | `AccordionSelectionMode` | type |
| `data-type` | `data-selection-mode` | data attribute |

##### AccordionContent

| Old | New | Note |
|---|---|---|
| `forceMount` | `keepMounted` | `keepMounted: boolean \| "visited"`, default `"visited"` |
| `unmountOnClose` | `keepMounted` | `unmountOnClose` ≡ `keepMounted={false}` |

##### AccordionTrigger

| Old | New | Note |
|---|---|---|
| `iconPosition="left" \| "right"` | `iconPosition="start" \| "end" \| "none"` | values |

##### AvatarGroup

| Old | New | Note |
|---|---|---|
| `variant` | `layout` |  |
| `GroupVariant` | `AvatarGroupLayout` | type |
| `max` | `maxVisible` |  |

##### Breadcrumb

| Old | New | Note |
|---|---|---|
| `maxVisibleItems` | `maxVisible` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `tooltipPosition` | `tooltipSide` |  |
| `DropdownPosition` | `DropdownSide` | type |
| `separatorIcon` | `separator` | `separator` takes text or an icon |
| `items[].iconPosition: "left" \| "right"` | `items[].iconPosition: "start" \| "end"` | values |

##### Button

| Old | New | Note |
|---|---|---|
| `loadingText` | `loadingContent` |  |
| `loaderPosition="left" \| "right"` | `loaderPosition="start" \| "end"` | values |

##### CascadingDropdown

| Old | New | Note |
|---|---|---|
| `onLoadChildren` | `loadChildren` |  |
| `onMenuSearch` | `searchMenu` |  |
| `onSubmenuSearch` | `searchSubmenu` |  |
| `noResultsContent` | `emptyContent` |  |
| `searchDebounceMs` | `searchDebounce` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `submenuPosition` | `submenuSide` |  |
| `submenuSide="right"` / `"left"` | `submenuSide="end"` / `"start"` | logical; `"end"` is the default |
| `dropdownGap` | `dropdownOffset` |  |
| `loadingText` | `loadingContent` |  |
| `ClearIcon` | `clearIcon` | a `ReactNode`, rendered as given |
| `SearchIcon` | `searchIcon` | a `ReactNode`, rendered as given |

##### Checkbox

| Old | New | Note |
|---|---|---|
| `onValueChange` | `onCheckedChange` | receives the new `checked` |
| `classes.labelGroup` | `classes.group` | slot |

##### CircularLoader

| Old | New | Note |
|---|---|---|
| `speed` | `animationDuration` | seconds → milliseconds; default 750 |

##### CountryFlagGroup

| Old | New | Note |
|---|---|---|
| `max` | `maxVisible` |  |

##### DatePicker

| Old | New | Note |
|---|---|---|
| `mode` | `selectionMode` |  |
| `DatePickerMode` | `DatePickerSelectionMode` | type |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `classes.navButton` | `classes.navTrigger` | slot |

##### DotLoader

| Old | New | Note |
|---|---|---|
| `dotSize` | `size` |  |
| `speed` | `animationDuration` | seconds → milliseconds; default 1400 |

##### Drawer

| Old | New | Note |
|---|---|---|
| `activeSnapPointIndex` | `snapPointIndex` | pairs with `onSnapPointIndexChange` |
| `duration` | `animationDuration` | milliseconds; Toast's `duration` (display time) is unchanged |
| `direction` | `side` | values unchanged: `left`, `right`, `top`, `bottom`; `data-direction` → `data-side` |
| `DrawerDirection` | `DrawerSide` | type |

##### Dropdown

| Old | New | Note |
|---|---|---|
| `onLoadOptions` | `loadOptions` | a loader returns data, so it takes no `on` |
| `noResultsContent` | `emptyContent` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `loadingText` | `loadingContent` |  |
| `ClearIcon` | `clearIcon` | a `ReactNode`, rendered as given |
| `ChevronIcon` | `chevronIcon` | a `ReactNode`, rendered as given |
| `CheckIcon` | `selectedIcon` | folded into the existing `selectedIcon` |

##### Input

| Old | New | Note |
|---|---|---|
| `startIconLabel` | `startIconAriaLabel` |  |
| `endIconLabel` | `endIconAriaLabel` |  |

##### InternationalPhoneInput

| Old | New | Note |
|---|---|---|
| `onPasteDetected` | `onPasteDetect` |  |
| `enablePasteDetection` | `pasteDetection` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |

##### LinearLoader

| Old | New | Note |
|---|---|---|
| `speed` | `animationDuration` | seconds → milliseconds; default 1500 |

##### Modal

| Old | New | Note |
|---|---|---|
| `disableAnimation` | `reduceMotion` | folded into the existing `reduceMotion: boolean \| "auto"` |
| `preventOutsideClick` | `closeOnOverlayClick` | inverted; default `true` |

##### MultiSelectDropdown

| Old | New | Note |
|---|---|---|
| `onLoadOptions` | `loadOptions` | a loader returns data, so it takes no `on` |
| `noResultsContent` | `emptyContent` |  |
| `maxDisplayedChips` | `maxVisible` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `loadingText` | `loadingContent` |  |
| `ClearIcon` | `clearIcon` | a `ReactNode`, rendered as given |
| `ChevronIcon` | `chevronIcon` | a `ReactNode`, rendered as given |
| `classes.chipRemove` | `classes.chipRemoveTrigger` | slot |
| `classes.loadingIcon` | `classes.loadingItemControl` | the skeleton row's square, standing in for `itemControl` |

##### MultiSelectSearchableDropdown

| Old | New | Note |
|---|---|---|
| `onLoadInitialOptions` | `loadInitialOptions` |  |
| `onSearch` | `searchOptions` |  |
| `noResultsContent` | `emptyContent` |  |
| `maxDisplayedChips` | `maxVisible` |  |
| `searchDebounceMs` | `searchDebounce` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `loadingText` | `loadingContent` |  |
| `ClearIcon` | `clearIcon` | a `ReactNode`, rendered as given |
| `classes.chipRemove` | `classes.chipRemoveTrigger` | slot |

##### OtpInput

| Old | New | Note |
|---|---|---|
| `groupAriaLabel` | `aria-label` | names the `role="group"`; same default, "One-time password input" |

##### Pagination

| Old | New | Note |
|---|---|---|
| `showLabel` | `rowsPerPagePrefix` | the visible text before the rows-per-page control |
| `rowsPerPageLabel` | `rowsPerPageSuffix` | the visible text after it |
| `dropdownPosition` | `dropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `classes.navButton` | `classes.navTrigger` | slot |

##### PulseLoader

| Old | New | Note |
|---|---|---|
| `speed` | `animationDuration` | seconds → milliseconds; default 1500 |

##### SearchableDropdown

| Old | New | Note |
|---|---|---|
| `onLoadInitialOptions` | `loadInitialOptions` |  |
| `onSearch` | `searchOptions` |  |
| `noResultsContent` | `emptyContent` |  |
| `searchDebounceMs` | `searchDebounce` |  |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `loadingText` | `loadingContent` |  |
| `ClearIcon` | `clearIcon` | a `ReactNode`, rendered as given |
| `SearchIcon` | `searchIcon` | a `ReactNode`, rendered as given |
| `ChevronIcon` | `chevronIcon` | a `ReactNode`, rendered as given |
| `CheckIcon` | `selectedIcon` | folded into the existing `selectedIcon` |

##### Slider

| Old | New | Note |
|---|---|---|
| `transitionDuration` | `animationDuration` |  |
| `classes.valueText` | `classes.value` | slot |
| `classes.marker` | `classes.mark` | slot |

##### Stepper

| Old | New | Note |
|---|---|---|
| `labelPosition="right"` | `labelPosition="end" \| "bottom"` | values |

##### Switch

| Old | New | Note |
|---|---|---|
| `onValueChange` | `onCheckedChange` | receives the new `checked`; `value` stays form data |
| `transitionDuration` | `animationDuration` |  |
| `classes.labelGroup` | `classes.group` | slot |

##### TabPanel

| Old | New | Note |
|---|---|---|
| `tooltipPosition` | `tooltipSide` |  |
| `forceMount` | `keepMounted` | folded into `keepMounted`, which gains `"visited"`; default `false` |
| `iconPosition="left" \| "right"` | `iconPosition="start" \| "end"` | values |

##### Table

| Old | New | Note |
|---|---|---|
| `onSelectionChange` | `onSelectedRowIdsChange` |  |
| `onExpandedChange` | `onExpandedRowIdsChange` | receives the expanded row ids |
| `onPinColumn` | `onPinnedColumnsChange` | receives the whole new `pinnedColumns` array, not one id and a flag |
| `isPopupOpen` | `popupOpen` |  |
| `onCursorPosition` | `onCursorPositionChange` |  |
| `onCursorOverHeader` | `onHeaderHoverChange` |  |
| `isFloatingActionsHovered` | `floatingActionsHovered` |  |
| `enableColumnFilters` | `filterable` |  |
| `enableColumnResizing` | `resizable` |  |
| `enableRowDragDrop` | `reorderable` |  |
| `enableCopyOnClick` | `copyOnClick` |  |
| `enableInfiniteScroll` | `infiniteScroll` |  |
| `density` | `size` | `compact`/`comfortable`/`spacious` → `sm`/`md`/`lg` |
| `data-density` | `data-size` | data attribute |
| `ariaLabel` | `aria-label` | the native attribute, through rest props |
| `shimmerRowCount` | `shimmerCount` |  |
| `SearchIcon` | `searchIcon` | a `ReactNode`, rendered as given |
| `PinIcon` | `pinIcon` | a `ReactNode`, rendered as given |
| `PinnedIcon` | `pinnedIcon` | a `ReactNode`, rendered as given |
| `FilterIcon` | `renderFilterIcon` | `renderFilterIcon({ active, className })` |
| `ExpandIcon` | `renderExpandIcon` | `renderExpandIcon({ expanded, className })` |
| `CheckboxIcon` | `renderCheckboxIcon` | `renderCheckboxIcon({ checked, indeterminate, className })` |
| `DragHandleIcon` | `dragHandleIcon` | a `ReactNode`, rendered as given |
| `expandColumnPosition="left" \| "right"` | `expandColumnPosition="start" \| "end"` | values |
| `dragColumnPosition="left" \| "right"` | `dragColumnPosition="start" \| "end"` | values |
| `searchIconPosition="left" \| "right"` | `searchIconPosition="start" \| "end" \| "none"` | values |
| `size="compact" \| "comfortable" \| "spacious"` | `size="sm" \| "md" \| "lg"` | values |
| `classes.expandButton` | `classes.expandTrigger` | slot |
| `classes.filterButton` | `classes.filterTrigger` | slot |
| `classes.pinButton` | `classes.pinTrigger` | slot |
| `pinnedRightColumns` | `pinnedEndColumns` | the inline end: the right in a left-to-right page, the left in a right-to-left one, as it already painted |
| `classes.pinnedRightRegion` | `classes.pinnedEndRegion` | slot |
| `classes.pinnedRightList` | `classes.pinnedEndList` | slot |

##### TextArea

| Old | New | Note |
|---|---|---|
| `startIconLabel` | `startIconAriaLabel` |  |
| `endIconLabel` | `endIconAriaLabel` |  |

##### TimePicker

| Old | New | Note |
|---|---|---|
| `variant` | `mode` |  |
| `TimePickerVariant` | `TimePickerMode` | type |
| `dropdownPosition` | `dropdownSide` |  |
| `forceDropdownPosition` | `forceDropdownSide` |  |
| `dropdownGap` | `dropdownOffset` |  |
| `okText` | `confirmText` |  |
| `classes.cancelButton` | `classes.cancelTrigger` | slot |
| `classes.confirmButton` | `classes.confirmTrigger` | slot |
| `classes.periodButton` | `classes.periodTrigger` | slot |

##### Toast

| Old | New | Note |
|---|---|---|
| `onRemove` | `onDismiss` | merged with the old `onDismiss()` into one `onDismiss(id)` |
| `type` | `variant` | also in `toast({ variant })` options |
| `ToastType` | `ToastVariant` | type |
| `data-toast-type` | `data-variant` | data attribute |
| `classes.indicator` | `classes.range` | the auto-dismiss progress fill |

##### ToastProvider

| Old | New | Note |
|---|---|---|
| `classes.indicator` | `classes.range` | the auto-dismiss progress fill |

##### Tooltip

| Old | New | Note |
|---|---|---|
| `disableHoverableContent` | `hoverableContent` | inverted; default `true` |

##### Values that named a physical side

The physical values are retired, not aliased: start and end follow the page's direction, so one value is right in a left-to-right and a right-to-left page. Top, bottom and center stay.

- Drawer `side`: `"left"` is now `"start"`, still the default: the left edge in a left-to-right page, the right in a right-to-left one.
- Drawer `side`: `"right"` is now `"end"`.
- ToastProvider `position`: `"top-left"` is now `"top-start"`.
- ToastProvider `position`: `"top-right"` is now `"top-end"`.
- ToastProvider `position`: `"bottom-left"` is now `"bottom-start"`.
- ToastProvider `position`: `"bottom-right"` is now `"bottom-end"`, still the default.
- AvatarBadge `position` and Avatar's `status.position`: `"top-right"` is now `"top-end"`, AvatarBadge's default.
- AvatarBadge `position` and Avatar's `status.position`: `"top-left"` is now `"top-start"`.
- AvatarBadge `position` and Avatar's `status.position`: `"bottom-right"` is now `"bottom-end"`, the status default.
- AvatarBadge `position` and Avatar's `status.position`: `"bottom-left"` is now `"bottom-start"`.
- Button `iconAnimation`: `"slideRight"` is now `"slideEnd"`.
- Button `iconAnimation`: `"slideLeft"` is now `"slideStart"`.
- ResizablePanel `resizeDirection`: `"left"` is now `"start"`.
- ResizablePanel `resizeDirection`: `"right"` is now `"end"`.
- ResizablePanel `resizeDirection` defaults to `"end"`, the edge between the panes in either direction. The old default, `"right"`, put the handle on the panel's outer edge in a right-to-left page, where neither the arrows nor a drag could move it.

### Removed

- `showClearButton` on `DatePicker`. Use `clearable`, which defaults to `true`.
- `separatorIcon` on `Breadcrumb`. `separator` takes text or an icon, rendered as given.
- `CheckIcon` on `Dropdown` and `SearchableDropdown`. Use the existing `selectedIcon`.
- `Accordion`'s root `onExpandedChange(event)` and its `AccordionExpandEvent` type.
  `onValueChange(value)` reports the same change. `AccordionItem`'s own
  `onExpandedChange(expanded)` is unchanged.
- `onRemove` on `Toast`, merged into `onDismiss(id)`.
- `disableAnimation` on `Modal`, folded into `reduceMotion`.
- `forceMount` and `unmountOnClose` on `AccordionContent`, and `forceMount` on `TabPanel`,
  folded into `keepMounted`.
- `groupAriaLabel` on `OtpInput`. Use `aria-label`, which names the group and keeps the same
  default.

- `TabButton`, exported from `@chumlab/ui/tab-panel`. It could not be called: its props
  interface was never exported, and it needs `index`, `isActive`, `isTabbable` and
  `setTabRef` from `TabPanel`'s own roving-focus state plus the context `TabPanel`
  provides. Nobody could construct one, but it autocompleted, and a name you can reach
  and cannot use costs a reader more than it gives. `TabPanel` imports it by path;
  nothing else depended on the export. For custom tab rendering use the `renderTab`
  prop, which hands you the default element already wired.

- `MultiSelectDropdownOption`, exported from `@chumlab/ui/multi-select-dropdown`. Same
  reason: it requires `isSelected`, `isFocused`, `dropdownId`, `index`, `onToggle` and
  `onHover` — all owned by the parent — and `classes: Required<MultiSelectDropdownClasses>`,
  which asks a consumer to supply every slot. Options are passed through the `options`
  prop; rendering one yourself was never the API.

- `SelectedChip`, exported from `@chumlab/ui/multi-select-dropdown`. Needs `onRemove` and
  the same `Required<…>` classes bag. The library's own unit test was importing it through
  the public entry, which is how an unusable name kept looking usable; it imports by path
  now.

- `classes.markerTooltip` on `DatePicker`. The key was threaded through three hops and then
  dropped: `useMarkerTooltip` writes a literal class string and never read it, so a consumer
  setting it saw nothing. The tooltip itself is unchanged. `e2e/waived-keys.spec.ts` asserts
  both halves — the hover opens the tooltip, and the override does not reach it — so wiring
  it up later cannot happen without the key coming back.

- Six sub-components are no longer exported from the package root:
  `DropdownShimmer`, `SearchableDropdownShimmer`, `MultiSelectDropdownShimmer`,
  `TableShimmer`, `OtpInputLabel` and `ClockFace`. Each is rendered by its parent and was
  never usable standalone; a shimmer that is reachable on its own — `AccordionShimmer`,
  `AvatarShimmer`, `CountryFlagShimmer` — is still exported. The corresponding `*Props`
  types remain exported, because they still appear in their parent's public types.

### Fixed

- Slider `onValueCommit` reports the new value on a key, not the previous one, and fires only when the value changed: no call on a key at a bound or a press that moved nothing.
- DatePicker `onMonthChange` fires for keyboard paging and for the month a reopened calendar returns to. `onValueChange` no longer fires for the day already selected. A press on a month or year button keeps focus there, so Escape still closes, and an arrow paging a `defaultOpen` calendar keeps focus on a day.
- InternationalPhoneInput takes `preferredCountries` in the order listed for a pasted number on a shared dial code: `+1` is the US, not Canada, and `+7` Russia with no preference.
- ResizablePanel `onResizeStart` fires on a drag's first movement, a press with none fires neither it nor `onResizeEnd`, and a drag abandoned with Escape ends with `onResizeEnd` and the restored size.
- Pagination `onRowsPerPageChange` stays quiet on the current option, its fit is measured again when a font arrives, and its `<nav>` no longer carries `aria-disabled`.
- TimePicker `onValueChange` stays quiet when the field is left, or the clock confirmed, with the time it had.
- Table: `selectionMode="single"` selects the row pressed (it had no way to select); Enter on a cell does what pressing the row does; `onRowHover` reports leaving once; `onHeaderHoverChange` fires without `onCursorPositionChange`, once per state, from the header rather than the top 60 px; `onColumnOrderChange` and `onGroupByChange` fire with no state yet; `onCellEdit` stays quiet on an unchanged edit.
- Drawer `onTransitionEnd` fires for a `defaultOpen` drawer and under an inline handler, and a sheet drags up to a larger snap point as well as down.
- MultiSelectDropdown and MultiSelectSearchableDropdown no longer nest controls in the trigger: chips sit in a layer beside the `<button role="combobox">`, and each chip's remove control is a `<button>`.
- A list opening under a resting pointer keeps the keyboard's highlight, in every list that highlights on hover. Only real pointer movement takes it.
- Success messages arrive in a `role="status"` node that exists beforehand, in all 15 fields that take one, so the announcement is not left to a status inserted with its text.
- **Pressing outside an open surface hands focus back to its trigger.** Dropdown, MultiSelectDropdown,
  SearchableDropdown, MultiSelectSearchableDropdown, CascadingDropdown, DatePicker, TimePicker,
  InternationalPhoneInput, Breadcrumb's menu, Pagination's rows menu and Table's filter dialog each left
  focus on `<body>`, so the next Tab started from the top of the page. A press on something focusable
  keeps its focus, and a touch is left alone.
- **Tab from a portalled search box moves forward.** SearchableDropdown, MultiSelectSearchableDropdown
  and CascadingDropdown sent it backwards or left it on the trigger, by engine; it now goes on to the
  control after the trigger.
- Pressing an option in MultiSelectDropdown or MultiSelectSearchableDropdown keeps focus in the widget
  while the list stays open. It fell to `<body>`, which ended keyboard use of the open list.
- CascadingDropdown's documented type-ahead exists, at both levels, and Enter or Space on the trigger
  lands on the first item, as ArrowDown does.
- Breadcrumb's collapsed menu follows an item's `href`, which it ignored; its items with one are links.
  The first Enter or Space after opening works, and focus returns to the ellipsis on a selection.
- SearchableDropdown and MultiSelectSearchableDropdown open on a printable key from the closed trigger and
  start the search with it. SearchableDropdown's Backspace and Delete clear from an empty search box, as
  documented.
- Pagination's Previous or Next hands focus to the current page when it disables itself.
- TimePicker's ArrowUp opens the closed list on its last time, as documented.
- Tooltip: with focus inside its bubble, Escape returns focus to the trigger, the pointer leaving no longer
  closes it, and Tab past either end leaves through the trigger.
- Table's filter dialog walks its own controls by Tab in every engine, and closes past either end. It left
  focus on `<body>` while still open.
- Avatar with `onClick` is `role="button"`, in the tab order, and fires on Enter and Space, as documented.
  It was a `div` a keyboard could not reach.
- **Loading is announced.** Input, TextArea, RadioGroup, DatePicker and InternationalPhoneInput rendered
  their `role="status"` spinner inside `aria-hidden`; Checkbox, OtpInput, Slider and TimePicker had no status at
  all and now also set `aria-busy`.
- Slider: a single thumb no longer invents the name "Minimum", which hid a missing label. A labelled range's
  thumbs read "Volume Minimum" and "Volume Maximum", where both read "Volume".
- Table: a row carries `aria-selected` only when the table has selection, the expand toggle reports
  `aria-expanded`, and the expand and drag columns' headers have names.
- Stepper: a labelled step's completed or error status reaches the tree. It was only painted.
- ToastProvider's region is `aria-live` before the first toast, which is what lets that toast be announced.
- DatePicker announces the month it moves to through a status. TabPanel's count and Avatar's root no longer carry `aria-label` on a role-less element.
  Decorative icons in Breadcrumb, CascadingDropdown, Modal, Loader, Table and TimePicker are `aria-hidden`.

- Stepper's connectors run through the indicators' centres at every width. Below 640 px they
  sat off the indicators' centres, by 2 px for numbered, 4 px for icon and 1 px for dot, because the
  offset used the indicator's size from 640 px up. `indicatorSize` still overrides it, now
  at every width.
- Modal warns once in development when it is open with no accessible name: no `title` it renders, no `aria-label` and no `aria-labelledby`. It was silent, while Drawer and every form field warned; a closed Modal does not warn, and a `title` with `showHeader={false}` still names it when it is a string.
- CountryFlagGroup takes `unstyled` and passes it to every flag and every `CountryFlagShimmer` it renders. It was the only top-level component without it, and its loading flags kept `animate-pulse` whatever the group was given. A flag or shimmer is unstyled when either it or its group says so: a flag's own `unstyled` still applies inside a styled group, and `unstyled={false}` on a flag does not restyle it inside an unstyled one.
- Table's pin control for an unpinned column shows while its header cell has focus, and always on a screen without hover. It was revealed only by hover, so a keyboard user focused an invisible button and a touch user could hit it only by luck; on a screen with hover it still appears on hover.
- Toast pauses its countdown while focus is inside it and resumes when focus leaves, as it does for the pointer, and the two combine: the toast resumes only once both have left. The focus pause holds whatever `pauseOnHover` is set to. It went on counting with focus on its close button, gone at 2.82 s against 2.83 s untouched, so a keyboard or screen-reader user could lose it while reading (WCAG 2.2.1).
- Drawer warns about a missing name only once its panel is open, after its DrawerHeader has registered. It warned for every drawer at mount, closed, kept mounted or open, header or not; an open drawer with no DrawerHeader, `aria-label` or `aria-labelledby` still warns.
- InternationalPhoneInput's country list fits a phone screen; a fixed 288 px wide, it ran 16 px past a 280 px viewport.
- SearchableDropdown's list fits a phone screen, and its search input shrinks with it; sized to its content, it ran 7 px past a 280 px viewport in Firefox.
- DatePicker's calendar fits a phone screen: below `sm` its days are 32 px, its week-number column 24 px, and its header and padding tighter. It ran 58 px past a 280 px viewport, and 18 px past a 320 px one with week numbers.
- Drawer's left and right sheets are never wider than the viewport; at the default 300 px they ran 20 px past a 280 px one.
- TimePicker's trigger fits its column: it took its input's full intrinsic width whatever the column, and ran up to 27 px past it in Firefox and 16 px in WebKit, with its list 3 px past the viewport.
- InternationalPhoneInput's number input shrinks with its row at phone widths; it held its intrinsic width and ran past the field's edge, by up to 121 px at 280 px, and the page scrolled sideways.
- MultiSelectSearchableDropdown's search input shrinks with its list; at 280 px it ran 31 px past the list's edge in Firefox and 4 px in WebKit.
- CascadingDropdown's search input shrinks with its menu; at 280 px it ran 3 px past the menu's edge in Firefox.
- CascadingDropdown's clear empties an uncontrolled value as well as reporting `{}`; it reported and left the selection in place. A disabled option opens no submenu, takes no hover highlight and takes no focus on a click.
- MultiSelectDropdown's Clear all empties an uncontrolled selection as well as reporting `[]`; it reported and left every chip and submitted value in place. A disabled option takes no hover highlight.
- MultiSelectSearchableDropdown's Clear all empties an uncontrolled selection as well as reporting `[]`, and a disabled option takes no hover highlight.
- Input's clear button empties the field and calls `onValueChange("")` when `onClear` is passed; `onClear` replaced the clear, so the value stayed. `onClear` is called after it.
- TextArea's clear button empties the field and calls `onValueChange("")` when `onClear` is passed, as Input's now does.
- InternationalPhoneInput's clear button empties the number and reports it when `onClear` is passed, as Input's now does.
- Table reports a search change once: typing and Clear search called `onGlobalFilterChange` twice.
- A disabled Pagination disables Previous and Next with every other button; they stayed in the tab order and Enter or Space changed the page.
- SearchableDropdown gives a disabled option no hover highlight, as Dropdown already did.
- A disabled Slider's thumbs take no focus on a click; they were out of the tab order but still focusable by pointer.
- A disabled ResizablePanel's handle takes no focus on a click, for the same reason.
- A disabled TabPanel, and a disabled tab, can no longer be focused by Tab or by a click; the tabs are disabled buttons.
- DatePicker's active preset takes the accent fill; it set `data-active`, which nothing styled.
- A loading DatePicker disables its trigger and shows a spinner in place of the calendar icon, with `aria-busy`; it looked idle and opened on click.
- A loading InternationalPhoneInput disables its number input, dims the field and shows a spinner, with `aria-busy`; its loading styles sat on a wrapper that never carried the attribute.
- A loading RadioGroup shows a spinner and marks the group `aria-busy`, so loading no longer looks the same as disabled; each radio carries `data-loading`.
- A readonly Input, TextArea, Checkbox or InternationalPhoneInput draws a dashed border; readonly looked the same as editable.
- Slider's dragged thumb grows and takes a larger shadow, and a mark inside the selected range turns its ring accent; both stopped painting in 6dd19258.
- Breadcrumb's current page is set in medium weight and the primary text colour; it looked like every other crumb after 6dd19258 removed `itemActive`.
- CascadingDropdown shows the selected icon on a selected top-level option, as it already did inside a submenu.
- Dropdown, SearchableDropdown, MultiSelectDropdown and MultiSelectSearchableDropdown show their placeholder in tertiary text, so it no longer reads as a chosen value; the two multi-selects now emit `data-placeholder`.
- ResizablePanel's handle paints the accent while it is being dragged.
- DatePicker's showTodayIndicator (on by default) now marks today's date with a 2px underline in the cell's text colour; it only set data-today, which nothing styled. The other day states paint again too: a selected day and a range's start and end take the accent fill, the days between take accent text, and days of the adjacent month take tertiary text. All of them stopped painting in 6dd19258 (2026-09-03), which deleted the per-state `classes` keys and their styles without moving the styles onto the day cell's state attributes.
- The dark theme's `--cl-bg-hover` is a 10% light overlay, `rgba(237, 239, 244, 0.1)`; it was `#0a0d12`,
  which on the dark surfaces left a hovered or highlighted item looking unhovered.
- A form's Reset button no longer leaves a picker holding the old value: clicking Reset blurred the field, and the blur committed its typed text after the reset. Affected: TimePicker; no other field commits typed text on blur.
- In Firefox, a second blocked submit focuses the invalid field again; only the first one did. Affected: Dropdown, SearchableDropdown, MultiSelectDropdown, MultiSelectSearchableDropdown, CascadingDropdown, DatePicker, TimePicker, Switch and OtpInput, the fields that submit through a hidden input.
- Checkbox's box and Switch's track keep their size beside a long, wrapping label; both shrank (Checkbox 20 → 18 px, Switch 36 → 16 px).
- **`defaultOpen` no longer moves focus or scrolls the page on mount.** A popup open at mount
  (`defaultOpen`, or `open` already true) now leaves focus where it was, as a native `<select>`
  or `<dialog open>` does; focus moves into it once the reader opens it. SearchableDropdown and
  MultiSelectSearchableDropdown focused their search field, TimePicker its input,
  CascadingDropdown its menu search, and DatePicker its calendar, scrolling the page by the
  distance to the field (2,791 px on a test page; 15,084 px on its docs page). A DatePicker
  calendar open at mount also no longer claims `aria-modal` until focus moves into it. Modal and
  a modal Drawer are dialogs and still take focus when they mount open, as the APG dialog
  pattern requires, but without scrolling the page behind them.
- **Closing a popup no longer scrolls the page.** Focus returns to the trigger with
  `preventScroll`, so a trigger off screen stays where it is. CascadingDropdown scrolled to its
  trigger on every close (13,210 px on its docs page, losing the click that closed it);
  DatePicker, Modal, Table's filter panel, Pagination's rows-per-page list, Breadcrumb's
  collapsed menu and Toast's focus return did the same.
- **CascadingDropdown's menu fits a phone-width screen.** Below `sm`, `min-w-full` on the fixed
  menu resolved to the viewport's width, so from its 8 px margin it ran 8 px past the right edge
  at 320, 360 and 375 px. The menu now takes its trigger's width, as the other menus do; from
  `sm` up it keeps its 200 px minimum. Its submenu now opens beside its item when there is room,
  rather than over it: the shared positioner clamped a left or right placement by its anchor's
  width, which put a 70 px submenu over a 238 px item at 375 px.
- **OtpInput: clicking a filled cell and typing replaces its digit in WebKit.** The cell
  selects its digit on focus, and WebKit then placed its own click caret after the click,
  collapsing that selection; with one character allowed, the typed digit was refused and focus
  stayed put. Chromium and Firefox kept the selection. A filled cell now keeps it.
- **A form reset restores every field's uncontrolled value.** Dropdown, SearchableDropdown,
  MultiSelectDropdown, MultiSelectSearchableDropdown, CascadingDropdown, DatePicker, TimePicker,
  Switch, Slider, OtpInput, InternationalPhoneInput, Input and TextArea kept the changed value
  on screen and in FormData after a `type="reset"` button or `form.reset()`; Checkbox and
  RadioGroup reset their native input but went on painting the changed state. Each now returns
  to its `defaultValue` (or `defaultChecked`, or empty) and submits it. A controlled field keeps
  the value you pass and calls nothing, as a controlled React `<input>` does.
- **`required` now blocks a form's submit and moves focus to the field.** Dropdown,
  SearchableDropdown, MultiSelectDropdown, MultiSelectSearchableDropdown, CascadingDropdown,
  DatePicker, TimePicker, Switch, OtpInput and RadioGroup drew an asterisk and set
  `aria-required`, and an empty one submitted anyway. The browser's own validation now stops the
  submit and focuses the field's visible control; a multi-value field needs at least one value.
  Submitted values are unchanged, field by field and mode by mode. A Slider always holds a
  value, so `required` never blocks one.
- **Modal content taller than the viewport scrolls.** The positioner carried both `fixed` and
  `relative`; `relative` won, so the positioner grew with its content and nothing scrolled. A
  dialog taller than the window ran off both edges, and its title and its last controls could
  be reached neither by scrolling nor by Tab. It is bounded by the viewport now and scrolls its
  content, as `MODAL.ai.md` documented.
- **Drawer content taller than the viewport scrolls.** The panel is fixed at the viewport's
  height (or `size`) and had no overflow, so anything past its edge — a long `DrawerBody`, its
  footer, its last controls — could not be reached. The panel scrolls now, and `initialFocus`
  or `data-autofocus` on a control below the fold brings it into view.
- **CascadingDropdown's menu fits the viewport and scrolls.** The top-level menu had no height
  cap: a long one ran past the bottom of the window, and its last items — 19 to 24 of 24 in a
  720px window — could not be reached or seen. It is capped to the space on the side it opens
  toward, opening toward the larger one when neither holds it, and the keyboard-focused item is
  scrolled into view. Submenus still open beside their item from a scrolled menu.
- **CascadingDropdown keyboard focus enters and leaves submenus.** ArrowRight, Enter or Space on
  a parent moves focus to the submenu's first enabled item, and ArrowLeft or Escape returns it
  to the parent.
- **TimePicker's clock no longer declares the focused input inert.** It is a non-modal dialog
  tied to the input, which keeps focus.
- **Drawer top and bottom sheets scroll by touch again, and swipe-to-dismiss keeps working.** The
  dismiss drag starts from the handle or the header, and the handle stays in reach while the
  content scrolls.
- **Drawer initial focus is revealed once the panel's content settles.** A control below the fold
  stays in view when a web font or late content changes the layout after the drawer opens.
- **TimePicker's keyboard documentation describes what the keyboard does (documentation).** Every
  time, including ones the clock cannot set, is typed into the input; the clock is a pointer
  affordance and takes no focus.
- **TimePicker typed times respect `minTime` and `maxTime`, in the clock and the list variant.** A
  time outside them is no longer committed: the field keeps the text, shows its error state with
  `aria-invalid`, and `onValueChange` is not called. A time off `minuteStep` is still accepted;
  the step is the increment the list and the clock offer.
- **TimePicker's arrow keys no longer move a hidden highlight in the clock variant.** `ArrowDown`
  opens the clock and neither arrow does anything else, so `Enter` commits what was typed rather
  than a time from a list that was never shown.
- **Table, Modal and Drawer keep the keyboard-focused cell or control in view.** Arrow keys in
  Table's grid, and Tab inside a Modal or a modal Drawer, moved focus without scrolling it into
  view, in every engine: a cell past the edge of a narrow table, or a control below the fold of
  a scrolling dialog body, took focus out of sight.
- **A consumer `id` on `AccordionTrigger` now names its panel.** The id became the trigger's
  id, but the panel's `aria-labelledby` still named the item's generated trigger id, which no
  element carried. The panel follows the trigger's id now, as it already did for an `id`
  passed to `AccordionItem`.
- **`aria-controls` no longer names an element that is not rendered.** `Dropdown`,
  `SearchableDropdown`, `MultiSelectDropdown` and `MultiSelectSearchableDropdown` pointed
  their trigger's `aria-controls` at a listbox that exists only while open, `DatePicker` at
  its calendar, and `AccordionTrigger` at a panel that is not rendered while collapsed. Each
  sets it only while open or expanded now. The `renderTrigger` props of the four dropdowns
  type `aria-controls` as `string | undefined` to match.
- **`Pagination`'s rows-per-page icon rotates while the menu is open**, as the dropdown
  chevrons do. The rotation was written and never reached the icon. A custom `dropdownIcon`
  rotates too: it is wrapped in a span that carries the icon slot's classes, as `Dropdown`
  wraps `chevronIcon`.
- **`Table`'s checkbox, expand and drag header cells no longer take `classes.cell`.** They
  took the body-cell slot beside `classes.headerCell`, so your body-cell classes reached
  those headers. They take `headerCell` only now.
- **`Dropdown`, `SearchableDropdown`, `MultiSelectDropdown`, `MultiSelectSearchableDropdown`,
  `CascadingDropdown` and `DatePicker` announce their `description`.** It was on screen and
  never in the trigger's `aria-describedby`. It joins now, after yours and before the error
  message.
- **`DatePicker`'s `name` submits its value.** It was declared and documented as the form
  field name and submitted nothing. A hidden input now carries the selection: a single date
  as `YYYY-MM-DD`; a range as one ISO 8601 interval, `YYYY-MM-DD/YYYY-MM-DD`, with an
  unpicked side left empty; multiple dates as one entry per date under the same name, in date
  order; `""` when nothing is selected. Nothing is submitted while disabled, as with a native
  field. Form reset is not handled.
- **A consumer's name and description now win over the component's own.**
  - `Modal`'s `title` beat your `aria-labelledby`, and its `description` replaced your
    `aria-describedby`. Your `aria-labelledby` wins now, and your `aria-describedby` comes
    first, joined with the description.
  - `Slider`'s `label` beat your `aria-labelledby`. Yours wins now.
  - `Checkbox`, `Switch` and `RadioGroup` dropped their own description and error from the
    description when you passed `aria-describedby`. Yours comes first now, joined with theirs.
- **A consumer's `id` and ARIA reached no element, or two, on seventeen exports.**
  - `AccordionShimmer`, `AvatarShimmer` and `AvatarGroupShimmer` kept their own status name
    and dropped yours. They spread their attributes now; `aria-label` replaces the default.
  - `ModalHeader`, `ModalBody` and `ModalFooter` took `className` and children alone. They
    spread their attributes now.
  - `InputLabel` and `TextAreaLabel` took `label`, `required`, `htmlFor` and `className`
    alone. They take every `<label>` attribute now.
  - `Toast` dropped `aria-*`; its `id` was a data attribute only. The status root takes all
    four now.
  - `Stepper`'s navigation took `aria-label` alone, and `Table`'s region too; `TabPanel`'s
    tablist took no `aria-describedby` and its root no `id`. They take them now.
  - `AccordionItem`'s `aria-describedby` reaches its trigger, the button a screen reader
    announces.
  - `Modal` dropped your `id`, and `Drawer` replaced it with its own on the outer layer. It
    lands on the dialog now.
  - `Tooltip` dropped `id` and `aria-*`. They land on the element that takes focus (see
    Changed); your `aria-describedby` is joined with the tooltip's own id while it is open.
  - `InternationalPhoneInput` put `aria-label` on its group and its number input, so the name
    was announced twice, and put `aria-labelledby` and `aria-describedby` on the input. The
    group takes all three now. The number input is named by the new `numberAriaLabel`
    (default "Number"), so a screen reader hears the field's name, then "Number". Its own
    error and description stay on the input.
- **A consumer's `id` and ARIA reached the wrong element on ten components.**
  - `RadioButton` rendered your `id` twice, on its `<label>` and its `<input>`, and put
    `aria-*` on the label. They go on the input now.
  - `DatePicker` and `TimePicker` put `aria-label`, `aria-labelledby` and `aria-describedby`
    on a `<div>` with no role, which no screen reader announces. `TimePicker` also put
    `aria-label` on both the `<div>` and its input. They go on the trigger now.
  - `Slider` put its description and error ids on the track's wrapper, so neither was read on
    the thumb. They go on the thumbs now.
  - `ResizablePanel` put `id` and `aria-*` on the panel, not the separator a keyboard user
    focuses.
  - `OtpInput` put `aria-*` on its root `<div>`, beside the `role="group"` that assistive tech
    announces. They go on the group now, and `aria-label` names the group.
  - `Input` and `TextArea` overwrote a consumer's `aria-describedby` with their own ids
    whenever they had any. The two are joined now.
  - The five dropdowns dropped `aria-labelledby` and `aria-describedby` entirely.

- **Three places read refs the way only one React major passes them.** The peer range is
  `^18.0.0 || ^19.0.0`, and React 18 keeps `ref` out of props. On 18, `CascadingDropdown`'s
  submenu anchored to a ref that never arrived, so it opened at 0,0 and never faded in — open
  in the DOM, invisible on screen — and `Tooltip asChild` dropped the ref you put on its
  child. On 19, `Button`, `Accordion` and `Avatar` `asChild` read the child's ref as
  `element.ref`, which still worked but logged a deprecation warning in development. The
  submenu item forwards its ref now, and every cloned child's ref is read by one helper that
  takes it from wherever the running React put it, without touching either warning. The
  consumer matrix opens a submenu and renders `asChild` with a consumer ref on every React
  major it runs; before this fix its React 18 app failed both.
- **Accent text on an accent tint clears AA.** Four sites wrote `--cl-accent` on
  `--cl-accent-bg`: `Pagination`'s selected page and its selected rows-per-page option, the
  chips in `MultiSelectDropdown` and `MultiSelectSearchableDropdown`, and `Table`'s selected
  filter item. Measured as painted in light, the page button was 4.31:1 and the other three
  4.4999:1 — under AA, which does not round. The last three passed every gate because each
  compared a ratio rounded to two decimals, and the selected rows-per-page option was never
  rendered by a fixture at all. The text is `--cl-accent-hover` now: 5.59:1 light / 8.17:1
  dark on the page button, and 5.83:1 / 7.66:1 on the option, the chips and the filter item.
  A highlighted or hovered selected option, and a chip's remove control on hover, deepen
  the tint to `--cl-accent-bg-hover` (5.43:1 / 6.91:1) rather than changing text colour.
- **Five controls had no focus indicator at all** — `outline-none` with nothing in its place:
  `InternationalPhoneInput`'s country trigger, and the search inputs of `CascadingDropdown`,
  `SearchableDropdown`, `MultiSelectSearchableDropdown` and `InternationalPhoneInput`. All
  five carry the library's standard ring now. Found by asserting, rather than counting, that
  every focusable element in every fixture shows one.
- **`Table`'s infinite-scroll labels** were `text-gray-400` and `text-gray-500` — a fixed grey
  that cannot follow the theme, at 2.54:1 in light. They are `--cl-text-tertiary`, carried by
  the `loadingFooter` slot so `unstyled` and `classes` can both reach them, and a fixture
  renders the end-of-list state for the first time.
- **Focus indicators are visible in dark.** The focus ring on `Input`, `TextArea` and
  `InternationalPhoneInput` was softened to 30% in dark and measured 1.60:1 against the
  surface behind it; the focus border was softened to 50% and measured 2.54:1. WCAG SC 1.4.11
  asks for 3:1. Both are solid in both themes now, and the criterion is gated over every
  fixture — it was not among the ten this package measured, which is how this shipped.
- **`Table`'s search placeholder cleared AA in neither theme** — 2.54:1 in light, 3.04:1 in
  dark. The painted-contrast sweep reads an element's `color` and a placeholder is painted by
  `::placeholder`, so nothing could see it. It reads both now.
- **`Table`'s loading shimmer painted nothing.** Its gradient was written on `--fg`, the
  marketing surface's namespace, which the package does not ship: the class reached the
  bundle and no rule for it existed in `styles.css`. It uses the same token the other three
  shimmers do.
- **`MultiSelectSearchableDropdown`'s search bar was invisible in dark**, painting the panel
  colour onto the panel.
- Slider's range, TabPanel's active indicator and TimePicker's clock hand were softened to
  30% of the accent in dark — 1.65:1 against what they sit on, where a meaningful graphical
  object needs 3:1. They are solid in both themes; they are brighter in dark than they were.
- **Server-rendered applications hydrate without a mismatch.** Every portalled surface —
  `Modal`, `Drawer`, `Toast`, and the nine components that portal through the shared menu
  surface — decided where to portal *during render*, behind a `typeof window` branch, so a
  server rendered nothing and the first client render added a subtree the server never sent.
  React reported it as a hydration error (#418) in Next's App Router, Next's Pages Router and
  React Router 7. `Toast` failed on every page that mounted a `ToastProvider`; the rest failed
  as soon as they were open at first paint, or kept mounted while closed. A portal is now
  absent from the server HTML *and* from the first client render, and appears on the render
  after. `Tooltip` had a quieter version of the same thing: the server shipped the tip inline
  and the client silently relocated it — with `portal` set it now renders nothing until the
  portal target exists, so the server HTML and the first client render agree and the tip
  appears afterwards. See `docs/adr/003-ssr-hydration.md`.
- `Table` no longer seeds its viewport width from `window.innerWidth` during render, which
  rendered cards on a server and a table on the client (or the reverse) whenever
  `responsiveBreakpoint` and `renderMobileCard` were set.
- `Accordion` reads its stored expansion after mount rather than in a state initializer, so a
  page with a `storageKey` and a stored value hydrates cleanly. The stored value is still
  restored, one render later, and the write-back waits for the read so the default it is about
  to replace is not written over it.
- Types resolve under `moduleResolution: node16` as well as `bundler`. The published
  declarations imported relative paths without file extensions, which node16 does not
  resolve, and `attw` reported 240 such imports.
- CommonJS consumers get CommonJS declarations. `"type": "module"` made every `.d.ts` an
  ES module while `require` resolved to `.cjs`, so the types described the wrong shape for
  all 32 entrypoints.
- Floating surfaces re-anchor when a web font finishes loading. Position is measured from
  the trigger's box when the surface opens, and a font that lands after that re-lays out the
  page around a trigger whose size has not changed — which a `ResizeObserver` cannot see. On
  a consumer's first paint, every dropdown, menu, calendar and tooltip could sit up to a
  couple of pixels beside its trigger until the next scroll or resize.
- Escape closes a Dropdown from anywhere inside it, not only from the trigger.
- Focus reaches the surface on open, on every open rather than the first.
- `Tooltip` stays open when focus moves from its trigger into its own content, as it already did when a pointer moved onto that content: on Mobile Chrome a tap on the bubble blurred the trigger and closed the tooltip under the finger. Hoverable content takes `tabIndex={-1}` so a press lands focus there; a blur anywhere else still closes it, and `hoverableContent={false}` closes on any blur as before.
- `Drawer`'s swipeable handle no longer adds 20 px of overflow under a full-height child: the panel reserves the handle's row as top padding and the handle sits in it, so an `h-full` child fills the remaining height instead of pushing its last control 20 px past the panel. This holds with `unstyled` too.
- Components follow the page's direction. `Accordion` and `AvatarGroup` defaulted `dir` to `"ltr"` and rendered it, so inside a right-to-left page both laid themselves out left to right; now they render `dir` only when given one, which still wins. Every component that reads direction (Accordion, Stepper, TabPanel and CascadingDropdown's arrow keys and submenu side) reads it the same way, from the nearest `dir`, then the computed direction, then the document's, at the moment it is needed. The scroll lock pads whichever side the page's scrollbar is on rather than always the right. `DEFAULT_DIRECTION` is no longer exported from `@chumlab/ui/accordion`.
- Spacing and alignment are logical, so they mirror in a right-to-left page: text alignment, margins, padding and insets in Accordion, Breadcrumb, CascadingDropdown, DatePicker, Dropdown, Input, Modal, MultiSelectDropdown, MultiSelectSearchableDropdown, Pagination, SearchableDropdown, Stepper, TabPanel, Table, TextArea, TimePicker, Toast and CountryFlag's shimmer. In a left-to-right page nothing moves.
- Floating surfaces open from their trigger's inline-start edge in a right-to-left page. The shared positioner aligned every surface above or below its trigger to the trigger's left edge and pinned a too-wide one to the left margin, whatever the direction; it now reads the trigger's direction and aligns to its right edge in RTL, pushes a surface that would cross the margin back inside it, and keeps a too-wide one against the right margin. This moves SearchableDropdown's list, InternationalPhoneInput's country list, DatePicker's calendar, TimePicker's clock and Breadcrumb's overflow menu; Dropdown, MultiSelectDropdown, MultiSelectSearchableDropdown, CascadingDropdown and Pagination are sized to their trigger and look the same. A surface portalled into a page of the other direction is placed by its trigger's. In a left-to-right page nothing moves.
- Table's column filter and Tooltip's `align` follow the inline direction. The filter panel opened at its trigger's left edge in a right-to-left table and now mirrors its left-to-right placement; it also stayed where it opened when the viewport resized, past the right edge after narrowing a left-to-right page, and now follows its trigger in either direction. `align="start"` and `"end"` meant the physical left and right and now mean the trigger's inline start and end, with `alignOffset` toward the inline end. `side="left"` and `"right"` stay physical. In a left-to-right page nothing moves until a resize, where the filter panel now follows its trigger.
- Arrow keys move to the element they point at in a right-to-left page, in CascadingDropdown, DatePicker's calendar grid and Table's grid. Each mapped ArrowLeft to the previous item whatever the direction, so in a right-to-left page focus went to the visually opposite day or cell, and CascadingDropdown's ArrowRight opened a submenu drawn on the left while ArrowLeft did nothing; the arrow pointing at a submenu now opens it and the opposite arrow closes it, for `submenuSide` `"start"` as well as `"end"`, which also changes a left-to-right page with `submenuSide="start"`, where ArrowRight opened the submenu drawn on the left.
- OtpInput's boxes keep a left-to-right digit row in a right-to-left page, where a code reads left to right too, so ArrowLeft moves to the box on the left. The boxes were laid out right to left while ArrowLeft still moved to the previous box, which sat to the right. The row stays at the start of the line.
- RadioGroup names its radios when no `name` is passed, so the browser groups them: Firefox moved nothing on an arrow key in an unnamed group, even left to right. Its arrow keys now behave the same in every engine: the next or previous enabled radio, selected, wrapping at the ends, with ArrowLeft and ArrowRight mirrored in a right-to-left page. WebKit neither wrapped nor mirrored. The generated name is submitted with a native form; pass `name` if the group is submitted in a form.
- Position math follows the inline direction in a right-to-left page, in Slider, Switch and Table's column resize. Slider placed its thumb, fill and marks from the physical left and read a press from the left, so value 25 sat 75% from the leading edge and a press near the right end read as a low value; its arrows now move the thumb toward themselves, so ArrowLeft increases in a right-to-left page, as native range inputs do in Chromium and Firefox. A checked Switch's thumb travelled right and painted past its track. Table's resize handles sat on each column's inline-start edge and the arrows and a drag changed the width the physical way; they now sit on the inline-end edge, the left, where the arrow and the pointer move the edge they point at.
- Icons that point along the line mirror in a right-to-left page: Pagination's previous and next chevrons, Breadcrumb's default separators, the chevron on a CascadingDropdown item with a submenu, DatePicker's month and year arrows and Table's expand icon all pointed the left-to-right way. CascadingDropdown's chevron now points to the side `submenuSide` opens on, so with `submenuSide="start"` it points left in a left-to-right page, where it pointed right while the submenu opened on the left; a submenu that flips for want of room keeps its chevron, as native menus do. Icons with no direction, such as search, close, check, sort and the down chevrons, do not mirror. Icons you pass in are drawn as given.
- Text the library writes reads in its own order in a right-to-left page: AvatarGroup's surplus "+3" painted "3+", AvatarBadge's "99+" painted "+99", InternationalPhoneInput's dial code "+44" painted "44+", TimePicker's clock header "09:30" painted "30:09", a negative Slider value "-20" painted "20-", and every "Search..." placeholder painted "...Search". Each token takes its direction from its own text (`dir="auto"`), and the search fields of SearchableDropdown, MultiSelectSearchableDropdown, Table and CascadingDropdown lay out their placeholder and what is typed by its first letter, so Arabic typed in a left-to-right page no longer paints "12 مرحبا" for "مرحبا 12".
- Tooltip's arrow points at the centre of its trigger: it sat 1px past it, measured from the tooltip's border box while it is placed inside the border, and on a left or right tooltip it sat 2px above the trigger's middle, from the rotated arrow's box.
- Button's `iconAnimation` no longer moves the icon when `unstyled` is set, which removes motion everywhere else.
- DatePicker's calendar header wraps its month and year pickers onto a second row when they do not fit beside the arrows. In a 280 px viewport the header's one row needed 267 px of a 262 px panel in months with a long name, November among them, and pushed the panel past the screen's edge; at 320 px and wider nothing moves.
- Stepper's connectors paint again, in both orientations, and a vertical stepper's steps start at the inline start. Since the per-orientation keys were merged, the connector had no width or height and drew nothing, and each vertical step was centred in its row. The vertical connector sits under the centre of the indicator; it was 8 px further in, from padding the step no longer has.
- AvatarGroup counts each avatar inside a Fragment, and inside nested Fragments, as one member. A Fragment of four counted as one: `maxVisible` capped nothing, there was no surplus count, the label said "1 member", and the four shared one overlap wrapper.
- `unstyled` removes motion set in inline styles too, as it already did for classes: the fade of an Avatar's or CountryFlag's image (and so CountryFlagGroup's and InternationalPhoneInput's flags), Accordion's open and close, Drawer's slide, Slider's thumb and fill, Toast's progress bar, and the LinearLoader, DotLoader and PulseLoader animations all ran under `unstyled` until now. They now render as they do under reduced motion.

### Fixed (documentation)

- **The site's API Reference lists the ARIA attributes each component documents.** The 44
  `aria-*` props in the schemas, on 15 components, had no row on the site, while the `.ai.md`
  files and `llms-full.txt` listed them; the page's note now says every other standard HTML and
  ARIA attribute is forwarded too.
- **Right-to-left is documented as it now works.** README, ACCESSIBILITY.md and the site's FAQ said `dir="rtl"` was not supported in 0.1.0; they now say what mirrors and name the gate that holds each part (rtl-surfaces, rtl-keys, rtl-paint, the direction contracts), and what stays the same in both directions by decision. CascadingDropdown's `submenuSide`, Table's pinned columns and the ResizablePanel, TabPanel, Table and Accordion examples describe start and end, not left and right.
- **Every demo field is named for what it holds, or by the caption beside it.** 257 names on 17 demo pages named their example's variant ("Date, German locale", "Fruits (ghost)", "Small switch", "Required Field") and 6 gave an instruction ("Type anything"). 71 now point at the visible caption beside the field by `aria-labelledby`, the caption carrying an `id` its snippet keeps; the rest name what the field holds ("Date", "Fruits", "Email"). The Initial Focus modal's two native labels were not linked to their inputs at all; they are now.
- **`aria-labelledby` and `aria-describedby` are documented wherever they are accepted.** Dropdown, SearchableDropdown and MultiSelectDropdown take `aria-labelledby`, and their pages pass it, but their schemas and All Props tables did not list it, so DEMO-COVERAGE.md counted 3 demonstrated but undocumented props. The same two props were missing from CascadingDropdown and MultiSelectSearchableDropdown, and `aria-describedby` from Slider. The count reads 0, and `audit-demo-coverage.mjs --check` now fails when it is above 0, with the count and its population printed beside the verdict.
- **Every demo field has a name.** The demo pages and phone previews rendered 303 fields with no accessible name; 278 now take one from their example's heading or purpose, and the other 25 were closed Drawers whose warning was Drawer's own defect (above). 18 of the names were revised to that rule, 14 of them to point at the visible caption above the field, which a field's snippet now carries as a `<p id>`. 0 warnings on 37 pages and 57 routes.
- **Every attribute a component emits is documented, and every documented one is emitted.** Drawer, RadioButton, ResizablePanel and Slider gained a Data Attributes section; 123 attributes the code emitted and no doc listed are now listed, among them Table's row, cell and header states, TimePicker's clock states and the dropdowns' surfaces and options. Removed: TextArea's `data-auto-resize`, which never reached the DOM, and CountryFlag's mentions of `data-country` and `data-loaded`, which it never emitted. MultiSelectDropdown's and MultiSelectSearchableDropdown's documented `data-placeholder` is now emitted.
- **The shipped docs describe the code as it stands.** README, ACCESSIBILITY, llms.txt,
  llms-full.txt, the site's llms.txt and FAQ, and the `.ai.md` files no longer name renamed
  props, slots or values (Checkbox and Switch's `onCheckedChange`, Drawer's `side`, Accordion's
  and DatePicker's `selectionMode`, Toast's `variant`, Tooltip's `hoverableContent`), no longer
  say `classes` replaces a slot (it composes; a conflicting utility of yours wins), and no
  longer claim WCAG 2.1, a Tailwind requirement or RTL support. Hand-written test, fixture and
  failure counts are gone from README and ACCESSIBILITY, which gains a section on what each
  newer gate proves. Tooltip documents `asChild` for an interactive trigger.

- **Drawer `swipeThreshold` is a fraction of the panel, not pixels.** The docs said "minimum swipe
  distance in pixels"; the default `0.4` closes the drawer once a swipe covers 40% of the panel's
  size along the swipe, and a fast enough fling closes it at any distance.
