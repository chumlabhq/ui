# Breadcrumb

> A navigation trail showing the user's current location in a hierarchy. Supports truncation with a dropdown for collapsed items, custom separators, icons, links, tooltips, and full style customization.

**Category:** Navigation
**Keywords:** breadcrumb, navigation, trail, path, hierarchy, crumb, truncation

---

## Quick Answer

Pass an `items` array of `{ id, label }` objects. The last item is treated as the active page. Use `maxVisible` to collapse long trails into a dropdown. Works out-of-the-box with zero configuration beyond `items`.

---

## Import

```tsx
import { Breadcrumb } from "@chumlab/ui/breadcrumb";
import type { BreadcrumbItem } from "@chumlab/ui/breadcrumb";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { Breadcrumb } from "@chumlab/ui/breadcrumb";

export default function PageHeader() {
  return (
    <Breadcrumb
      items={[
        { id: "home", label: "Home" },
        { id: "products", label: "Products" },
        { id: "electronics", label: "Electronics" },
        { id: "phones", label: "Phones" },
      ]}
      onItemClick={(item) => console.log("Navigate to:", item.label)}
    />
  );
}
```

This renders correctly with no additional props, classes, or setup. The last item ("Phones") is automatically styled as the active page.

---

## Prop Constraints (critical for correct usage)

| Prop | Constraint |
|------|-----------|
| `items` | **Required.** Must have at least one item. Last item is always treated as the active/current page. |
| `maxVisible` | When total items exceed this, middle items collapse into an ellipsis dropdown. First item and last N-1 items remain visible. |
| `separator` | One prop for text or an icon between items, rendered as given. `iconSize` sizes only the default chevron. |
| `href` on items | Renders the item as `<a>` instead of `<button>`. Disabled items always render as `<button>` regardless of `href`. |
| `item.onClick` | Per-item click overrides the global `onItemClick`. Both can coexist — per-item runs first. |
| `showTooltips` | Enables tooltips globally. Individual items still need `tooltip` content set. |
| `dropdownSide` | Only affects the collapsed items dropdown, not individual items. Options: top, bottom, left, right. |

---

## Data Attributes (for CSS selectors and testing)

- `data-truncated="true"` — on root `<nav>` when items are truncated
- `data-dropdown-open="true"` — on root `<nav>` when ellipsis dropdown is open
- `data-state="active|inactive"` — on each item (last item is "active")
- `data-position` — `"top"`, `"bottom"`, `"left"` or `"right"` on the collapsed-items menu (`role="menu"`): the `dropdownSide` that was asked for (`data-side` carries the side it landed on after a flip)
- `data-breadcrumb-dropdown-id` — on that menu, the same id as the ellipsis trigger's `aria-controls`
- `data-side="top" | "bottom"` — on that menu's surface, the side it was placed on after any flip
- `data-disabled="true"` — on disabled items
- `data-clickable="true"` — on interactive (non-active, non-disabled) items
- `aria-current="page"` — on the last (active) item

**DOM nesting:** `<nav>` → `<ol>` → `<li>` items interleaved with `<li role="presentation">` separators

---

## All Props

<!-- generated from Breadcrumb.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` **(required)** | `BreadcrumbItem[]` | — | List of breadcrumb items to render. |
| `maxVisible` | number | `4` | Maximum visible items before collapsing into an ellipsis dropdown. |
| `separator` | `ReactNode` | — | Replaces the default chevron between items: text or an icon, rendered as given. `iconSize` sizes the default one. |
| `onItemClick` | `(item: BreadcrumbItem) => void` | — | Called when a breadcrumb item is clicked. |
| `aria-label` | string | — | Accessible label for the breadcrumb nav element. |
| `classes` | `BreadcrumbClasses` | — | CSS class overrides for breadcrumb sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |
| `className` | string | — | CSS class for the root element. |
| `style` | `CSSProperties` | — | Inline styles for the root element. |
| `ellipsisIcon` | `ReactNode` | — | Replaces the collapsed-items button's glyph. Rendered as given; `iconSize` sizes the default one. |
| `iconSize` | number \| string | `16` | Size of breadcrumb icons. |
| `showTooltips` | boolean | `true` | Enables tooltips on breadcrumb items. |
| `tooltipSide` | `"top"` \| `"right"` \| `"bottom"` \| `"left"` | `"bottom"` | Default tooltip position for all items. |
| `tooltipOffset` | number | `4` | Default tooltip offset in pixels. |
| `defaultTooltipProps` | `BreadcrumbTooltipProps` | — | Default tooltip configuration for all items. |
| `ellipsisTooltip` | `ReactNode` | — | Tooltip content for the ellipsis button. |
| `ellipsisTooltipProps` | `BreadcrumbTooltipProps` | — | Tooltip configuration for the ellipsis button. |
| `dropdownSide` | `"top"` \| `"bottom"` \| `"left"` \| `"right"` | `"top"` | Position of the overflow dropdown. |
| `dropdownZIndex` | number | `50` | Z-index of the overflow dropdown. |
| `portalContainer` | `HTMLElement \| null` | — | Portal container for the dropdown. |
| `keepMounted` | boolean | `false` | Keeps the collapsed-items menu mounted while closed. |
| `ellipsisAriaLabel` | string | `"Show collapsed breadcrumb items"` | Accessible label for the ellipsis button. |
| `onDropdownOpenChange` | `(open: boolean) => void` | — | Called when the dropdown open state changes. |

## Ref API

Forwards ref to the root `<nav>` element:

```tsx
const navRef = useRef<HTMLElement>(null);
<Breadcrumb ref={navRef} items={items} />
// navRef.current is the <nav> DOM element
```

---

## Class overrides

### Slot → element

| Slot | Element |
|------|---------|
| `root` | The `<nav>` container. |
| `list` | The `<ol>`. |
| `item` | A non-active item. |
| `link` | An item rendered as an anchor, when it has `href`. |
| `itemIcon` | An item's icon. |
| `separator` | The separator between items. |
| `ellipsis` | The `<li>` standing in for collapsed items. |
| `ellipsisTrigger` | The button inside it. |
| `content` | The menu those collapsed items open into. |
| `collapsedItem` | One item inside that menu. |

There is no `linkAndItem` slot. The anchor's combined class is composed
internally from `item` and `link`; override those two.

---


## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### How class merging works

1. **Default** (`unstyled=false`, no `classes`): Uses `DEFAULT_BREADCRUMB_CLASSES` with dark mode support.
2. **Partial override** (`unstyled=false`, partial `classes`) — your classes compose with that slot's defaults; slots you don't name keep theirs.

**A plain utility of yours wins over every default in its group on that slot, states included.**
`classes={{ control: "bg-green-500" }}` paints green in every state, where a default
`data-[state=checked]:` background would otherwise keep winning. To restyle one state only,
pass that state's own variant (`data-[state=checked]:bg-green-500`). Defaults in other groups stay.

3. **Unstyled** (`unstyled=true`): All slots empty. You provide everything.

```tsx
// `item` carries the base AND 2 state variants. Overriding it
// replaces all of them, so write them together:
<Breadcrumb
  items={items}
  classes={{
    item:
      "rounded-cl-md px-2 py-1 " +           // base
      "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed " +
      "data-[state=active]:text-cl-accent ",
  }}
/>

// Passing only `item: "data-[disabled]:…"` drops the base and the other
// 1 states.
```

### Slot → visual mapping

```
┌─ root ──────────────────────────────────────────────────────┐
│                                                              │
│  ┌─ list (<ol>) ──────────────────────────────────────────┐ │
│  │                                                         │ │
│  │  [item/link] [separator] [ellipsisTrigger] [separator]  │ │
│  │  [item/link] [separator] [item data-state=active]      │ │
│  │                                                         │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌─ content (portal) ──────────────────────────────────┐   │
│  │  [collapsedItem] [collapsedItem] ...                    │   │
│  └───────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

| "I want to change..." | Slot to use | Notes |
|------------------------|-------------|-------|
| Trail container layout | `list` | Flex container for items + separators. |
| Inactive item styling | `item` | Buttons/spans for non-link, non-active items. |
| Active (last) item styling | `item` + `data-[state=active]:` | The current page is the same slot in a state. |
| Disabled item look |  | Appended to `item` class when disabled. |
| Link items (with href) | `link` | Anchors — separate slot from `item`. |
| Separator icon/text | `separator` | Between each item. |
| Icon inside items | `itemIcon` | Applied to the icon wrapper span. |
| Ellipsis "..." button | `ellipsisTrigger` | The collapse trigger. |
| Collapsed items dropdown | `content` | The portal-rendered menu container. |
| Items inside dropdown | `collapsedItem` | Each collapsed item in the menu. |

### Dark mode

Default classes use Tailwind `dark:` prefix. Activated by `<html class="dark">`.

```tsx
<Breadcrumb
  items={items}
  classes={{
    item: "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 data-[state=active]:text-gray-900 data-[state=active]:font-semibold dark:data-[state=active]:text-white",
    content: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
  }}
/>
```

### Styling via data attributes

```tsx
// Highlight active item with data-state
<Breadcrumb items={items} classes={{
  item: "[&[data-state=active]]:font-bold [&[data-state=active]]:text-blue-600",
}} />
```

```css
/* Truncation-aware styling */
nav[data-truncated="true"] { border: 1px dashed orange; }
nav[data-dropdown-open="true"] .ellipsis-btn { background: blue; }
```

### Complete themed example: "Pill-style" breadcrumb

```tsx
<Breadcrumb
  items={items}
  onItemClick={handleClick}
  unstyled
  classes={{
    list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
    item: "px-3 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-all bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=active]:bg-blue-600 data-[state=active]:text-white",
    separator: "text-gray-300 dark:text-gray-600 mx-0.5",
    ellipsisTrigger: "px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer",
    content: "rounded-xl shadow-lg py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
    collapsedItem: "px-3 py-2 text-sm cursor-pointer text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700",
  }}
/>
```

---

## Patterns

### Truncated trail with dropdown callback

```tsx
<Breadcrumb
  items={deepPath}
  maxVisible={3}
  onDropdownOpenChange={(open) => console.log("Dropdown:", open ? "opened" : "closed")}
  onItemClick={(item) => router.push(item.href ?? "/")}
/>
```

### Items with icons

```tsx
const items: BreadcrumbItem[] = [
  { id: "home", label: "Home", icon: <HomeIcon className="w-4 h-4" /> },
  { id: "docs", label: "Docs", icon: <FolderIcon className="w-4 h-4" /> },
  { id: "api", label: "API Reference" },
];

<Breadcrumb items={items} />
```

### Link-based navigation

```tsx
<Breadcrumb
  items={[
    { id: "home", label: "Home", href: "/" },
    { id: "blog", label: "Blog", href: "/blog" },
    { id: "post", label: "Current Post" },
  ]}
/>
```

### Custom separator

```tsx
// String separator
<Breadcrumb items={items} separator={<span className="mx-1 text-gray-400">/</span>} />

// An icon goes through the same prop, rendered as given (iconSize sizes only the default chevron)
<Breadcrumb items={items} separator={<ArrowRightIcon size={14} />} />
```

### Loading state

```tsx
{isLoading ? (
  <div className="flex items-center gap-2">
    <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
  </div>
) : (
  <Breadcrumb items={items} onItemClick={handleClick} />
)}
```

---

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves through the crumbs, and to the ellipsis trigger when the trail is collapsed. |
| `Enter` | Follows a link crumb, as a native link does. |
| `Enter`, `Space` | Activates a button crumb; on the ellipsis, opens the collapsed-items menu; inside the menu, activates the focused item and returns focus to the ellipsis. |
| `ArrowDown` | On the ellipsis, opens the menu. |
| `ArrowDown`, `ArrowUp` | Moves between items inside the open menu. |
| `Home`, `End` | Jumps to the first or last item in the menu. |
| Printable characters | Inside the menu, moves to the next item whose label starts with the typed text (typeahead). |
| `Tab`, `Shift+Tab` | Inside the menu, closes it: `Tab` moves to the tab stop after the ellipsis, `Shift+Tab` returns to the ellipsis. |
| `Escape` | Closes the menu and returns focus to the ellipsis. Always: there is no prop to turn it off, because the APG menu button pattern requires Escape to close the menu. |

---

## Accessibility

- **Landmark:** `<nav aria-label="Breadcrumb">` — configurable via `aria-label` prop
- **Semantic list:** `<ol>` with `<li>` for screen reader enumeration
- **Current page:** Last item has `aria-current="page"`
- **Separators:** `role="presentation"` and `aria-hidden="true"` — hidden from screen readers
- **Ellipsis button:** `aria-haspopup="menu"`, `aria-expanded`, customizable `aria-label`
- **Dropdown items:** `role="menuitem"` with full keyboard navigation
- **Keyboard:** ArrowDown/Up navigates dropdown, Home/End jump to first/last, Escape closes dropdown and refocuses ellipsis, Tab closes dropdown
- **Disabled items:** `aria-disabled="true"`, `tabIndex={-1}`, skipped in keyboard navigation

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Last item is clickable | Expected behavior — it renders as a span, not interactive | Active item has `cursor-default`. Style it with `item` and a `data-[state=active]:` variant. |
| Truncation not working | Items count ≤ `maxVisible` | Reduce `maxVisible` or add more items. |
| Dropdown appears off-screen | Default position doesn't fit viewport | Change `dropdownSide` to `"bottom"`, `"left"`, or `"right"`. |
| Custom separator not showing | Passed `separator` as string, not ReactNode | Wrap in JSX: `separator={<span>/</span>}` not `separator="/"`. |
| Icons missing in dropdown items | Icons are included — check if CSS hides them | Icons from collapsed items render in the dropdown by default. |
| Per-item onClick not firing | Item is disabled | Disabled items prevent all click handlers. |
| `classes.link` not applying | Item has no `href` | `link` slot only applies to items with `href`. Use `item` for non-link items. |
| Styles wrong after overriding one slot | Your class composes with the slot's defaults; only a utility in the same group replaces a default | Pass the utility that conflicts (a plain one overrides every state too), or use `unstyled` to start from nothing |

---

## Demo Reference

**File:** `src/pages/demo/BreadcrumbDemo.tsx`

| Feature | Search for | What you'll find |
|---------|-----------|------------------|
| Minimal example | `title="Basic Usage"` | 4-item trail, onItemClick |
| Collapsed trail | `title="Truncation (maxVisible)"` | maxVisible with dropdown |
| Item icons | `title="With Icons"` | icon + iconPosition props |
| Icons in dropdown | `title="Icons + Truncation"` | Icons preserved in collapsed menu |
| Custom ReactNode items | `title="Custom Content"` | content prop with badges |
| Anchor links | `title="With Links"` | href renders as `<a>` |
| Per-item handlers | `title="Per-Item Click Handlers"` | item.onClick overriding global |
| Hover tooltips | `title="Tooltips"` | showTooltips + per-item tooltip |
| Ellipsis tooltip | `title="Ellipsis Tooltip"` | ellipsisTooltip prop |
| Disabled items | `title="Disabled Items"` | disabled in trail and dropdown |
| Dropdown direction | `title="Dropdown Position"` | top, bottom, left, right |
| Custom separator | `title="Custom Separator"` | String and icon separators |
| Icon sizing | `title="Icon Size"` | iconSize prop |
| Pill theme | `title="Pill Style"` | Custom pill-shaped classes |
| Colored theme | `title="Colored Theme"` | Blue-themed with background |
| Full-featured | `title="Combined: Tooltips + Icons + Truncation"` | Icons + tooltips + truncation |
| Dropdown callback | `title="onDropdownOpenChange"` | Open/close state tracking |

**Source files:**

| File | Contains |
|------|----------|
| `Breadcrumb.tsx` | Main component — rendering, truncation, dropdown, keyboard, portal |
| `components/BreadcrumbItemContent.tsx` | Item content renderer (label, icon, custom content) |
| `icons.tsx` | ChevronRightIcon, EllipsisIcon SVGs |
| `utils/types.ts` | All TypeScript interfaces |
| `utils/constants.ts` | Default classes, unstyled classes |
