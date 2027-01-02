"use client";

import { useMemo } from "react";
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
                   const data = sampleData.slice(0, 6);
                   return (
                     <Table
                       columns={columns}
                       data={data}
                       showFooter
                       footerContent={
                         <>
                           <tr
                             className={"border-t-2 border-cl-border-input bg-cl-bg-hover"}
                           >
                             <td
                               className={"px-4 py-2.5 text-sm font-semibold text-cl-text"}
                             >
                               Totals
                             </td>
                             <td
                               className={"px-4 py-2.5 text-sm text-cl-text-secondary"}
                             >
                               <bdi>{data.length} rows</bdi>
                             </td>
                             <td
                               className={"px-4 py-2.5 text-sm text-cl-text-secondary"}
                             >
                               <bdi>{new Set(data.map((d) => d.role)).size} roles</bdi>
                             </td>
                             <td
                               className={"px-4 py-2.5 text-sm font-semibold text-cl-success"}
                             >
                               <bdi>{data.filter((d) => d.status === "active").length} active</bdi>
                             </td>
                             <td
                               className={"px-4 py-2.5 text-sm text-cl-text-secondary"}
                             >
                               <bdi>{new Set(data.map((d) => d.department)).size} depts</bdi>
                             </td>
                             <td
                               className={"px-4 py-2.5 text-sm text-cl-text-secondary"}
                             ></td>
                           </tr>
                           <tr className={"bg-cl-bg-hover"}>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             >
                               Summary
                             </td>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             ></td>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             ></td>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             >
                               <bdi>
                                 {data.filter((d) => d.status === "inactive").length}{" "}
                                 inactive
                               </bdi>
                             </td>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             ></td>
                             <td
                               className={"px-4 py-2 text-xs text-cl-text-tertiary"}
                             ></td>
                           </tr>
                         </>
                       }
                       getRowId={(row) => row.id}
                       classes={s}
                     />
                   );
                 })()
      }
    </>
  );
}
