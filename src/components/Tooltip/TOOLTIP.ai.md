# Tooltip

> Accessible tooltip with configurable positioning, delays, rich content, arrows, shadows, truncation, and full dark mode support.

**Category:** Overlay
**Keywords:** tooltip, popover, hover, hint, help text, info bubble, title

---

## Quick Answer

Use `<Tooltip content="Help text"><button>Hover</button></Tooltip>`. Supports `side` (top/right/bottom/left), `align`, delays, arrows, rich HTML content, controlled open state, and auto-truncation with tooltip on overflow.

---

## Import

```tsx
import { Tooltip } from "@chumlab/ui/tooltip";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { Tooltip } from "@chumlab/ui/tooltip";

export default function Example() {
  return (
    <Tooltip content="Save your changes">
      <button>Hover me</button>
    </Tooltip>
  );
}
```

---

## Prop Constraints

| Prop | Constraint |
|------|-----------|
| `side` | `"top"` (default), `"right"`, `"bottom"`, `"left"` |
| `align` | `"center"` (default), `"start"`, `"end"` |
| `content` | ReactNode — string or JSX for rich tooltips |
| `truncate` | When true, trigger text truncates and tooltip shows full text on hover |
| `open` + `onOpenChange` | Controlled mode |
| `shadow` | Preset (`"none"` to `"2xl"`) or custom CSS shadow string |
| `asChild` | Merges trigger props onto the child element instead of wrapping |

### A tooltip on an interactive element: `asChild`

When the trigger is a button, a link or any focusable component, including this library's own
`Button`, make that element the only child and set `asChild`. The tooltip's handlers and its
`aria-describedby` go onto it, so it keeps its single tab stop and a screen reader reads the
tooltip when it takes focus.

```tsx
<Tooltip content="Delete the file" asChild>
  <Button aria-label="Delete">…</Button>
</Tooltip>
```

Without `asChild`, a focusable direct child is detected and given the description, but a
focusable element nested inside another one is not: the wrapper takes the description, and the
control that receives focus announces nothing.

### Fixed headers and footers

Tooltip treats what a fixed header or footer covers (the root's `scroll-padding-top` /
`scroll-padding-bottom`, the same inset every anchored surface in the library reads) as outside
the viewport: it does not flip or clamp into that band. While its trigger is wholly out of the
visible band (scrolled off, or under the header), an open tooltip is not drawn (opacity 0, no
pointer events) but stays open, and it does not take `Escape` until the trigger is back in view.

---

## All Props

<!-- generated from Tooltip.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` **(required)** | `ReactNode` | — | The trigger element that the tooltip is attached to. |
| `content` | `ReactNode` | — | Content displayed inside the tooltip. |
| `side` | `"top"` \| `"right"` \| `"bottom"` \| `"left"` | `"top"` | Preferred side of the trigger to display the tooltip. |
| `align` | `"start"` \| `"center"` \| `"end"` | `"center"` | Alignment of the tooltip along the side. |
| `sideOffset` | number | `6` | Gap in pixels between the trigger and the tooltip, measured from the arrow's tip when `showArrow` is on. |
| `alignOffset` | number | `0` | Offset in pixels along the alignment axis. |
| `maxWidth` | string \| number | `300` | Maximum width of the tooltip content. |
| `wordWrap` | `"normal"` \| `"break-word"` \| `"nowrap"` | `"break-word"` | Word wrap behavior for tooltip content. |
| `delayDuration` | number | `200` | Delay in milliseconds before showing the tooltip. |
| `hideDelayDuration` | number | `100` | Delay in milliseconds before hiding the tooltip. |
| `hoverableContent` | boolean | `true` | Keeps the tooltip open while the pointer moves onto it (WCAG 1.4.13). `false` closes it as soon as the pointer leaves the trigger. |
| `open` | boolean | — | Controlled open state. |
| `defaultOpen` | boolean | `false` | Default uncontrolled open state. |
| `onOpenChange` | `(open: boolean) => void` | — | Callback when the open state changes. |
| `showArrow` | boolean | `true` | Whether to show the tooltip arrow. |
| `arrowSize` | number | `6` | Height of the arrow in pixels; it is twice as wide. |
| `arrowColor` | string | — | Color of the tooltip arrow. |
| `disabled` | boolean | `false` | Whether the tooltip is disabled. |
| `truncate` | boolean | `false` | Whether to truncate the trigger content with ellipsis. |
| `truncateWidth` | number \| string | — | Width at which to truncate the trigger content. |
| `shadow` | string | `"lg"` | Shadow preset or custom CSS shadow value. Presets: 'none', 'sm', 'md', 'lg', 'xl', '2xl'. |
| `zIndex` | number | `11000` | Z-index for the tooltip. |
| `portal` | boolean | `true` | Whether to render the tooltip in a portal. |
| `portalContainer` | `HTMLElement \| null` | — | Custom container element for the tooltip portal. Read only when `portal` is true; with `portal={false}` it chooses nothing. |
| `asChild` | boolean | `false` | When true, the trigger renders as the child element instead of wrapping it. |
| `triggerDisplay` | string | `"inline-flex"` | CSS display property for the trigger wrapper. |
| `className` | string | — | CSS class for the trigger wrapper element. |
| `style` | `CSSProperties` | — | Inline styles for the trigger wrapper element, with `className`. |
| `id` | string | — | Id of the element that takes focus: the child it wraps, or the wrapper around plain text. Wins over the child's own. |
| `aria-label` | string | — | Accessible name of the element that takes focus: the child it wraps, or the wrapper around plain text. Wins over the child's own. |
| `aria-labelledby` | string | — | Ids of the elements that name the element that takes focus: the child it wraps, or the wrapper around plain text. Wins over the child's own. |
| `aria-describedby` | string | — | Ids of the elements that describe the element that takes focus: the child it wraps, or the wrapper around plain text; joined after the child's own and before the tooltip's id while it is open. |
| `classes` | `TooltipClasses` | — | CSS class overrides for sub-elements. |
| `unstyled` | boolean | `false` | When true, removes all default styling. |
| `contentStyle` | `CSSProperties` | — | Inline styles applied to the tooltip content element. |
| `arrowStyle` | `CSSProperties` | — | Inline styles applied to the tooltip arrow element. |
| `baseArrowStyle` | `CSSProperties` | — | Inline styles applied to the base arrow element. |

## Data Attributes (for CSS selectors and testing)

| Element | Attribute | Values |
|---------|-----------|--------|
| trigger (the wrapper span, or the `asChild` child) | `data-state` | `"open"` / `"closed"` — an `asChild` child that sets its own `data-state` keeps it |
| content | `data-state` | `"open"` |
| content | `data-side` | the side it opened on, after any flip |

Style them with variants: `className="data-[state=open]:border-cl-accent"`.

---

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### Slots

```
trigger (span wrapper, or merged via asChild)
└── portal
    └── content (role="tooltip", positioned)
        ├── children (tooltip text/JSX)
        └── arrow (CSS triangle)
```

| Slot | What it styles |
|------|---------------|
| `trigger` | Wrapper around the child element |
| `content` | Tooltip popup (bg, border, padding, text) |
| `arrow` | Arrow triangle fill |
| `arrow` | Arrow border/outline |

### Dark mode

The defaults carry no `dark:` variants: they are theme tokens that switch with the theme. Content uses `bg-cl-bg-elevated`, `border-cl-border-strong` and `text-cl-text`; the arrow uses `fill-cl-bg-elevated stroke-cl-border-strong`.

---

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus to the trigger, which shows the tooltip — hover is not the only way in. |
| `Escape` | Hides one tooltip per press, the newest open one that is on screen (one scrolled out of view lets the key through). Hides it while the trigger keeps focus. From a link inside the tooltip, focus returns to the trigger. Always: there is no prop to turn it off, because WCAG 1.4.13 requires hover or focus content to be dismissible. |
| `Tab`, `Shift+Tab` inside the tooltip | Past either end of its content, focus goes back through the trigger, so it is never left on the page body. |

---

## Accessibility

- `role="tooltip"` on the content element
- `aria-describedby` links trigger to tooltip via generated ID
- Arrow is `aria-hidden="true"`
- Keyboard: tooltip shows on focus, hides on blur/Escape
- Respects `prefers-reduced-motion`

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Tooltip clipped | Parent has `overflow: hidden` | Set `portal={true}` (default) |
| Tooltip flickers | Delay too short | Increase `delayDuration` |
| Arrow wrong color | Custom bg without arrow match | Set `arrowColor` to match `content` bg |
| Tooltip on non-interactive element | Wraps a `div` | Use `asChild` or ensure child is focusable |
| Focusing a nested button announces no tooltip | The focusable element is not the Tooltip's direct child | Make it the child and set `asChild` |

---

## Demo Reference

**File:** `src/pages/demo/TooltipDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Basic | `title="Basic Usage"` |
| Positions | `title="Positions"` |
| Alignment | `title="Alignment"` |
| Arrow | `title="Arrow"` |
| Delays | `title="Delay Duration"` |
| Rich content | `title="Rich HTML Content"` |
| Custom styling | `title="Custom Styling"` |
| Shadows | `title="Shadow Presets"` |

| File | Contains |
|------|----------|
| `Tooltip.tsx` | Main component with positioning, portal, animation |
| `utils/types.ts` | TooltipProps, TooltipClasses |
| `utils/constants.ts` | DEFAULT + UNSTYLED classes, shadow presets |
