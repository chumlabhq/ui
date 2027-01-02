"use client";

import { useCallback, useMemo, useRef, useState } from "react";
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
  const allInfiniteData = useMemo(() => {
    const data: User[] = [];
    for (let i = 0; i < 50; i++) {
      const base = sampleData[i % sampleData.length];
      data.push({
        ...base,
        id: `inf-${i}`,
        name: `${base.name} ${Math.floor(i / sampleData.length) + 1}`,
      });
    }
    return data;
  }, []);
  const inf3Ref = useRef<HTMLDivElement>(null);
  const [inf3Data, setInf3Data] = useState<User[]>(() =>
    allInfiniteData.slice(0, 10),
  );
  const [inf3HasMore, setInf3HasMore] = useState(true);
  const [inf3Loading, setInf3Loading] = useState(false);
  const handleLoadMore3 = useCallback(() => {
    if (inf3Loading || !inf3HasMore) return;
    setInf3Loading(true);
    setTimeout(() => {
      setInf3Data((prev) => {
        const more = allInfiniteData.slice(prev.length, prev.length + 10);
        const updated = [...prev, ...more];
        if (updated.length >= allInfiniteData.length) setInf3HasMore(false);
        return updated;
      });
      setInf3Loading(false);
    }, 800);
  }, [inf3Loading, inf3HasMore, allInfiniteData]);
  return (
    <>
      <Table
        ref={inf3Ref}
        columns={columns}
        data={inf3Data}
        infiniteScroll
        hasMore={inf3HasMore}
        loadingMore={inf3Loading}
        onLoadMore={handleLoadMore3}
        maxHeight={300}
        getRowId={(row) => row.id}
        loadingMoreContent={
          <div className="w-full px-4 py-4 space-y-2">
            <div className="w-full h-1 rounded-full overflow-hidden bg-cl-bg-hover">
              <div
                className="h-full rounded-full animate-pulse bg-cl-accent"
                style={{
                  width: "60%",
                  animation: "pulse 1s ease-in-out infinite",
                }}
              />
            </div>
            <p className="text-xs text-center text-cl-text-tertiary">
              Loading rows {inf3Data.length + 1} to{" "}
              {Math.min(inf3Data.length + 10, allInfiniteData.length)}...
            </p>
          </div>
        }
        infiniteEndContent={
          <span className="text-xs text-cl-text-tertiary">
            You've reached the end ({allInfiniteData.length} rows)
          </span>
        }
        classes={{
          ...s,
          root: "w-full border rounded-cl-md border-cl-border",
        }}
      />
      <div className="mt-3 flex items-center justify-between text-cl-text-secondary">
        <span className="text-sm">Loaded {inf3Data.length} of {allInfiniteData.length}</span>
        <button
          onClick={
            () => {
              setInf3Data(allInfiniteData.slice(0, 10));
              setInf3HasMore(true);
              setInf3Loading(false);
              if (inf3Ref.current) inf3Ref.current.scrollTop = 0;
            }
          }
          className="text-xs px-3 py-1 rounded cursor-pointer text-cl-accent hover:bg-cl-bg-elevated"
        >
          Reset
        </button>
      </div>
    </>
  );
}
