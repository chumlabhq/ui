# TabPanel

> Accessible tab panel with icons, badges, tooltips, vertical orientation, keep-mounted panels, and roving tabindex.

**Category:** Navigation
**Keywords:** tabs, tab panel, tabbed interface, navigation tabs, tab list, tab content, vertical tabs, keep mounted

---

## Quick Answer

Use `<TabPanel tabs={[...]} defaultValue="home">{(tab) => ...}</TabPanel>` for a tabbed interface — panel content is a children render function. Supports controlled/uncontrolled, icons, count badges, vertical orientation, manual activation, tooltips, and responsive horizontal scrolling. Works out-of-the-box with built-in Tailwind styles.

---

## Import

```tsx
import { TabPanel } from "@chumlab/ui/tab-panel";
import type { Tab, TabPanelProps } from "@chumlab/ui/tab-panel";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { TabPanel } from "@chumlab/ui/tab-panel";

const tabs = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

export default function Example() {
  return (
    <TabPanel tabs={tabs} defaultValue="home">
      {(item) => <div style={{ padding: 16 }}>{item.label} content</div>}
    </TabPanel>
  );
}
```

---

## Prop Constraints (critical for correct usage)

| Prop | Constraint |
|------|-----------|
| `tabs` | **Required.** Array of `Tab` objects with unique `id`. |
| `value` + `onValueChange` | Controlled mode — both needed together. |
| `defaultValue` | Uncontrolled mode — do not combine with `value`. |
| `orientation` | `"horizontal"` (default) or `"vertical"`. |
| `activationMode` | `"automatic"` (default) or `"manual"` (Enter/Space to activate). |
| `children` | Render function `(tab) => ReactNode`. This is how panel content is rendered — not a `renderContent` prop or `content` on tab objects. |
| `renderTab` | Custom tab renderer. Receives `(props, defaultElement)`. |
| `keepMounted` | `false` (default) mounts only the active panel, `"visited"` keeps every panel opened so far, `true` mounts every panel including ones never opened. |
| `unstyled` | Strips all defaults. Must provide styling via `classes`. |

---

## Data Attributes (for CSS selectors and testing)

- `data-state="active"` / `data-state="inactive"` — on tab buttons
- `data-disabled` — on disabled tabs
- `data-orientation` — on tablist and root
- `data-reduce-motion="true"` — on the root, while reduced motion is in force
- `data-overflow="start" | "end" | "both"` — on a horizontal tablist that
  scrolls, naming the end(s) with tabs scrolled out of view (logical: `end` is
  the left in RTL). Absent when the row fits. The default `list` fades that
  edge; restyle with `data-[overflow=end]:…`
- `data-side` — on the content of a tab's tooltip (the library's `Tooltip`, see
  TOOLTIP.ai.md), the side it opened on after any flip
- `data-state` is also on the label, the icon and the count badge inside each
  tab, not only on the button — which is what makes
  `classes={{ count: "data-[state=active]:bg-cl-accent/10" }}` work

DOM nesting: `root > list(role="tablist") > item(role="tab") + indicator > content(role="tabpanel")`

### Slot → element

| Slot | Element |
|------|---------|
| `root` | The outer container. |
| `list` | The tablist strip holding every tab button. Carries `data-overflow` when it scrolls. |
| `item` | One tab button. Carries `data-state` and `data-disabled`. |
| `itemText` | The tab's label text, so it can be hidden at narrow widths without hiding the icon. |
| `itemIcon` | The icon inside a tab. |
| `count` | The count badge. Ships with shape only — no fill — so a filled badge is a `classes` override. |
| `indicator` | The active-tab indicator. |
| `content` | The panel below the strip. |

There is no `tabList`, `tab`, `tabActive`, `tabInactive`, `tabFocus`,
`tabDisabled`, `iconActive`, `iconInactive`, `countActive`, `countInactive` or
`panel` slot. State is a variant on a slot, not a slot of its own.

---

## All Props

<!-- generated from TabPanel.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tabs` **(required)** | `Tab[]` | — | Array of tab definitions. |
| `id` | string | — | HTML id attribute. |
| `value` | string | — | Controlled active tab ID. |
| `defaultValue` | string | — | Default uncontrolled active tab ID. |
| `onValueChange` | `(tabId: string) => void` | — | Callback fired when the active tab changes. |
| `children` | `ReactNode \| ((tab: Tab) => ReactNode)` | — | React.ReactNode \| ((tab: Tab) => ReactNode) — Tab panel content, either static or a render function. |
| `orientation` | `"horizontal"` \| `"vertical"` | `"horizontal"` | Layout orientation of the tab list. |
| `activationMode` | `"automatic"` \| `"manual"` | `"automatic"` | Whether tabs activate automatically on focus or require manual activation. |
| `loop` | boolean | `true` | Whether keyboard navigation loops from last tab to first. |
| `iconPosition` | `"start"` \| `"end"` | `"start"` | Which end of the tab label its icon sits at: `start` before the text, `end` after it. |
| `showZeroCount` | boolean | `false` | Whether to show a count badge when the count is zero. |
| `alwaysShowLabels` | boolean | `true` | Whether to always show tab labels (even when icons are present). |
| `showTooltips` | boolean | `true` | Whether to show tooltips on tabs. |
| `tooltipSide` | `"top"` \| `"bottom"` \| `"left"` \| `"right"` | `"bottom"` | Position of tab tooltips. |
| `tooltipOffset` | number | `4` | Offset distance for tab tooltips in pixels. |
| `disabled` | boolean | `false` | Whether the entire tab panel is disabled. |
| `reduceMotion` | boolean \| `"auto"` | `"auto"` | Controls motion preferences. 'auto' respects the user's OS setting. |
| `unstyled` | boolean | `false` | When true, removes all default styling. |
| `renderTab` | `(props: TabRenderProps, defaultElement: ReactElement<unknown, string \| JSXElementConstructor<any>>) => ReactNode` | — | Custom tab render function. |
| `aria-label` | string | — | Accessible label for the tab list. |
| `aria-labelledby` | string | — | ID of the element that labels the tab list. |
| `aria-describedby` | string | — | Ids of the elements that describe the tab list. |
| `classes` | `TabPanelClasses` | — | CSS class overrides for sub-elements. |
| `className` | string | — | CSS class for the root element. |
| `style` | `CSSProperties` | — | Inline styles applied to the root element. |
| `keepMounted` | `false` \| `"visited"` \| `true` | `false` | Which panels' content is in the DOM: `false` the active panel only, `"visited"` every panel opened so far, `true` every panel, including ones never opened. |

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### How class merging works

1. **Default** — uses `DEFAULT_TABPANEL_CLASSES`
2. **Partial override** — your classes compose with that slot's defaults; slots you don't name keep theirs.

**A plain utility of yours wins over every default in its group on that slot, states included.**
`classes={{ control: "bg-green-500" }}` paints green in every state, where a default
`data-[state=checked]:` background would otherwise keep winning. To restyle one state only,
pass that state's own variant (`data-[state=checked]:bg-green-500`). Defaults in other groups stay.

3. **Unstyled** — all slots empty, you build from scratch

```tsx
// `item` carries the base AND 3 state variants. Overriding it
// replaces all of them, so write them together:
<TabPanel
  tabs={tabs}
  classes={{
    item:
      "rounded-cl-md px-2 py-1 " +           // base
      "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed " +
      "data-[state=active]:text-cl-accent " +
      "data-[state=inactive]:text-cl-text-tertiary ",
  }}
/>

// Passing only `item: "data-[disabled]:…"` drops the base and the other
// 2 states.
```

### Slot → visual mapping

```
root (w-full)
├── list (role="tablist", flex overflow-x-auto)
│   └── item (role="item", relative shrink-0)
│       ├── itemIcon
│       ├── itemText
│       ├── count (badge)
│       └── indicator (absolute bottom, animated underline)
└── content (role="tabpanel", p-4)
```

| "I want to change..." | Slot to use |
|------------------------|-------------|
| Tab list container | `list` |
| Tab button | `item` |
| Tab focus ring | `tabFocus` |
| Tab label text | `itemText` |
| Tab icon | `itemIcon` |
| Count badge | `count` |
| Active underline | `indicator` |
| Panel content | `content` |

### Responsive sizing

Default tab list uses `overflow-x-auto` with `gap-6 sm:gap-8`. When the row scrolls, it fades 4rem at each edge that has tabs out of view (a mask keyed to `data-overflow`, mirrored in RTL), sets `scroll-padding-inline` to 4rem (`scroll-px-16`) so a tab scrolled to is not left under the fade, and scrolls the focused or selected tab into view inside the row. Tabs use `shrink-0` + `text-xs sm:text-sm` + `py-2.5 sm:py-3` for compact mobile sizing.

### Dark mode

Defaults use Tailwind `dark:` prefix. When overriding, always provide both variants.

---

## Patterns

### Controlled tabs

```tsx
const [active, setActive] = useState("home");
<TabPanel tabs={tabs} value={active} onValueChange={setActive}>{(item) => <p>{item.label}</p>}</TabPanel>
```

### With icons and badges

```tsx
const tabs = [
  { id: "home", itemText: "Home", itemIcon: HomeIcon, count: 3 },
  { id: "messages", itemText: "Messages", itemIcon: MailIcon, count: 12 },
];
```

### Keep panels mounted

`keepMounted` takes three values: `false` (default) mounts only the active panel, `"visited"` keeps every panel opened so far, and `true` mounts every panel, including ones never opened.

```tsx
<TabPanel tabs={tabs} keepMounted="visited">{(item) => <Panel id={item.id} />}</TabPanel>
```

### Vertical orientation

```tsx
<TabPanel tabs={tabs} orientation="vertical" />
```

---

## Keyboard Interactions

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves into the tab list, landing on the active tab, then out to the panel. |
| `ArrowRight`, `ArrowLeft` | Moves between tabs; a vertical list uses `ArrowDown`/`ArrowUp`, and right-to-left swaps the horizontal pair. With `activationMode="automatic"` the tab activates as focus lands. |
| `Home`, `End` | Moves to the first or last tab. |
| `Enter`, `Space` | Activates the focused tab under `activationMode="manual"`. |

---

## Accessibility

- `role="tablist"` with `aria-label`, `aria-orientation`
- `role="tab"` with `aria-selected`, `aria-controls`, `aria-disabled`
- A disabled tab, and every tab of a disabled TabPanel, is a disabled button: the arrow keys pass over it, and neither Tab nor a click focuses it
- `role="tabpanel"` with `aria-labelledby`
- Roving tabindex (one tabbable tab at a time)
- Arrow keys navigate tabs, Home/End jump
- Enter/Space activate in manual mode
- `focus-visible:ring-2` for keyboard focus
- Count badge has `aria-label="{count} items"`
- `aria-hidden="true"` on decorative indicator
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
| Tabs overflow on mobile | Many tabs | The default `list` scrolls and fades the edge with hidden tabs (`data-overflow`); reduce tabs or use vertical. |
| Panel content not rendering | Missing children render function | Pass `{(tab) => ...}` as children |
| Tab not activating on arrow key | `activationMode="manual"` | User must press Enter/Space |

---

## Demo Reference

**File:** `src/pages/demo/TabPanelDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Basic | `title="Basic Usage"` |
| Underlined | `title="Underlined Style"` |
| Pill style | `title="Pill Style"` |
| Boxed style | `title="Boxed Style"` |
| Icons start/end | `title="With Icons (Start)"` |
| Count badges | `title="With Count Badges (Hide Zero)"` |
| Tooltips | `title="With Tooltips (Bottom)"` |
| Disabled | `title="Disabled Tab"` |
| Gradient | `title="Gradient Style"` |
| Keyboard | `title="Keyboard Navigation"` |
| Dynamic tabs | `title="Dynamic Tabs (Add / Remove)"` |
| Vertical | `title="Vertical Orientation"` |
| Manual mode | `title="Manual Activation Mode"` |
| Custom rendering | `title="Custom Tab Rendering (renderTab)"` |
| Force/keep mount | `title="Force Mount (All Panels)"`, `title="Keep Mounted (Lazy Persist)"` |
| Classes | `title="classes Record"` |

### Source file index

| File | Contains |
|------|----------|
| `TabPanel.tsx` | Main component, keyboard nav, tooltip integration |
| `components/TabButton.tsx` | Individual tab button with ARIA |
| `utils/types.ts` | TabPanelProps, TabPanelClasses, Tab, TabRenderProps |
| `utils/constants.ts` | DEFAULT + UNSTYLED class maps |
| `index.ts` | Public exports |
