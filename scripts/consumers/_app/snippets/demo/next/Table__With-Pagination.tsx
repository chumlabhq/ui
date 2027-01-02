"use client";

import { useMemo, useState } from "react";
import { Pagination } from "@chumlab/ui/pagination";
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

function getPaginationClasses() {
  return {
    root: "flex items-center justify-between mt-4 px-2",
    selector: "flex items-center gap-2",
    selectorButton: "flex items-center gap-1 px-2 py-1 text-sm border rounded border-cl-border-input bg-cl-bg hover:bg-cl-bg-hover",
    selectorDropdown: "border rounded shadow-lg min-w-[60px] bg-cl-bg border-cl-border",
    selectorOption: "w-full px-2 py-1 text-start text-sm hover:bg-cl-bg-hover data-[selected]:bg-cl-accent/10 data-[selected]:font-medium",
    pageButton: "px-2 py-1 text-sm text-cl-text-tertiary hover:text-cl-text data-[active]:text-cl-accent-hover",
    activePageButton: "px-2 py-1 text-sm font-medium rounded text-cl-accent-hover bg-cl-accent-bg border border-cl-border-input-focus",
    navTrigger: "p-1 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-text-tertiary hover:text-cl-text",
    ellipsis: "px-2 text-cl-text-tertiary",
    label: "text-sm text-cl-text-secondary",
  };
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

const pClasses = getPaginationClasses();

const s = getTableClasses();

export default function TableExample() {
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const columns: ColumnDef<User>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: () => <span>Name</span>,
        cell: ({ row }) => (
          <span className="font-medium">{row.getValue("name")}</span>
        ),
      },
      {
        accessorKey: "email",
        header: () => <span>Email</span>,
        // An address reads left to right in any page; truncated, it keeps its
        // start (the part naming the person) in a right-to-left table too.
        cell: ({ row }) => (
          <span dir="ltr" className="inline-block max-w-full truncate align-top">
            {row.getValue("email")}
          </span>
        ),
      },
      {
        accessorKey: "role",
        header: () => <span>Role</span>,
        cell: ({ row }) => row.getValue("role"),
      },
      {
        accessorKey: "status",
        header: () => <span>Status</span>,
        cell: ({ row }) => (
          <StatusBadge status={row.getValue("status")} />
        ),
      },
      {
        accessorKey: "department",
        header: () => <span>Department</span>,
        cell: ({ row }) => row.getValue("department"),
      },
      {
        accessorKey: "joinDate",
        header: () => <span>Join Date</span>,
        cell: ({ row }) => formatDate(row.getValue("joinDate")),
      },
    ],
    [],
  );
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sampleData.slice(start, start + rowsPerPage);
  }, [currentPage, rowsPerPage]);
  const totalPages = Math.ceil(sampleData.length / rowsPerPage);
  const handleRowClick = (row: User) => {
    setSelectedRowId(row.id === selectedRowId ? null : row.id);
  };
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedRowId(null);
  };
  const handleRowsPerPageChange = (rows: number) => {
    setRowsPerPage(rows);
    setCurrentPage(1);
    setSelectedRowId(null);
  };
  return (
    <div>
      <Table
        columns={columns}
        data={paginatedData}
        getRowId={(row) => row.id}
        selectedRowId={selectedRowId}
        onRowClick={handleRowClick}
        classes={s}
      />
      <Pagination
        value={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onValueChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        classes={{
          root: pClasses.root,
          rowsPerPage: {
            root: pClasses.selector,
            trigger: pClasses.selectorButton,
            content: pClasses.selectorDropdown,
            item: pClasses.selectorOption
          },
          item: pClasses.pageButton,
          navTrigger: pClasses.navTrigger,
          ellipsis: pClasses.ellipsis,
          label: pClasses.label,
        }}
      />
    </div>
  );
}
