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
                   const ColumnReorderDemo = () => {
                     const [colOrder, setColOrder] = React.useState<string[]>([
                       "name",
                       "email",
                       "role",
                       "status",
                       "department",
                       "joinDate"
                     ]);
                     const labels: Record<string, string> = {
                       name: "Name",
                       email: "Email",
                       role: "Role",
                       status: "Status",
                       department: "Department",
                       joinDate: "Join Date"
                     };
                     const chipsRef = React.useRef<HTMLDivElement>(null);
                     // A chip moved to either end loses the button that moved it,
                     // which dropped focus to <body>; focus goes to the chip's other
                     // button instead.
                     const [refocus, setRefocus] = React.useState<string | null>(null);
                     React.useEffect(() => {
                       if (!refocus) return;
                       const chip = chipsRef.current?.querySelector<HTMLElement>(
                         `[data-col="${refocus}"]`,
                       );
                       if (chip && !chip.contains(document.activeElement)) {
                         chip.querySelector<HTMLButtonElement>("button")?.focus();
                       }
                       setRefocus(null);
                     }, [refocus]);
                     const move = (i: number, by: -1 | 1) => {
                       const next = [...colOrder];
                       [next[i], next[i + by]] = [next[i + by], next[i]];
                       setColOrder(next);
                       setRefocus(colOrder[i]);
                     };
                     return (
                       <div className="space-y-3">
                         {/* Each chip is [earlier] label [later], both slots always
                             there (an empty one at either end), so every chip has the
                             same shape; two to a row on a phone, in a line otherwise.
                             The chevrons point along the reading direction. */}
                         <div
                           ref={chipsRef}
                           className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                         >
                           {colOrder.map((col, i) => {
                             const label = labels[col] ?? col;
                             const arrowClass =
                               "inline-flex shrink-0 items-center justify-center size-7 p-0 min-w-0 rounded cursor-pointer text-cl-text-secondary hover:text-cl-text hover:bg-cl-text/10";
                             return (
                               <div
                                 key={col}
                                 data-col={col}
                                 className="flex items-center gap-1 ps-1 pe-1 py-1 rounded-cl-md text-xs font-medium bg-cl-bg-hover text-cl-text-chrome"
                               >
                                 {i > 0 ? (
                                   <Button
                                     aria-label={`Move ${label} earlier`}
                                     title="Move earlier"
                                     onClick={() => move(i, -1)}
                                     className={arrowClass}
                                   >
                                     <svg
                                       className="rtl:-scale-x-100"
                                       width="14"
                                       height="14"
                                       viewBox="0 0 24 24"
                                       fill="none"
                                       stroke="currentColor"
                                       strokeWidth="2.5"
                                       strokeLinecap="round"
                                       strokeLinejoin="round"
                                     >
                                       <path d="M15 18l-6-6 6-6" />
                                     </svg>
                                   </Button>
                                 ) : (
                                   <span aria-hidden="true" className="size-7 shrink-0" />
                                 )}
                                 <span dir="auto" className="flex-1 px-1 text-center whitespace-nowrap">
                                   {i + 1}. {label}
                                 </span>
                                 {i < colOrder.length - 1 ? (
                                   <Button
                                     aria-label={`Move ${label} later`}
                                     title="Move later"
                                     onClick={() => move(i, 1)}
                                     className={arrowClass}
                                   >
                                     <svg
                                       className="rtl:-scale-x-100"
                                       width="14"
                                       height="14"
                                       viewBox="0 0 24 24"
                                       fill="none"
                                       stroke="currentColor"
                                       strokeWidth="2.5"
                                       strokeLinecap="round"
                                       strokeLinejoin="round"
                                     >
                                       <path d="M9 18l6-6-6-6" />
                                     </svg>
                                   </Button>
                                 ) : (
                                   <span aria-hidden="true" className="size-7 shrink-0" />
                                 )}
                               </div>
                             );
                           })}
                         </div>
                         <Table
                           columns={columns}
                           data={sampleData.slice(0, 5)}
                           columnOrder={colOrder}
                           onColumnOrderChange={setColOrder}
                           getRowId={(row) => row.id}
                           classes={s}
                         />
                         <Button
                           onClick={() =>
                             setColOrder([
                               "name",
                               "email",
                               "role",
                               "status",
                               "department",
                               "joinDate"
                             ])
                           }
                           className={"text-xs cursor-pointer text-cl-accent hover:text-cl-accent"}
                         >
                           Reset order
                         </Button>
                       </div>
                     );
                   };
                   return <ColumnReorderDemo />;
                 })()
      }
    </>
  );
}
