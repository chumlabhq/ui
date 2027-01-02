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

const stableColumnClasses = {
  list: "table-fixed min-w-[60rem] w-full border-collapse",
  headerRow: "[&>th:nth-child(2)]:w-[24%]",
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
                   const CustomDropdownDemo = () => {
                     const [filters, setFilters] = React.useState<
                       { id: string; value: unknown }[]
                     >([]);
                     return (
                       <Table
                         columns={columns}
                         data={sampleData}
                         getRowId={(row) => row.id}
                         filterable
                         columnFilters={filters}
                         onColumnFiltersChange={setFilters}
                         filterableColumns={{
                           status: {
                             options: [
                               { label: "Active", value: "active" },
                               { label: "Inactive", value: "inactive" },
                               { label: "Pending", value: "pending" }
                             ]
                           }
                         }}
                         renderColumnFilter={(columnId, currentValues, setValues) => (
                           <div className="p-3 space-y-2">
                             <p
                               className={"text-xs font-semibold uppercase tracking-wider text-cl-text-secondary"}
                             >
                               Filter by {columnId}
                             </p>
                             <div className="space-y-1">
                               {[
                                 {
                                   label: "Active",
                                   value: "active",
                                   color: "text-cl-text bg-cl-success/15"
                                 },
                                 {
                                   label: "Inactive",
                                   value: "inactive",
                                   color: "text-cl-text-secondary bg-cl-bg-hover"
                                 },
                                 {
                                   label: "Pending",
                                   value: "pending",
                                   color: "text-cl-text bg-cl-warning/15"
                                 }
                               ].map((opt) => {
                                 const selected = currentValues.includes(opt.value);
                                 return (
                                   <Button
                                     key={opt.value}
                                     onClick={() =>
                                       setValues(
                                         selected
                                           ? currentValues.filter((v) => v !== opt.value)
                                           : [...currentValues, opt.value],
                                       )
                                     }
                                     className={`w-full flex items-center gap-2 px-3 py-2 rounded-cl-md text-sm cursor-pointer transition-all ${selected ? opt.color + " font-medium" : "text-cl-text-secondary hover:bg-cl-bg-hover"}`}
                                   >
                                     <span
                                       className={`w-2 h-2 rounded-full ${opt.value === "active" ? "bg-cl-success" : opt.value === "pending" ? "bg-cl-warning" : "bg-cl-text/10"}`}
                                     />
                                     {opt.label}
                                     {selected && (
                                       <svg
                                         className="w-4 h-4 ms-auto"
                                         viewBox="0 0 24 24"
                                         fill="none"
                                         stroke="currentColor"
                                         strokeWidth="2.5"
                                         strokeLinecap="round"
                                         strokeLinejoin="round"
                                       >
                                         <path d="M5 13l4 4L19 7" />
                                       </svg>
                                     )}
                                   </Button>
                                 );
                               })}
                             </div>
                             {currentValues.length > 0 && (
                               <Button
                                 onClick={() => setValues([])}
                                 className={"w-full text-center text-xs py-1.5 rounded cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover"}
                               >
                                 Clear filter
                               </Button>
                             )}
                           </div>
                         )}
                         classes={{
                           ...s,
                           ...stableColumnClasses,
                           filterContent: "bg-cl-bg-panel border-cl-border"
                         }}
                       />
                     );
                   };
                   return <CustomDropdownDemo />;
                 })()
      }
    </>
  );
}
