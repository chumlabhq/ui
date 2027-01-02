"use client";

import { useCallback, useMemo, useState } from "react";
import { type SortingState, Table } from "@chumlab/ui/table";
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
  const [serverSorting, setServerSorting] = useState<SortingState>([]);
  const [serverData, setServerData] = useState<User[]>(sampleData.slice(0, 5));
  const [serverLoading, setServerLoading] = useState(false);
  const handleServerSortingChange = useCallback((newSorting: SortingState) => {
    setServerSorting(newSorting);
    setServerLoading(true);
    setTimeout(() => {
      const sorted = [...sampleData];
      if (newSorting.length > 0) {
        const { id, desc } = newSorting[0];
        sorted.sort((a, b) => {
          const aVal = String((a as unknown as Record<string, unknown>)[id] ?? "");
          const bVal = String((b as unknown as Record<string, unknown>)[id] ?? "");
          return desc ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
        });
      }
      setServerData(sorted.slice(0, 5));
      setServerLoading(false);
    }, 800);
  }, []);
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
          data={serverData}
          sortable
          sorting={serverSorting}
          onSortingChange={handleServerSortingChange}
          manualSorting
          loading={serverLoading}
          shimmerCount={5}
          getRowId={(row) => row.id}
          classes={s}
        />
        <p dir="auto" className="text-sm text-cl-text-secondary rtl:text-right">
          Sorting:{" "}
          <code className="px-1 rounded bg-cl-bg-hover">
            {
              serverSorting.length > 0
               ? `${serverSorting[0].id} (${serverSorting[0].desc ? "desc" : "asc"})`
               : "none"
            }
          </code>
          {
            serverLoading && (
              <span className="ms-2 italic">Loading...</span>
            )
          }
        </p>
      </div>
      <p dir="auto" className="mt-3 text-sm text-cl-text-secondary rtl:text-right">
        With <code className="px-1 rounded bg-cl-bg-hover">manualSorting={"{true}"}</code>
        , the table does not sort data locally. Instead, sorting state changes trigger a server request (simulated with 800ms delay).{" "}
        <code className="px-1 rounded bg-cl-bg-hover">manualFiltering</code>{" "}
        does the same for column filters. Table never paginates, so for server pages pass one page of rows as{" "}
        <code className="px-1 rounded bg-cl-bg-hover">data</code> and drive it with Pagination.
      </p>
    </>
  );
}
