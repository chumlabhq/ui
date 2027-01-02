"use client";

import React, { useMemo } from "react";
import { Button } from "@chumlab/ui/button";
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
      {
        (() => {
                   const SaveViewDemo = () => {
                     const [savedViews, setSavedViews] = React.useState<
                       { name: string; view: Record<string, unknown> }[]
                     >([]);
                     const [sortState, setSortState] = React.useState<SortingState>([]);
                     const [visState, setVisState] = React.useState<
                       Record<string, boolean>
                     >({
                       name: true,
                       email: true,
                       role: true,
                       status: true,
                       department: true,
                       joinDate: true
                     });
                     return (
                       <div className="space-y-3">
                         <div className="flex items-center gap-2 flex-wrap">
                           <Button
                             onClick={() =>
                               setSavedViews((prev) => [
                                 ...prev,
                                 {
                                   name: `View ${prev.length + 1}`,
                                   view: {
                                     sorting: sortState,
                                     columnVisibility: visState
                                   }
                                 }
                               ])
                             }
                             className={"px-3 py-1.5 text-xs rounded-cl-md cursor-pointer transition-colors bg-cl-accent-bg text-cl-accent-hover hover:bg-cl-accent-bg-hover"}
                           >
                             Save current view
                           </Button>
                           {savedViews.map((sv, i) => (
                             <Button
                               key={i}
                               onClick={() => {
                                 setSortState((sv.view.sorting as SortingState) || []);
                                 setVisState(
                                   (sv.view.columnVisibility as Record<
                                     string,
                                     boolean
                                   >) || {
                                     name: true,
                                     email: true,
                                     role: true,
                                     status: true,
                                     department: true,
                                     joinDate: true
                                   },
                                 );
                               }}
                               className={"px-2.5 py-1 text-xs rounded-cl-md cursor-pointer bg-cl-bg-hover text-cl-text-secondary hover:bg-cl-bg-hover"}
                             >
                               {sv.name}
                             </Button>
                           ))}
                         </div>
                         <div className="flex items-center gap-2 flex-wrap">
                           <span dir="auto" className={"text-xs text-cl-text-tertiary"}>
                             Show columns:
                           </span>
                           {[
                             { id: "email", label: "Email" },
                             { id: "role", label: "Role" },
                             { id: "status", label: "Status" },
                             { id: "department", label: "Department" },
                             { id: "joinDate", label: "Join Date" }
                           ].map(({ id, label }) => (
                             <Button
                               key={id}
                               aria-pressed={visState[id] !== false}
                               onClick={() =>
                                 setVisState((prev) => ({
                                   ...prev,
                                   [id]: prev[id] === false
                                 }))
                               }
                               className={`px-2.5 py-1 rounded-cl-md text-xs cursor-pointer transition-colors ${visState[id] !== false ? "bg-cl-accent/10 text-cl-text" : "bg-cl-bg-hover text-cl-text-secondary hover:bg-cl-bg-hover"}`}
                             >
                               {label}
                             </Button>
                           ))}
                         </div>
                         <Table
                           columns={sortableColumns}
                           data={sampleData.slice(0, 5)}
                           getRowId={(row) => row.id}
                           sortable
                           sorting={sortState}
                           onSortingChange={setSortState}
                           columnVisibility={visState}
                           onColumnVisibilityChange={setVisState}
                           classes={s}
                         />
                         <p
                           dir="auto"
                           className={"text-xs text-cl-text-tertiary rtl:text-right"}
                         >
                           {savedViews.length === 0
                             ? 'Sort or hide columns, then click "Save current view".'
                             : `${savedViews.length} ${savedViews.length === 1 ? "view" : "views"} saved. Click one to restore it.`}
                         </p>
                       </div>
                     );
                   };
                   return <SaveViewDemo />;
                 })()
      }
    </>
  );
}
