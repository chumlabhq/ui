"use client";

import React, { useMemo } from "react";
import { Button } from "@chumlab/ui/button";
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
  return (
    <>
      {
        (() => {
                   const CustomCheckboxDemo = () => {
                     const [customSelectedIds, setCustomSelectedIds] = React.useState<
                       string[]
                     >([]);

                     const CustomCheck = ({
                       checked,
                       indeterminate,
                       className
                     }: {
                       checked: boolean;
                       indeterminate?: boolean;
                       className?: string;
                     }) => (
                       <div
                         className={`w-5 h-5 rounded-cl-md border-2 flex items-center justify-center transition-all cursor-pointer ${
                           checked || indeterminate
                             ? "bg-cl-success border-cl-success"
                             : "border-cl-border-input hover:border-cl-success"
                         } ${className ?? ""}`}
                       >
                         {indeterminate ? (
                           <svg
                             className="w-3 h-3 text-white"
                             fill="none"
                             stroke="currentColor"
                             viewBox="0 0 24 24"
                             strokeWidth={3}
                             strokeLinecap="round"
                           >
                             <path d="M5 12h14" />
                           </svg>
                         ) : checked ? (
                           <svg
                             className="w-3 h-3 text-white"
                             fill="none"
                             stroke="currentColor"
                             viewBox="0 0 24 24"
                             strokeWidth={3}
                             strokeLinecap="round"
                             strokeLinejoin="round"
                           >
                             <path d="M5 13l4 4L19 7" />
                           </svg>
                         ) : null}
                       </div>
                     );

                     return (
                       <div className="space-y-3">
                         <div className="flex items-center gap-3">
                           <span dir="auto"
                             className={"text-sm text-cl-text-secondary"}
                           >
                             Selected: {customSelectedIds.length} row(s)
                           </span>
                           {customSelectedIds.length > 0 && (
                             <Button
                               onClick={() => setCustomSelectedIds([])}
                               className={"px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer text-cl-text bg-cl-success/15 hover:bg-cl-success/25"}
                             >
                               Clear Selection
                             </Button>
                           )}
                         </div>
                         <Table
                           columns={columns}
                           data={sampleData.slice(0, 6)}
                           selectionMode="multiple"
                           selectedRowIds={customSelectedIds}
                           onSelectedRowIdsChange={setCustomSelectedIds}
                           getRowId={(row) => row.id}
                           renderCheckboxIcon={(state) => <CustomCheck {...state} />}
                           classes={{
                             ...s,
                             item: "data-[selected]:bg-cl-success/10 data-[selected]:hover:bg-cl-success/15"
                           }}
                         />
                       </div>
                     );
                   };
                   return <CustomCheckboxDemo />;
                 })()
      }
    </>
  );
}
