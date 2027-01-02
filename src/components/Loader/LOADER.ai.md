# Loader

> Animated loading indicators. Four variants: CircularLoader, LinearLoader, DotLoader, PulseLoader.

**Category:** Feedback
**Keywords:** loader, spinner, loading, progress, circular, linear, dots, pulse, skeleton

---

## Quick Answer

Use `<CircularLoader />` for a spinning indicator, `<LinearLoader />` for a progress bar, `<DotLoader />` for bouncing dots, `<PulseLoader />` for a pulsing ring. All work out-of-the-box with `role="status"` and `aria-label`.

---

## Import

```tsx
import { CircularLoader, LinearLoader, DotLoader, PulseLoader } from "@chumlab/ui/loader";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { CircularLoader } from "@chumlab/ui/loader";

export default function Example() {
  return <CircularLoader />;
}
```

---

## Data Attributes (for CSS selectors and testing)

- `data-reduce-motion="true"` on the root of all four variants — present only
  while reduced motion is in force, whether that comes from the OS setting or
  from `reduceMotion={true}`. Absent otherwise, so `[data-reduce-motion]`
  selects it.
- `data-default-track` on `CircularLoader`'s track circle — while no
  `trackColor` is passed and the track is the arc's colour faded to 20%. A
  passed `trackColor` paints as given and removes it.

---

## All Props

<!-- generated from Loader.schema.json — edit the schema, not this table -->

### CircularLoader

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | number | `20` | Width and height in pixels. |
| `thickness` | number | `2` | Stroke width of track and arc. |
| `animationDuration` | number | `750` | One animation cycle, in milliseconds. Lower is faster. |
| `trackColor` | string | `"currentColor"` | Background track color, painted as given. Omitted (or "currentColor"), the track is the arc's colour faded to 20% by the `track` slot; a passed colour is not faded, so pass one strong enough to read as a track. |
| `reduceMotion` | `true` \| `false` \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `classes` | `CircularLoaderClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |

### LinearLoader

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `height` | number | `4` | Height of the bar in pixels. |
| `width` | string \| number | `"100%"` | Width of the bar as a CSS value; the bar fills its container by default. |
| `animationDuration` | number | `1500` | One animation cycle, in milliseconds. Lower is faster. |
| `trackColor` | string | `"color-mix(in srgb, currentColor 20%, transparent)"` | Background track color, painted on the track only, so the bar keeps full strength. Defaults to the bar's colour at 20%. |
| `borderRadius` | number | `9999` | Border radius in pixels. |
| `reduceMotion` | `true` \| `false` \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `classes` | `LinearLoaderClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |

### DotLoader

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | number | `8` | Diameter of each dot in pixels. |
| `gap` | number | `4` | Gap between dots in pixels. |
| `count` | number | `3` | Number of dots. |
| `animationDuration` | number | `1400` | One animation cycle, in milliseconds. Lower is faster. |
| `reduceMotion` | `true` \| `false` \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `classes` | `DotLoaderClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |

### PulseLoader

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | number | `40` | Diameter of the circle in pixels. |
| `animationDuration` | number | `1500` | One animation cycle, in milliseconds. Lower is faster. |
| `rings` | number | `2` | Number of ripple rings. |
| `reduceMotion` | `true` \| `false` \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `classes` | `PulseLoaderClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |

## Sub-component Props

Generated from the types by `scripts/build-subcomponent-schemas.mjs`.

### CircularLoader

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `number \| undefined` | Width and height in pixels. Default: 20 |
| `thickness` | `number \| undefined` | Stroke width of track and arc. Default: 2 |
| `animationDuration` | `number \| undefined` | One spin, in milliseconds (lower = faster). Default: 750 |
| `trackColor` | `string \| undefined` | Background track color, painted as given. Default: currentColor, which the `track` slot fades to 20%; a passed colour is not faded, so pass one strong enough to read as a track. |
| `reduceMotion` | `boolean \| "auto" \| undefined` | Controls motion preferences. `"auto"` respects the user's OS setting. |
| `classes` | `CircularLoaderClasses \| undefined` | CSS class overrides for sub-elements. |
| `unstyled` | `boolean \| undefined` | Removes all default styling. |

### LinearLoader

| Prop | Type | Description |
| --- | --- | --- |
| `height` | `number \| undefined` | Height of the bar in pixels. Default: 4 |
| `width` | `string \| number \| undefined` | Width of the bar as a CSS value; the bar fills its container by default. Default: "100%" |
| `animationDuration` | `number \| undefined` | One animation cycle, in milliseconds. Default: 1500 |
| `trackColor` | `string \| undefined` | Background track color, painted on the track only, so the bar keeps full strength. Default: currentColor at 20%. |
| `borderRadius` | `number \| undefined` | Border radius in pixels. Default: 9999 (pill) |
| `reduceMotion` | `boolean \| "auto" \| undefined` | Controls motion preferences. `"auto"` respects the user's OS setting. |
| `classes` | `LinearLoaderClasses \| undefined` | CSS class overrides for sub-elements. |
| `unstyled` | `boolean \| undefined` | Removes all default styling. |

### DotLoader

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `number \| undefined` | Diameter of each dot in pixels. Default: 8 |
| `gap` | `number \| undefined` | Gap between dots in pixels. Default: 4 |
| `count` | `number \| undefined` | Number of dots. Default: 3 |
| `animationDuration` | `number \| undefined` | One full bounce cycle, in milliseconds. Default: 1400 |
| `reduceMotion` | `boolean \| "auto" \| undefined` | Controls motion preferences. `"auto"` respects the user's OS setting. |
| `classes` | `DotLoaderClasses \| undefined` | CSS class overrides for sub-elements. |
| `unstyled` | `boolean \| undefined` | Removes all default styling. |

### PulseLoader

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `number \| undefined` | Diameter of the circle in pixels. Default: 40 |
| `animationDuration` | `number \| undefined` | One animation cycle, in milliseconds. Default: 1500 |
| `rings` | `number \| undefined` | Number of ripple rings. Default: 2 |
| `reduceMotion` | `boolean \| "auto" \| undefined` | Controls motion preferences. `"auto"` respects the user's OS setting. |
| `classes` | `PulseLoaderClasses \| undefined` | CSS class overrides for sub-elements. |
| `unstyled` | `boolean \| undefined` | Removes all default styling. |

---

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

Each variant has its own class slots. Circular: `root`, `control`, `track`, `range`. Linear: `root`, `range`. Dot: `root`, `range`. Pulse: `root`, `range`.

### CSS custom properties

`CircularLoader` sets three on its root, and its own classes read them, so a
consumer can retune it from a stylesheet without passing props:

| Variable | Set from | Used by |
|----------|----------|---------|
| `--loader-size` | `size` | the root's width and height |
| `--loader-duration` | `animationDuration` | the spin's `animation-duration` |
| `--loader-track` | `trackColor` | the track circle's stroke |

### `size` is a raw pixel number, and the spin is wider than it

There is no size scale and no maximum: `size` is whatever number you pass, 20
by default. One thing it does not tell you — the SVG carries `animate-spin`, so
its **bounding box sweeps out the square's diagonal** while it turns. At
`size={48}` the measured box reaches 67px against a 48px parent, about 41%
wider. The painted circle stays inside `size`; it is layout measurement and hit
testing that see the larger box. `e2e/icon-bounds.spec.ts` names `Loader/sized`
as its one exemption for exactly this reason.


---

## Keyboard Interactions

Presentational: a loader is `role="status"` and takes no keyboard input.

---

## Accessibility

- All variants use `role="status"` + `aria-live="polite"` + `aria-label="Loading"`
- Screen readers announce the loading state
- Animations respect `prefers-reduced-motion`
- **Reduced motion:** `reduceMotion` defaults to `"auto"`, which follows the OS
  `prefers-reduced-motion` setting. `true` always reduces motion. `false` always
  animates — **including for a user who has asked their OS for less motion**, so
  pass it only when you know more than the OS setting does. The value governs the
  decorative classes as well as the animation timings.
---

## Demo Reference

**File:** `src/pages/demo/LoaderDemo.tsx`

| Feature | Search for |
|---------|-----------|
| All variants | `title="Basic Usage"` |
| Sizes | `title="Circular — Sizes"` |
| Colors | `title="Circular — Colors"` |
| Animation duration | `title="Circular — Animation Duration"` |

| File | Contains |
|------|----------|
| `CircularLoader.tsx` | Spinning circle SVG |
| `LinearLoader.tsx` | Horizontal progress bar |
| `DotLoader.tsx` | Bouncing dots |
| `PulseLoader.tsx` | Pulsing ring |
| `utils/constants.ts` | Default classes for all 4 |
