# Button

> A polymorphic, accessible button that renders as `<button>`, `<a>`, or `<span>`. Provides structural defaults (padding, focus ring, disabled state) — visual theme is applied via `className`. Supports icons with animations, loading states, tooltips, and grouping.

**Category:** Form
**Keywords:** button, action, submit, link, cta, icon, loading, group

---

## Quick Answer

`<Button className="your-styles">Label</Button>` — the component provides structure (padding, rounded corners, focus ring, disabled handling). You pass visual styles (colors, shadows) via `className`. Use `as="a"` for links, `icon`/`icon` for icons, `loading` for async states. Group buttons with `<ButtonGroup>`.

---

## Import

```tsx
import { Button, ButtonGroup } from "@chumlab/ui/button";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { Button, ButtonGroup } from "@chumlab/ui/button";

export default function Actions() {
  return (
    <ButtonGroup>
      <Button
        className="bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-500 dark:hover:bg-indigo-400 shadow-md"
        onClick={() => console.log("clicked")}
      >
        Save Changes
      </Button>
      <Button
        className="border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        Cancel
      </Button>
    </ButtonGroup>
  );
}
```

**Why className, not a `variant` prop?** Button is intentionally headless for visual styling. The component owns interaction (focus, disabled, loading, polymorphic rendering) while you own the look. This avoids a closed set of variants and gives full design freedom.

---

## Prop Constraints (critical for correct usage)

| Prop | Constraint |
|------|-----------|
| `as="a"` | Requires `href`. Without it, TypeScript errors. |
| `as="span"` | Needs `aria-label` if no text content — dev warning in console. |
| `asChild` | Mutually exclusive with `as`. Child must be a single valid React element. |
| `loading` | Makes the button disabled automatically. No need to also set `disabled`. |
| `iconAnimation` | Only animates when `as` is not "span" (needs `group` class which is auto-added). |
| `animateOnHover` | `true` = animate on hover only. `false` = continuous animation (always running). |
| `animateIcon` | Controls which icon(s) animate: `"leading"`, `"trailing"`, or `"both"`. |
| `className` vs `classes.root` | Both are applied via `cn()`. `className` comes last (highest CSS priority). `classes.root` composes with the root's defaults. Don't use both for the same concern. |

---

## How `className` merges with defaults

This is the most important thing to understand:

```typescript
// Inside Button.tsx:
const combinedClassName = cn(
  mergedClasses.root,    // DEFAULT_BUTTON_CLASSES.root (structural)
  fullWidth && "w-full",
  animation && "group",
  className,             // YOUR className (visual theme) — applied LAST
);
```

The default `root` provides: `cursor-pointer text-sm font-medium px-4 py-2.5 rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none`

Your `className` adds: colors, backgrounds, shadows, borders — the visual theme.

To override structural defaults (e.g., different padding), include the override in your `className`. Tailwind's last-class-wins behavior handles it.

---

## Data Attributes (for CSS selectors and testing)

- `data-loading="true"` — when loading
- `data-disabled="true"` — when disabled or loading
- `data-full-width="true"` — when fullWidth
- `data-orientation="horizontal" | "vertical"` — on `ButtonGroup`, from its `orientation` prop
- `data-size="sm|md|lg"` — size prop value
- `data-reduce-motion="true"` — on the loading spinner, while reduced motion is in force
- `data-default-track` — on the loading spinner's track circle, while it keeps its default colour
- `data-state="open" | "closed"` and `data-side` — when `tooltip` is set, which wraps the button in the library's `Tooltip`: the trigger carries `data-state`, the tooltip content `data-state="open"` and `data-side`, the side it opened on after any flip (see TOOLTIP.ai.md)
- `aria-busy="true"` — when loading
- `aria-disabled="true"` — when disabled or loading

**DOM:** `<button>` (or `<a>`/`<span>`) → `<span class="content">` → optional `<span class="startIcon">` + children + optional `<span class="endIcon">`

---

## All Props

<!-- generated from Button.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | — | Button content. |
| `as` | `"button"` \| `"a"` \| `"span"` | `"button"` | HTML element to render as. |
| `asChild` | boolean | `false` | Merges button props onto a child element via Slot. |
| `size` | `"sm"` \| `"md"` \| `"lg"` | — | Sets padding, type size, gap, icon box and loader together: 28, 40 and 52px tall. Also emits data-size on the root, so CSS can target it; the attribute is a hook, not the mechanism. Unset paints md (40px, loader 16); data-size is only emitted when size is set. |
| `disabled` | boolean | — | Disables interaction and applies disabled styling. |
| `startIcon` | `ReactNode` | — | Icon rendered before the button label. |
| `endIcon` | `ReactNode` | — | Icon rendered after the button label. |
| `loading` | boolean | `false` | Shows a loading spinner and disables interaction. |
| `loadingContent` | `ReactNode` | — | Text displayed alongside the loading spinner. |
| `loaderPosition` | `"start"` \| `"end"` | `"end"` | Which end of the label the loader appears at: `start` before it, `end` after it. |
| `loaderSize` | number | — | Pixel size of the loading spinner. Follows the button's icon column when omitted: 12 at `sm`, 16 at `md`, 20 at `lg`. |
| `loader` | `ReactNode` | — | Custom loader element replacing the default spinner. |
| `fullWidth` | boolean | `false` | Stretches the button to fill its container width. |
| `classes` | `ButtonClasses` | — | CSS class overrides for button sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling, rendering a plain element. |
| `iconAnimation` | `"none"` \| `"slideEnd"` \| `"slideStart"` \| `"slideUp"` \| `"slideDown"` \| `"bounce"` \| `"pulse"` \| `"spin"` | `"none"` | Animation applied to icons on hover. |
| `animateOnHover` | boolean | `true` | Enables icon animation on hover. |
| `animateIcon` | `"leading"` \| `"trailing"` \| `"both"` | `"trailing"` | Which icon(s) to animate. |
| `reduceMotion` | boolean \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects OS setting. |
| `tooltip` | `ReactNode` | — | Tooltip content shown on hover. |
| `tooltipProps` | `ButtonTooltipProps` | — | Configuration for tooltip positioning and appearance. |
| `href` | string | — | Link destination (required when as='a'). |
| `target` | string | — | Link target attribute (when as='a'). |
| `rel` | string | — | Link rel attribute (when as='a'). |

## Ref API

Forwards ref to the underlying DOM element (type depends on `as`):

```tsx
const ref = useRef<HTMLElement>(null);
<Button ref={ref}>Click</Button>
// ref.current is HTMLButtonElement, HTMLAnchorElement, or HTMLSpanElement
```

---

## Sub-component Props

Generated from the types by `scripts/build-subcomponent-schemas.mjs`.

### ButtonGroup

| Prop | Type | Description |
| --- | --- | --- |
| `children` | `ReactNode` | Button elements to group together. |
| `orientation` | `"vertical" \| "horizontal" \| undefined` | Stack direction. Default: `"horizontal"`. |

---

## Class overrides

### Slot → element

| Slot | Element |
|------|---------|
| `root` | The `<button>`, `<a>` or `<span>` the button renders as. |
| `itemText` | The inner content wrapper around the label. |
| `icon` | The leading or trailing icon wrapper. |
| `loading` | The spinner wrapper shown while `loading`. |

---


## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### Slot → visual mapping

```
┌─ root (button/a/span — structural styles + your className) ─┐
│                                                               │
│  ┌─ itemText (inline-flex wrapper) ─────────────────────────┐ │
│  │                                                          │ │
│  │  [loading?]  [icon]  children  [icon]  [loading?] │ │
│  │                                                          │ │
│  └──────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```

| "I want to change..." | How | Notes |
|------------------------|-----|-------|
| Button colors/background | `className` | Your primary styling mechanism. |
| Padding/border-radius | `className` (overrides default) | Default is `px-4 py-2.5 rounded-xl`. |
| Focus ring color | `className` | Add `focus-visible:ring-indigo-500` etc. |
| Icon spacing | `classes={{ content: "gap-4" }}` | Default gap is `gap-2`. |
| Icon size/color | Style the icon element itself | Icons are your ReactNode — you control them. |
| Loader appearance | `loading` prop, a `loader` element, or `classes={{ loader: "..." }}` | A `loader` element replaces the default spinner; `classes.loader` adds classes to it. |
| Disabled opacity | `className` | Default is `disabled:opacity-50`. Override with `disabled:opacity-30` etc. |

### Dark mode

Button defaults have no color classes — they're structural only. Dark mode is handled entirely in your `className`:

```tsx
<Button className="bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-500 dark:hover:bg-indigo-400 focus-visible:ring-indigo-500 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900">
  Save
</Button>
```

Always include `dark:focus-visible:ring-offset-gray-900` (or your dark bg color) so the focus ring offset doesn't show a white gap.

### Common variant recipes

Copy-paste these as `className` values:

```tsx
// Primary (indigo)
"bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-500 dark:hover:bg-indigo-400 active:bg-indigo-700 dark:active:bg-indigo-600 shadow-md shadow-indigo-600/25 dark:shadow-indigo-500/20 focus-visible:ring-indigo-500 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900"

// Secondary (subtle)
"bg-gray-50 dark:bg-white/8 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.14] ring-1 ring-inset ring-gray-200 dark:ring-white/[0.1] shadow-sm dark:shadow-none focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900"

// Outline
"border border-gray-200 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/6 focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900"

// Ghost (no background)
"text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/8 focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900"

// Danger
"bg-red-500 text-white hover:bg-red-400 active:bg-red-600 shadow-md shadow-red-500/20 focus-visible:ring-red-400 dark:focus-visible:ring-offset-gray-900"

// Success
"bg-emerald-500 text-white hover:bg-emerald-400 active:bg-emerald-600 shadow-md shadow-emerald-500/20 focus-visible:ring-emerald-400 dark:focus-visible:ring-offset-gray-900"
```

### Complete themed example: "Stripe Dashboard" actions

```tsx
<div className="flex gap-2">
  <Button
    className="bg-indigo-600 dark:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-400 shadow-sm focus-visible:ring-indigo-500 dark:focus-visible:ring-offset-gray-900"
    startIcon={<PlusIcon className="w-3.5 h-3.5" />}
  >
    Create payment
  </Button>
  <Button
    className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900"
    startIcon={<FilterIcon className="w-3.5 h-3.5" />}
  >
    Filter
  </Button>
  <Button
    className="text-xs px-3 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900"
  >
    Export
  </Button>
</div>
```

---

## Patterns

### Link button

```tsx
<Button as="a" href="/settings" className={primaryClasses}>
  Go to Settings
</Button>
```

### Loading with feedback

```tsx
const [saving, setSaving] = useState(false);

<Button
  className={primaryClasses}
  loading={saving}
  loadingContent="Saving..."
  onClick={async () => {
    setSaving(true);
    await saveData();
    setSaving(false);
  }}
>
  Save
</Button>
```

### Icon-only with tooltip

```tsx
<Button
  className={iconOnlyClasses}
  startIcon={<TrashIcon />}
  aria-label="Delete item"
  tooltip="Delete"
  tooltipProps={{ side: "bottom", delayDuration: 300 }}
/>
```

### Button group (segmented control)

```tsx
<ButtonGroup className="inline-flex gap-0">
  <Button className={`${outlineClasses} rounded-r-none border-r-0`}>Left</Button>
  <Button className={`${outlineClasses} rounded-none border-r-0`}>Center</Button>
  <Button className={`${outlineClasses} rounded-l-none`}>Right</Button>
</ButtonGroup>
```

### Icon animation on hover

```tsx
<Button
  className={primaryClasses}
  startIcon={<ArrowRightIcon />}
  iconAnimation="slideEnd"
>
  Continue
</Button>
```

---

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus to the button. `disabled` and `loading` both remove it from the tab order. |
| `Enter` | Activates it: a button, a link (`as="a"`, follows `href`) or a span. |
| `Space` | Activates a button and `as="span"` (the handler is added for you, since a span has no native activation). On `as="a"` it scrolls the page, like any native link. |

---

## Accessibility

- **Keyboard:** Enter activates every element. Space activates buttons and `as="span"` (handled automatically) but not `as="a"`, matching native links.
- **Focus ring:** Default classes include `focus-visible:ring-2`. Always visible on keyboard navigation, hidden on mouse click.
- **Disabled:** Sets `disabled` (button), removes `href` (anchor), sets `tabIndex={-1}` (span). `aria-disabled="true"` on all.
- **Loading:** Sets `aria-busy="true"`. Button becomes non-interactive.
- **Icon-only:** Must have `aria-label`. Dev warning logged if missing when `as="span"`.
- **ButtonGroup:** `role="group"` (name it with `aria-label`/`aria-labelledby`). No `aria-orientation`, because `group` does not support it; the orientation is exposed as `data-orientation="horizontal" | "vertical"` for styling only.
- **Touch target:** on a coarse pointer the root's `::after` extends the tap area to 44px tall (8px above and below `sm`, 2px for `md`, none for `lg`) and at most 2px sideways, so buttons `gap-1` apart never overlap. It paints nothing and moves no layout, so the painted 28/40/52px sizes hold; `unstyled` keeps it, and an ancestor's `overflow: hidden` clips it.
- **Reduced motion:** `reduceMotion` defaults to `"auto"`, which follows the OS
  `prefers-reduced-motion` setting. `true` always reduces motion. `false` always
  animates — **including for a user who has asked their OS for less motion**, so
  pass it only when you know more than the OS setting does. The value governs the
  decorative classes as well as the animation timings.
---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Button has no background/color | No `className` provided | Button defaults are structural only — add visual classes via `className`. |
| Two backgrounds fighting | Both `classes.root` and `className` have bg classes | Use one or the other for colors. `className` takes priority in CSS. |
| Focus ring shows white gap on dark bg | Missing `dark:focus-visible:ring-offset-gray-900` | Add offset color matching your dark background. |
| Link button still looks like button | `as="a"` but no link-specific classes | Use underline/text-color classes instead of bg classes. |
| Icon not animating | `iconAnimation="none"` (default) | Set `iconAnimation="slideEnd"` etc. |
| Animation runs continuously | `animateOnHover={false}` | Set `animateOnHover={true}` (default) for hover-only. |
| Loading spinner not visible | Custom `className` hides it | Check `loading` slot classes. Default spinner is 16px white. |
| `as="span"` not keyboard accessible | Missing aria-label | Add `aria-label` — dev warning should appear in console. |

---

## Anti-patterns

```tsx
// ❌ DON'T: Use as="a" without href
<Button as="a" className="...">Link</Button>
// ✅ DO: Always provide href with as="a"
<Button as="a" href="/page" className="...">Link</Button>

// ❌ DON'T: Nest interactive elements inside Button
<Button><a href="/page">Link inside button</a></Button>
// ✅ DO: Use as="a" for link-style buttons
<Button as="a" href="/page">Link</Button>

// ❌ DON'T: Use color alone for destructive actions
<Button className="bg-red-500 text-white">Delete</Button>
// ✅ DO: Include a warning icon or confirmation
<Button className="bg-red-500 text-white" startIcon={<TrashIcon />}>Delete</Button>

// ❌ DON'T: Use icon-only span button without aria-label
<Button as="span" startIcon={<CloseIcon />} />
// ✅ DO: Always provide aria-label for icon-only buttons
<Button as="span" startIcon={<CloseIcon />} aria-label="Close" />
```

---

## AI Instructions

- **Always provide `className`** — Button has no built-in colors. Without it, you get a transparent, unstyled button.
- **Use `as="a"` for navigation**, `as="button"` for actions. Never use `as="span"` unless the element must be non-focusable-by-default.
- **Always add `aria-label`** to icon-only buttons.
- **`size` sets dimensions now** — sm/md/lg are 28/40/52px tall, with padding, type, gap, icon box and loader moving together. It did not until v1: the prop emitted `data-size` and painted nothing, and this line used to say so. A `className` still wins over any of it — the size tokens are plain utilities in the same merge groups, so `px-8` replaces the size's padding rather than sitting beside it.
- **Safe defaults:** `<Button className="bg-blue-600 text-white hover:bg-blue-700 ...">Label</Button>`.
- **Use `loading` + `loadingContent`** for async actions. The button auto-disables during loading.
- **`disabled` vs `loading`:** both disable interaction, but `loading` shows a spinner and sets `aria-busy`.

---

## Demo Reference

**File:** `src/pages/demo/ButtonDemo.tsx`

| Feature | Search for | What you'll find |
|---------|-----------|------------------|
| Core variants | `title="Basic Usage"` | Primary, secondary, outline, ghost |
| All 6 variants | `title="Basic Variants"` | + danger, success |
| Icon placement | `title="With Icons"` | startIcon, endIcon combinations |
| Icon-only | `title="Icon Only Buttons"` | aria-label requirement |
| Polymorphic | `title="Polymorphic Rendering (as prop)"` | as="button", as="a", as="span" |
| Hover animations | `title="Icon Animations (On Hover)"` | slideEnd/Start/Up/Down |
| Bounce/pulse/spin | `title="More Animation Effects"` | animateIcon="leading" |
| Both icons animated | `title="Animate Both Icons"` | animateIcon="both" |
| Always-on animation | `title="Continuous Animation"` | animateOnHover={false} |
| Motion reduction | `title="Reduce Motion"` | reduceMotion prop |
| Loading states | `title="Loading States"` | loaderPosition, loadingContent |
| Custom loader | `title="Custom Loader"` | Custom loader elements |
| Click-to-load | `title="Interactive Loading"` | useState + async pattern |
| Size presets | `title="Sizes"` | sm, md, lg |
| Disabled | `title="Disabled State"` | Disabled across variants |
| Full width | `title="Full Width"` | fullWidth prop |
| Class slots | `title="Classes System"` | root, content, startIcon, endIcon |
| Slot composition | `title="asChild"` | asChild with child element |
| Tooltip | `title="Tooltip"` | tooltip + tooltipProps |
| Tooltip sides | `title="Tooltip Positions"` | top, right, bottom, left |
| Grouped buttons | `title="Button Group"` | Segmented, action pairs, vertical |
| Form submit/reset | `title="Form Integration"` | type="submit", type="reset" |

**Source files:**

| File | Contains |
|------|----------|
| `Button.tsx` | Main component — polymorphic rendering, loading, animation, tooltip |
| `components/ButtonGroup.tsx` | Group container with role="group" |
| `utils/types.ts` | All TypeScript interfaces (ButtonProps union, ButtonClasses, etc.) |
| `utils/constants.ts` | Default classes, icon animation maps |
