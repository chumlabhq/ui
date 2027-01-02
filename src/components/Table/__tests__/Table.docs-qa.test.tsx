/**
 * Defects the Table docs page QA pass found in the component itself (rounds 1
 * and 2): each test fails on the code before its fix.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ColumnDef } from "@tanstack/react-table";
import { Table } from "../index.js";
import { TABLE_SELECTION_CELL_STYLE } from "../constants.js";
import { setReducedMotion } from "../../../test/matchMedia.js";
import { lazyLoaded } from "../../../test/lazyLoads.js";

beforeEach(() => setReducedMotion(false));

interface Person {
  id: string;
  name: string;
  team: string;
}

const columns: ColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "team", header: "Team" },
];

const data: Person[] = [
  { id: "1", name: "Alice", team: "Core" },
  { id: "2", name: "Bob", team: "Core" },
  { id: "3", name: "Charlie", team: "Web" },
];

const getRowId = (row: Person) => row.id;
const bodyRows = (container: HTMLElement) => [...container.querySelectorAll("tbody tr")] as HTMLElement[];

describe("checkboxColor that names the accent itself (T-01)", () => {
  it("reads the colour through a property set one element up, never --cl-accent: var(--cl-accent)", () => {
    const { container } = render(
      <Table columns={columns} data={data} getRowId={getRowId} selectionMode="multiple" checkboxColor="var(--cl-accent)" />,
    );
    const box = screen.getAllByRole("checkbox")[1];
    const styled = [...container.querySelectorAll<HTMLElement>("[style]")].filter((el) => el.contains(box));
    const carrier = styled.find((el) => el.style.getPropertyValue("--cl-table-checkbox"));
    expect(carrier?.style.getPropertyValue("--cl-table-checkbox")).toBe("var(--cl-accent)");
    const painted = styled.find((el) => el.style.getPropertyValue("--cl-accent"));
    expect(painted?.style.getPropertyValue("--cl-accent")).toBe("var(--cl-table-checkbox)");
    expect(carrier).not.toBe(painted);
    expect(carrier!.contains(painted!)).toBe(true);
  });
});

describe("synthetic cells keep a border-box cell class's height (T-02)", () => {
  it("resets the height a content-box cell would add its padding to", () => {
    expect(TABLE_SELECTION_CELL_STYLE.height).toBe("auto");
    const { container } = render(
      <Table columns={columns} data={data} getRowId={getRowId} selectionMode="multiple" classes={{ cell: "h-[52px]" }} />,
    );
    const first = bodyRows(container)[0].querySelector("td") as HTMLElement;
    expect(first.style.boxSizing).toBe("content-box");
    expect(first.style.height).toBe("auto");
  });
});

describe("a selected row is styled by default (T-03)", () => {
  it("carries a data-selected tint in the row's default classes", () => {
    const { container } = render(
      <Table columns={columns} data={data} getRowId={getRowId} selectionMode="multiple" selectedRowIds={["2"]} />,
    );
    const row = bodyRows(container)[1];
    expect(row).toHaveAttribute("data-selected", "true");
    expect(row.className).toContain("data-[selected]:bg-cl-accent-bg");
  });
});

describe("the focused row is reported like the hovered one (T-08)", () => {
  it("reports the row focus enters, and clears it when focus leaves the table", () => {
    const onRowHover = vi.fn();
    const { container } = render(
      <>
        <Table columns={columns} data={data} getRowId={getRowId} onRowHover={onRowHover} floatingActions={<span />} />
        <button type="button">after</button>
      </>,
    );
    const cell = bodyRows(container)[1].querySelector("td") as HTMLElement;
    act(() => cell.focus());
    expect(onRowHover).toHaveBeenLastCalledWith(1, { current: bodyRows(container)[1] });
    act(() => screen.getByRole("button", { name: "after" }).focus());
    expect(onRowHover).toHaveBeenLastCalledWith(null);
  });
});

describe("a group row opens from anywhere on it (T-17)", () => {
  it("toggles on a click on the row, and says so in data-state and aria-expanded", async () => {
    const { container } = render(<Table columns={columns} data={data} getRowId={getRowId} groupBy={["team"]} />);
    const group = container.querySelector("tbody tr[data-group-row]") as HTMLElement;
    expect(group).toHaveAttribute("data-state", "closed");
    const cells = group.querySelectorAll("td");
    await userEvent.click(cells[cells.length - 1]);
    const opened = container.querySelector("tbody tr[data-group-row]") as HTMLElement;
    expect(opened).toHaveAttribute("data-state", "open");
    expect(opened.querySelector("button[aria-expanded]")).toHaveAttribute("aria-expanded", "true");
    expect(bodyRows(container).length).toBeGreaterThan(2);
  });
});

describe("a group row counts its data rows under nested grouping", () => {
  // It counted direct sub-rows, so a second groupBy level turned "Core (3)"
  // into "Core (2)": two role groups, not three people.
  it("says Core (3), not the two role groups beneath it", () => {
    type Member = { id: string; name: string; team: string; role: string };
    const rows: Member[] = [
      { id: "1", name: "Alice", team: "Core", role: "Dev" },
      { id: "2", name: "Bob", team: "Core", role: "Dev" },
      { id: "3", name: "Cy", team: "Core", role: "Lead" },
    ];
    const cols: ColumnDef<Member>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "team", header: "Team" },
      { accessorKey: "role", header: "Role" },
    ];
    const { container } = render(<Table columns={cols} data={rows} getRowId={(r) => r.id} groupBy={["team", "role"]} />);
    const group = container.querySelector("tbody tr[data-group-row] button[aria-expanded]") as HTMLElement;
    expect(group.textContent?.replace(/\s+/g, " ").trim()).toBe("Core (3)");
  });
});

describe("search (T-22)", () => {
  it("trims the query", () => {
    const { container } = render(<Table columns={columns} data={data} getRowId={getRowId} globalFilter="  bob  " />);
    expect(bodyRows(container).map((r) => r.textContent)).toEqual([expect.stringContaining("Bob")]);
  });

  it("returns focus to the field when the clear button empties it", async () => {
    render(<Table columns={columns} data={data} getRowId={getRowId} showSearch />);
    const input = screen.getByRole("textbox", { name: "Search table" });
    await userEvent.type(input, "bo");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(document.activeElement).toBe(input);
  });
});

describe("a pointer sorts from the header's label (T-16)", () => {
  it("sorts on a click on the header text, not only on the sort button", async () => {
    const { container } = render(<Table columns={columns} data={data} getRowId={getRowId} sortable />);
    const th = container.querySelectorAll("th")[0];
    await userEvent.click(screen.getByText("Name"));
    expect(th).toHaveAttribute("aria-sort", "ascending");
  });
});

describe("row drag shows where the row lands (T-30)", () => {
  it("marks the row under the pointer before or after, by the direction of the move", () => {
    const { container } = render(<Table columns={columns} data={data} getRowId={getRowId} reorderable onRowReorder={() => {}} />);
    const rows = bodyRows(container);
    const dataTransfer = { setData() {}, effectAllowed: "", dropEffect: "" };
    fireEvent.dragStart(rows[0], { dataTransfer });
    fireEvent.dragOver(bodyRows(container)[2], { dataTransfer });
    expect(bodyRows(container)[2]).toHaveAttribute("data-drop-target", "after");
    fireEvent.dragEnd(bodyRows(container)[0], { dataTransfer });
    expect(bodyRows(container)[2]).not.toHaveAttribute("data-drop-target");
    fireEvent.dragStart(bodyRows(container)[2], { dataTransfer });
    fireEvent.dragOver(bodyRows(container)[0], { dataTransfer });
    expect(bodyRows(container)[0]).toHaveAttribute("data-drop-target", "before");
  });
});

describe("the drop line leaves with the pointer (V-03)", () => {
  it("clears when the drag leaves the rows, and stays while it moves between them", () => {
    const { container } = render(<Table columns={columns} data={data} getRowId={getRowId} reorderable onRowReorder={() => {}} />);
    const dataTransfer = { setData() {}, effectAllowed: "", dropEffect: "" };
    // jsdom has no DragEvent, and its plain Event drops relatedTarget.
    const leave = (from: Element, relatedTarget: EventTarget | null) =>
      fireEvent(from, new MouseEvent("dragleave", { bubbles: true, relatedTarget }));
    fireEvent.dragStart(bodyRows(container)[0], { dataTransfer });
    fireEvent.dragOver(bodyRows(container)[2], { dataTransfer });
    // Onto another row: that row's dragover moves the line, the leave must not drop it.
    leave(bodyRows(container)[2], bodyRows(container)[1]);
    expect(bodyRows(container)[2]).toHaveAttribute("data-drop-target", "after");
    // Off the table.
    leave(bodyRows(container)[2], document.body);
    expect(container.querySelector("[data-drop-target]")).toBeNull();
    // Out of the window (no relatedTarget).
    fireEvent.dragOver(bodyRows(container)[1], { dataTransfer });
    expect(bodyRows(container)[1]).toHaveAttribute("data-drop-target", "after");
    leave(bodyRows(container)[1], null);
    expect(container.querySelector("[data-drop-target]")).toBeNull();
  });
});

describe("header controls name the column in words (V-04)", () => {
  it("splits a camelCase id rather than reading the raw key", async () => {
    type Row = { id: string; joinDate: string; availability_status: string; dept: string };
    const rows: Row[] = [{ id: "1", joinDate: "2023-01-15", availability_status: "In stock", dept: "Ops" }];
    const cols: ColumnDef<Row>[] = [
      { accessorKey: "joinDate", header: "Join Date" },
      { accessorKey: "availability_status", header: () => <span>Availability</span> },
      { accessorKey: "dept", header: "Department" },
    ];
    render(
      <Table
        columns={cols}
        data={rows}
        getRowId={(r) => r.id}
        sortable
        resizable
        pinnedColumns={["joinDate"]}
        onPinnedColumnsChange={() => {}}
        filterableColumns={{ availability_status: { options: [{ label: "In stock", value: "In stock" }] } }}
      />,
    );
    expect(screen.getByRole("button", { name: "Unpin join date column" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sort by join date" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pin Department column" })).toBeInTheDocument();
    // A function header is named by the text it rendered (round 3), not the id.
    expect(screen.getByRole("separator", { name: "Resize Availability column" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Filter Availability" }));
    expect(await screen.findByRole("dialog", { name: "Filter Availability" })).toBeInTheDocument();
  });
});

describe("pinned and unpinned pins differ (T-18)", () => {
  it("marks the default glyph of a pinned column data-pinned, which the default classes colour", () => {
    render(<Table columns={columns} data={data} pinnedColumns={["name"]} onPinnedColumnsChange={() => {}} />);
    const pinned = screen.getByRole("button", { name: "Unpin name column" }).querySelector("svg")!;
    const unpinned = screen.getByRole("button", { name: "Pin team column" }).querySelector("svg")!;
    expect(pinned).toHaveAttribute("data-pinned", "true");
    expect(unpinned).not.toHaveAttribute("data-pinned");
    expect(pinned.getAttribute("class")).toContain("data-[pinned]:text-cl-accent");
  });
});

describe("a custom checkbox icon is sized the same in the header and the rows (T-29)", () => {
  it("hands every icon the same className", () => {
    const seen: (string | undefined)[] = [];
    render(
      <Table
        columns={columns}
        data={data}
        getRowId={getRowId}
        selectionMode="multiple"
        renderCheckboxIcon={({ className }) => {
          seen.push(className);
          return <span />;
        }}
      />,
    );
    expect(new Set(seen.map((c) => c?.trim())).size).toBe(1);
  });
});

describe("editable cells say so (T-23)", () => {
  it("marks an editable cell data-editable and leaves the others alone", () => {
    const { container } = render(
      <Table columns={columns} data={data} getRowId={getRowId} editable editableColumns={["name"]} onCellEdit={() => {}} />,
    );
    const [name, team] = bodyRows(container)[0].querySelectorAll("td");
    expect(name).toHaveAttribute("data-editable", "true");
    expect(team).not.toHaveAttribute("data-editable");
  });
});

describe("a dragged column stops where the keyboard does (T-24)", () => {
  it("does not go under the keyboard's floor", () => {
    const { container } = render(<Table columns={columns} data={data} resizable />);
    const handle = container.querySelector("[data-resize-handle]") as HTMLElement;
    const floor = Number(handle.getAttribute("aria-valuemin"));
    fireEvent.mouseDown(handle, { clientX: 500 });
    fireEvent.mouseMove(document, { clientX: 0 });
    fireEvent.mouseUp(document, { clientX: 0 });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(floor);
    expect(floor).toBeGreaterThanOrEqual(64);
  });
});

describe("row controls take a 44 px touch on a touch screen (T-11)", () => {
  it("extends the drag handle, the selection box and the resize handle under pointer: coarse only", () => {
    const { container } = render(
      <Table columns={columns} data={data} getRowId={getRowId} reorderable onRowReorder={() => {}} selectionMode="multiple" resizable />,
    );
    const handle = container.querySelector("[data-drag-handle]")!;
    const box = container.querySelector('tbody input[type="checkbox"]')!.parentElement!;
    const resize = container.querySelector("[data-resize-handle]")!;
    expect(handle.className).toContain("pointer-coarse:after:-inset-2.5");
    expect(handle.className).toMatch(/(^|\s)relative(\s|$)/);
    expect(box.className).toContain("pointer-coarse:after:-inset-3");
    expect(resize.className).toContain("pointer-coarse:w-6");
    // A fine pointer keeps the 16 px handle.
    expect(resize.className).toMatch(/(^|\s)w-4(\s|$)/);
  });
});

describe("the narrowest column still fits a short header (V-05)", () => {
  it("keeps the floor above padding, the resize gutter and a four-letter label", () => {
    const { container } = render(<Table columns={columns} data={data} resizable />);
    const handle = container.querySelector("[data-resize-handle]") as HTMLElement;
    // px-4 on both sides (32) + pe-3 gutter (12) + "Name" at text-sm (38) = 82.
    expect(Number(handle.getAttribute("aria-valuemin"))).toBeGreaterThanOrEqual(88);
  });
});

describe("the filter panel follows its trigger when the rows re-flow (T-10)", () => {
  let trigger = { left: 400, right: 424 };
  const box = (left: number, top: number, width: number, height: number) =>
    ({ left, right: left + width, top, bottom: top + height, width, height, x: left, y: top, toJSON() {} }) as DOMRect;

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.tagName === "BUTTON" && this.getAttribute("aria-label") === "Filter team") return box(trigger.left, 40, trigger.right - trigger.left, 24);
      if (this.hasAttribute("data-table-filter-content")) return box(parseFloat(this.style.insetInlineStart), 68, 180, 71);
      return box(0, 0, 0, 0);
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("is placed again on the commit that moved the trigger", async () => {
    render(
      <Table
        columns={columns}
        data={data}
        getRowId={getRowId}
        filterableColumns={{ team: { options: [{ label: "Core", value: "Core" }, { label: "Web", value: "Web" }] } }}
      />,
    );
    await userEvent.click(screen.getByLabelText("Filter team"));
    await lazyLoaded();
    const panel = document.querySelector("[data-table-filter-content]") as HTMLElement;
    expect(panel.getBoundingClientRect().left).toBe(400);
    // Picking a value filters the rows; the columns re-flow and the trigger moves.
    trigger = { left: 316, right: 340 };
    await userEvent.click(screen.getByRole("button", { name: /Web/ }));
    const after = document.querySelector("[data-table-filter-content]") as HTMLElement;
    expect(after.getBoundingClientRect().left).toBe(316);
  });
});

describe("header controls are named after the visible header, not the id (V-04, round 3)", () => {
  interface Product {
    id: string;
    availabilityStatus: string;
    warrantyInformation: string;
  }
  const productColumns: ColumnDef<Product>[] = [
    { accessorKey: "availabilityStatus", header: () => <span>Status</span> },
    { accessorKey: "warrantyInformation", header: () => <span>Warranty</span>, meta: { label: "Warranty terms" } },
  ];
  const products: Product[] = [{ id: "1", availabilityStatus: "In Stock", warrantyInformation: "1 year" }];

  it("uses a function header's rendered text, and meta.label over it", async () => {
    render(
      <Table
        columns={productColumns}
        data={products}
        getRowId={(r) => r.id}
        sortable
        pinnedColumns={[]}
        onPinnedColumnsChange={() => {}}
        filterableColumns={{ availabilityStatus: { options: [{ label: "In Stock", value: "In Stock" }] } }}
      />,
    );
    expect(screen.getByRole("button", { name: "Sort by Status" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pin Status column" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sort by Warranty terms" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Filter Status" }));
    await lazyLoaded();
    expect(screen.getByRole("dialog", { name: "Filter Status" })).toBeInTheDocument();
  });
});

describe("a resize handle announces the painted width (V-08, round 3)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("reads the header's laid-out width, not the stored size, and keeps it after a key", () => {
    const real = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.tagName === "TH") return { width: 173, height: 40, top: 0, left: 0, right: 173, bottom: 40, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
      return real.call(this);
    });
    const { container } = render(<Table columns={columns} data={data} resizable />);
    const handle = container.querySelector("[data-resize-handle]") as HTMLElement;
    expect(handle).toHaveAttribute("aria-valuenow", "173");
    expect(handle).toHaveAttribute("aria-valuetext", "173 pixels");
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(handle).toHaveAttribute("aria-valuetext", "173 pixels");
  });
});

describe("a pin button disabled by the limit names its column (V-10)", () => {
  it("labels each disabled pin with the column it belongs to and the limit", () => {
    const threeCols: ColumnDef<Person & { role: string }>[] = [
      ...(columns as ColumnDef<Person & { role: string }>[]),
      { accessorKey: "role", header: "Role" },
    ];
    render(
      <Table
        columns={threeCols}
        data={data.map((d) => ({ ...d, role: "Dev" }))}
        pinnedColumns={["name"]}
        maxPinnedColumns={1}
        onPinnedColumnsChange={() => {}}
      />,
    );
    const team = screen.getByRole("button", { name: "Pin team column (limit of 1 reached)" });
    const role = screen.getByRole("button", { name: "Pin role column (limit of 1 reached)" });
    expect(team).toBeDisabled();
    expect(role).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Cannot pin more columns/ })).toBeNull();
  });
});

describe("a group row isolates its value from the page direction (round 2, V3)", () => {
  it("wraps the group value in <bdi> inside a dir=auto label, leaving the count outside it", () => {
    render(
      <div dir="rtl">
        <Table columns={columns} data={data} getRowId={getRowId} groupBy={["team"]} />
      </div>,
    );
    const toggle = screen.getByRole("button", { name: "Core (2)" });
    const bdi = toggle.querySelector("bdi");
    expect(bdi).not.toBeNull();
    expect(bdi).toHaveTextContent(/^Core$/);
    expect(bdi!.parentElement).toHaveTextContent(/^Core \(2\)$/);
    // The label follows the value's direction, not the page's.
    expect(bdi!.parentElement).toHaveAttribute("dir", "auto");
  });
});
