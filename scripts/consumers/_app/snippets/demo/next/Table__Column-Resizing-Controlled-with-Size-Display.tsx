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
                   const ControlledResizeDemo = () => {
                     const [sizing, setSizing] = React.useState<Record<string, number>>(
                       {},
                     );
                     const colNames = [
                       "name",
                       "email",
                       "role",
                       "status",
                       "department",
                       "joinDate"
                     ];
                     // The badges show the width each column is painted at, the
                     // number its resize handle announces. The stored size in
                     // `sizing` is a floor: a table wider than its columns stretches
                     // them, so "name: 118px" sat over a 141 px column.
                     const tableBoxRef = React.useRef<HTMLDivElement>(null);
                     const [painted, setPainted] = React.useState<
                       Record<string, number>
                     >({});
                     const measure = React.useCallback(() => {
                       const ths =
                         tableBoxRef.current?.querySelectorAll<HTMLElement>(
                           "thead th[data-column-index]",
                         ) ?? [];
                       const next: Record<string, number> = {};
                       ths.forEach((th) => {
                         const col = colNames[Number(th.dataset.columnIndex)];
                         const width = Math.round(th.getBoundingClientRect().width);
                         if (col && width > 0) next[col] = width;
                       });
                       setPainted((prev) =>
                         colNames.every((c) => prev[c] === next[c]) ? prev : next,
                       );
                       // colNames is a constant list.
                       // eslint-disable-next-line react-hooks/exhaustive-deps
                     }, []);
                     React.useLayoutEffect(measure);
                     React.useEffect(() => {
                       const box = tableBoxRef.current;
                       if (!box || typeof ResizeObserver === "undefined") return;
                       const observer = new ResizeObserver(measure);
                       observer.observe(box);
                       box
                         .querySelectorAll("thead th")
                         .forEach((th) => observer.observe(th));
                       return () => observer.disconnect();
                     }, [measure]);
                     return (
                       <div className="space-y-3">
                         <div className="flex flex-wrap gap-2">
                           {colNames.map((col) => (
                             <span dir="auto"
                               key={col}
                               className={"text-xs px-2 py-1 rounded-cl-md font-mono bg-cl-bg-hover text-cl-text-chrome-quiet"}
                             >
                               {col}:{" "}
                               {painted[col] ? `${painted[col]}px` : "auto"}
                               {sizing[col] ? "" : " (auto)"}
                             </span>
                           ))}
                           {Object.keys(sizing).length > 0 && (
                             <Button
                               onClick={() => setSizing({})}
                               className={"text-xs px-2 py-1 rounded-cl-md cursor-pointer text-cl-accent hover:bg-cl-bg-elevated"}
                             >
                               Reset
                             </Button>
                           )}
                         </div>
                         <div
                           ref={tableBoxRef}
                           className={"overflow-x-auto rounded-cl-md border-cl-border"}
                         >
                           <Table
                             columns={columns}
                             data={sampleData.slice(0, 5)}
                             resizable
                             columnSizing={sizing}
                             onColumnSizingChange={setSizing}
                             getRowId={(row) => row.id}
                             classes={{
                               ...s,
                               root: "",
                               cell: `${s.cell} overflow-hidden text-ellipsis`
                             }}
                           />
                         </div>
                       </div>
                     );
                   };
                   return <ControlledResizeDemo />;
                 })()
      }
    </>
  );
}
