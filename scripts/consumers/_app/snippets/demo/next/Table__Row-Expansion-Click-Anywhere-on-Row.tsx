"use client";

import React, { useMemo } from "react";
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

const tableRowClass =
  "border-b transition-colors data-[clickable]:cursor-pointer border-cl-border hover:bg-cl-bg-hover";

const s = getTableClasses();

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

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
                   const RowClickExpandDemo = () => {
                     const [ids, setIds] = React.useState<string[]>([]);
                     const SmallChevron = ({
                       expanded,
                       className
                     }: {
                       expanded: boolean;
                       className?: string;
                     }) => (
                       <svg
                         className={`${className} transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
                         width="12"
                         height="12"
                         viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         strokeWidth="3"
                         strokeLinecap="round"
                         strokeLinejoin="round"
                       >
                         <path d="M9 18l6-6-6-6" />
                       </svg>
                     );
                     return (
                       <Table
                         columns={columns}
                         data={sampleData.slice(0, 5)}
                         expandable
                         expandOnRowClick
                         expandedRowIds={ids}
                         onExpandedRowIdsChange={setIds}
                         renderExpandIcon={(state) => <SmallChevron {...state} />}
                         renderExpandedRow={(row) => (
                           <div
                             className={"px-6 py-4 bg-cl-bg-hover"}
                           >
                             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                               {[
                                 { label: "Email", value: row.email },
                                 { label: "Role", value: row.role },
                                 { label: "Department", value: row.department },
                                 { label: "Joined", value: formatDate(row.joinDate) }
                               ].map((item) => (
                                 <div key={item.label}>
                                   <span
                                     className={"text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"}
                                   >
                                     {item.label}
                                   </span>
                                   <p
                                     className={"text-sm mt-0.5 text-cl-text"}
                                   >
                                     {item.value}
                                   </p>
                                 </div>
                               ))}
                             </div>
                           </div>
                         )}
                         getRowId={(row) => row.id}
                         classes={{
                           ...s,
                           item: `${tableRowClass} select-none`,
                           expandTrigger: ""
                         }}
                       />
                     );
                   };
                   return <RowClickExpandDemo />;
                 })()
      }
    </>
  );
}
