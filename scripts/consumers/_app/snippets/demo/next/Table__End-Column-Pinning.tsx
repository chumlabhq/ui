"use client";

import { useMemo, useState } from "react";
import { Table } from "@chumlab/ui/table";
import type { ColumnDef } from "@tanstack/react-table";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive" | "pending";
  department: string;
  joinDate: string;
}

function getTableClasses() {
  return {
    headerRow: "",
    headerCell: "px-4 py-3 h-[52px] text-start text-sm font-medium whitespace-nowrap border-b text-cl-text-chrome-quiet bg-cl-bg-elevated border-cl-border",
    body: "",
    cell: "px-4 py-3 h-[52px] text-sm whitespace-nowrap text-cl-text",
    empty: "flex items-center justify-center py-12 text-cl-text-secondary",
    pinTrigger: "ms-2 p-1 rounded transition-colors hover:bg-cl-bg-hover",
    // A plain colour here replaces the default's pinned colour too, so the
    // pinned state has to be restated or pinned and unpinned look the same.
    pinIcon: "text-cl-text-tertiary data-[pinned]:text-cl-accent",
  };
}

const s = getTableClasses();

const sampleData: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    role: "Admin",
    status: "active",
    department: "Engineering",
    joinDate: "2023-01-15",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "Manager",
    status: "active",
    department: "Marketing",
    joinDate: "2023-02-20",
  },
  {
    id: "3",
    name: "Bob Johnson",
    email: "bob@example.com",
    role: "Developer",
    status: "inactive",
    department: "Engineering",
    joinDate: "2023-03-10",
  },
  {
    id: "4",
    name: "Alice Brown",
    email: "alice@example.com",
    role: "Designer",
    status: "active",
    department: "Design",
    joinDate: "2023-04-05",
  },
  {
    id: "5",
    name: "Charlie Wilson",
    email: "charlie@example.com",
    role: "Developer",
    status: "pending",
    department: "Engineering",
    joinDate: "2023-05-12",
  },
  {
    id: "6",
    name: "Diana Ross",
    email: "diana@example.com",
    role: "HR Manager",
    status: "active",
    department: "Human Resources",
    joinDate: "2023-06-18",
  },
  {
    id: "7",
    name: "Edward Lee",
    email: "edward@example.com",
    role: "Analyst",
    status: "active",
    department: "Finance",
    joinDate: "2023-07-22",
  },
  {
    id: "8",
    name: "Fiona Green",
    email: "fiona@example.com",
    role: "Developer",
    status: "inactive",
    department: "Engineering",
    joinDate: "2023-08-30",
  },
];

export default function TableExample() {
  const [rightPinAction, setRightPinAction] = useState("not fired yet");
  const rightPinColumns: ColumnDef<User>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="font-medium">{row.getValue("name")}</span>
        ),
      },
      { accessorKey: "email", header: "Email" },
      { accessorKey: "role", header: "Role" },
      { accessorKey: "department", header: "Department" },
      {
        id: "actions",
        accessorKey: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <button
            className={"px-2 py-1 text-xs rounded bg-cl-accent-bg text-cl-accent-hover hover:bg-cl-accent-bg-hover cursor-pointer"}
            onClick={() =>
              setRightPinAction(
                JSON.stringify({ action: "Edit", name: row.original.name }),
              )
            }
          >
            Edit
          </button>
        ),
      },
    ],
    [],
  );
  return (
    <>
      <p className="mb-2 text-xs text-cl-text-tertiary rtl:text-right" dir="auto">
        <span aria-hidden="true">↔{" "}</span>
        Scroll the columns sideways; Actions stays pinned at the end.
      </p>
      <Table
        columns={rightPinColumns}
        data={sampleData.slice(0, 5)}
        pinnedEndColumns={["actions"]}
        getRowId={(row) => row.id}
        maxWidth={480}
        classes={{
          ...s,
          root: "border rounded-cl-md border-cl-border",
          list: "w-max border-collapse",
          pinnedEndRegion: "shrink-0 sticky end-0 z-20 border-s-2 border-cl-border-input-focus bg-cl-bg-elevated",
        }}
      />
      <div
        className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
      >
        action: {rightPinAction}
      </div>
      <p dir="auto" className="mt-3 text-sm text-cl-text-secondary rtl:text-right">
        The "Actions" column is pinned to the inline end using{" "}
        <code className="px-1 rounded bg-cl-bg-hover">pinnedEndColumns={'{["actions"]}'}</code>
        . The table is held to 480 px with{" "}
        <code className="px-1 rounded bg-cl-bg-hover">maxWidth</code>
        , narrower than its columns, so the rest scroll sideways (drag, swipe or Shift+wheel) while Actions stays fixed.
      </p>
    </>
  );
}
