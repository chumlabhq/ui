"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Table } from "@chumlab/ui/table";
import type { ColumnDef } from "@tanstack/react-table";
import { createPortal } from "react-dom";

interface FloatingActionsProps<T> {
  rowRef: React.RefObject<HTMLTableRowElement> | null;
  rowData: T | undefined;
  onHover: (isHovered: boolean) => void;
  isVisible: boolean;
  getName: (data: T) => string;
  className?: string;
  renderContent?: (name: string, data: T) => React.ReactNode;
  onAction?: (action: "View" | "Edit" | "Delete", data: T) => void;
}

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

const s = getTableClasses();

function FloatingActions<T>({
  rowRef,
  rowData,
  onHover,
  isVisible,
  getName,
  className: classNameProp,
  renderContent,
  onAction,
}: FloatingActionsProps<T>) {
  // The position is written to the DOM in a layout effect, not kept in
  // state: a state round trip per row change lagged by two frames and
  // jittered. State holds only the latched row and the show flag.
  const fabRef = useRef<HTMLDivElement | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Latch the row so the toolbar keeps its content through the hide
  // delay after the parent clears its hover (set during render, guarded).
  const [latchedData, setLatchedData] = useState<T | undefined>(undefined);
  if (isVisible && rowData !== undefined && rowData !== latchedData) {
    setLatchedData(rowData);
  }

  // Moved with `transform`, which animates on the compositor (`top`
  // would reflow every frame), on every commit before paint.
  useLayoutEffect(() => {
    const fab = fabRef.current;
    const row = rowRef?.current;
    if (!fab || !row || !isVisible) return;
    const rowRect = row.getBoundingClientRect();
    // Positioned against the table's container, which scrolls under
    // stickyHeader + maxHeight; its scrollTop is added because the
    // toolbar scrolls with the rows.
    const scrollContainer = (row.closest('[data-testid="table-container"]') ??
      row.closest("[data-table-container]")) as HTMLElement | null;
    if (!scrollContainer) return;
    const scrollContainerRect = scrollContainer.getBoundingClientRect();
    const top =
      rowRect.top -
      scrollContainerRect.top +
      scrollContainer.scrollTop +
      rowRect.height / 2;
    // The calc() centres the toolbar on the row.
    fab.style.transform = `translate3d(0, calc(${top}px - 50%), 0)`;
  });

  // Shown at once; hidden after 150ms, so the pointer can travel from a
  // row to the toolbar, or between rows, without a flash.
  const [graceActive, setGraceActive] = useState(false);
  const [prevIsVisible, setPrevIsVisible] = useState(isVisible);
  if (prevIsVisible !== isVisible) {
    setPrevIsVisible(isVisible);
    if (isVisible) {
      setGraceActive(false);
    } else {
      setGraceActive(true);
    }
  }

  useEffect(() => {
    if (isVisible) {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
      return;
    }
    hideTimeoutRef.current = setTimeout(() => {
      setGraceActive(false);
      hideTimeoutRef.current = null;
    }, 150);
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
    };
  }, [isVisible]);

  const show = isVisible || graceActive;
  if (!show || latchedData === undefined) return null;

  const name = getName(latchedData);

  // Token colours for both themes. z-10: above the rows, below the sticky
  // header (z-20) and pinned columns (z-30), so it slips under them.
  const defaultClassName = "z-10 flex items-center gap-0.5 border rounded-cl-md shadow-md px-1 py-0.5 bg-cl-bg-panel border-cl-text/10";
  const buttonClassName = "p-1.5 rounded-cl-sm transition-colors cursor-pointer text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover";

  return (
    <div
      ref={fabRef}
      className={classNameProp ?? defaultClassName}
      style={{
        // `transform` is set by the layout effect above.
        position: "absolute",
        top: 0,
        // The inline end of the table, over the last cells rather than the
        // middle of the row, and on the left in a right-to-left page.
        insetInlineEnd: "0.75rem",
        transition: "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)",
        willChange: "transform",
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      // Keyboard: Tab from a row's cell comes here (the table reports the
      // focused row as hovered), and focus inside holds the toolbar open the
      // way the pointer does.
      onFocus={() => onHover(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onHover(false);
      }}
    >
      {renderContent ? (
        renderContent(name, latchedData)
      ) : (
        <>
          <Button aria-label="View"
            className={buttonClassName}
            title="View"
            onClick={() => onAction?.("View", latchedData)}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Button>
          <Button aria-label="Edit"
            className={buttonClassName}
            title="Edit"
            onClick={() => onAction?.("Edit", latchedData)}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
            </svg>
          </Button>
          <Button aria-label="Delete"
            className={`${buttonClassName} hover:!text-cl-error hover:!bg-cl-error/15 cursor-pointer`}
            title="Delete"
            onClick={() => onAction?.("Delete", latchedData)}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </Button>
        </>
      )}
    </div>
  );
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
  return (
    <>
      {
        (() => {
                   const DotMenuDemo = () => {
                     const [dotMenuState, setDotMenuState] = React.useState<{
                       rowId: string;
                       top: number;
                       left: number;
                     } | null>(null);
                     const [dotHoverIdx, setDotHoverIdx] = React.useState<number | null>(
                       null,
                     );
                     const [dotHoverRef, setDotHoverRef] =
                       React.useState<React.RefObject<HTMLTableRowElement> | null>(null);
                     const [dotFloatingHovered, setDotFloatingHovered] =
                       React.useState(false);
                     const [dotAction, setDotAction] = React.useState("not fired yet");
                     const dotMenuRef = React.useRef<HTMLDivElement>(null);
                     const dotTriggerRef = React.useRef<HTMLElement | null>(null);

                     // The menu opens beside the ⋮ button on its inline-end side
                     // (right in LTR, left in RTL) and flips to the inline-start
                     // side when that would run off the screen — the button sits
                     // at the row's inline end, so the end side is usually out of
                     // room. Then it is clamped inside the viewport on both axes.
                     // The size is the menu's own (min-w-[160px], four items);
                     // pass the rendered element to measure it exactly.
                     const placeDotMenu = (
                       trigger: HTMLElement,
                       menu?: HTMLElement | null,
                     ) => {
                       const GAP = 8;
                       const EDGE = 8;
                       const w = menu?.offsetWidth || 160;
                       const h = menu?.offsetHeight || 162;
                       const r = trigger.getBoundingClientRect();
                       const rtl = getComputedStyle(trigger).direction === "rtl";
                       const vw = document.documentElement.clientWidth;
                       const vh = window.innerHeight;
                       const after = rtl ? r.left - GAP - w : r.right + GAP;
                       const before = rtl ? r.right + GAP : r.left - GAP - w;
                       const fits = (x: number) => x >= EDGE && x + w <= vw - EDGE;
                       const x = fits(after) ? after : fits(before) ? before : after;
                       const y = r.top + h > vh - EDGE ? r.bottom - h : r.top;
                       return {
                         left: Math.max(EDGE, Math.min(x, vw - EDGE - w)),
                         top: Math.max(EDGE, Math.min(y, vh - EDGE - h))
                       };
                     };
                     // Re-place with the menu's measured size once it has rendered.
                     React.useLayoutEffect(() => {
                       const menu = dotMenuRef.current;
                       const trigger = dotTriggerRef.current;
                       if (!dotMenuState || !menu || !trigger) return;
                       const { top, left } = placeDotMenu(trigger, menu);
                       menu.style.top = `${top}px`;
                       menu.style.left = `${left}px`;
                     }, [dotMenuState]);

                     // A menu's keyboard contract: focus moves to the first item on
                     // open, the arrows (and Home/End) move between items, Escape
                     // closes and hands focus back to the ⋮ button, Tab closes.
                     const closeDotMenu = (returnFocus: boolean) => {
                       setDotMenuState(null);
                       if (returnFocus) dotTriggerRef.current?.focus();
                     };
                     React.useEffect(() => {
                       if (!dotMenuState) return;
                       dotMenuRef.current
                         ?.querySelector<HTMLElement>('[role="menuitem"]')
                         ?.focus();
                     }, [dotMenuState]);
                     const onDotMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
                       const items = [
                         ...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')
                       ];
                       const at = items.indexOf(document.activeElement as HTMLElement);
                       const go = (i: number) => {
                         e.preventDefault();
                         items[(i + items.length) % items.length]?.focus();
                       };
                       if (e.key === "ArrowDown") go(at + 1);
                       else if (e.key === "ArrowUp") go(at - 1);
                       else if (e.key === "Home") go(0);
                       else if (e.key === "End") go(items.length - 1);
                       else if (e.key === "Escape") {
                         e.preventDefault();
                         e.stopPropagation();
                         closeDotMenu(true);
                       } else if (e.key === "Tab") {
                         e.preventDefault();
                         closeDotMenu(true);
                       }
                     };

                     React.useEffect(() => {
                       if (!dotMenuState) return;
                       const handler = (e: MouseEvent) => {
                         if (
                           dotMenuRef.current &&
                           !dotMenuRef.current.contains(e.target as Node)
                         ) {
                           setDotMenuState(null);
                         }
                       };
                       document.addEventListener("mousedown", handler);
                       return () => document.removeEventListener("mousedown", handler);
                     }, [dotMenuState]);

                     React.useEffect(() => {
                       if (dotMenuState && dotHoverIdx !== null) {
                         const hoveredRowId = sampleData[dotHoverIdx]?.id;
                         if (hoveredRowId && hoveredRowId !== dotMenuState.rowId) {
                           setDotMenuState(null);
                         }
                       }
                     }, [dotHoverIdx, dotMenuState]);

                     // Lock body scroll while the popup is open — the menu is
                     // portal-rendered at a fixed top/left captured from the trigger
                     // rect, so scrolling the page after open would leave the menu
                     // floating away from its anchor row. Plain DOM, so the snippet
                     // is code a consumer can paste: the library's own scroll lock
                     // is internal, not part of the published API.
                     React.useEffect(() => {
                       if (!dotMenuState) return;
                       const { overflow, paddingRight } = document.body.style;
                       const scrollbar = window.innerWidth - document.documentElement.clientWidth;
                       document.body.style.overflow = "hidden";
                       if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
                       return () => {
                         document.body.style.overflow = overflow;
                         document.body.style.paddingRight = paddingRight;
                       };
                     }, [dotMenuState]);

                     const actionsColumns: ColumnDef<User>[] = useMemo(
                       () => [
                         {
                           accessorKey: "name",
                           header: () => <span>Name</span>,
                           cell: ({ row }) => (
                             <span className="font-medium">{row.getValue("name")}</span>
                           )
                         },
                         { accessorKey: "email", header: () => <span>Email</span> },
                         { accessorKey: "role", header: () => <span>Role</span> },
                         {
                           accessorKey: "status",
                           header: () => <span>Status</span>,
                           cell: ({ row }) => (
                             <StatusBadge status={row.getValue("status")} />
                           )
                         },
                         {
                           id: "actions",
                           header: () => <span>Actions</span>,
                           size: 100,
                           cell: ({ row }) => (
                             <div className="flex items-center gap-1">
                               <Button aria-label="Edit"
                                 className={"p-1.5 rounded-cl-md transition-colors cursor-pointer text-cl-accent hover:bg-cl-bg-elevated"}
                                 title="Edit"
                                 onClick={() =>
                                   setDotAction(
                                     JSON.stringify({ action: "Edit", name: row.original.name }),
                                   )
                                 }
                               >
                                 <svg
                                   className="w-4 h-4"
                                   fill="none"
                                   stroke="currentColor"
                                   viewBox="0 0 24 24"
                                   strokeWidth={2}
                                   strokeLinecap="round"
                                   strokeLinejoin="round"
                                 >
                                   <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                   <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                                 </svg>
                               </Button>
                               <Button aria-label="Delete"
                                 className={"p-1.5 rounded-cl-md transition-colors cursor-pointer text-cl-error hover:bg-cl-bg-elevated"}
                                 title="Delete"
                                 onClick={() =>
                                   setDotAction(
                                     JSON.stringify({ action: "Delete", name: row.original.name }),
                                   )
                                 }
                               >
                                 <svg
                                   className="w-4 h-4"
                                   fill="none"
                                   stroke="currentColor"
                                   viewBox="0 0 24 24"
                                   strokeWidth={2}
                                   strokeLinecap="round"
                                   strokeLinejoin="round"
                                 >
                                   <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                 </svg>
                               </Button>
                             </div>
                           )
                         }
                       ],
                       [],
                     );

                     const dotFloatingData =
                       dotHoverIdx !== null ? sampleData[dotHoverIdx] : undefined;

                     return (
                       <>
                         <Table
                           columns={actionsColumns}
                           data={sampleData.slice(0, 5)}
                           onRowHover={(idx, ref) => {
                             setDotHoverIdx(idx);
                             setDotHoverRef(ref ?? null);
                           }}
                           floatingActionsHovered={dotFloatingHovered}
                           popupOpen={dotMenuState !== null}
                           floatingActions={
                             <FloatingActions<User>
                               rowRef={dotHoverRef}
                               rowData={dotFloatingData}
                               onHover={setDotFloatingHovered}
                               isVisible={
                                 dotHoverIdx !== null ||
                                 dotFloatingHovered ||
                                 dotMenuState !== null
                               }
                               getName={(data) => data.name}
                               renderContent={(_name, rowData) => (
                                 <Button aria-label="More actions"
                                   className={"p-1.5 rounded transition-colors cursor-pointer text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover"}
                                   title="More actions"
                                   aria-haspopup="menu"
                                   aria-expanded={dotMenuState?.rowId === (rowData as User)?.id}
                                   onClick={(e) => {
                                     dotTriggerRef.current = e.currentTarget;
                                     const rowId = (rowData as User)?.id ?? null;
                                     if (dotMenuState?.rowId === rowId) {
                                       setDotMenuState(null);
                                     } else if (rowId) {
                                       setDotMenuState({
                                         rowId,
                                         ...placeDotMenu(e.currentTarget)
                                       });
                                     }
                                   }}
                                 >
                                   <svg
                                     className="w-4 h-4"
                                     fill="currentColor"
                                     viewBox="0 0 24 24"
                                   >
                                     <circle cx="12" cy="5" r="2" />
                                     <circle cx="12" cy="12" r="2" />
                                     <circle cx="12" cy="19" r="2" />
                                   </svg>
                                 </Button>
                               )}
                             />
                           }
                           classes={s}
                         />
                         <div
                           className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
                         >
                           action: {dotAction}
                         </div>
                         {dotMenuState &&
                           createPortal(
                             <div
                               ref={dotMenuRef}
                               role="menu"
                               aria-label={`Actions for ${sampleData.find((u) => u.id === dotMenuState.rowId)?.name ?? "row"}`}
                               onKeyDown={onDotMenuKeyDown}
                               className={"fixed rounded-cl-md border shadow-xl overflow-hidden min-w-[160px] z-[9999] bg-cl-bg border-cl-border"}
                               style={{ top: dotMenuState.top, left: dotMenuState.left }}
                             >
                               {[
                                 {
                                   label: "View Details",
                                   icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                 },
                                 {
                                   label: "Duplicate",
                                   icon: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                                 },
                                 {
                                   label: "Archive",
                                   icon: "M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                                 },
                                 {
                                   label: "Delete",
                                   icon: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
                                   danger: true
                                 }
                               ].map((item) => (
                                 <Button
                                   key={item.label}
                                   role="menuitem"
                                   tabIndex={-1}
                                   className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors cursor-pointer outline-none ${(item as { danger?: boolean }).danger ? ("text-cl-error hover:bg-cl-error/15 focus-visible:bg-cl-error/15") : "text-cl-text hover:bg-cl-bg-hover focus-visible:bg-cl-bg-hover"}`}
                                   onClick={() => {
                                     setDotAction(
                                       JSON.stringify({
                                         action: item.label,
                                         name: sampleData.find((u) => u.id === dotMenuState.rowId)?.name
                                       }),
                                     );
                                     closeDotMenu(true);
                                   }}
                                 >
                                   <svg
                                     className="w-4 h-4 shrink-0"
                                     fill="none"
                                     stroke="currentColor"
                                     viewBox="0 0 24 24"
                                     strokeWidth={1.5}
                                     strokeLinecap="round"
                                     strokeLinejoin="round"
                                   >
                                     <path d={item.icon} />
                                   </svg>
                                   {item.label}
                                 </Button>
                               ))}
                             </div>,
                             document.body,
                           )}
                       </>
                     );
                   };
                   return <DotMenuDemo />;
                 })()
      }
    </>
  );
}
