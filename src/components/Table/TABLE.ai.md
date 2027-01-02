# Table

> A feature-rich data table with sorting, filtering, selection, pinned columns, row expansion, drag-and-drop, inline editing, column resizing, infinite scroll, and full style customization. Built on TanStack Table.

**Category:** Display
**Keywords:** table, data table, grid, sorting, filtering, selection, pinned columns, row expansion, drag and drop, column resize, infinite scroll, pagination, CSV export

---

## Quick Answer

Use `<Table columns={[...]} data={[...]} />` for a data table. Built on TanStack Table with built-in sorting, row selection, column pinning, row expansion, drag-and-drop reordering, inline editing, column resizing, infinite scroll, search, and CSV export. Pair with `<Pagination>` for paged data. Works out-of-the-box with built-in Tailwind styles.

---

## Import

```tsx
import { Table } from "@chumlab/ui/table";
import { Pagination } from "@chumlab/ui/pagination";
import type { ColumnDef } from "@tanstack/react-table";
```

---

## Basic Usage (copy-paste ready)

```tsx
import { Table } from "@chumlab/ui/table";
import type { ColumnDef } from "@tanstack/react-table";

interface User { name: string; email: string; }

const columns: ColumnDef<User>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
];

const data: User[] = [
  { name: "Alice", email: "alice@example.com" },
  { name: "Bob", email: "bob@example.com" },
];

export default function Example() {
  return <Table columns={columns} data={data} />;
}
```

---

## Prop Constraints (critical for correct usage)

| Prop | Constraint |
|------|-----------|
| `columns` + `data` | **Required.** TanStack `ColumnDef<TData>[]` and `TData[]`. |
| `sortable` | Enables column sorting. Combine with `onSortingChange` for controlled. |
| `manualSorting` | When true, sorting is server-side; table won't sort locally. |
| `pinnedColumns` | Array of column IDs to pin left. Requires `onPinnedColumnsChange` for interactive. |
| `expandable` + `renderExpandedRow` | Both needed for row expansion. |
| `reorderable` + `onRowReorder` | Both needed for drag-and-drop row reordering. |
| `editable` + `onCellEdit` | Both needed for inline cell editing. |
| `resizable` | Enables column resize handles. |
| `stickyHeader` | Requires `maxHeight` to be meaningful. |
| `infiniteScroll` + `onLoadMore` + `hasMore` | All three for infinite scroll. |
| `showSearch` | Enables built-in search bar. |
| `classes` | Per-slot classes. They compose with each slot's defaults; a conflicting utility of yours wins. |

---

## Data Attributes (for CSS selectors and testing)

Each is written or absent, never `"false"`.

**Table root** (`data-table-container`, the `role="region"`):
- `data-striped` — when `striped`
- `data-size="sm" | "md" | "lg"` — from `size`
- `data-mobile-view` — on the region instead, when the mobile card view is showing

**Header cells** (`role="columnheader"`):
- `data-sorted="asc" | "desc"` — the column the table is sorted by; its sort icon shows the direction
- `data-pinned` — a pinned column's header
- `data-column-index` — the column's position, from 0
- the pin button carries `data-state="active"` while its column is pinned; the filter button carries `data-active` while its column has a filter, and so does its icon

**Row-selection checkbox** (`selectionMode="multiple"` with no `renderCheckboxIcon`): it is the library's `Checkbox` (see CHECKBOX.ai.md) and carries its attributes:
- `data-checked`, `data-indeterminate` (the header box while some rows are selected), `data-disabled` — on the root and the box
- `data-readonly`, `data-error`, `data-valid`, `data-loading`, `data-shape`, `data-reduce-motion` — Checkbox's own; Table sets none of them, so in a table they stay absent or at Checkbox's defaults
- `data-checkbox-spinner` — Checkbox's spinner, only while a box is `loading`; a table never sets it
- `data-invalid` / `data-valid` — on its message regions, only while one holds a message (a table row's box never has one)

**Rows** (`role="row"`):
- `data-selected` — a selected row; it takes the accent fill
- `data-clickable` — when `onRowClick` is provided
- `data-striped` — an alternating row when `striped` is on; it takes the hover tint
- `data-state="open" | "closed"` — an expandable row's expansion
- `data-group-row` — a group header row, when `groupBy` is set
- `data-dragging` — the row being dragged during a reorder; it dims
- `data-drop-target="before" | "after"` — the row the dragged row would land on, and on which side of it
- `data-expanded-content` — the row a `renderExpandedRow` renders into

**Cells** (`role="gridcell"`):
- `data-highlighted` — the keyboard position in the grid; focus is on it
- `data-editing` — the cell being edited; it holds the edit input, which carries `data-edit-input`
- `data-editable` — a cell that can be edited: the table is `editable`, the column is one of `editableColumns` when that is set, and it is not a selection, expand or drag column
- `data-grouped` — the cell a row is grouped by

**Controls:**
- `data-expanded` — on the expand button while its row is expanded; the icon turns
- `data-drag-handle` — the row-reorder handle
- `data-resize-handle` — a column's resize separator; its bar carries `data-resizing` while a mouse drag resizes the column, and paints the accent
- `data-interactive` — the label of a custom selection checkbox

**Regions:** `data-table-search` holds the search field, with `data-side="start" | "end"` for its icon; `data-table-filter-content` is the filter panel; `data-table-footer` the `<tfoot>`; `data-loading-more` the infinite-scroll loader; `data-mobile-card` each card in the mobile view; `data-testid="table-container"` the element that scrolls.

DOM nesting: `container > flex(pinned + unpinned(overflow-x-auto) + pinnedRight) > table > thead > tr > th + tbody > tr > td`

---

## All Props

<!-- generated from Table.schema.json — edit the schema, not this table -->

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `ColumnDef<TData>[]` | — | TanStack ColumnDef array defining table columns. |
| `data` | `TData[]` | — | Array of row data objects. |
| `loading` | boolean | `false` | Whether the table is in a loading state showing shimmer rows. |
| `showHeader` | boolean | `true` | Whether to show the table header row. |
| `pinnedColumns` | `string[]` | — | Column IDs to pin to the inline start: the left in a left-to-right page, the right in a right-to-left one. |
| `onPinnedColumnsChange` | `(pinnedColumns: string[]) => void` | — | Fires when a pin button is pressed, with the full new `pinnedColumns` array: the column appended when pinned, removed when unpinned. |
| `pinnableColumns` | `string[]` | — | Column IDs that are allowed to be pinned. |
| `maxPinnedColumns` | number | `3` | Maximum number of columns that can be pinned simultaneously. |
| `onCursorPositionChange` | `(position: { x: number; y: number; } \| null) => void` | — | Fires as the pointer moves over the table, with its position relative to the root; `null` when it leaves. |
| `onHeaderHoverChange` | `(isOverHeader: boolean) => void` | — | Fires with whether the pointer is over the header row. |
| `emptyContent` | `ReactNode` | — | Content shown when the table has no data. |
| `aria-label` | string | `"Data table"` | The grid's accessible name; pinned parts append " - Pinned columns" and so on. |
| `id` | string | — | The region's id. |
| `aria-labelledby` | string | — | Ids of the elements that name the region; wins over `aria-label`. |
| `aria-describedby` | string | — | Ids of the elements that describe the region. |
| `caption` | string | — | Accessible caption rendered as a visually hidden <caption> element. |
| `getRowId` | `(row: TData) => string` | — | Function to derive a unique row ID. |
| `selectedRowId` | string \| null | — | ID of the currently selected row (single selection). |
| `onRowClick` | `(rowData: TData) => void` | — | Callback fired when a row is clicked. |
| `onRowHover` | `(rowIndex: number \| null, rowRef?: RefObject<HTMLTableRowElement> \| undefined) => void` | — | Callback fired when a row is hovered. |
| `floatingActions` | `ReactNode` | — | Floating action elements displayed on row hover. |
| `floatingActionsHovered` | boolean | `false` | Whether the floating actions area is being hovered. |
| `popupOpen` | boolean | `false` | Set while a popup opened from `floatingActions` is open, so the hovered row and cursor tracking hold still. |
| `maxWidth` | string \| number | — | Maximum width of the table container. |
| `maxHeight` | string \| number | — | Maximum height of the table container. |
| `minHeight` | string \| number | — | Minimum height of the table container. |
| `hideVerticalScrollbar` | boolean | `false` | Whether to hide the vertical scrollbar. |
| `hideHorizontalScrollbar` | boolean | `false` | Whether to hide the horizontal scrollbar. |
| `stickyHeader` | boolean | `false` | Whether the header row sticks to the top when scrolling. |
| `classes` | `TableClasses` | — | CSS class overrides for table sub-elements. |
| `unstyled` | boolean | `false` | Removes all default styling. |
| `style` | `CSSProperties` | — | Inline styles applied to the root container. |
| `pinIcon` | `ReactNode` | — | Replaces the pin button's glyph. Rendered as given; also used for pinned columns unless `pinnedIcon` is set. |
| `pinnedIcon` | `ReactNode` | — | Replaces the pin button's glyph on a pinned column. Rendered as given. |
| `shimmerCount` | number | `10` | Number of shimmer rows to display while loading. |
| `className` | string | — | CSS class for the root element. |
| `children` | `ReactNode` | — | Child elements. |
| `sortable` | boolean | `false` | Enable column sorting. |
| `onSortingChange` | `(sorting: SortingState) => void` | — | Callback when sorting state changes. |
| `sorting` | `SortingState` | — | Controlled sorting state. |
| `manualSorting` | boolean | `false` | When true, sorting is handled server-side. |
| `selectionMode` | `"single"` \| `"multiple"` \| `"none"` | `"none"` | Row selection mode. `"multiple"` adds checkboxes; `"single"` selects the row pressed, or the row of the cell Enter is pressed on. |
| `selectedRowIds` | `string[]` | — | Array of selected row IDs (controlled). |
| `onSelectedRowIdsChange` | `(selectedRowIds: string[]) => void` | — | Fires with the new `selectedRowIds` when selection changes. |
| `selectAllMode` | `"page"` \| `"all"` | `"page"` | What the header checkbox toggles. Table never paginates, so both modes select every row the filters leave; they differ only under `groupBy`, where "page" also marks the group rows selected and "all" selects the data rows alone. `onSelectedRowIdsChange` reports data rows in both. Defaults to "page". |
| `globalFilter` | string | — | Global filter value for searching across all columns. |
| `onGlobalFilterChange` | `(value: string) => void` | — | Callback when global filter changes. |
| `columnFilters` | `ColumnFiltersState` | — | Controlled column filters state. |
| `onColumnFiltersChange` | `(filters: ColumnFiltersState) => void` | — | Callback when column filters change. |
| `filterable` | boolean | `false` | Has no effect: filtering is always on (a `globalFilter` or `columnFilters` applies whatever this is), and the per-column filter menus come from `filterableColumns`. |
| `filterableColumns` | `Record<string, { options: { label: string; value: string; }[]; multi?: boolean \| undefined; }>` | — | Map of column ID to filter options configuration. |
| `renderFilterIcon` | `(state: { active: boolean; className: string; }) => ReactNode` | — | Draws the column filter button's icon. `active` is true while the column has a filter applied. |
| `renderColumnFilter` | `(columnId: string, currentValues: string[], setValues: (values: string[]) => void) => ReactNode` | — | Custom filter dropdown renderer. |
| `expandable` | boolean | `false` | Enable row expansion. |
| `expandedRowIds` | `string[]` | — | Array of expanded row IDs (controlled). |
| `onExpandedRowIdsChange` | `(expandedRowIds: string[]) => void` | — | Fires with the new `expandedRowIds` when a row expands or collapses. |
| `renderExpandedRow` | `(row: TData) => ReactNode` | — | Render function for expanded row content. |
| `renderExpandIcon` | `(state: { expanded: boolean; className: string; }) => ReactNode` | — | Draws the row expand button's icon, which can change with `expanded`. |
| `expandColumnPosition` | `"start"` \| `"end"` | `"start"` | Which end of the row the expand column sits at. `start` is the first column. |
| `expandOnRowClick` | boolean | `false` | Make the entire row clickable to toggle expansion. |
| `columnVisibility` | `Record<string, boolean>` | — | Controlled column visibility map (column ID to boolean). |
| `onColumnVisibilityChange` | `(visibility: Record<string, boolean>) => void` | — | The table renders no control for this. Fires when a column's `header` or `cell` render calls `column.toggleVisibility()`. |
| `striped` | boolean | `false` | Alternate row background colors. |
| `stripedClassName` | string | — | Custom CSS class for striped rows. |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Cell padding and text size. |
| `pinnedEndColumns` | `string[]` | — | Column IDs to pin to the inline end: the right in a left-to-right page, the left in a right-to-left one. |
| `editable` | boolean | `false` | Enable inline cell editing: double-click a cell, or press Enter or F2 on it. |
| `editableColumns` | `string[]` | — | Column IDs that are editable. |
| `onCellEdit` | `(rowId: string, columnId: string, value: unknown) => void` | — | Fires when an edit commits a changed value. An edit ending on the value it started with is not reported. |
| `resizable` | boolean | `false` | Enable column resizing via drag handles. |
| `columnSizing` | `ColumnSizingState` | — | Controlled column sizing state. |
| `onColumnSizingChange` | `(sizing: ColumnSizingState) => void` | — | Callback when column sizing changes. |
| `manualPagination` | boolean | `false` | Has no effect: Table never paginates, and renders every row of `data`. Pass one page of rows and drive it with Pagination. |
| `manualFiltering` | boolean | `false` | When true, filtering is handled server-side. |
| `columnOrder` | `string[]` | — | Controlled column order (array of column IDs). |
| `onColumnOrderChange` | `(order: string[]) => void` | — | The table renders no control for this. Fires when a column's `header` or `cell` render calls `table.setColumnOrder()`. |
| `reorderable` | boolean | `false` | Enable row drag-and-drop reordering. |
| `onRowReorder` | `(fromIndex: number, toIndex: number) => void` | — | Callback when a row is reordered. |
| `dragColumnPosition` | `"start"` \| `"end"` | `"start"` | Which end of the row the drag handle column sits at. |
| `showFooter` | boolean | `false` | Show the table footer. |
| `footerContent` | `ReactNode` | — | Custom footer content for <tfoot>. Rows (a <tr>, a fragment of <tr>s, or an array of them) render directly in <tfoot>; anything else (text, or any other element) is placed in one full-width row. |
| `onContextMenu` | `(event: MouseEvent<Element, MouseEvent>, row: TData) => void` | — | Callback on right-click of a row. |
| `copyOnClick` | boolean | `false` | Enable single-click cell copy to clipboard. |
| `onCellCopy` | `(value: string, rowId: string, columnId: string) => void` | — | Callback after a cell value is copied. |
| `infiniteScroll` | boolean | `false` | Enable infinite scroll loading. |
| `onLoadMore` | `() => void` | — | Callback when user scrolls near the bottom. |
| `hasMore` | boolean | `false` | Whether there is more data to load. |
| `loadingMore` | boolean | `false` | Whether more data is currently being loaded. |
| `infiniteEndContent` | `ReactNode` | — | Content shown when all data is loaded. |
| `responsiveBreakpoint` | number | — | Viewport width below which the table renders as card layout. |
| `renderMobileCard` | `(row: TData) => ReactNode` | — | Render function for mobile card layout. |
| `groupBy` | `string[]` | — | Column IDs to group rows by. |
| `onGroupByChange` | `(groupBy: string[]) => void` | — | The table renders no control for this. Fires when a column's `header` or `cell` render calls `column.toggleGrouping()`. |
| `showSearch` | boolean | `false` | Show a built-in search bar above the table. |
| `searchPlaceholder` | string | `"Search..."` | Placeholder text for the search bar. |
| `searchIconPosition` | `"start"` \| `"end"` \| `"none"` | `"start"` | Which end of the search field the icon sits at, or `none`. |
| `renderCheckboxIcon` | `(state: { checked: boolean; indeterminate: boolean; className?: string \| undefined; }) => ReactNode` | — | Draws the multi-row selection checkboxes in place of the native box. |
| `checkboxColor` | string | — | Simple color customization for the default checkbox. |
| `dragHandleIcon` | `ReactNode` | — | Replaces the drag handle's glyph. Rendered as given. |
| `searchIcon` | `ReactNode` | — | Replaces the search field's magnifier. Rendered inside a box carrying `classes.searchIcon`, which positions it in the field. |
| `onSearchClear` | `() => void` | — | Callback when the search clear button is clicked. |
| `loadingMoreContent` | `ReactNode` | — | Custom content for the loading more indicator. |
| `ref` | `Ref<HTMLDivElement>` | — | The table's outer container `<div>`, the element `className` and `style` land on. |

## Styling Guide

> **A plain utility replaces the library's for that property, in every state.**
> `classes={{ slot: "text-red-500" }}` drops the library's `hover:text-…` and
> `data-[state=…]:text-…` on that slot as well — otherwise they would sit beside
> your class and win in their own state, leaving your override in the DOM and
> inert. Pass your own variant to keep one: `"text-red-500 hover:text-red-400"`.
> A variant YOU pass is never dropped.

### How class merging works

1. **Default** — uses `DEFAULT_TABLE_CLASSES`
2. **Partial override** — your classes compose with that slot's defaults; slots you don't name keep theirs.
3. **Unstyled** — all slots empty, you build from scratch

### Key slots

| "I want to change..." | Slot to use |
|------------------------|-------------|
| Root container | `root` |
| Table element | `list` |
| Header row/cell | `header`, `headerCell` |
| Body row/cell | `item`, `cell` |
| Selected row | `selectedRow` |
| Pinned columns | `pinnedRegion`, `pinnedList` |
| Scrollable area | `scrollRegion` (has `overflow-x-auto`) |
| Empty state | `empty` |
| Shimmer loading | `loading`, `loadingRow`, `loadingItem`, `loadingBar` |
| Search bar | `searchInput`, `searchInput` |

### Responsive behavior

The table uses a flex layout with `overflow-x-auto` on the unpinned container, allowing horizontal scroll on mobile. Cell content uses `whitespace-nowrap` by default.

### Dark mode

Defaults use Tailwind `dark:` prefix. When overriding, always provide both variants.

---

## Patterns

### With pagination

```tsx
const [page, setPage] = useState(1);
const [rows, setRows] = useState(10);
const paginatedData = data.slice((page - 1) * rows, page * rows);
<Table columns={columns} data={paginatedData} />
<Pagination value={page} totalPages={Math.ceil(data.length / rows)} onValueChange={setPage} />
```

### Sortable with controlled state

```tsx
const [sorting, setSorting] = useState<SortingState>([]);
<Table columns={columns} data={data} sortable sorting={sorting} onSortingChange={setSorting} />
```

### Row selection

```tsx
<Table columns={columns} data={data} selectionMode="multiple" onSelectedRowIdsChange={(rows) => console.log(rows)} />
```

### Column pinning

```tsx
const [pinned, setPinned] = useState<string[]>(["name"]);

<Table columns={columns} data={data} pinnableColumns={["name", "email"]} pinnedColumns={pinned} onPinnedColumnsChange={setPinned} />
```

---

## Keyboard Interactions

Cell navigation is on the grid itself; the controls inside a cell keep their own behaviour.

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves between the interactive elements — search, filter triggers, resize handles, the controls in a cell. |
| `ArrowLeft`, `ArrowRight` | Moves the focused cell along a row. `ArrowUp`/`ArrowDown` move up and down a column. |
| `Home`, `End` | Moves to the first or last cell in the row. |
| `Ctrl+Home`, `Ctrl+End` | Moves to the first cell in the first row, or the last cell in the last row. The header row is not part of this navigation: its sort, filter and pin buttons are reached with `Tab`. |
| `Enter` | Opens the focused control: a filter dialog, or an editable cell when `editable` is set. In the editor, commits the edit and returns focus to the cell. On any other cell, it does what pressing the row does: `onRowClick`, `expandOnRowClick`, and selecting the row under `selectionMode="single"`. |
| `F2` | Opens the focused cell's editor when `editable` is set. |
| `Tab`, `Shift+Tab` in the filter dialog | Move through its controls. Past either end the dialog closes and focus moves on from its trigger. |
| `Escape` | Closes the filter dialog and returns focus to its trigger, or abandons an edit in progress and returns focus to the cell. Always: there is no prop to turn it off, because the APG dialog pattern requires Escape to close the filter dialog. |
| `ArrowLeft`, `ArrowRight` on a resize handle | Resizes the column in steps, so column widths are reachable without a drag (SC 2.5.7). |

---

## Accessibility

- `role="columnheader"` with `aria-sort` on sortable headers
- `role="gridcell"` on body cells
- `role="checkbox"` with `aria-checked` (including "mixed") on selection checkboxes
- `aria-label` on sort, filter, select, expand, and drag buttons
- Pin buttons are named per column: `Pin <column> column`, `Unpin <column> column`, and, once `maxPinnedColumns` is reached, a disabled `Pin <column> column (limit of N reached)`
- `role="separator"` on column resize handles
- Keyboard: Tab between interactive elements

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Styles wrong after overriding one class | Your class composes with the slot's defaults; only a utility in the same group replaces a default | Pass the utility that conflicts (a plain one overrides every state too), or use `unstyled` to start from nothing |
| Table overflows on mobile | Many columns | Default `scrollRegion` has `overflow-x-auto` |
| Sorting not working | `sortable` not set | Add `sortable` prop |
| Server-side sort not triggering | Missing `manualSorting` | Set `manualSorting={true}` |
| Pinned columns not scrolling | Expected behavior | Pinned columns stay fixed; unpinned scroll |
| Row expansion not showing | Missing `renderExpandedRow` | Provide render function |
| Drag handle not showing | Missing `reorderable` | Add `reorderable` prop |

---

## Demo Reference

**File:** `src/pages/demo/TableDemo.tsx`

| Feature | Search for |
|---------|-----------|
| Basic | `title="Basic Usage"` |
| Row selection | `title="With Row Selection"` |
| Floating actions | `title="With Floating Actions"` |
| Pinned columns | `title="With Pinned Columns (Interactive)"` |
| Pagination | `title="With Pagination"` |
| Horizontal scroll | `title="Horizontal Scroll (Many Columns)"` |
| Sticky header | `title="Sticky Header"` |
| Loading/shimmer | `title="Loading State"` |
| Empty state | `title="Empty State (Fully Customizable)"` |
| Sorting | `title="Column Sorting"` |
| Checkbox selection | `title="Multi-Row Selection (Checkboxes)"` |
| Global search | `title="Global Search (Basic)"` |
| Row expansion | `title="Row Expansion"` |
| Column visibility | `title="Column Visibility (Toggle Checkboxes)"` |
| Striped rows | `title="Striped Rows (Default)"` |
| Density modes | `title="Density Modes"` |
| Column resizing | `title="Column Resizing (Basic)"` |
| Inline editing | `title="Inline Cell Editing"` |
| CSV export | `title="CSV Export"` |
| Drag & drop | `title="Row Drag & Drop (Default)"` |
| Footer/summary | `title="Footer / Summary Row"` |
| Context menu | `title="Context Menu"` |
| Infinite scroll | `title="Infinite Scroll"` |
| Built-in search | `title="Built-in Search Bar (Default)"` |

### Source file index

| File | Contains |
|------|----------|
| `Table.tsx` | Main component (2000+ lines), all features |
| `constants.ts` | DEFAULT + UNSTYLED class maps |
| `utils/types.ts` | TableProps, TableClasses, TableView, re-exports from TanStack |
| `utils.ts` | getColumnId, getSortDirection, exportTableToCSV, copyToClipboard |
| `FilterPanel.tsx` | The column-filter dialog, loaded on demand: it is portalled, it only exists after a filter is opened, and it owns its own focus, positioning and dismissal |
| `TableShimmer.tsx` | Loading skeleton component |
| `icons.tsx` | Sort, Pin, Expand, Drag, Search, Filter icons |
| `index.ts` | Public exports |
| `__tests__/` | Unit tests |
