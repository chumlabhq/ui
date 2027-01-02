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

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const StatusBadge = ({
  status,
}: {
  status: User["status"];
}) => {
  const styles = {
        active: "bg-cl-success/15 text-cl-text",
        inactive: "bg-cl-bg-hover text-cl-text",
        pending: "bg-cl-warning/15 text-cl-text",
      };

  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const s = getTableClasses();

export default function TableExample() {
  const [editedCells, setEditedCells] = useState<
    { rowId: string; columnId: string; value: unknown }[]
  >([]);
  const [editNotice, setEditNotice] = useState<string | null>(null);
  const [editableData, setEditableData] = useState<User[]>(() =>
    sampleData.slice(0, 5),
  );
  const sortableColumns: ColumnDef<User>[] = useMemo(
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
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <StatusBadge status={row.getValue("status")} />
        ),
      },
      { accessorKey: "department", header: "Department" },
      {
        accessorKey: "joinDate",
        header: "Join Date",
        cell: ({ row }) => formatDate(row.getValue("joinDate")),
      },
    ],
    [],
  );
  return (
    <>
      <div className="space-y-3">
        <Table
          columns={sortableColumns}
          data={editableData}
          editable
          editableColumns={["name", "email", "role"]}
          onCellEdit={
            (rowId, columnId, value) => {
              // Validate before saving: trimmed, not empty, at most 40
              // characters. A rejected edit keeps the previous value.
              const next = String(value).trim();
              if (!next) {
                setEditNotice(`"${columnId}" can't be empty; kept the previous value.`);
                return;
              }
              if (next.length > 40) {
                setEditNotice(`"${columnId}" is limited to 40 characters; kept the previous value.`);
                return;
              }
              setEditNotice(null);
              setEditedCells((prev) => [...prev, { rowId, columnId, value: next }]);
              setEditableData((prev) =>
                prev.map((row) =>
                  row.id === rowId
                    ? { ...row, [columnId]: next }
                    : row,
                ),
              );
            }
          }
          getRowId={(row) => row.id}
          classes={s}
        />
        {
          editNotice && (
            <p role="alert" className="text-sm text-cl-error">
              {editNotice}
            </p>
          )
        }
        {
          editedCells.length > 0 && (
            <div className="text-sm text-cl-text-secondary">
              <p className="font-medium">Edited cells:</p>
              <ul className="list-disc list-inside ms-2">
                {
                  editedCells.slice(-5).map((c, i) => (
                    <li key={i}>Row {c.rowId}, column "{c.columnId}" = "{String(c.value)}"</li>
                  ))
                }
              </ul>
            </div>
          )
        }
      </div>
      <p dir="auto" className="mt-3 text-sm text-cl-text-secondary rtl:text-right">
        Double-click a cell in the Name, Email, or Role columns to edit inline, or focus it and press Enter or F2; editable cells show an outline on hover. Press Enter to save, Escape to cancel. Empty values and values over 40 characters are rejected.
      </p>
    </>
  );
}
