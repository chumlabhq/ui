import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import {
  createPortal } from "react-dom";
import { Table,
  exportTableToCSV } from "../../components/Table/index.js";
import { Pagination } from "../../components/Pagination/index.js";
import type { ColumnDef } from "@tanstack/react-table";
import type { SortingState } from "../../components/Table/index.js";
import { Button } from "../../components/Button/index.js";
import { Input } from "../../components/Input/index.js";
import { useTheme } from "./ThemeContext.js";
import { NextLoadControl } from "./components/FakeLoader.js";
import { useFakeLoader } from "./components/useFakeLoader.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive" | "pending";
  department: string;
  joinDate: string;
}

interface ExtendedUser extends User {
  phone: string;
  location: string;
  salary: number;
  manager: string;
  team: string;
  projects: number;
  performance: "excellent" | "good" | "average" | "poor";
  lastLogin: string;
}

// Floating Actions Component - at the inline end of the hovered (or focused) row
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

// Extended sample data with more columns for scroll testing
const extendedSampleData: ExtendedUser[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    role: "Admin",
    status: "active",
    department: "Engineering",
    joinDate: "2023-01-15",
    phone: "+1 555-0101",
    location: "New York",
    salary: 120000,
    manager: "CEO",
    team: "Platform",
    projects: 5,
    performance: "excellent",
    lastLogin: "2024-01-15 09:30",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "Manager",
    status: "active",
    department: "Marketing",
    joinDate: "2023-02-20",
    phone: "+1 555-0102",
    location: "Los Angeles",
    salary: 95000,
    manager: "John Doe",
    team: "Growth",
    projects: 3,
    performance: "good",
    lastLogin: "2024-01-14 14:22",
  },
  {
    id: "3",
    name: "Bob Johnson",
    email: "bob@example.com",
    role: "Developer",
    status: "inactive",
    department: "Engineering",
    joinDate: "2023-03-10",
    phone: "+1 555-0103",
    location: "Chicago",
    salary: 85000,
    manager: "John Doe",
    team: "Backend",
    projects: 7,
    performance: "excellent",
    lastLogin: "2024-01-10 11:45",
  },
  {
    id: "4",
    name: "Alice Brown",
    email: "alice@example.com",
    role: "Designer",
    status: "active",
    department: "Design",
    joinDate: "2023-04-05",
    phone: "+1 555-0104",
    location: "San Francisco",
    salary: 90000,
    manager: "Jane Smith",
    team: "Product",
    projects: 4,
    performance: "good",
    lastLogin: "2024-01-15 08:15",
  },
  {
    id: "5",
    name: "Charlie Wilson",
    email: "charlie@example.com",
    role: "Developer",
    status: "pending",
    department: "Engineering",
    joinDate: "2023-05-12",
    phone: "+1 555-0105",
    location: "Seattle",
    salary: 82000,
    manager: "John Doe",
    team: "Frontend",
    projects: 6,
    performance: "average",
    lastLogin: "2024-01-13 16:30",
  },
  {
    id: "6",
    name: "Diana Ross",
    email: "diana@example.com",
    role: "HR Manager",
    status: "active",
    department: "Human Resources",
    joinDate: "2023-06-18",
    phone: "+1 555-0106",
    location: "Boston",
    salary: 88000,
    manager: "CEO",
    team: "People",
    projects: 2,
    performance: "excellent",
    lastLogin: "2024-01-15 10:00",
  },
  {
    id: "7",
    name: "Edward Lee",
    email: "edward@example.com",
    role: "Analyst",
    status: "active",
    department: "Finance",
    joinDate: "2023-07-22",
    phone: "+1 555-0107",
    location: "Miami",
    salary: 78000,
    manager: "Diana Ross",
    team: "Analytics",
    projects: 8,
    performance: "good",
    lastLogin: "2024-01-14 09:45",
  },
  {
    id: "8",
    name: "Fiona Green",
    email: "fiona@example.com",
    role: "Developer",
    status: "inactive",
    department: "Engineering",
    joinDate: "2023-08-30",
    phone: "+1 555-0108",
    location: "Denver",
    salary: 84000,
    manager: "John Doe",
    team: "Mobile",
    projects: 3,
    performance: "average",
    lastLogin: "2024-01-08 17:20",
  },
  {
    id: "9",
    name: "George Harris",
    email: "george@example.com",
    role: "DevOps",
    status: "active",
    department: "Engineering",
    joinDate: "2023-09-05",
    phone: "+1 555-0109",
    location: "Austin",
    salary: 95000,
    manager: "John Doe",
    team: "Infrastructure",
    projects: 4,
    performance: "excellent",
    lastLogin: "2024-01-15 07:30",
  },
  {
    id: "10",
    name: "Hannah White",
    email: "hannah@example.com",
    role: "Product Manager",
    status: "active",
    department: "Product",
    joinDate: "2023-10-12",
    phone: "+1 555-0110",
    location: "Portland",
    salary: 105000,
    manager: "CEO",
    team: "Product",
    projects: 6,
    performance: "excellent",
    lastLogin: "2024-01-15 11:15",
  },
  {
    id: "11",
    name: "Ian Black",
    email: "ian@example.com",
    role: "QA Engineer",
    status: "active",
    department: "Engineering",
    joinDate: "2023-11-01",
    phone: "+1 555-0111",
    location: "Phoenix",
    salary: 75000,
    manager: "John Doe",
    team: "Quality",
    projects: 5,
    performance: "good",
    lastLogin: "2024-01-14 13:00",
  },
  {
    id: "12",
    name: "Julia Martinez",
    email: "julia@example.com",
    role: "Data Scientist",
    status: "pending",
    department: "Analytics",
    joinDate: "2023-12-15",
    phone: "+1 555-0112",
    location: "Atlanta",
    salary: 110000,
    manager: "Edward Lee",
    team: "Data",
    projects: 2,
    performance: "good",
    lastLogin: "2024-01-12 15:45",
  },
];

// The bordered frame and the row style a few demos build on. They sit outside
// `getTableClasses()` because they are not `TableClasses` keys: passed there
// they would do nothing, and every snippet spreading the object would teach
// keys the component ignores.
const tableFrameClass = "w-full border rounded-cl-md overflow-hidden border-cl-border";
const tableRowClass =
  "border-b transition-colors data-[clickable]:cursor-pointer border-cl-border hover:bg-cl-bg-hover";

// For demos whose rows filter as you type. An auto-layout table sizes its
// columns to the rows it shows, so every keystroke moved the headers (up to
// ~60 px at zero results) and a filter popover opened somewhere new the second
// time. A fixed layout holds them; Email, the widest, gets a quarter.
const stableColumnClasses = {
  list: "table-fixed min-w-[60rem] w-full border-collapse",
  headerRow: "[&>th:nth-child(2)]:w-[24%]",
};

/** The page's shared Table styling. Every key is a real `TableClasses` slot. */
function getTableClasses() {
  return {
    headerRow: "",
    headerCell: `px-4 py-3 h-[52px] text-start text-sm font-medium whitespace-nowrap border-b text-cl-text-chrome-quiet bg-cl-bg-elevated border-cl-border`,
    body: "",
    cell: `px-4 py-3 h-[52px] text-sm whitespace-nowrap text-cl-text`,
    empty: `flex items-center justify-center py-12 text-cl-text-secondary`,
    pinTrigger: `ms-2 p-1 rounded transition-colors hover:bg-cl-bg-hover`,
    // A plain colour here replaces the default's pinned colour too, so the
    // pinned state has to be restated or pinned and unpinned look the same.
    pinIcon: "text-cl-text-tertiary data-[pinned]:text-cl-accent",
  };
}

function getPaginationClasses() {
  return {
    root: "flex items-center justify-between mt-4 px-2",
    selector: "flex items-center gap-2",
    selectorButton: `flex items-center gap-1 px-2 py-1 text-sm border rounded border-cl-border-input bg-cl-bg hover:bg-cl-bg-hover`,
    selectorDropdown: `border rounded shadow-lg min-w-[60px] bg-cl-bg border-cl-border`,
    selectorOption: `w-full px-2 py-1 text-start text-sm hover:bg-cl-bg-hover data-[selected]:bg-cl-accent/10 data-[selected]:font-medium`,
    pageButton: `px-2 py-1 text-sm text-cl-text-tertiary hover:text-cl-text data-[active]:text-cl-accent-hover`,
    activePageButton: `px-2 py-1 text-sm font-medium rounded text-cl-accent-hover bg-cl-accent-bg border border-cl-border-input-focus`,
    navTrigger: `p-1 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-text-tertiary hover:text-cl-text`,
    ellipsis: "px-2 text-cl-text-tertiary",
    label: `text-sm text-cl-text-secondary`,
  };
}

const darkPaginationContainerStyle =
  "flex flex-wrap items-center justify-between gap-3 mt-4 px-4 py-3 border border-cl-border bg-cl-bg-elevated rounded-cl-lg shadow-sm";
const darkPaginationRowSelectorStyle = "flex items-center gap-3";
const darkPaginationButtonStyle =
 "flex items-center gap-2 px-3 py-1.5 text-sm border bg-cl-bg border-cl-border rounded-cl-md text-cl-text hover:bg-cl-bg-hover transition-colors";
const darkPaginationDropdownStyle =
 "border bg-cl-bg-panel border-cl-border rounded-cl-md shadow-xl min-w-[70px] overflow-clip";
// The selected option is an accent tint with accent text, not a solid fill:
// the component's own highlight paints the selected, highlighted option with
// the pale tint, and white text on it was unreadable.
const darkPaginationOptionStyle =
  "w-full px-3 py-2 text-start text-sm text-cl-text-secondary hover:bg-cl-bg-hover data-[selected]:bg-cl-accent-bg data-[selected]:text-cl-accent-hover data-[selected]:font-medium transition-colors";
const darkPaginationPageStyle =
  "w-8 h-8 flex items-center justify-center text-sm text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover rounded-full transition-colors data-[active]:bg-cl-accent data-[active]:text-cl-on-accent data-[active]:font-medium data-[active]:hover:bg-cl-accent";
const darkPaginationNavStyle =
  "p-2 text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover rounded-full transition-colors data-[disabled]:opacity-30 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent";
const darkPaginationEllipsisStyle = "px-1 text-cl-text-tertiary";
const darkPaginationLabelStyle = "text-sm text-cl-text-tertiary";
const darkPaginationNavContainerStyle = "flex items-center gap-1";
const darkPaginationPageContainerStyle = "flex items-center gap-1";

// Every demo shows a date the same way ("Jan 15, 2023"). The data holds
// ISO dates, which `new Date` reads as UTC midnight: formatted in local time
// they showed the day before west of Greenwich, so they are read back in UTC.
/**
 * Escape empties a search in every engine. Chromium clears a type="search"
 * input natively and WebKit on iOS does not, so the demos disagreed; a key
 * on an empty field bubbles on (to a dialog, say) untouched.
 */
const clearSearchOnEscape =
  (value: string, clear: () => void) =>
  (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Escape" || !value) return;
    e.preventDefault();
    e.stopPropagation();
    clear();
  };

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

// "2024-01-15 09:30" -> "Jan 15, 2024, 09:30". Split rather than parsed:
// WebKit's Date rejects a space between the date and the time.
const formatDateTime = (value: string) => {
  const [date, time] = value.split(" ");
  return time ? `${formatDate(date)}, ${time}` : formatDate(date);
};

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

const PerformanceBadge = ({
  performance,
}: {
  performance: ExtendedUser["performance"];
}) => {
  const styles = {
        excellent: "bg-cl-success/15 text-cl-text",
        good: "bg-cl-accent/10 text-cl-text",
        average: "bg-cl-warning/15 text-cl-text",
        poor: "bg-cl-error/15 text-cl-text",
      };

  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded-full ${styles[performance]}`}
    >
      {performance.charAt(0).toUpperCase() + performance.slice(1)}
    </span>
  );
};

interface Product {
  id: number;
  title: string;
  brand: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  sku: string;
  weight: number;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  thumbnail: string;
}

// Inline searchable category picker for use inside the Table's filter dropdown.
// Renders directly (no portal) so it doesn't conflict with the Table's click-outside handler.
function ServerApiDemo({
  s,
}: {
  s: ReturnType<typeof getTableClasses>;
}) {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [pageSize] = React.useState(10);
  const [sortField, setSortField] = React.useState("title");
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("asc");
  const [search, setSearch] = React.useState("");
  const [categories, setCategories] = React.useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState("");
  const [selectedStatuses, setSelectedStatuses] = React.useState<string[]>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [serverPinnedCols, setServerPinnedCols] = React.useState<string[]>([
    "thumbnail",
  ]);

  React.useEffect(() => {
    fetch("https://dummyjson.com/products/category-list")
      .then((r) => r.json())
      .then((data: string[]) => setCategories(data.slice(0, 15)))
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    setLoading(true);
    const skip = (page - 1) * pageSize;
    let url: string;
    const fields =
      "id,title,brand,category,price,discountPercentage,rating,stock,sku,weight,warrantyInformation,shippingInformation,availabilityStatus,thumbnail";
    if (search) {
      url = `https://dummyjson.com/products/search?q=${encodeURIComponent(search)}&limit=${pageSize}&skip=${skip}&sortBy=${sortField}&order=${sortOrder}&select=${fields}`;
    } else if (selectedCategory) {
      url = `https://dummyjson.com/products/category/${encodeURIComponent(selectedCategory)}?limit=${pageSize}&skip=${skip}&sortBy=${sortField}&order=${sortOrder}&select=${fields}`;
    } else {
      url = `https://dummyjson.com/products?limit=${pageSize}&skip=${skip}&sortBy=${sortField}&order=${sortOrder}&select=${fields}`;
    }
    fetch(url)
      .then((r) => r.json())
      .then((data: { products: Product[]; total: number }) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
      })
      .catch(() => {
        setProducts([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, pageSize, sortField, sortOrder, search, selectedCategory]);

  const handleSortChange = React.useCallback((newSorting: SortingState) => {
    setSorting(newSorting);
    if (newSorting.length > 0) {
      setSortField(newSorting[0].id);
      setSortOrder(newSorting[0].desc ? "desc" : "asc");
    } else {
      setSortField("title");
      setSortOrder("asc");
    }
    setPage(1);
  }, []);

  const searchTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const handleSearch = React.useCallback((value: string) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setSearch(value);
      setPage(1);
      if (value) setSelectedCategory("");
    }, 400);
  }, []);

  const totalPages = Math.ceil(total / pageSize);

  const categoryOptions = React.useMemo(
    () =>
      categories.map((c) => ({
        label: c.charAt(0).toUpperCase() + c.slice(1),
        value: c,
      })),
    [categories],
  );

  const statusOptions = React.useMemo(
    () => [
      { label: "In Stock", value: "In Stock" },
      { label: "Low Stock", value: "Low Stock" },
      { label: "Out of Stock", value: "Out of Stock" },
    ],
    [],
  );

  // Filterable columns: Category (server-side) + Status (client-side post-filter).
  // Uses the Table's built-in filter dropdown (single trigger = filter icon → checkbox list).
  const filterColumnsConfig = React.useMemo(() => {
    const config: Record<string, { options: { label: string; value: string }[]; multi?: boolean }> = {
      availabilityStatus: { options: statusOptions, multi: true },
    };
    if (categories.length > 0) {
      config.category = { options: categoryOptions, multi: true };
    }
    return config;
  }, [categories, categoryOptions, statusOptions]);

  // Controlled column filters state — react to changes for server/client filtering
  const [columnFilters, setColumnFilters] = React.useState<{ id: string; value: unknown }[]>([]);

  // When column filters change, extract category & status and trigger appropriate actions
  const handleColumnFiltersChange = React.useCallback((newFilters: { id: string; value: unknown }[]) => {
    setColumnFilters(newFilters);

    const catFilter = newFilters.find((f) => f.id === "category");
    const catValues = Array.isArray(catFilter?.value) ? (catFilter.value as string[]) : [];
    // dummyjson supports one category at a time — use the last selected
    const newCat = catValues.length > 0 ? catValues[catValues.length - 1] : "";
    if (newCat !== selectedCategory) {
      setSelectedCategory(newCat);
      if (newCat) setSearch("");
      setPage(1);
    }

    const statusFilter = newFilters.find((f) => f.id === "availabilityStatus");
    const statusValues = Array.isArray(statusFilter?.value) ? (statusFilter.value as string[]) : [];
    setSelectedStatuses(statusValues);
  }, [selectedCategory]);

  // Apply status filter client-side on the server-fetched data
  const filteredProducts = React.useMemo(() => {
    if (selectedStatuses.length === 0) return products;
    return products.filter((p) => selectedStatuses.includes(p.availabilityStatus || "In Stock"));
  }, [products, selectedStatuses]);

  const productColumns: ColumnDef<Product>[] = React.useMemo(
    () => [
      {
        accessorKey: "thumbnail",
        header: () => <span>Image</span>,
        cell: ({ row }) => (
          <div
            className={`w-8 h-8 rounded-cl-md overflow-hidden bg-cl-bg-hover ring-1 ring-border-soft`}
          >
            <img
              src={row.original.thumbnail}
              alt={row.original.title}
              className="w-full h-full object-cover"
            />
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "title",
        header: () => <span>Product</span>,
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <p
              className={`text-sm font-medium text-cl-text`}
            >
              {/* Product data is English whatever the page direction;
                  isolated, "300 Touring" no longer reads "Touring 300". */}
              <bdi>{row.original.title}</bdi>
            </p>
            <p
              className={`text-xs text-cl-text-tertiary`}
            >
              <bdi>{row.original.brand || "No brand"}</bdi>
            </p>
          </div>
        ),
      },
      {
        accessorKey: "category",
        header: () => <span>Category</span>,
        cell: ({ row }) => (
          <span
            className={`text-xs px-2 py-1 rounded-full whitespace-nowrap bg-cl-bg-hover text-cl-text-secondary`}
          >
            {row.original.category}
          </span>
        ),
      },
      {
        accessorKey: "price",
        header: () => <span>Price</span>,
        cell: ({ row }) => (
          <span
            className={`font-medium whitespace-nowrap text-cl-success`}
          >
            {(row.original.price ?? 0).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}
          </span>
        ),
      },
      {
        accessorKey: "discountPercentage",
        header: () => <span>Discount</span>,
        cell: ({ row }) => {
          const disc = row.original.discountPercentage ?? 0;
          return (
            <span
              className={`text-sm whitespace-nowrap ${disc > 10 ? ("text-cl-text") : "text-cl-text-tertiary"}`}
            >
              {disc.toFixed(1)}%
            </span>
          );
        },
      },
      {
        accessorKey: "rating",
        header: () => <span>Rating</span>,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill={"var(--cl-warning)"}
              stroke="none"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span
              className={`text-sm text-cl-text-secondary`}
            >
              {(row.original.rating ?? 0).toFixed(1)}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "stock",
        header: () => <span>Stock</span>,
        cell: ({ row }) => {
          const stock = row.original.stock;
          return (
            <span
              dir="auto"
              className={`text-sm whitespace-nowrap ${stock < 10 ? ("text-cl-error") : "text-cl-text"}`}
            >
              {stock} {stock < 10 && <span className="text-xs">(low)</span>}
            </span>
          );
        },
      },
      {
        accessorKey: "sku",
        header: () => <span>SKU</span>,
        cell: ({ row }) => (
          <span
            className={`text-xs font-mono whitespace-nowrap text-cl-text-secondary`}
          >
            {row.original.sku || "\u2014"}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "weight",
        header: () => <span>Weight</span>,
        cell: ({ row }) => (
          <span
            dir="auto"
            className={`text-sm whitespace-nowrap text-cl-text-secondary`}
          >
            {row.original.weight ?? 0}kg
          </span>
        ),
      },
      {
        accessorKey: "warrantyInformation",
        header: () => <span>Warranty</span>,
        cell: ({ row }) => (
          <span
            dir="auto"
            className={`text-xs whitespace-nowrap text-cl-text-secondary`}
          >
            {row.original.warrantyInformation || "\u2014"}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "shippingInformation",
        header: () => <span>Shipping</span>,
        cell: ({ row }) => (
          <span
            dir="auto"
            className={`text-xs whitespace-nowrap text-cl-text-secondary`}
          >
            {row.original.shippingInformation || "\u2014"}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "availabilityStatus",
        header: () => <span>Status</span>,
        cell: ({ row }) => {
          const status = row.original.availabilityStatus || "In Stock";
          const isLow = status === "Low Stock";
          const isOut = status === "Out of Stock";
          return (
            <span
              className={`text-xs px-2 py-1 rounded-full whitespace-nowrap font-medium ${
                isOut
                  ? "bg-cl-error/15 text-cl-text"
                  : isLow
                    ? "bg-cl-warning/15 text-cl-text"
                    : "bg-cl-success/15 text-cl-text"
              }`}
            >
              {status}
            </span>
          );
        },
        enableSorting: false,
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <div
            className={`absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none text-cl-text-tertiary`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <input
            type="text"
            defaultValue={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search products..."
 className={`w-full h-[38px] ps-9 pe-3 text-sm rounded-cl-md focus:outline-none focus:ring-2 bg-cl-bg-elevated border-cl-border text-cl-text placeholder-fg-muted focus:ring-cl-accent/40 focus:border-cl-border-input-focus/50`}
          />
        </div>
        {(selectedCategory || selectedStatuses.length > 0) && (
          <div className="flex items-center gap-2 flex-wrap">
            {selectedCategory && (
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-cl-accent-bg text-cl-accent-hover`}>
                {selectedCategory}
                <button aria-label={`Remove ${selectedCategory} filter`} onClick={() => { setSelectedCategory(""); setPage(1); setColumnFilters((prev) => prev.filter((f) => f.id !== "category")); }} className="cursor-pointer hover:opacity-70">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>
              </span>
            )}
            {selectedStatuses.map((st) => (
              <span key={st} className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-cl-success/15 text-cl-text`}>
                {st}
                <button aria-label={`Remove ${st} filter`} onClick={() => {
                  const remaining = selectedStatuses.filter((s2) => s2 !== st);
                  setSelectedStatuses(remaining);
                  setColumnFilters((prev) => remaining.length > 0 ? prev.map((f) => f.id === "availabilityStatus" ? { ...f, value: remaining } : f) : prev.filter((f) => f.id !== "availabilityStatus"));
                }} className="cursor-pointer hover:opacity-70">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
      <div
        className={`flex items-center justify-between text-xs text-cl-text-tertiary`}
      >
        <span dir="auto">
          {/* The server's total, not this page's ten rows. The status filter runs
              on the fetched page alone, so it is counted against that page. */}
          {loading
            ? "Loading..."
            : selectedStatuses.length > 0
              ? `${filteredProducts.length} of ${products.length} on this page`
              : `${total.toLocaleString("en-US")} ${total === 1 ? "product" : "products"} found`}
          {search && ` for "${search}"`}
          {selectedCategory && ` in ${selectedCategory}`}
          {selectedStatuses.length > 0 && ` (${selectedStatuses.join(", ")})`}
        </span>
        <span dir="auto">
          Page {page} of {totalPages || 1}
          {sorting.length > 0 &&
            ` | Sorted by ${sorting[0].id} (${sorting[0].desc ? "desc" : "asc"})`}
        </span>
      </div>
      <Table
        columns={productColumns}
        data={filteredProducts}
        sortable
        sorting={sorting}
        onSortingChange={handleSortChange}
        manualSorting
        manualFiltering
        loading={loading}
        filterable
        columnFilters={columnFilters}
        onColumnFiltersChange={handleColumnFiltersChange}
        filterableColumns={filterColumnsConfig}
        pinnedColumns={serverPinnedCols}
        onPinnedColumnsChange={setServerPinnedCols}
        maxPinnedColumns={2}
        shimmerCount={pageSize}
        getRowId={(row) => String(row.id)}
        classes={{
          ...s,
          // Tall enough for the Product cell's title + brand subtitle so
          // both pinned (image-only) and unpinned cells render at exactly
          // the same height row-for-row. Without this the pinned image
          // stays vertically centered while unpinned rows drift slightly
          // taller, accumulating a misalignment by a few rows in.
          cell: `px-4 py-3 h-[64px] text-sm whitespace-nowrap text-cl-text align-middle`,
          loading: "w-full overflow-hidden",
          loadingRow: "border-b border-cl-border/50",
          loadingItem: "px-4 py-3.5 h-16",
          loadingBar: `h-3 w-full rounded-cl-md bg-cl-bg-elevated bg-[length:200%_100%] animate-[shimmer_2s_ease-in-out_infinite]`,
          filterContent: `bg-cl-bg border-cl-border`,
        }}
      />
      {totalPages > 1 && !loading && (
        <div className="flex justify-center">
          {/* Twenty pages: the pager's ellipsis keeps the first and last in
              reach, where a fixed window of five hid page 20. */}
          <Pagination
            value={page}
            totalPages={totalPages}
            onValueChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

interface Order {
  id: string;
  customer: string;
  total: string;
}
/** What a good load of the orders returns; declared here so its identity holds across renders. */
const answerOrders = (): Order[] => [
  { id: "1042", customer: "Ada Lovelace", total: "€120.00" },
  { id: "1043", customer: "Grace Hopper", total: "€86.50" },
  { id: "1044", customer: "Katherine Johnson", total: "€240.10" },
];
const orderColumns: ColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "total", header: "Total" },
];

const TableDemo = () => {
  const [emptyAction, setEmptyAction] = useState<string | null>(null);
  const { isDarkMode: dark } = useTheme();
  const orders = useFakeLoader(answerOrders, "Couldn't load the orders.");
  const [orderRows, setOrderRows] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderAttempt, setOrderAttempt] = useState(0);
  const { load: loadOrders, onLoadError: onOrdersLoadError } = orders;
  useEffect(() => {
    let live = true;
    loadOrders()
      .then((rows) => {
        if (live) setOrderRows(rows);
      })
      .catch((error: unknown) => {
        if (!live) return;
        setOrderRows([]);
        onOrdersLoadError(error);
      })
      .finally(() => {
        if (live) setOrdersLoading(false);
      });
    return () => {
      live = false;
    };
  }, [loadOrders, onOrdersLoadError, orderAttempt]);
  const reloadOrders = () => {
    setOrdersLoading(true);
    setOrderAttempt((n) => n + 1);
  };
  const s = getTableClasses();
  const pClasses = getPaginationClasses();
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [pinnedCols, setPinnedCols] = useState<string[]>([]);
  const [starPinnedCols, setStarPinnedCols] = useState<string[]>(["name"]);
  const [sepPinnedCols, setSepPinnedCols] = useState<string[]>(["name"]);

  const [darkCurrentPage, setDarkCurrentPage] = useState(1);
  const [darkRowsPerPage, setDarkRowsPerPage] = useState(3);

  const [hoveredRowIndex, setHoveredRowIndex] = useState<number | null>(null);
  const [hoveredRowRef, setHoveredRowRef] =
    useState<React.RefObject<HTMLTableRowElement> | null>(null);
  const [floatingActionsHovered, setIsFloatingActionsHovered] =
    useState(false);

  const [compHoveredRowIndex, setCompHoveredRowIndex] = useState<number | null>(
    null,
  );
  const [compHoveredRowRef, setCompHoveredRowRef] =
    useState<React.RefObject<HTMLTableRowElement> | null>(null);
  const [compIsFloatingActionsHovered, setCompIsFloatingActionsHovered] =
    useState(false);
  const [compPinnedCols, setCompPinnedCols] = useState<string[]>(["name"]);
  const [compIsLoading, setCompIsLoading] = useState(false);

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

  const extendedColumns: ColumnDef<ExtendedUser>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: () => <span>Name</span>,
        cell: ({ row }) => (
          <span className="font-medium">{row.getValue("name")}</span>
        ),
      },
      {
        accessorKey: "status",
        header: () => <span>Status</span>,
        cell: ({ row }) => (
          <StatusBadge status={row.getValue("status")} />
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
        accessorKey: "phone",
        header: () => <span>Phone</span>,
        // A phone number is left-to-right in any page: in a right-to-left
        // cell "+1 555-0101" otherwise reads "555-0101 1+".
        cell: ({ row }) => <span dir="ltr">{row.getValue<string>("phone")}</span>,
      },
      {
        accessorKey: "role",
        header: () => <span>Role</span>,
        cell: ({ row }) => row.getValue("role"),
      },
      {
        accessorKey: "department",
        header: () => <span>Department</span>,
        cell: ({ row }) => row.getValue("department"),
      },
      {
        accessorKey: "team",
        header: () => <span>Team</span>,
        cell: ({ row }) => row.getValue("team"),
      },
      {
        accessorKey: "location",
        header: () => <span>Location</span>,
        cell: ({ row }) => row.getValue("location"),
      },
      {
        accessorKey: "salary",
        header: () => <span>Salary</span>,
        cell: ({ row }) =>
          `$${(row.getValue("salary") as number).toLocaleString("en-US")}`,
      },
      {
        accessorKey: "manager",
        header: () => <span>Manager</span>,
        cell: ({ row }) => row.getValue("manager"),
      },
      {
        accessorKey: "projects",
        header: () => <span>Projects</span>,
        cell: ({ row }) => row.getValue("projects"),
      },
      {
        accessorKey: "performance",
        header: () => <span>Performance</span>,
        cell: ({ row }) => (
          <PerformanceBadge
            performance={row.getValue("performance")}
          />
        ),
      },
      {
        accessorKey: "joinDate",
        header: () => <span>Join Date</span>,
        cell: ({ row }) => formatDate(row.getValue("joinDate")),
      },
      {
        accessorKey: "lastLogin",
        header: () => <span>Last Login</span>,
        cell: ({ row }) => formatDateTime(row.getValue("lastLogin")),
      },
    ],
    [],
  );

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sampleData.slice(start, start + rowsPerPage);
  }, [currentPage, rowsPerPage]);

  const totalPages = Math.ceil(sampleData.length / rowsPerPage);

  const darkPaginatedData = useMemo(() => {
    const start = (darkCurrentPage - 1) * darkRowsPerPage;
    return sampleData.slice(start, start + darkRowsPerPage);
  }, [darkCurrentPage, darkRowsPerPage]);

  const darkTotalPages = Math.ceil(sampleData.length / darkRowsPerPage);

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

  const handleDarkPageChange = (page: number) => {
    setDarkCurrentPage(page);
  };

  const handleDarkRowsPerPageChange = (rows: number) => {
    setDarkRowsPerPage(rows);
    setDarkCurrentPage(1);
  };

  // Floating actions handlers - state is set directly, FloatingActions handles delay internally
  const handleRowHover = (
    rowIndex: number | null,
    rowRef?: React.RefObject<HTMLTableRowElement>,
  ) => {
    setHoveredRowIndex(rowIndex);
    setHoveredRowRef(rowRef ?? null);
  };

  const handleFloatingActionsHover = (isHovered: boolean) => {
    setIsFloatingActionsHovered(isHovered);
  };

  const floatingActionsData =
    hoveredRowIndex !== null ? sampleData[hoveredRowIndex] : undefined;

  // While the user is actively scrolling the comp table, skip hover
  // state updates. Without this, every row that passes under the cursor
  // during scroll fires `mouseenter` -> setState -> full re-render ->
  // FAB getBoundingClientRect (layout flush) -> 220ms transform
  // transition. That cascade per row makes scroll feel laggy.
  const compIsScrollingRef = useRef(false);
  const compScrollEndTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    const onScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      // Only react to scrolls inside a table-container (the inner
      // flex/grid wrapper that actually scrolls in stickyHeader mode).
      if (!target.closest?.('[data-testid="table-container"]')) return;
      compIsScrollingRef.current = true;
      if (compScrollEndTimeoutRef.current)
        clearTimeout(compScrollEndTimeoutRef.current);
      compScrollEndTimeoutRef.current = setTimeout(() => {
        compIsScrollingRef.current = false;
      }, 120);
    };
    document.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      if (compScrollEndTimeoutRef.current)
        clearTimeout(compScrollEndTimeoutRef.current);
    };
  }, []);

  // Comprehensive demo handlers - state is set directly, FloatingActions handles delay internally
  const handleCompRowHover = (
    rowIndex: number | null,
    rowRef?: React.RefObject<HTMLTableRowElement>,
  ) => {
    if (compIsScrollingRef.current) return;
    setCompHoveredRowIndex(rowIndex);
    setCompHoveredRowRef(rowRef ?? null);
  };

  const handleCompFloatingActionsHover = (isHovered: boolean) => {
    setCompIsFloatingActionsHovered(isHovered);
  };

  const compFloatingActionsData =
    compHoveredRowIndex !== null
      ? extendedSampleData[compHoveredRowIndex]
      : undefined;

  const [sortingState, setSortingState] = useState<SortingState>([]);

  const [multiSelectedIds, setMultiSelectedIds] = useState<string[]>([]);
  const [multiDeleteAction, setMultiDeleteAction] = useState("not fired yet");
  const [stripedRowClick, setStripedRowClick] = useState("not fired yet");
  const [footerExportAction, setFooterExportAction] = useState("not fired yet");
  const [rightPinAction, setRightPinAction] = useState("not fired yet");
  const [floatingAction, setFloatingAction] = useState("not fired yet");
  const [compFloatingAction, setCompFloatingAction] = useState("not fired yet");

  const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);

  const [colVisibility, setColVisibility] = useState<Record<string, boolean>>({
    name: true,
    email: true,
    role: true,
    status: true,
    department: true,
    joinDate: true,
  });

  const [size, setSize] = useState<"sm" | "md" | "lg">("md");

  // Column Resizing (no extra state needed beyond resizable)
  // Inline Cell Editing
  const [editedCells, setEditedCells] = useState<
    { rowId: string; columnId: string; value: unknown }[]
  >([]);
  const [editNotice, setEditNotice] = useState<string | null>(null);

  // CSV Export (no extra state needed)

  const [dragDropData, setDragDropData] = useState<User[]>(() =>
    sampleData.slice(0, 6),
  );

  const [contextMenuInfo, setContextMenuInfo] = useState<string | null>(null);

  const [lastCopied, setLastCopied] = useState<string | null>(null);

  const infiniteScrollTableRef = useRef<HTMLDivElement>(null);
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
  const [infiniteData, setInfiniteData] = useState<User[]>(() =>
    allInfiniteData.slice(0, 10),
  );
  const [infiniteHasMore, setInfiniteHasMore] = useState(true);
  const [infiniteLoading, setInfiniteLoading] = useState(false);

  const inf2Ref = useRef<HTMLDivElement>(null);
  const [inf2Data, setInf2Data] = useState<User[]>(() =>
    allInfiniteData.slice(0, 10),
  );
  const [inf2HasMore, setInf2HasMore] = useState(true);
  const [inf2Loading, setInf2Loading] = useState(false);
  const handleLoadMore2 = useCallback(() => {
    if (inf2Loading || !inf2HasMore) return;
    setInf2Loading(true);
    setTimeout(() => {
      setInf2Data((prev) => {
        const more = allInfiniteData.slice(prev.length, prev.length + 10);
        const updated = [...prev, ...more];
        if (updated.length >= allInfiniteData.length) setInf2HasMore(false);
        return updated;
      });
      setInf2Loading(false);
    }, 1500);
  }, [inf2Loading, inf2HasMore, allInfiniteData]);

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

  const inf4Ref = useRef<HTMLDivElement>(null);
  const [inf4Data, setInf4Data] = useState<User[]>(() =>
    allInfiniteData.slice(0, 10),
  );
  const [inf4HasMore, setInf4HasMore] = useState(true);
  const [inf4Loading, setInf4Loading] = useState(false);
  const handleLoadMore4 = useCallback(() => {
    if (inf4Loading || !inf4HasMore) return;
    setInf4Loading(true);
    setTimeout(() => {
      setInf4Data((prev) => {
        const more = allInfiniteData.slice(prev.length, prev.length + 10);
        const updated = [...prev, ...more];
        if (updated.length >= allInfiniteData.length) setInf4HasMore(false);
        return updated;
      });
      setInf4Loading(false);
    }, 1200);
  }, [inf4Loading, inf4HasMore, allInfiniteData]);

  const [builtInSearchFilter, setBuiltInSearchFilter] = useState("");

  const [serverSorting, setServerSorting] = useState<SortingState>([]);
  const [serverData, setServerData] = useState<User[]>(sampleData.slice(0, 5));
  const [serverLoading, setServerLoading] = useState(false);

  const [editableData, setEditableData] = useState<User[]>(() =>
    sampleData.slice(0, 5),
  );

  const handleLoadMore = useCallback(() => {
    if (infiniteLoading || !infiniteHasMore) return;
    setInfiniteLoading(true);
    setTimeout(() => {
      setInfiniteData((prev) => {
        const nextIndex = prev.length;
        const more = allInfiniteData.slice(nextIndex, nextIndex + 10);
        const updated = [...prev, ...more];
        if (updated.length >= allInfiniteData.length) {
          setInfiniteHasMore(false);
        }
        return updated;
      });
      setInfiniteLoading(false);
    }, 1000);
  }, [infiniteLoading, infiniteHasMore, allInfiniteData]);

  const handleServerSortingChange = useCallback((newSorting: SortingState) => {
    setServerSorting(newSorting);
    setServerLoading(true);
    setTimeout(() => {
      const sorted = [...sampleData];
      if (newSorting.length > 0) {
        const { id, desc } = newSorting[0];
        sorted.sort((a, b) => {
          const aVal = String((a as unknown as Record<string, unknown>)[id] ?? "");
          const bVal = String((b as unknown as Record<string, unknown>)[id] ?? "");
          return desc ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
        });
      }
      setServerData(sorted.slice(0, 5));
      setServerLoading(false);
    }, 800);
  }, []);

  // Columns for sorting demo (reuse base but with string headers for sorting)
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

  const rightPinColumns: ColumnDef<User>[] = useMemo(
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
      { accessorKey: "department", header: "Department" },
      {
        id: "actions",
        accessorKey: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <button
            className={`px-2 py-1 text-xs rounded bg-cl-accent-bg text-cl-accent-hover hover:bg-cl-accent-bg-hover cursor-pointer`}
            onClick={() =>
              setRightPinAction(
                JSON.stringify({ action: "Edit", name: row.original.name }),
              )
            }
          >
            Edit
          </button>
        ),
      },
    ],
    [],
  );

  const footerColumns: ColumnDef<ExtendedUser>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="font-medium">{row.getValue("name")}</span>
        ),
      },
      { accessorKey: "department", header: "Department" },
      {
        accessorKey: "salary",
        header: "Salary",
        cell: ({ row }) =>
          `$${(row.getValue("salary") as number).toLocaleString("en-US")}`,
      },
      { accessorKey: "projects", header: "Projects" },
    ],
    [],
  );

  return (
    <div className="space-y-10">
      <DocsHero
        title="Table"
        description={
          'A flexible data table with sorting, pagination, row selection, and pinned columns. Requires @tanstack/react-table as a peer dependency — install it alongside @chumlab/ui.'
        }
        code={`npm install @chumlab/ui @tanstack/react-table

import { Table } from "@chumlab/ui/table";
import { Pagination } from "@chumlab/ui/pagination";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Table" />

      <Section title="Basic Usage" description="A simple table with columns and data — no classes prop, using the built-in default styles." isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table columns={columns} data={sampleData.slice(0, 5)} />
        </DemoWrapper>
      </Section>

      <Section title="With Row Selection" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            getRowId={(row) => row.id}
            selectedRowId={selectedRowId}
            onRowClick={handleRowClick}
            classes={s}
          />
          {selectedRowId && (
            <p
              className={`mt-2 text-sm text-cl-text-secondary`}
            >
              Selected:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                {selectedRowId}
              </code>
            </p>
          )}
        </DemoWrapper>
      </Section>

      <Section title="With Floating Actions" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            onRowHover={handleRowHover}
            floatingActionsHovered={floatingActionsHovered}
            floatingActions={
              <FloatingActions<User>
                rowRef={hoveredRowRef}
                rowData={floatingActionsData}
                onHover={handleFloatingActionsHover}
                isVisible={hoveredRowIndex !== null || floatingActionsHovered}
                getName={(data) => data.name}
                onAction={(action, data) =>
                  setFloatingAction(JSON.stringify({ action, name: data.name }))
                }
              />
            }
            classes={s}
          />
          <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
            action: {floatingAction}
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Hover over any row, or move to it with the keyboard and press Tab, to
          see floating action buttons (View, Edit, Delete). The actions sit at
          the inline end of the row.
        </p>
      </Section>

      <Section title="Actions Column + Floating 3-Dot Menu" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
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
                  top: Math.max(EDGE, Math.min(y, vh - EDGE - h)),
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
                  ...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'),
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
                    ),
                  },
                  { accessorKey: "email", header: () => <span>Email</span> },
                  { accessorKey: "role", header: () => <span>Role</span> },
                  {
                    accessorKey: "status",
                    header: () => <span>Status</span>,
                    cell: ({ row }) => (
                      <StatusBadge status={row.getValue("status")} />
                    ),
                  },
                  {
                    id: "actions",
                    header: () => <span>Actions</span>,
                    size: 100,
                    cell: ({ row }) => (
                      <div className="flex items-center gap-1">
                        <Button aria-label="Edit"
                          className={`p-1.5 rounded-cl-md transition-colors cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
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
                          className={`p-1.5 rounded-cl-md transition-colors cursor-pointer text-cl-error hover:bg-cl-bg-elevated`}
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
                    ),
                  },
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
                            className={`p-1.5 rounded transition-colors cursor-pointer text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover`}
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
                                  ...placeDotMenu(e.currentTarget),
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
                    data-demo-action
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
                        className={`fixed rounded-cl-md border shadow-xl overflow-hidden min-w-[160px] z-[9999] bg-cl-bg border-cl-border`}
                        style={{ top: dotMenuState.top, left: dotMenuState.left }}
                      >
                        {[
                          {
                            label: "View Details",
                            icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
                          },
                          {
                            label: "Duplicate",
                            icon: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z",
                          },
                          {
                            label: "Archive",
                            icon: "M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4",
                          },
                          {
                            label: "Delete",
                            icon: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
                            danger: true,
                          },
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
                                  name: sampleData.find((u) => u.id === dotMenuState.rowId)?.name,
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
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Combines an inline <strong>Actions column</strong> (Edit, Delete)
            with a <strong>floating 3-dot menu</strong> on hover. The dropdown
            renders via portal so it never gets clipped by the table container.
          </p>
          <p>
            Uses{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              popupOpen
            </code>{" "}
            to keep the floating panel visible while the dropdown is open.
          </p>
        </div>
      </Section>

      <Section title="Floating Actions with Custom Triggers"
        codeless="the same floatingActions, onRowHover and floatingActionsHovered as With Floating Actions; only the trigger buttons differ" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const PillToolbarDemo = () => {
              const [pillHoverIdx, setPillHoverIdx] = React.useState<
                number | null
              >(null);
              const [pillHoverRef, setPillHoverRef] =
                React.useState<React.RefObject<HTMLTableRowElement> | null>(null);
              const [pillFloatingHovered, setPillFloatingHovered] =
                React.useState(false);
              const [pillAction, setPillAction] = React.useState("not fired yet");

              const pillFloatingData =
                pillHoverIdx !== null ? sampleData[pillHoverIdx] : undefined;

              return (
                <>
                <Table
                  columns={columns}
                  data={sampleData.slice(0, 4)}
                  onRowHover={(idx, ref) => {
                    setPillHoverIdx(idx);
                    setPillHoverRef(ref ?? null);
                  }}
                  floatingActionsHovered={pillFloatingHovered}
                  floatingActions={
                    <FloatingActions<User>
                      rowRef={pillHoverRef}
                      rowData={pillFloatingData}
                      onHover={setPillFloatingHovered}
                      isVisible={pillHoverIdx !== null || pillFloatingHovered}
                      getName={(data) => data.name}
                      className={`z-30 flex items-center gap-1 backdrop-blur-sm border rounded-full shadow-lg px-1.5 py-1 bg-cl-bg/95 border-cl-border`}
                      renderContent={(name) => (
                        <>
                          <button aria-label="Quick edit"
                            className={`p-1.5 rounded-full transition-colors cursor-pointer text-cl-accent hover:bg-cl-accent/10`}
                            title="Quick edit"
                            onClick={() =>
                              setPillAction(JSON.stringify({ action: "Quick edit", name }))
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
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
                          </button>
                          <button aria-label="Bookmark"
                            className={`p-1.5 rounded-full transition-colors cursor-pointer text-cl-success hover:bg-cl-success/15`}
                            title="Bookmark"
                            onClick={() =>
                              setPillAction(JSON.stringify({ action: "Bookmark", name }))
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                            </svg>
                          </button>
                          <button aria-label="Share"
                            className={`p-1.5 rounded-full transition-colors cursor-pointer text-cl-text hover:bg-cl-warning/15`}
                            title="Share"
                            onClick={() =>
                              setPillAction(JSON.stringify({ action: "Share", name }))
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <circle cx="18" cy="5" r="3" />
                              <circle cx="6" cy="12" r="3" />
                              <circle cx="18" cy="19" r="3" />
                              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                            </svg>
                          </button>
                          <div
                            className={`w-px h-5 mx-0.5 bg-cl-bg-elevated`}
                          />
                          <button aria-label="Delete"
                            className={`p-1.5 rounded-full transition-colors cursor-pointer text-cl-error hover:bg-cl-error/15`}
                            title="Delete"
                            onClick={() =>
                              setPillAction(JSON.stringify({ action: "Delete", name }))
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                            </svg>
                          </button>
                        </>
                      )}
                    />
                  }
                  classes={s}
                />
                <div
                  className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
                  data-demo-action
                >
                  action: {pillAction}
                </div>
                </>
              );
            };
            return <PillToolbarDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            A pill-shaped floating toolbar with{" "}
            <strong>custom action triggers</strong> (Edit, Bookmark, Share,
            Delete). The{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              floatingActions
            </code>{" "}
            prop accepts any ReactNode via{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              renderContent
            </code>
            .
          </p>
        </div>
      </Section>

      <Section title="With Pinned Columns (Interactive)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full">
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              pinnedColumns={pinnedCols}
              onPinnedColumnsChange={setPinnedCols}
              maxPinnedColumns={3}
              classes={{
                ...s,
                root: `${tableFrameClass} overflow-x-auto`,
              }}
            />
          </div>
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-2 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Hover over any column header to see the pin icon. Click to pin/unpin
            columns.
          </p>
          <p>
            <span className="font-medium">Currently pinned:</span>{" "}
            {pinnedCols.length > 0
              ? pinnedCols.map((c) => `"${c}"`).join(", ")
              : "None"}{" "}
            (max 3)
          </p>
        </div>
      </Section>

      <Section title="Custom Pin Icon (Star)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            pinnedColumns={starPinnedCols}
            onPinnedColumnsChange={setStarPinnedCols}
            maxPinnedColumns={3}
            pinIcon={
              <svg
                className="w-4 h-4 text-cl-text-tertiary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            }
            pinnedIcon={
              <svg
                className="w-4 h-4 text-cl-warning"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            }
            classes={{
              ...s,
              root: `${tableFrameClass} overflow-x-auto`,
              pinIcon: "text-cl-text-tertiary",
            }}
          />
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-2 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Uses a custom{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              pinIcon
            </code>{" "}
            (outline star) and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              pinnedIcon
            </code>{" "}
            (filled star) as icon props. The pinned icon is yellow to
            visually distinguish starred columns.
          </p>
        </div>
      </Section>

      <Section title="Custom Pin Separator Styling" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            pinnedColumns={sepPinnedCols}
            onPinnedColumnsChange={setSepPinnedCols}
            maxPinnedColumns={3}
            classes={{
              ...s,
              root: `${tableFrameClass} overflow-x-auto`,
              pinnedRegion: "shrink-0 sticky start-0 z-30 bg-cl-bg [box-shadow:4px_0_0_0_var(--cl-success)] rtl:[box-shadow:-4px_0_0_0_var(--cl-success)] transition-shadow duration-200",
              pinTrigger: `ms-2 p-1 rounded transition-colors hover:bg-cl-success/15`,
              pinIcon: "text-cl-text-tertiary data-[pinned]:text-cl-success",
            }}
          />
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-2 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            The pinned separator is a thicker green line (a 4px{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              --cl-success
            </code>{" "}
            box-shadow) instead of the default blue, and the pin button's hover
            background is green too. All of it is set through{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              classes.pinnedRegion
            </code>
            ,{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              classes.pinTrigger
            </code>{" "}
            and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              classes.pinIcon
            </code>
            .
          </p>
        </div>
      </Section>

      <Section title="With Pagination" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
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
                  item: pClasses.selectorOption,
                },
                item: pClasses.pageButton,
                navTrigger: pClasses.navTrigger,
                ellipsis: pClasses.ellipsis,
                label: pClasses.label,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section title="Dark/Modern Pagination Style"
        codeless="the same Table and Pagination composition as With Pagination; only the colours differ" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div>
            <Table columns={columns} data={darkPaginatedData} classes={s} />
            <Pagination
              value={darkCurrentPage}
              totalPages={darkTotalPages}
              rowsPerPage={darkRowsPerPage}
              rowOptions={[3, 6, 9, 12]}
              showRowsPerPage
              onValueChange={handleDarkPageChange}
              onRowsPerPageChange={handleDarkRowsPerPageChange}
              rowsPerPageSuffix="per page"
              classes={{
                root: darkPaginationContainerStyle,
                rowsPerPage: {
                  root: darkPaginationRowSelectorStyle,
                  trigger: darkPaginationButtonStyle,
                  content: darkPaginationDropdownStyle,
                  item: darkPaginationOptionStyle,
                },
                item: darkPaginationPageStyle,
                navTrigger: darkPaginationNavStyle,
                row: darkPaginationNavContainerStyle,
                list: darkPaginationPageContainerStyle,
                ellipsis: darkPaginationEllipsisStyle,
                label: darkPaginationLabelStyle,
              }}
            />
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          A modern pagination style: an elevated bar with round page buttons, the
          current page filled with the accent, and a rows-per-page selector
          (shown with <code className={`px-1 rounded bg-cl-bg-elevated`}>showRowsPerPage</code>)
          offering custom options: 3, 6, 9, 12.
        </p>
      </Section>

      <Section title="Horizontal Scroll (Many Columns)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={extendedColumns}
            data={extendedSampleData.slice(0, 5)}
            maxWidth={900}
            classes={{
              ...s,
              root: `border rounded-cl-md border-cl-border`,
              list: "w-max border-collapse",
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with 14 columns and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxWidth={"{900}"}
          </code>{" "}
          demonstrates horizontal scrolling.
        </p>
      </Section>

      <Section title="Vertical Scroll (Fixed Height)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData}
            maxHeight={300}
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxHeight={"{300}"}
          </code>{" "}
          shows vertical scrolling within the table.
        </p>
      </Section>

      <Section title="Sticky Header" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData}
            maxHeight={250}
            stickyHeader
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            stickyHeader
          </code>{" "}
          prop — the header stays visible while scrolling vertically. No need to
          manually add sticky classes.
        </p>
      </Section>

      <Section
        title="Both Scrollbars (Fixed Height + Many Columns)"
        codeless="maxWidth and maxHeight together; each has its own snippet (Horizontal Scroll, Vertical Scroll)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={extendedColumns}
            data={extendedSampleData}
            maxWidth={900}
            maxHeight={350}
            classes={{
              ...s,
              root: `border rounded-cl-md border-cl-border`,
              list: "w-max border-collapse",
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxWidth={"{900}"}
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxHeight={"{350}"}
          </code>{" "}
          creates both scrollbars.
        </p>
      </Section>

      <Section title="Hidden Vertical Scrollbar" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData}
            maxHeight={250}
            hideVerticalScrollbar
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxHeight={"{250}"}
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            hideVerticalScrollbar
          </code>{" "}
          — scroll functionality works but the scrollbar is hidden. Try
          scrolling with mouse wheel or trackpad.
        </p>
      </Section>

      <Section title="Hidden Scrollbars (Both Directions)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={extendedColumns}
            data={extendedSampleData}
            maxWidth={900}
            maxHeight={300}
            hideVerticalScrollbar
            hideHorizontalScrollbar
            classes={{
              ...s,
              root: `border rounded-cl-md border-cl-border`,
              list: "w-max border-collapse",
            }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Table with both{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            hideVerticalScrollbar
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            hideHorizontalScrollbar
          </code>{" "}
          — scrollable in both directions but no visible scrollbars. Use mouse
          wheel, trackpad, or touch to scroll.
        </p>
      </Section>

      <Section title="Comprehensive Demo (All Features)"
        codeless="combines loading, scrolling, a sticky header, pinning and floating actions, each with its own snippet" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-4">
            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={() => setCompIsLoading(true)}
                className={`px-3 py-1.5 text-sm font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-text text-cl-bg hover:opacity-90`}
              >
                Simulate Loading
              </button>
              <button
                onClick={() => {
                  setCompIsLoading(true);
                  setTimeout(() => setCompIsLoading(false), 2000);
                }}
                dir="auto"
                className={`px-3 py-1.5 text-sm font-medium rounded-cl-md transition-colors cursor-pointer text-cl-text bg-cl-bg border border-cl-border hover:bg-cl-bg-hover`}
              >
                Reload Data (2s)
              </button>
              <span
                dir="auto"
                className={`text-sm text-cl-text-secondary`}
              >
                Pinned:{" "}
                {compPinnedCols.length > 0
                  ? compPinnedCols.map((c) => `"${c}"`).join(", ")
                  : "None"}
              </span>
            </div>

            <Table
              columns={extendedColumns}
              data={extendedSampleData}
              loading={compIsLoading}
              maxWidth={1000}
              maxHeight={400}
              stickyHeader={true}
              pinnedColumns={compPinnedCols}
              onPinnedColumnsChange={setCompPinnedCols}
              maxPinnedColumns={3}
              onRowHover={handleCompRowHover}
              floatingActionsHovered={compIsFloatingActionsHovered}
              floatingActions={
                <FloatingActions<ExtendedUser>
                  rowRef={compHoveredRowRef}
                  rowData={compFloatingActionsData}
                  onHover={handleCompFloatingActionsHover}
                  isVisible={
                    compHoveredRowIndex !== null || compIsFloatingActionsHovered
                  }
                  getName={(data) => data.name}
                  onAction={(action, data) =>
                    setCompFloatingAction(JSON.stringify({ action, name: data.name }))
                  }
                />
              }
              classes={{
                ...s,
                root: `border rounded-cl-md border-cl-border`,
                list: "w-max border-collapse",
                pinnedRegion: "shrink-0 sticky start-0 z-30 bg-cl-bg-elevated [box-shadow:2px_0_0_0_var(--cl-border-input-focus)] rtl:[box-shadow:-2px_0_0_0_var(--cl-border-input-focus)] transition-shadow duration-200",
                scrollRegion: "",
                loading: "w-max min-w-[1600px]",
              }}
            />

            <div className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              action: {compFloatingAction}
            </div>

            <div
              dir="auto"
              className={`text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
            >
              <p>
                <strong>Features demonstrated:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ms-2">
                <li>Loading shimmer state (click "Simulate Loading")</li>
                <li>
                  Horizontal & vertical scrolling within the table (table
                  contained in viewport)
                </li>
                <li>
                  Pinnable columns — hover a column header to pin or unpin it
                  (max 3)
                </li>
                <li>Floating actions on row hover (held at the row's inline end)</li>
                <li>Sticky header during vertical scroll</li>
                <li>14 columns with various data types</li>
              </ul>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section title="Loading State" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={[]}
            loading
            shimmerCount={5}
            classes={s}
          />
        </DemoWrapper>
      </Section>

      <Section title="Empty State (Fully Customizable)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={[]}
            emptyContent={
              <div
                className={`flex flex-col items-center justify-center py-16 px-4 bg-linear-to-b border rounded-cl-md from-fg/[0.04] to-cl-bg-panel border-cl-border`}
              >
                {/* Custom Icon */}
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 bg-cl-accent/10`}
                >
                  <svg
                    className={`w-10 h-10 text-cl-accent`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
  
                {/* Title */}
                <h3
                  className={`text-lg font-semibold mb-2 text-cl-text`}
                >
                  No users found
                </h3>
  
                {/* Description */}
                <p dir="auto"
                  className={`text-sm text-center max-w-sm mb-6 text-cl-text-secondary`}
                >
                  Get started by adding your first team member. You can invite
                  users via email or create accounts manually.
                </p>
  
                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                  <Button
                    className={`px-4 py-2 text-sm font-medium rounded-cl-md transition-colors flex items-center gap-2 bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer`}
                    onClick={() => setEmptyAction("Add User would open the new-member form (demo)")}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Add User
                  </Button>
                  <Button
   className={`px-4 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text bg-cl-bg border border-cl-border hover:bg-cl-bg-hover cursor-pointer`}
                    onClick={() => setEmptyAction("Import CSV would open a file picker (demo)")}
                  >
                    Import CSV
                  </Button>
                </div>
                {emptyAction && (
                  <p role="status" className="mt-4 text-sm text-cl-text-secondary">
                    {emptyAction}
                  </p>
                )}
              </div>
            }
            classes={s}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          The{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            emptyContent
          </code>{" "}
          prop accepts any React node, giving you full control over the empty
          state UI — icons, buttons, styling, and layout are all customizable.
        </p>
      </Section>

      {/* ─── NEW FEATURE DEMOS ──────────────────────────────────────── */}

      <Section title="Column Sorting" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={sortableColumns}
            data={sampleData.slice(0, 6)}
            sortable
            sorting={sortingState}
            onSortingChange={setSortingState}
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Click any column header to sort. Current sorting state:{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              {sortingState.length > 0
                ? `${sortingState[0].id} (${sortingState[0].desc ? "desc" : "asc"})`
                : "none"}
            </code>
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Multi-Row Selection (Checkboxes)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span dir="auto"
                className={`text-sm text-cl-text-secondary`}
              >
                Selected: {multiSelectedIds.length} row(s)
              </span>
              {multiSelectedIds.length > 0 && (
                <Button
                  size="sm"
                  onClick={() => {
                    setMultiDeleteAction(
                      JSON.stringify({ action: "Delete Selected", ids: multiSelectedIds }),
                    );
                    setMultiSelectedIds([]);
                  }}
                  className="rounded text-cl-bg bg-cl-error hover:bg-cl-error/95"
                >
                  Delete Selected
                </Button>
              )}
            </div>
            <Table
              columns={columns}
              data={sampleData.slice(0, 6)}
              selectionMode="multiple"
              selectedRowIds={multiSelectedIds}
              onSelectedRowIdsChange={setMultiSelectedIds}
              getRowId={(row) => row.id}
              checkboxColor={"var(--cl-accent)"}
              classes={s}
            />
            <div
              className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
              data-demo-action
            >
              action: {multiDeleteAction}
            </div>
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Use{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              selectionMode="multiple"
            </code>{" "}
            to show checkboxes. The header checkbox toggles select-all. Selected
            IDs are controlled via state.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Custom Checkbox Selection" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const CustomCheckboxDemo = () => {
              const [customSelectedIds, setCustomSelectedIds] = React.useState<
                string[]
              >([]);
  
              const CustomCheck = ({
                checked,
                indeterminate,
                className,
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
                      className={`text-sm text-cl-text-secondary`}
                    >
                      Selected: {customSelectedIds.length} row(s)
                    </span>
                    {customSelectedIds.length > 0 && (
                      <Button
                        onClick={() => setCustomSelectedIds([])}
                        className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer text-cl-text bg-cl-success/15 hover:bg-cl-success/25`}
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
                      item: "data-[selected]:bg-cl-success/10 data-[selected]:hover:bg-cl-success/15",
                    }}
                  />
                </div>
              );
            };
            return <CustomCheckboxDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Custom checkbox using the{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              renderCheckboxIcon
            </code>{" "}
            prop. The function receives{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              checked
            </code>
            ,{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              indeterminate
            </code>
            , and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              className
            </code>{" "}
            props. This example uses a green rounded checkbox with a custom
            checkmark icon and a dash for indeterminate state.
          </p>
          <p>
            The{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              classes.item
            </code>{" "}
            styles selected rows (they carry{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              data-selected
            </code>
            ) with a green tint to match.
          </p>
        </div>
      </Section>

      <Section title="Star Selection (Favorites)"
        codeless="the same renderCheckboxIcon prop as Custom Checkbox Selection; only the icon differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const StarSelectDemo = () => {
              const [starredIds, setStarredIds] = React.useState<string[]>([]);

              const StarCheck = ({
                checked,
                indeterminate,
              }: {
                checked: boolean;
                indeterminate?: boolean;
                className?: string;
              }) => (
                <span className="inline-flex cursor-pointer p-0.5 transition-transform hover:scale-110">
                  <svg
                    // Some rows starred (the header's partial state): an amber
                    // outline with a faint fill, between empty and full.
                    className={`w-5 h-5 transition-colors ${checked ? "text-cl-warning fill-cl-warning" : indeterminate ? "text-cl-warning fill-cl-warning/30" : "text-cl-text-secondary fill-none hover:text-cl-warning"}`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </span>
              );

              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm text-cl-text-secondary`}
                    >
                      {starredIds.length > 0
                        ? `${starredIds.length} starred`
                        : "Click a star to favorite a row"}
                    </span>
                    {starredIds.length > 0 && (
                      <button
                        onClick={() => setStarredIds([])}
                        className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer text-cl-text bg-cl-warning/15 hover:bg-cl-warning/25`}
                      >
                        Clear All Stars
                      </button>
                    )}
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 6)}
                    selectionMode="multiple"
                    selectedRowIds={starredIds}
                    onSelectedRowIdsChange={setStarredIds}
                    getRowId={(row) => row.id}
                    renderCheckboxIcon={(state) => <StarCheck {...state} />}
                    classes={{
                      ...s,
                    }}
                  />
                </div>
              );
            };
            return <StarSelectDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Stars instead of checkboxes using{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              renderCheckboxIcon
            </code>
            . Unselected rows show an outline star, selected rows show a filled
            amber star. Great for "favorites" or "bookmarks" patterns in SaaS
            apps.
          </p>
        </div>
      </Section>

      <Section title="Checkbox with Star Icon Inside"
        codeless="the same renderCheckboxIcon prop as Custom Checkbox Selection; only the icon differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const StarInsideCheckboxDemo = () => {
              const [selected, setSelected] = React.useState<string[]>([]);

              const StarCheckbox = ({
                checked,
                indeterminate,
              }: {
                checked: boolean;
                indeterminate?: boolean;
                className?: string;
              }) => (
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${
                    checked || indeterminate
                      ? "bg-cl-accent border-cl-border-input-focus"
                      : "border-cl-border-input hover:border-cl-border-input-focus"
                  }`}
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
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth={0.5}
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ) : null}
                </div>
              );

              return (
                <div className="space-y-3">
                  <span
                    className={`text-sm text-cl-text-secondary`}
                  >
                    {selected.length > 0
                      ? `${selected.length} selected`
                      : "Select rows to see the star inside the checkbox"}
                  </span>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 5)}
                    selectionMode="multiple"
                    selectedRowIds={selected}
                    onSelectedRowIdsChange={setSelected}
                    getRowId={(row) => row.id}
                    renderCheckboxIcon={(state) => <StarCheckbox {...state} />}
                    classes={{
                      ...s,
                    }}
                  />
                </div>
              );
            };
            return <StarInsideCheckboxDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            A square checkbox that shows a <strong>star icon inside</strong>{" "}
            when checked instead of the default checkmark, filled with the theme
            accent.
            The indeterminate state shows a dash. Demonstrates full control over
            the checked icon via{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              renderCheckboxIcon
            </code>
            .
          </p>
        </div>
      </Section>

      <Section title="Global Search (Basic)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            // Local state so keystrokes don't re-render the whole TableDemo
            // (which contains 30+ Table sections — that's the source of the
            // typing latency the user reported).
            const BasicSearchDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <div className="space-y-3">
                  <Input
                    aria-label="Search people"
                    value={filter}
                    onValueChange={setFilter}
                    placeholder="Search by name, email, role..."
                    clearable
                    startIcon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    }
                    classes={{ root: "w-full max-w-sm" }}
                  />
                  <Table
                    columns={columns}
                    data={sampleData}
                    globalFilter={filter}
                    onGlobalFilterChange={setFilter}
                    getRowId={(row) => row.id}
                    classes={{ ...s, ...stableColumnClasses }}
                  />
                </div>
              );
            };
            return <BasicSearchDemo />;
          })()}
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            External search input with a leading search icon and a clear button. Uses{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              globalFilter
            </code>{" "}
            and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              onGlobalFilterChange
            </code>{" "}
            to filter across all columns.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Global Search (Custom Colors & Focus)"
        codeless="the same globalFilter and onGlobalFilterChange as Global Search (Basic); only the search input's styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const ColorSearchDemo = () => {
              const [filter, setFilter] = React.useState("");
              const inputRef = React.useRef<HTMLInputElement>(null);
              return (
                <div className="space-y-3">
                  <div className="relative w-full max-w-sm">
                    <input
                      ref={inputRef}
                      type="search"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      onKeyDown={clearSearchOnEscape(filter, () => setFilter(""))}
                      placeholder="Search with emerald focus..."
                      aria-label="Search people"
                      className={`w-full ps-4 pe-16 py-2.5 text-sm border-2 rounded-cl-lg focus:outline-none bg-cl-bg border-cl-border text-cl-text placeholder:text-cl-text-tertiary focus:border-cl-success focus:shadow-[0_0_0_3px_rgba(16,185,129,0.15)] [&::-webkit-search-cancel-button]:appearance-none`}
                    />
                    {/* The browser's own search "×" is hidden (it would sit on
                        the icon and ignores the theme); this one is themed. */}
                    {filter && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setFilter("");
                          inputRef.current?.focus();
                        }}
                        className={`absolute end-9 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer transition-colors text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                    <div
                      className={`absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none ${filter ? ("text-cl-success") : "text-cl-text-secondary"}`}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    </div>
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData}
                    globalFilter={filter}
                    onGlobalFilterChange={setFilter}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <ColorSearchDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Search icon at the <strong>inline end</strong>, a 2px border (
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            border-2
          </code>
          ), rounded-cl-lg shape, and emerald focus ring with shadow glow. Icon
          changes color when input has value.
        </p>
      </Section>

      <Section title="Global Search (Minimal, No Icon)"
        codeless="the same globalFilter and onGlobalFilterChange as Global Search (Basic); only the search input's styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const MinimalSearchDemo = () => {
              const [filter, setFilter] = React.useState("");
              const inputRef = React.useRef<HTMLInputElement>(null);
              return (
                <div className="space-y-3">
                  <div className="relative w-full max-w-xs">
                    <input
                      ref={inputRef}
                      type="search"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      onKeyDown={clearSearchOnEscape(filter, () => setFilter(""))}
                      placeholder="Type to filter..."
                      aria-label="Search people"
                      className={`w-full ps-3 pe-9 py-2 text-sm border-b-2 border-t-0 border-s-0 border-e-0 rounded-none focus:outline-none bg-transparent border-cl-border text-cl-text placeholder:text-cl-text-tertiary focus:border-cl-border-input-focus [&::-webkit-search-cancel-button]:appearance-none`}
                    />
                    {/* A themed clear button in place of the browser's own
                        search "×", which draws in its default blue. */}
                    {filter && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setFilter("");
                          inputRef.current?.focus();
                        }}
                        className={`absolute end-1 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer transition-colors text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData}
                    globalFilter={filter}
                    onGlobalFilterChange={setFilter}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <MinimalSearchDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Minimal underline-style input with no icon, no border radius, and no
          background. Just a bottom border that changes color on focus. Clean
          and unobtrusive.
        </p>
      </Section>

      <Section title="Global Search (Pill Shape with Badge)"
        codeless="the same globalFilter and onGlobalFilterChange as Global Search (Basic); only the search input's styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const PillSearchDemo = () => {
              const [filter, setFilter] = React.useState("");
              const inputRef = React.useRef<HTMLInputElement>(null);
              const matchCount = filter
                ? sampleData.filter((u) =>
                    Object.values(u).some((v) =>
                      String(v).toLowerCase().includes(filter.toLowerCase()),
                    ),
                  ).length
                : sampleData.length;
              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-md">
                      <div
                        className={`absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-cl-text-tertiary`}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="11" cy="11" r="8" />
                          <path d="m21 21-4.3-4.3" />
                        </svg>
                      </div>
                      <input
                        ref={inputRef}
                        type="text"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        onKeyDown={clearSearchOnEscape(filter, () => setFilter(""))}
                        placeholder="Filter table data..."
                        aria-label="Filter table data"
                        className={`w-full ps-10 pe-10 py-2.5 text-sm rounded-full focus:outline-none focus:ring-2 bg-cl-bg-hover border border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary focus:ring-cl-accent-halo focus:border-cl-border-input-focus`}
                      />
                      {filter && (
                        <button
                          type="button"
                          aria-label="Clear filter"
                          onClick={() => {
                            setFilter("");
                            inputRef.current?.focus();
                          }}
                          // 24 px (SC 2.5.8), as the other demos' clear buttons.
                          className={`absolute end-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-6 min-h-6 rounded-full cursor-pointer transition-colors text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover`}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          >
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                    <span dir="auto"
                      className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${filter ? ("bg-cl-accent/10 text-cl-text") : "bg-cl-bg-hover text-cl-text-tertiary"}`}
                    >
                      {matchCount} {matchCount === 1 ? "result" : "results"}
                    </span>
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData}
                    globalFilter={filter}
                    onGlobalFilterChange={setFilter}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <PillSearchDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Pill-shaped search (
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            rounded-full
          </code>
          ) with a result count badge that updates in real time. The badge
          highlights in indigo when a filter is active. Uses a subtle background
          instead of a bordered input.
        </p>
      </Section>

      <Section title="Row Expansion" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            expandable
            expandedRowIds={expandedRowIds}
            onExpandedRowIdsChange={setExpandedRowIds}
            renderExpandedRow={(row) => (
              <div
                className={`p-4 bg-cl-bg-hover animate-row-expand`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span
                      className={`text-xs font-medium text-cl-text-tertiary`}
                    >
                      Name
                    </span>
                    <p
                      className={`text-sm text-cl-text`}
                    >
                      {row.name}
                    </p>
                  </div>
                  <div>
                    <span
                      className={`text-xs font-medium text-cl-text-tertiary`}
                    >
                      Email
                    </span>
                    <p
                      className={`text-sm text-cl-text`}
                    >
                      {row.email}
                    </p>
                  </div>
                  <div>
                    <span
                      className={`text-xs font-medium text-cl-text-tertiary`}
                    >
                      Department
                    </span>
                    <p
                      className={`text-sm text-cl-text`}
                    >
                      {row.department}
                    </p>
                  </div>
                  <div>
                    <span
                      className={`text-xs font-medium text-cl-text-tertiary`}
                    >
                      Join Date
                    </span>
                    <p
                      className={`text-sm text-cl-text`}
                    >
                      {formatDate(row.joinDate)}
                    </p>
                  </div>
                </div>
              </div>
            )}
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Click the expand icon to reveal row details. Expanded rows:{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              {expandedRowIds.length > 0 ? expandedRowIds.join(", ") : "none"}
            </code>
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Row Expansion (Custom Chevron Icons)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const ChevronExpandDemo = () => {
              const [ids, setIds] = React.useState<string[]>([]);
              const ChevronIcon = ({
                expanded,
                className,
              }: {
                expanded: boolean;
                className?: string;
              }) => (
                <svg
                  className={`${className} transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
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
                  expandedRowIds={ids}
                  onExpandedRowIdsChange={setIds}
                  renderExpandIcon={(state) => <ChevronIcon {...state} />}
                  renderExpandedRow={(row) => (
                    <div
                      className="px-6 py-4 bg-cl-accent-surface border-s-2 border-cl-border-input-focus"
                    >
                      <p
                        className={`text-sm text-cl-text-secondary`}
                      >
                        <strong>{row.name}</strong> works in {row.department} as{" "}
                        {/^[AEIOU]/.test(row.role) ? "an" : "a"} {row.role}. Contact:{" "}
                        {row.email}
                      </p>
                    </div>
                  )}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    expandTrigger: "text-cl-accent",
                  }}
                />
              );
            };
            return <ChevronExpandDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Custom chevron icon that <strong>rotates 90 degrees</strong> on expand
          via CSS transition. Uses{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderExpandIcon
          </code>{" "}
          render prop. The expanded row has a blue accent border on its inline-start edge.
        </p>
      </Section>

      <Section title="Row Expansion (Plus/Minus Icons)"
        codeless="the same renderExpandIcon prop as Row Expansion (Custom Chevron Icons); only the icon differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const PlusMinusDemo = () => {
              const [ids, setIds] = React.useState<string[]>([]);
              const PlusMinusIcon = ({
                expanded,
                className,
              }: {
                expanded: boolean;
                className?: string;
              }) => (
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center text-xs font-bold transition-colors ${className} ${
                    expanded
                      ? "bg-cl-success/15 border-cl-success text-cl-success"
                      : "bg-cl-bg-hover border-cl-border-input text-cl-text-tertiary"
                  }`}
                >
                  {expanded ? "−" : "+"}
                </div>
              );
              return (
                <Table
                  columns={columns}
                  data={sampleData.slice(0, 5)}
                  expandable
                  expandedRowIds={ids}
                  onExpandedRowIdsChange={setIds}
                  renderExpandIcon={(state) => <PlusMinusIcon {...state} />}
                  renderExpandedRow={(row) => (
                    <div
                      className={`px-6 py-4 bg-cl-success-bg`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                          { label: "Department", value: row.department },
                          { label: "Status", value: row.status.charAt(0).toUpperCase() + row.status.slice(1) },
                          { label: "Joined", value: formatDate(row.joinDate) },
                        ].map((item) => (
                          <div key={item.label}>
                            <span
                              className={`text-xs font-medium uppercase tracking-wider text-cl-text-tertiary`}
                            >
                              {item.label}
                            </span>
                            <p
                              className={`text-sm mt-0.5 text-cl-text`}
                            >
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  getRowId={(row) => row.id}
                  classes={s}
                />
              );
            };
            return <PlusMinusDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Square plus/minus icons with color change on expand. The expanded
          state uses a green theme. Common in tree-view and accordion-style
          table patterns.
        </p>
      </Section>

      <Section title="Row Expansion (End Side, Arrow Icon)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RightExpandDemo = () => {
              const [ids, setIds] = React.useState<string[]>([]);
              const ArrowIcon = ({
                expanded,
                className,
              }: {
                expanded: boolean;
                className?: string;
              }) => (
                <svg
                  className={`${className} transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              );
              return (
                <Table
                  columns={columns}
                  data={sampleData.slice(0, 5)}
                  expandable
                  expandColumnPosition="end"
                  expandedRowIds={ids}
                  onExpandedRowIdsChange={setIds}
                  renderExpandIcon={(state) => <ArrowIcon {...state} />}
                  renderExpandedRow={(row) => (
                    <div
                      className={`px-6 py-4 bg-cl-accent-surface border-e-2 border-cl-border-input-focus`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold bg-cl-accent-bg text-cl-accent-hover`}
                        >
                          {row.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <p
                            className={`text-sm font-medium text-cl-text`}
                          >
                            {row.name}
                          </p>
                          <p
                            className={`text-xs mt-0.5 text-cl-text-secondary`}
                          >
                            {row.role} in {row.department}
                          </p>
                          <p
                            className={`text-xs mt-0.5 text-cl-text-tertiary`}
                          >
                            {row.email}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    expandTrigger: "text-cl-accent",
                  }}
                />
              );
            };
            return <RightExpandDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <span className="block">
            Expand column placed at the <strong>inline end</strong> using{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              expandColumnPosition="end"
            </code>
            . Down arrow that rotates 180 degrees on expand. Expanded row shows
            an avatar card with an accent border on its inline-end edge.
          </span>
        </p>
      </Section>

      <Section
        title="Row Expansion (Styled Expanded Content)"
        codeless="the same renderExpandedRow as Row Expansion; only the expanded content's styling differs"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const StyledExpandDemo = () => {
              const [ids, setIds] = React.useState<string[]>([]);
              const [expandAction, setExpandAction] = React.useState("not fired yet");
              return (
                <>
                <Table
                  columns={columns}
                  data={sampleData.slice(0, 5)}
                  expandable
                  expandedRowIds={ids}
                  onExpandedRowIdsChange={setIds}
                  renderExpandedRow={(row) => (
                    <div
                      className={`px-6 py-5 bg-gradient-to-r from-cl-accent/10 to-transparent`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-cl-lg flex items-center justify-center text-lg font-bold bg-cl-accent-bg text-cl-accent-hover`}
                          >
                            {row.name[0]}
                          </div>
                          <div>
                            <p
                              className={`text-sm font-semibold text-cl-text`}
                            >
                              {row.name}
                            </p>
                            <p
                              className={`text-xs text-cl-text-secondary`}
                            >
                              {row.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            className={`px-3 py-1.5 text-xs font-medium rounded-cl-md cursor-pointer transition-colors bg-cl-accent-bg text-cl-accent-hover hover:bg-cl-accent-bg-hover`}
                            onClick={() =>
                              setExpandAction(
                                JSON.stringify({ action: "View Profile", name: row.name }),
                              )
                            }
                          >
                            View Profile
                          </button>
                          <button
                            className={`px-3 py-1.5 text-xs font-medium rounded-cl-md cursor-pointer transition-colors bg-cl-bg-elevated text-cl-text-secondary border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover`}
                            onClick={() =>
                              setExpandAction(
                                JSON.stringify({ action: "Send Email", email: row.email }),
                              )
                            }
                          >
                            Send Email
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    expandTrigger: "text-cl-accent hover:text-cl-accent",
                  }}
                />
                <div
                  className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
                  data-demo-action
                >
                  action: {expandAction}
                </div>
                </>
              );
            };
            return <StyledExpandDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Rich expanded row content with gradient background, avatar and action
          buttons, all of it markup returned from{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderExpandedRow
          </code>
          , plus an accent-coloured expand trigger via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.expandTrigger
          </code>
          .
        </p>
      </Section>

      <Section title="Row Expansion (Click Anywhere on Row)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RowClickExpandDemo = () => {
              const [ids, setIds] = React.useState<string[]>([]);
              const SmallChevron = ({
                expanded,
                className,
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
                      className={`px-6 py-4 bg-cl-bg-hover`}
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                          { label: "Email", value: row.email },
                          { label: "Role", value: row.role },
                          { label: "Department", value: row.department },
                          { label: "Joined", value: formatDate(row.joinDate) },
                        ].map((item) => (
                          <div key={item.label}>
                            <span
                              className={`text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary`}
                            >
                              {item.label}
                            </span>
                            <p
                              className={`text-sm mt-0.5 text-cl-text`}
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
                    expandTrigger: "",
                  }}
                />
              );
            };
            return <RowClickExpandDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            The entire row is clickable for expansion using{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              expandOnRowClick
            </code>
            . Click anywhere on a row to toggle its expanded state. The small
            chevron icon acts as a visual indicator, not the only click target.
          </p>
          <p>
            When{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              expandOnRowClick
            </code>{" "}
            is true, it takes priority over{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              onRowClick
            </code>
            . Interactive elements (buttons, links, inputs) inside cells are
            still clickable without triggering expansion.
          </p>
        </div>
      </Section>

      <Section title="Column Visibility (Toggle Checkboxes)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              {(
                [
                  ["name", "Name"],
                  ["email", "Email"],
                  ["role", "Role"],
                  ["status", "Status"],
                  ["department", "Department"],
                  ["joinDate", "Join Date"],
                ] as const
              ).map(([col, label], _i, all) => {
                const shown = colVisibility[col] !== false;
                // The last visible column stays: hiding it left no table at all.
                const isLast =
                  shown && all.filter(([c]) => colVisibility[c] !== false).length === 1;
                return (
                  <label
                    key={col}
                    className={`flex items-center gap-1.5 text-sm text-cl-text-secondary ${isLast ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  >
                    <input
                      type="checkbox"
                      checked={shown}
                      disabled={isLast}
                      onChange={(e) =>
                        setColVisibility((prev) => ({
                          ...prev,
                          [col]: e.target.checked,
                        }))
                      }
                      className="cursor-pointer disabled:cursor-not-allowed"
                    />
                    {label}
                  </label>
                );
              })}
            </div>
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              columnVisibility={colVisibility}
              onColumnVisibilityChange={setColVisibility}
              getRowId={(row) => row.id}
              classes={s}
            />
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Basic column visibility toggle using checkboxes. Hidden columns are
            removed from the DOM entirely; the last visible column can't be
            hidden.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Column Visibility (Pill Toggles)"
        codeless="the same columnVisibility and onColumnVisibilityChange as Column Visibility (Toggle Checkboxes); only the toggle UI differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const PillToggleDemo = () => {
              const allCols = [
                "name",
                "email",
                "role",
                "status",
                "department",
                "joinDate",
              ];
              const labels: Record<string, string> = {
                name: "Name",
                email: "Email",
                role: "Role",
                status: "Status",
                department: "Department",
                joinDate: "Join Date",
              };
              const [vis, setVis] = React.useState<Record<string, boolean>>(
                Object.fromEntries(allCols.map((c) => [c, true])),
              );
              const visibleCount = Object.values(vis).filter(Boolean).length;

              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span dir="auto"
                      className={`text-xs font-medium uppercase tracking-wider me-1 text-cl-text-tertiary`}
                    >
                      Columns:
                    </span>
                    {allCols.map((col) => (
                      <button
                        key={col}
                        type="button"
                        aria-pressed={vis[col]}
                        // The last visible column stays: hiding it left no table.
                        disabled={vis[col] && visibleCount === 1}
                        onClick={() =>
                          setVis((prev) => ({ ...prev, [col]: !prev[col] }))
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                          vis[col]
                            ? "bg-cl-accent/10 text-cl-text border-cl-border-input-focus"
                            : "bg-cl-bg-hover text-cl-text-tertiary border-cl-border line-through"
                        }`}
                      >
                        {labels[col]}
                      </button>
                    ))}
                    <span dir="auto"
                      className={`text-xs ms-2 text-cl-text-tertiary`}
                    >
                      {visibleCount}/{allCols.length} visible
                    </span>
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 5)}
                    columnVisibility={vis}
                    onColumnVisibilityChange={setVis}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <PillToggleDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Pill-shaped toggle buttons for each column. Active columns are
          highlighted in blue, hidden columns show with strikethrough text.
          Shows a visible/total counter.
        </p>
      </Section>

      <Section title="Column Visibility (Dropdown Menu)"
        codeless="the same columnVisibility and onColumnVisibilityChange as Column Visibility (Toggle Checkboxes); only the toggle UI differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const DropdownToggleDemo = () => {
              const allCols = [
                "name",
                "email",
                "role",
                "status",
                "department",
                "joinDate",
              ];
              const labels: Record<string, string> = {
                name: "Name",
                email: "Email",
                role: "Role",
                status: "Status",
                department: "Department",
                joinDate: "Join Date",
              };
              const [vis, setVis] = React.useState<Record<string, boolean>>(
                Object.fromEntries(allCols.map((c) => [c, true])),
              );
              const [open, setOpen] = React.useState(false);
              const menuRef = React.useRef<HTMLDivElement>(null);
              const columnsButtonRef = React.useRef<HTMLButtonElement>(null);

              React.useEffect(() => {
                if (!open) return;
                const handler = (e: MouseEvent) => {
                  if (
                    menuRef.current &&
                    !menuRef.current.contains(e.target as Node)
                  )
                    setOpen(false);
                };
                document.addEventListener("mousedown", handler);
                return () => document.removeEventListener("mousedown", handler);
              }, [open]);

              const visibleCount = Object.values(vis).filter(Boolean).length;

              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="relative"
                      ref={menuRef}
                      onKeyDown={(e) => {
                        if (e.key !== "Escape" || !open) return;
                        e.stopPropagation();
                        setOpen(false);
                        columnsButtonRef.current?.focus();
                      }}
                    >
                      <button
                        ref={columnsButtonRef}
                        type="button"
                        aria-expanded={open}
                        aria-controls={open ? "table-demo-columns-panel" : undefined}
                        onClick={() => setOpen(!open)}
                        className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-hover text-cl-text-chrome border border-cl-border hover:bg-cl-text/[0.14]`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={"text-cl-text-tertiary"}
                        >
                          <rect x="3" y="3" width="7" height="7" />
                          <rect x="14" y="3" width="7" height="7" />
                          <rect x="14" y="14" width="7" height="7" />
                          <rect x="3" y="14" width="7" height="7" />
                        </svg>
                        Columns
                        <span
                          className={`text-xs px-1.5 py-0.5 rounded-full bg-cl-accent-bg text-cl-accent-hover`}
                        >
                          {visibleCount}
                        </span>
                      </button>
                      {open && (
                        <div
                          id="table-demo-columns-panel"
                          role="group"
                          aria-label="Toggle columns"
                          className={`absolute top-full start-0 mt-1 rounded-cl-md border shadow-xl overflow-hidden min-w-[180px] z-50 bg-cl-bg border-cl-border`}
                        >
                          <div
                            className={`px-3 py-2 border-b border-cl-border`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-xs font-medium text-cl-text-secondary`}
                              >
                                Toggle columns
                              </span>
                              <button
                                onClick={() =>
                                  setVis(
                                    Object.fromEntries(
                                      allCols.map((c) => [c, true]),
                                    ),
                                  )
                                }
                                className={`text-xs cursor-pointer text-cl-accent hover:text-cl-accent`}
                              >
                                Show all
                              </button>
                            </div>
                          </div>
                          {allCols.map((col) => (
                            <button
                              key={col}
                              type="button"
                              aria-pressed={vis[col]}
                              disabled={vis[col] && visibleCount === 1}
                              onClick={() =>
                                setVis((prev) => ({ ...prev, [col]: !prev[col] }))
                              }
                              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-cl-bg-hover disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center ${vis[col] ? ("bg-cl-accent border-cl-border-input-focus") : "border-cl-border-input"}`}
                              >
                                {vis[col] && (
                                  <svg
                                    width="10"
                                    height="10"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="white"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                              <span
                                className={
                                  vis[col]
                                    ? "text-cl-text"
                                    : "text-cl-text-tertiary"
                                }
                              >
                                {labels[col]}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() =>
                        setVis(Object.fromEntries(allCols.map((c) => [c, true])))
                      }
                      className={`text-xs cursor-pointer text-cl-text-tertiary hover:text-cl-text`}
                    >
                      Reset
                    </button>
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 5)}
                    columnVisibility={vis}
                    onColumnVisibilityChange={setVis}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <DropdownToggleDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          A dropdown menu button with custom checkboxes, column count badge,
          "Show all" link, and external "Reset" button. Common SaaS pattern for
          data-heavy tables where horizontal space is limited.
        </p>
      </Section>

      <Section title="Column Visibility (Switch Toggles)"
        codeless="the same columnVisibility and onColumnVisibilityChange as Column Visibility (Toggle Checkboxes); only the toggle UI differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const SwitchToggleDemo = () => {
              const allCols = [
                "name",
                "email",
                "role",
                "status",
                "department",
                "joinDate",
              ];
              const labels: Record<string, string> = {
                name: "Name",
                email: "Email",
                role: "Role",
                status: "Status",
                department: "Department",
                joinDate: "Join Date",
              };
              const [vis, setVis] = React.useState<Record<string, boolean>>(
                Object.fromEntries(allCols.map((c) => [c, true])),
              );
              const visibleCount = Object.values(vis).filter(Boolean).length;

              return (
                <div className="space-y-3">
                  <div
   className={`rounded-cl-lg p-4 border-cl-border bg-cl-bg-elevated`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider text-cl-text-secondary`}
                      >
                        Visible Columns
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setVis(
                              Object.fromEntries(allCols.map((c) => [c, true])),
                            )
                          }
                          className={`text-xs cursor-pointer px-2 py-1 rounded text-cl-accent hover:bg-cl-bg-elevated`}
                        >
                          All on
                        </button>
                        <button
                          onClick={() =>
                            setVis(
                              Object.fromEntries(
                                allCols.map((c) => [c, c === "name"]),
                              ),
                            )
                          }
                          className={`text-xs cursor-pointer px-2 py-1 rounded text-cl-text-tertiary hover:bg-cl-bg-hover`}
                        >
                          Minimal
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {allCols.map((col) => (
                        <button
                          key={col}
                          type="button"
                          role="switch"
                          aria-checked={vis[col]}
                          disabled={vis[col] && visibleCount === 1}
                          onClick={() =>
                            setVis((prev) => ({ ...prev, [col]: !prev[col] }))
                          }
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-cl-md text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                            vis[col]
                              ? "bg-cl-accent/10 text-cl-text"
                              : "bg-cl-bg-panel text-cl-text-tertiary"
                          }`}
                        >
                          <span>{labels[col]}</span>
                          <div
                            className={`w-8 h-4.5 rounded-full relative transition-colors ${vis[col] ? ("bg-cl-accent") : "bg-cl-bg-hover"}`}
                          >
                            <div
                              className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${vis[col] ? "translate-x-4" : "translate-x-0.5"}`}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 5)}
                    columnVisibility={vis}
                    onColumnVisibilityChange={setVis}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <SwitchToggleDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Switch-style toggles in a card panel with "All on" and "Minimal"
          presets. Each column has a mini toggle switch that visually indicates
          on/off state. Grid layout for clean presentation.
        </p>
      </Section>

      <Section title="Striped Rows (Default)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 6)}
            striped
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Default striped rows with{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              striped
            </code>{" "}
            prop. Alternating rows get a subtle gray background for improved
            readability on large datasets.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Striped Rows (Custom Colors)"
        codeless="the same striped and stripedClassName as the four Striped Rows snippets; only the colours differ" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            // Use bracketed arbitrary opacity values (Tailwind requires
            // /[0.06] for non-preset alphas — `/0.06` is silently dropped).
            // Same alpha for both modes: a tint that reads on light and dark.
            const colors = [
              { label: "Blue", className: "bg-cl-accent/[0.10]" },
              { label: "Emerald", className: "bg-cl-success/[0.12]" },
              { label: "Amber", className: "bg-cl-warning/[0.12]" },
              { label: "Rose", className: "bg-cl-error/[0.10]" },
              { label: "Violet", className: "bg-violet-500/[0.10]" },
            ];
            const CustomColorStripedDemo = () => {
              const [activeColor, setActiveColor] = React.useState(0);
              return (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="auto"
                      className={`text-xs font-medium uppercase tracking-wider text-cl-text-tertiary`}
                    >
                      Stripe color:
                    </span>
                    {colors.map((c, i) => (
                      <button
                        key={c.label}
                        onClick={() => setActiveColor(i)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer border ${
                          activeColor === i
                            ? "bg-cl-accent text-cl-on-accent border-cl-accent"
                            : "bg-cl-bg-elevated text-cl-text-chrome-quiet border-cl-border hover:bg-cl-bg-hover"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 6)}
                    striped
                    stripedClassName={colors[activeColor].className}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                </div>
              );
            };
            return <CustomColorStripedDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Use{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            stripedClassName
          </code>{" "}
          to set any custom background color for striped rows. Click the color
          buttons above to switch between themes.
        </p>
      </Section>

      <Section
        title="Striped Rows (Bold Stripes with Border)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 6)}
            striped
            // An inset shadow on the first cell, not a border on the row: a
            // 2 px border pushed only the striped rows' first cell in, and the
            // names zig-zagged by 2 px from row to row.
            stripedClassName={
              "bg-cl-accent/10 [&>td:first-child]:shadow-[inset_2px_0_0_var(--cl-accent)] rtl:[&>td:first-child]:shadow-[inset_-2px_0_0_var(--cl-accent)]"
            }
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Striped rows with an <strong>inline-start accent bar</strong> and a
            stronger background tint. Combines{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              bg-cl-accent/10
            </code>{" "}
            with a 2 px inset shadow on the first cell, which draws the bar
            without shifting that cell&apos;s text the way a border would.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Striped Rows (Hover Interaction)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 6)}
            striped
            stripedClassName={"bg-cl-bg-hover"}
            getRowId={(row) => row.id}
            classes={{
              ...s,
              item: `border-b transition-colors data-[clickable]:cursor-pointer border-cl-border hover:bg-cl-accent/10`,
            }}
            onRowClick={(row) => setStripedRowClick(JSON.stringify(row))}
          />
          <div
            className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            onRowClick: {stripedRowClick}
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Striped rows combined with a <strong>blue hover effect</strong>.
            Both striped and non-striped rows highlight on hover, but the
            contrast difference makes the table feel more interactive. Rows are
            clickable in this demo.
          </p>
        </DemoWrapper>
      </Section>

      <Section
        title="Striped Rows (CSS-only via data-striped)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 6)}
            striped
            stripedClassName=""
            getRowId={(row) => row.id}
            classes={{
              ...s,
              item: `border-b transition-colors border-cl-border hover:bg-cl-bg-hover [&[data-striped]]:bg-gradient-to-r [&[data-striped]]:from-cl-accent/10 [&[data-striped]]:to-transparent`,
            }}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            No{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              stripedClassName
            </code>{" "}
            needed. Instead, uses the{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              data-striped
            </code>{" "}
            attribute on rows to apply a <strong>gradient stripe</strong> via
            CSS selectors in{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              rowClassName
            </code>
            . This approach gives you full CSS control without any extra props.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Sizes" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {(["sm", "md", "lg"] as const).map((d) => (
                <Button
                  key={d}
                  size="sm"
                  onClick={() => setSize(d)}
                  className={`rounded-cl-md ${
                    size === d
                      ? "bg-cl-accent text-cl-on-accent"
                      : "bg-cl-bg-hover text-cl-text hover:bg-cl-bg-elevated"
                  }`}
                >
                  {d}
                </Button>
              ))}
            </div>
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              size={size}
              getRowId={(row) => row.id}
            />
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Current size:{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              {size}
            </code>
            . This controls cell padding and text size: sm (tight), md
            (default), lg (generous).
          </p>
        </DemoWrapper>
      </Section>

      <Section title="End Column Pinning" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {/* Overlay scrollbars (macOS, phones) stay hidden until the region
              scrolls, so without this nothing said there was anything to scroll. */}
          <p
            className="mb-2 text-xs text-cl-text-tertiary rtl:text-right"
            dir="auto"
          >
            <span aria-hidden="true">↔ </span>Scroll the columns sideways; Actions stays pinned at the end.
          </p>
          <Table
            columns={rightPinColumns}
            data={sampleData.slice(0, 5)}
            pinnedEndColumns={["actions"]}
            getRowId={(row) => row.id}
            // Narrower than its columns, so there is something to scroll at
            // every width and the pinned column visibly stays put.
            maxWidth={480}
            classes={{
              ...s,
              root: `border rounded-cl-md border-cl-border`,
              list: "w-max border-collapse",
              pinnedEndRegion: `shrink-0 sticky end-0 z-20 border-s-2 border-cl-border-input-focus bg-cl-bg-elevated`,
            }}
          />
          <div
            className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            action: {rightPinAction}
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            The "Actions" column is pinned to the inline end using{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              pinnedEndColumns={'{["actions"]}'}
            </code>
            . The table is held to 480 px with{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              maxWidth
            </code>
            , narrower than its columns, so the rest scroll sideways (drag,
            swipe or Shift+wheel) while Actions stays fixed.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Column Resizing (Basic)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div
            className={`overflow-x-auto rounded-cl-md border-cl-border`}
          >
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              resizable
              getRowId={(row) => row.id}
              classes={{
                ...s,
                root: "",
                cell: `${s.cell} overflow-hidden text-ellipsis`,
              }}
            />
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Drag the inline-end edge of any column header to resize. Hover over the
            column border to see the resize handle appear. The table scrolls
            horizontally if columns exceed the container width.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Column Resizing (Custom Handle Style)"
        codeless="the same resizable as Column Resizing (Basic); only the handle's styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const CustomHandleDemo = () => (
              <div
                className={`overflow-x-auto rounded-cl-md border-cl-border`}
              >
                <Table
                  columns={columns}
                  data={sampleData.slice(0, 5)}
                  resizable
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    root: "",
                    cell: `${s.cell} overflow-hidden text-ellipsis`,
                    resizeHandle:
                      "[&>div]:bg-cl-success [&>div]:opacity-100 [&>div]:w-1 [&>div]:h-full [&>div]:rounded-none",
                  }}
                />
              </div>
            );
            return <CustomHandleDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Custom resize handle styled via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.resizeHandle
          </code>
          . This example uses a full-height emerald bar that's always visible,
          instead of the default subtle indicator.
        </p>
      </Section>

      <Section
        title="Column Resizing (Controlled with Size Display)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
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
                "joinDate",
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
                        className={`text-xs px-2 py-1 rounded-cl-md font-mono bg-cl-bg-hover text-cl-text-chrome-quiet`}
                      >
                        {col}:{" "}
                        {painted[col] ? `${painted[col]}px` : "auto"}
                        {sizing[col] ? "" : " (auto)"}
                      </span>
                    ))}
                    {Object.keys(sizing).length > 0 && (
                      <Button
                        onClick={() => setSizing({})}
                        className={`text-xs px-2 py-1 rounded-cl-md cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
                      >
                        Reset
                      </Button>
                    )}
                  </div>
                  <div
                    ref={tableBoxRef}
                    className={`overflow-x-auto rounded-cl-md border-cl-border`}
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
                        cell: `${s.cell} overflow-hidden text-ellipsis`,
                      }}
                    />
                  </div>
                </div>
              );
            };
            return <ControlledResizeDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Controlled column sizing via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            columnSizing
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            onColumnSizingChange
          </code>
          . The badges above show each column's painted pixel width in real
          time, the same number its resize handle announces; "(auto)" marks a
          column no one has resized yet. Click "Reset" to restore defaults. You could persist these sizes
          to localStorage for user preferences.
        </p>
      </Section>

      <Section title="Column Resizing (With Initial Sizes)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const InitialSizeDemo = () => {
              const sized = useMemo<ColumnDef<User>[]>(
                () => [
                  {
                    accessorKey: "name",
                    header: () => <span>Name</span>,
                    size: 200,
                    minSize: 100,
                    maxSize: 400,
                    cell: ({ row }) => (
                      <span className="font-medium">{row.getValue("name")}</span>
                    ),
                  },
                  {
                    accessorKey: "email",
                    header: () => <span>Email</span>,
                    size: 250,
                    minSize: 150,
                  },
                  {
                    accessorKey: "role",
                    header: () => <span>Role</span>,
                    size: 100,
                    minSize: 80,
                    maxSize: 200,
                  },
                  {
                    accessorKey: "status",
                    header: () => <span>Status</span>,
                    size: 120,
                    enableResizing: false,
                    cell: ({ row }) => (
                      <StatusBadge status={row.getValue("status")} />
                    ),
                  },
                  {
                    accessorKey: "department",
                    header: () => <span>Department</span>,
                    size: 150,
                  },
                  {
                    accessorKey: "joinDate",
                    header: () => <span>Join Date</span>,
                    size: 140,
                    minSize: 110,
                    cell: ({ row }) => formatDate(row.getValue("joinDate")),
                  },
                ],
                [],
              );

              return (
                // w-fit: the table is as wide as its preset sizes. Stretched to
                // the card, all the spare width went to Status, the one column
                // with no width of its own (it cannot resize), 336 px wide
                // against its size of 120.
                <div
                  className={`w-fit max-w-full overflow-x-auto rounded-cl-md border-cl-border`}
                >
                  <Table
                    columns={sized}
                    data={sampleData.slice(0, 5)}
                    resizable
                    getRowId={(row) => row.id}
                    classes={{
                      ...s,
                      root: "",
                      cell: `${s.cell} overflow-hidden text-ellipsis`,
                    }}
                  />
                </div>
              );
            };
            return <InitialSizeDemo />;
          })()}
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-1 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            Columns with preset{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              size
            </code>
            ,{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              minSize
            </code>
            , and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              maxSize
            </code>{" "}
            via TanStack ColumnDef. The "Status" column has{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              enableResizing: false
            </code>{" "}
            so it cannot be resized (no handle appears). A column that cannot
            resize takes any spare width in a resizable table, so this one sits
            in a{" "}
            <code
              className={`px-1 rounded bg-cl-bg-elevated`}
            >
              w-fit
            </code>{" "}
            wrapper and every column keeps its preset size.
          </p>
        </div>
      </Section>

      <Section title="Inline Cell Editing" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <Table
              columns={sortableColumns}
              data={editableData}
              editable
              editableColumns={["name", "email", "role"]}
              onCellEdit={(rowId, columnId, value) => {
                // Validate before saving: trimmed, not empty, at most 40
                // characters. A rejected edit keeps the previous value.
                const next = String(value).trim();
                if (!next) {
                  setEditNotice(`"${columnId}" can't be empty; kept the previous value.`);
                  return;
                }
                if (next.length > 40) {
                  setEditNotice(`"${columnId}" is limited to 40 characters; kept the previous value.`);
                  return;
                }
                setEditNotice(null);
                setEditedCells((prev) => [...prev, { rowId, columnId, value: next }]);
                setEditableData((prev) =>
                  prev.map((row) =>
                    row.id === rowId
                      ? { ...row, [columnId]: next }
                      : row,
                  ),
                );
              }}
              getRowId={(row) => row.id}
              classes={s}
            />
            {editNotice && (
              <p role="alert" className="text-sm text-cl-error">
                {editNotice}
              </p>
            )}
            {editedCells.length > 0 && (
              <div
                className={`text-sm text-cl-text-secondary`}
              >
                <p className="font-medium">Edited cells:</p>
                <ul className="list-disc list-inside ms-2">
                  {editedCells.slice(-5).map((c, i) => (
                    <li key={i}>
                      Row {c.rowId}, column "{c.columnId}" = "{String(c.value)}"
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Double-click a cell in the Name, Email, or Role columns to edit
            inline, or focus it and press Enter or F2; editable cells show an
            outline on hover. Press Enter to save, Escape to cancel. Empty values
            and values over 40 characters are rejected.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="CSV Export" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <Button
              size="md"
              onClick={() =>
                exportTableToCSV(sampleData, columns, "users-export")
              }
              className="rounded-cl-md text-cl-bg bg-cl-success hover:bg-cl-success/95"
            >
              Export to CSV
            </Button>
            <Table
              columns={columns}
              data={sampleData}
              getRowId={(row) => row.id}
              classes={s}
            />
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Click "Export to CSV" to download the table data as{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              users-export.csv
            </code>
            , using the{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              exportTableToCSV
            </code>{" "}
            utility from the Table package. It writes the raw data, not what the
            cells render: a column&apos;s header is used when it is a string and
            its accessor key otherwise, so this file starts{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              name,email,role,…
            </code>{" "}
            and holds values such as{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              active
            </code>{" "}
            and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              2023-01-15
            </code>
            .
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Row Drag & Drop (Default)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={dragDropData}
            reorderable
            onRowReorder={(fromIndex, toIndex) => {
              setDragDropData((prev) => {
                const updated = [...prev];
                const [moved] = updated.splice(fromIndex, 1);
                updated.splice(toIndex, 0, moved);
                return updated;
              });
            }}
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Drag rows using the grip handle at the inline start to reorder. Current
            order: {dragDropData.map((d) => d.name).join(", ")}
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Row Drag & Drop (Custom Arrow Icons)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const ArrowDragDemo = () => {
              const [data, setData] = React.useState(sampleData.slice(0, 5));
              // Two solid 12 × 8 triangles. Outlined 10 px glyphs squeezed
              // into a 16 px box drew about 8 px of pale grey, hard to see in
              // either theme; the colour comes from classes.dragHandle.
              const ArrowHandle = ({ className }: { className?: string }) => (
                <span
                  className={`flex flex-col items-center gap-1 ${className ?? ""}`}
                  aria-hidden="true"
                >
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="currentColor">
                    <path d="M6 0.5 11.5 7.5H0.5Z" />
                  </svg>
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="currentColor">
                    <path d="M6 7.5 0.5 0.5H11.5Z" />
                  </svg>
                </span>
              );
              return (
                <div className="space-y-3">
                  <Table
                    columns={columns}
                    data={data}
                    reorderable
                    dragHandleIcon={<ArrowHandle />}
                    onRowReorder={(from, to) => {
                      setData((prev) => {
                        const u = [...prev];
                        const [m] = u.splice(from, 1);
                        u.splice(to, 0, m);
                        return u;
                      });
                    }}
                    getRowId={(row) => row.id}
                    classes={{
                      ...s,
                      dragHandle: "text-cl-text-secondary hover:text-cl-text",
                    }}
                  />
                  <div
                    className={`flex flex-wrap items-center gap-2 text-xs text-cl-text-tertiary`}
                  >
                    <span dir="auto" className="font-medium">Order:</span>
                    {data.map((d, i) => (
                      <span dir="auto"
                        key={d.id}
                        className={`px-2 py-0.5 rounded bg-cl-bg-hover`}
                      >
                        {i + 1}. {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            };
            return <ArrowDragDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Custom up/down arrow icons via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            dragHandleIcon
          </code>{" "}
          prop. Styled via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.dragHandle
          </code>{" "}
          for hover color.
        </p>
      </Section>

      <Section
        title="Row Drag & Drop (Round Handle with Reorder History)"
        codeless="the same dragHandleIcon and onRowReorder as Row Drag & Drop (Custom Arrow Icons); only the handle and the history readout differ"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RoundHandleDragDemo = () => {
              const [data, setData] = React.useState(sampleData.slice(0, 5));
              const [history, setHistory] = React.useState<string[]>([]);
              const RoundHandle = () => {
                return (
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold bg-cl-accent-surface text-cl-text border border-cl-border-input-focus`}
                  >
                    ≡
                  </div>
                );
              };
              return (
                <div className="space-y-3">
                  <Table
                    columns={columns}
                    data={data}
                    reorderable
                    dragHandleIcon={<RoundHandle />}
                    onRowReorder={(from, to) => {
                      const name = data[from].name;
                      setHistory((prev) => [
                        ...prev,
                        `${name}: ${from + 1} → ${to + 1}`,
                      ]);
                      setData((prev) => {
                        const u = [...prev];
                        const [m] = u.splice(from, 1);
                        u.splice(to, 0, m);
                        return u;
                      });
                    }}
                    getRowId={(row) => row.id}
                    classes={s}
                  />
                  {history.length > 0 && (
                    <div
   className={`rounded-cl-md p-3 border-cl-border bg-cl-bg-elevated`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`text-xs font-semibold uppercase tracking-wider text-cl-text-secondary`}
                        >
                          Reorder History
                        </span>
                        <button
                          onClick={() => setHistory([])}
                          className={`text-xs cursor-pointer text-cl-text-tertiary hover:text-cl-text`}
                        >
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {history.map((h, i) => (
                          <span
                            key={i}
                            className={`text-xs px-2 py-1 rounded-cl-md bg-cl-accent-bg text-cl-accent-hover`}
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            };
            return <RoundHandleDragDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          A custom round handle icon with a reorder history that logs every
          move by position number (from → to). Useful for undo/audit trail
          patterns.{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            dragHandleIcon
          </code>{" "}
          is one node shared by every row; for a number on each row, see Row
          Drag &amp; Drop (With Row Numbers).
        </p>
      </Section>

      <Section title="Row Drag & Drop (Styled Drag State)"
        codeless="the same reorderable as Row Drag & Drop (Default); only the drag-state styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const StyledDragDemo = () => {
              const [data, setData] = React.useState(sampleData.slice(0, 5));
              return (
                <Table
                  columns={columns}
                  data={data}
                  reorderable
                  onRowReorder={(from, to) => {
                    setData((prev) => {
                      const u = [...prev];
                      const [m] = u.splice(from, 1);
                      u.splice(to, 0, m);
                      return u;
                    });
                  }}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    item: `border-b transition-all data-[clickable]:cursor-pointer border-cl-border hover:bg-cl-bg-hover [&[draggable]]:cursor-grab [&[draggable]]:active:cursor-grabbing`,
                    // The default grip is six 2 px dots: in the accent on a light
                    // surface they all but vanished, so the handle sits on an
                    // accent tint and the icon is drawn larger.
                    dragHandle: `rounded-cl-md text-cl-accent bg-cl-accent-bg hover:bg-cl-accent-bg-hover hover:text-cl-accent-hover transition-colors [&_svg]:w-5 [&_svg]:h-5`,
                  }}
                />
              );
            };
            return <StyledDragDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          An accent-tinted drag handle via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.dragHandle
          </code>
          , and grab/grabbing cursor states on draggable rows via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.item
          </code>{" "}
          selectors. Uses{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            [&[draggable]]:cursor-grab
          </code>{" "}
          for native cursor feedback.
        </p>
      </Section>

      <Section title="Row Drag & Drop (With Row Numbers)"
        codeless="the same reorderable and onRowReorder as Row Drag & Drop (Default); the number column is ordinary column markup" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const NumberedDragDemo = () => {
              const [data, setData] = React.useState(sampleData.slice(0, 5));
              const numberedColumns: ColumnDef<User>[] = useMemo(
                () => [
                  {
                    id: "rank",
                    header: () => <span>#</span>,
                    cell: ({ row }) => (
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-cl-warning/15 text-cl-text`}
                      >
                        {row.index + 1}
                      </span>
                    ),
                    size: 50,
                    enableSorting: false,
                  },
                  ...columns,
                ],
                [],
              );

              return (
                <Table
                  columns={numberedColumns}
                  data={data}
                  reorderable
                  onRowReorder={(from, to) => {
                    setData((prev) => {
                      const u = [...prev];
                      const [m] = u.splice(from, 1);
                      u.splice(to, 0, m);
                      return u;
                    });
                  }}
                  getRowId={(row) => row.id}
                  classes={s}
                />
              );
            };
            return <NumberedDragDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Drag handle + a rank number column that updates automatically as rows
          are reordered. The numbers reflect the current visual order, not the
          original data order. Useful for priority lists and ranked items.
        </p>
      </Section>

      <Section title="Row Drag & Drop (Handle at End)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RightDragDemo = () => {
              const [data, setData] = React.useState(sampleData.slice(0, 5));
              return (
                <Table
                  columns={columns}
                  data={data}
                  reorderable
                  dragColumnPosition="end"
                  onRowReorder={(from, to) => {
                    setData((prev) => {
                      const u = [...prev];
                      const [m] = u.splice(from, 1);
                      u.splice(to, 0, m);
                      return u;
                    });
                  }}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    dragHandle: "text-cl-text-tertiary hover:text-cl-text-secondary",
                  }}
                />
              );
            };
            return <RightDragDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Drag handle placed at the <strong>inline end</strong> using{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            dragColumnPosition="end"
          </code>
          . Useful when the inline start is reserved for selection checkboxes or
          row numbers.
        </p>
      </Section>

      <Section title="Footer / Summary Row" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={footerColumns}
            data={extendedSampleData.slice(0, 6)}
            showFooter
            footerContent={
              <tr
                className={`border-t-2 border-cl-border-input bg-cl-bg-hover`}
              >
                {/* One cell per column, so each total sits under its column. */}
                <td className={`px-4 py-3 text-sm font-semibold whitespace-nowrap text-cl-text-secondary`}>
                  Total: {extendedSampleData.slice(0, 6).length} employees
                </td>
                <td className={`px-4 py-3 text-sm whitespace-nowrap text-cl-text-secondary`}>
                  {/* bdi: a count leading English text reads "departments 4"
                      in a right-to-left table otherwise. */}
                  <bdi>
                    {
                      new Set(
                        extendedSampleData
                          .slice(0, 6)
                          .map((d) => d.department),
                      ).size
                    }{" "}
                    departments
                  </bdi>
                </td>
                <td className={`px-4 py-3 text-sm font-semibold whitespace-nowrap text-cl-text-secondary`}>
                  $
                  {extendedSampleData
                    .slice(0, 6)
                    .reduce((sum, d) => sum + d.salary, 0)
                    .toLocaleString("en-US")}
                </td>
                <td className={`px-4 py-3 text-sm font-semibold whitespace-nowrap text-cl-text-secondary`}>
                  <bdi>
                    {extendedSampleData
                      .slice(0, 6)
                      .reduce((sum, d) => sum + d.projects, 0)}{" "}
                    projects
                  </bdi>
                </td>
              </tr>
            }
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Set{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              showFooter
            </code>{" "}
            and provide{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              footerContent
            </code>{" "}
            with summary rows showing totals and counts.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Footer (Column-Aligned Totals)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const data = sampleData.slice(0, 6);
            return (
              <Table
                columns={columns}
                data={data}
                showFooter
                footerContent={
                  <>
                    <tr
                      className={`border-t-2 border-cl-border-input bg-cl-bg-hover`}
                    >
                      <td
                        className={`px-4 py-2.5 text-sm font-semibold text-cl-text`}
                      >
                        Totals
                      </td>
                      <td
                        className={`px-4 py-2.5 text-sm text-cl-text-secondary`}
                      >
                        <bdi>{data.length} rows</bdi>
                      </td>
                      <td
                        className={`px-4 py-2.5 text-sm text-cl-text-secondary`}
                      >
                        <bdi>{new Set(data.map((d) => d.role)).size} roles</bdi>
                      </td>
                      <td
                        className={`px-4 py-2.5 text-sm font-semibold text-cl-success`}
                      >
                        <bdi>{data.filter((d) => d.status === "active").length} active</bdi>
                      </td>
                      <td
                        className={`px-4 py-2.5 text-sm text-cl-text-secondary`}
                      >
                        <bdi>{new Set(data.map((d) => d.department)).size} depts</bdi>
                      </td>
                      <td
                        className={`px-4 py-2.5 text-sm text-cl-text-secondary`}
                      ></td>
                    </tr>
                    <tr className={"bg-cl-bg-hover"}>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      >
                        Summary
                      </td>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      ></td>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      ></td>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      >
                        <bdi>
                          {data.filter((d) => d.status === "inactive").length}{" "}
                          inactive
                        </bdi>
                      </td>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      ></td>
                      <td
                        className={`px-4 py-2 text-xs text-cl-text-tertiary`}
                      ></td>
                    </tr>
                  </>
                }
                getRowId={(row) => row.id}
                classes={s}
              />
            );
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Footer with <strong>column-aligned counts</strong> in two rows. Each{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            &lt;td&gt;
          </code>{" "}
          aligns under its column, and the active count is color-highlighted.
        </p>
      </Section>

      <Section title="Footer (Styled Summary Card)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 6)}
            showFooter
            footerContent={
              <tr>
                <td colSpan={100} className="p-0">
                  <div
                    className={`px-5 py-4 flex items-center justify-between bg-gradient-to-r from-cl-accent/15 to-cl-accent/10 border-t-2 border-cl-border-input-focus`}
                  >
                    <div className="flex items-center gap-6">
                      <div>
                        <p
                          className={`text-xs font-medium uppercase tracking-wider text-cl-text-tertiary`}
                        >
                          Total Rows
                        </p>
                        <p
                          className={`text-xl font-bold text-cl-text`}
                        >
                          {sampleData.slice(0, 6).length}
                        </p>
                      </div>
                      <div
                        className={`w-px h-10 bg-cl-bg-elevated`}
                      />
                      <div>
                        <p
                          className={`text-xs font-medium uppercase tracking-wider text-cl-text-tertiary`}
                        >
                          Active
                        </p>
                        <p
                          className={`text-xl font-bold text-cl-success`}
                        >
                          {
                            sampleData
                              .slice(0, 6)
                              .filter((d) => d.status === "active").length
                          }
                        </p>
                      </div>
                      <div
                        className={`w-px h-10 bg-cl-bg-elevated`}
                      />
                      <div>
                        <p
                          className={`text-xs font-medium uppercase tracking-wider text-cl-text-tertiary`}
                        >
                          Departments
                        </p>
                        <p
                          className={`text-xl font-bold text-cl-accent`}
                        >
                          {
                            new Set(
                              sampleData.slice(0, 6).map((d) => d.department),
                            ).size
                          }
                        </p>
                      </div>
                    </div>
                    <Button
                      className={`px-4 py-2 text-sm font-medium rounded-cl-md cursor-pointer transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90`}
                      onClick={() =>
                        setFooterExportAction(
                          JSON.stringify({
                            action: "Export Report",
                            rows: sampleData.slice(0, 6).map((d) => d.id),
                          }),
                        )
                      }
                    >
                      Export Report
                    </Button>
                  </div>
                </td>
              </tr>
            }
            getRowId={(row) => row.id}
            classes={s}
          />
          <div
            className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            action: {footerExportAction}
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          A dashboard-style summary card as footer with large metric numbers,
          dividers, gradient background, and an action button. Uses{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            colSpan={"{100}"}
          </code>{" "}
          for full width.
        </p>
      </Section>

      <Section title="Footer (Sticky Footer)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData}
            maxHeight={250}
            showFooter
            footerContent={
              <tr
                className={`bg-cl-bg-elevated border-t-2 border-cl-border-input`}
              >
                <td
                  colSpan={100}
                  className={`px-4 py-3 text-sm font-medium text-cl-text-secondary`}
                >
                  <div className="flex items-center justify-between">
                    <span>Showing {sampleData.length} rows total</span>
                    <span
                      className={`text-xs text-cl-text-tertiary`}
                    >
                      Scroll to see all data
                    </span>
                  </div>
                </td>
              </tr>
            }
            getRowId={(row) => row.id}
            classes={{ ...s, footer: "sticky bottom-0 z-10 bg-cl-bg-elevated" }}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Footer stays <strong>sticky at the bottom</strong> while the table
          scrolls vertically, using{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.footer
          </code>{" "}
          with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            sticky bottom-0
          </code>
          . Needs{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            maxHeight
          </code>{" "}
          on the table for scroll context.
        </p>
      </Section>

      <Section title="Footer (Multi-Row with Styling)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData.slice(0, 5)}
            showFooter
            footerContent={
              <>
                <tr
                  className={
                    "border-t border-cl-border"
                  }
                >
                  <td
                    colSpan={100}
                    className={`px-4 py-2.5 text-cl-text-secondary`}
                  >
                    <div className="flex items-center gap-4 text-xs">
                      <span
                        className={`flex items-center gap-1.5 text-cl-success`}
                      >
                        <span className={`w-2 h-2 rounded-full bg-cl-success/30`} />
                        <bdi>
                          {
                            sampleData
                              .slice(0, 5)
                              .filter((d) => d.status === "active").length
                          }{" "}
                          Active
                        </bdi>
                      </span>
                      <span
                        className={`flex items-center gap-1.5 text-cl-text-secondary`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full bg-cl-text/10`}
                        />
                        <bdi>
                          {
                            sampleData
                              .slice(0, 5)
                              .filter((d) => d.status === "inactive").length
                          }{" "}
                          Inactive
                        </bdi>
                      </span>
                      <span
                        className={`flex items-center gap-1.5 text-cl-text`}
                      >
                        <span className={`w-2 h-2 rounded-full bg-cl-warning`} />
                        <bdi>
                          {
                            sampleData
                              .slice(0, 5)
                              .filter((d) => d.status === "pending").length
                          }{" "}
                          Pending
                        </bdi>
                      </span>
                    </div>
                  </td>
                </tr>
                <tr className={"bg-cl-bg-hover"}>
                  <td
                    colSpan={100}
                    className={`px-4 py-2 text-[11px] text-cl-text-tertiary`}
                  >
                    Last updated:{" "}
                    {new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
              </>
            }
            getRowId={(row) => row.id}
            classes={s}
          />
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Two-row footer: first row shows status breakdown with colored dots,
          second row shows a timestamp. Pass multiple{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            &lt;tr&gt;
          </code>{" "}
          elements wrapped in a{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            &lt;&gt;...&lt;/&gt;
          </code>{" "}
          fragment.
        </p>
      </Section>

      <Section title="Context Menu" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              onContextMenu={(_event, row) => {
                _event.preventDefault();
                setContextMenuInfo(`Right-clicked: ${row.name} (${row.role})`);
              }}
              getRowId={(row) => row.id}
              classes={s}
            />
            {contextMenuInfo && (
              <div
                className={`p-3 rounded-cl-md text-sm bg-cl-warning/15 text-cl-text border border-cl-warning`}
              >
                {contextMenuInfo}
                <button
                  onClick={() => setContextMenuInfo(null)}
                  className={`ms-3 underline text-xs text-cl-text cursor-pointer`}
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Right-click any row to trigger the{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              onContextMenu
            </code>{" "}
            handler. You could use this to show a custom context menu.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Copy to Clipboard" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <Table
              columns={columns}
              data={sampleData.slice(0, 5)}
              copyOnClick
              onCellCopy={(value, rowId, columnId) => {
                setLastCopied(
                  `"${value}" from row ${rowId}, column "${columnId}"`,
                );
                setTimeout(() => setLastCopied(null), 3000);
              }}
              getRowId={(row) => row.id}
              classes={s}
            />
            {lastCopied && (
              <div
                className={`p-3 rounded-cl-md text-sm bg-cl-success-bg text-cl-text border border-cl-success`}
              >
                Copied: {lastCopied}
              </div>
            )}
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Click any cell to copy its value to clipboard. Uses{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              copyOnClick
            </code>{" "}
            and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              onCellCopy
            </code>{" "}
            for feedback.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Infinite Scroll" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            ref={infiniteScrollTableRef}
            columns={columns}
            data={infiniteData}
            infiniteScroll
            hasMore={infiniteHasMore}
            loadingMore={infiniteLoading}
            onLoadMore={handleLoadMore}
            maxHeight={300}
            getRowId={(row) => row.id}
            loadingMoreContent={
              <span
                className={`flex items-center gap-2 text-sm text-cl-text-secondary`}
              >
                <svg
                  className="animate-spin h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Loading more rows...
              </span>
            }
            infiniteEndContent={
              <span
                className={`text-xs text-cl-text-tertiary`}
              >
                All {allInfiniteData.length} rows loaded
              </span>
            }
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
          <div
            className={`mt-3 flex items-center justify-between text-cl-text-secondary`}
          >
            <span dir="auto" className="text-sm">
              Loaded {infiniteData.length} of {allInfiniteData.length} rows.{" "}
              {!infiniteHasMore && (
                <span
                  className={"text-cl-success"}
                >
                  All data loaded.
                </span>
              )}
              {infiniteHasMore && "Scroll down to load more."}
            </span>
            <button
              onClick={() => {
                setInfiniteData(allInfiniteData.slice(0, 10));
                setInfiniteHasMore(true);
                setInfiniteLoading(false);
                if (infiniteScrollTableRef.current) {
                  infiniteScrollTableRef.current.scrollTop = 0;
                }
              }}
              className={`text-xs px-3 py-1 rounded cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
            >
              Reset
            </button>
          </div>
        </DemoWrapper>
      </Section>

      <Section title="Infinite Scroll (Skeleton Loader)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            ref={inf2Ref}
            columns={columns}
            data={inf2Data}
            infiniteScroll
            hasMore={inf2HasMore}
            loadingMore={inf2Loading}
            onLoadMore={handleLoadMore2}
            maxHeight={300}
            getRowId={(row) => row.id}
            loadingMoreContent={
              <div className="w-full space-y-2 px-4 py-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-4 ${i > 1 ? "opacity-60" : ""}`}
                  >
                    <div
                      className={`h-3 rounded-full animate-pulse bg-cl-bg-hover`}
                      style={{ width: "25%" }}
                    />
                    <div
                      className={`h-3 rounded-full animate-pulse bg-cl-bg-hover`}
                      style={{ width: "35%" }}
                    />
                    <div
                      className={`h-3 rounded-full animate-pulse bg-cl-bg-hover`}
                      style={{ width: "15%" }}
                    />
                    <div
                      className={`h-3 rounded-full animate-pulse bg-cl-bg-hover`}
                      style={{ width: "20%" }}
                    />
                  </div>
                ))}
              </div>
            }
            infiniteEndContent={
              <div
                className={`flex items-center gap-2 text-cl-success`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 12l2 2 4-4" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
                <span className="text-sm">
                  All {allInfiniteData.length} rows loaded
                </span>
              </div>
            }
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
          <div
            className={`mt-3 flex items-center justify-between text-cl-text-secondary`}
          >
            <span className="text-sm">
              Loaded {inf2Data.length} of {allInfiniteData.length}
            </span>
            <button
              onClick={() => {
                setInf2Data(allInfiniteData.slice(0, 10));
                setInf2HasMore(true);
                setInf2Loading(false);
                if (inf2Ref.current) inf2Ref.current.scrollTop = 0;
              }}
              className={`text-xs px-3 py-1 rounded cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
            >
              Reset
            </button>
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Skeleton row placeholders as loading indicator via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            loadingMoreContent
          </code>
          . Shows 3 shimmer rows with fading opacity. End state shows a
          checkmark icon with "All rows loaded" via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            infiniteEndContent
          </code>
          .
        </p>
      </Section>

      <Section title="Infinite Scroll (Progress Bar Loader)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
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
                <div
                  className={`w-full h-1 rounded-full overflow-hidden bg-cl-bg-hover`}
                >
                  <div
                    className={`h-full rounded-full animate-pulse bg-cl-accent`}
                    style={{
                      width: "60%",
                      animation: "pulse 1s ease-in-out infinite",
                    }}
                  />
                </div>
                <p
                  className={`text-xs text-center text-cl-text-tertiary`}
                >
                  Loading rows {inf3Data.length + 1} to{" "}
                  {Math.min(inf3Data.length + 10, allInfiniteData.length)}...
                </p>
              </div>
            }
            infiniteEndContent={
              <span
                className={`text-xs text-cl-text-tertiary`}
              >
                You've reached the end ({allInfiniteData.length} rows)
              </span>
            }
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
          <div
            className={`mt-3 flex items-center justify-between text-cl-text-secondary`}
          >
            <span className="text-sm">
              Loaded {inf3Data.length} of {allInfiniteData.length}
            </span>
            <button
              onClick={() => {
                setInf3Data(allInfiniteData.slice(0, 10));
                setInf3HasMore(true);
                setInf3Loading(false);
                if (inf3Ref.current) inf3Ref.current.scrollTop = 0;
              }}
              className={`text-xs px-3 py-1 rounded cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
            >
              Reset
            </button>
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Progress bar with contextual text showing which rows are loading. End
          state shows a simple "reached the end" message.
        </p>
      </Section>

      <Section
        title="Infinite Scroll (No Loading UI, Silent Load)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            ref={inf4Ref}
            columns={columns}
            data={inf4Data}
            infiniteScroll
            hasMore={inf4HasMore}
            loadingMore={inf4Loading}
            onLoadMore={handleLoadMore4}
            maxHeight={300}
            getRowId={(row) => row.id}
            classes={{
              ...s,
              root: `w-full border rounded-cl-md border-cl-border`,
            }}
          />
          <div
            className={`mt-3 flex items-center justify-between text-cl-text-secondary`}
          >
            <span dir="auto" className="text-sm">
              {inf4HasMore
                ? `${inf4Data.length} rows loaded, scroll for more`
                : `All ${inf4Data.length} rows loaded`}
            </span>
            <button
              onClick={() => {
                setInf4Data(allInfiniteData.slice(0, 10));
                setInf4HasMore(true);
                setInf4Loading(false);
                if (inf4Ref.current) inf4Ref.current.scrollTop = 0;
              }}
              className={`text-xs px-3 py-1 rounded cursor-pointer text-cl-accent hover:bg-cl-bg-elevated`}
            >
              Reset
            </button>
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          No{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            loadingMoreContent
          </code>{" "}
          or{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            infiniteEndContent
          </code>{" "}
          set. Data loads silently in the background with no visual indicator.
          The counter below tracks progress. Use this when you want seamless,
          invisible loading.
        </p>
      </Section>

      <Section title="Built-in Search Bar (Default)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Table
            columns={columns}
            data={sampleData}
            showSearch
            searchPlaceholder="Search users by any field..."
            globalFilter={builtInSearchFilter}
            onGlobalFilterChange={setBuiltInSearchFilter}
            onSearchClear={() => setBuiltInSearchFilter("")}
            getRowId={(row) => row.id}
            classes={s}
          />
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            Set{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              showSearch
            </code>{" "}
            to render a built-in search bar above the table. Customize styling
            via{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              classes.searchControl
            </code>{" "}
            and{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              classes.searchInput
            </code>
            .
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Built-in Search (Rose Theme)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RoseSearchDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  showSearch
                  searchPlaceholder="Find team members..."
                  globalFilter={filter}
                  onGlobalFilterChange={setFilter}
                  onSearchClear={() => setFilter("")}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    searchInput:
                      "rounded-cl-lg focus:!ring-rose-500/25 focus:!border-rose-500/60",
                  }}
                  searchIcon={
                    <svg
                      className="w-4 h-4"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={"var(--cl-error)"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  }
                />
              );
            };
            return <RoseSearchDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Rose-themed search with a custom{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            searchIcon
          </code>
          , rounded corners, and a rose focus ring.
        </p>
      </Section>

      <Section title="Built-in Search (Icon at End)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const RightIconDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  showSearch
                  searchIconPosition="end"
                  searchPlaceholder="Search users..."
                  globalFilter={filter}
                  onGlobalFilterChange={setFilter}
                  onSearchClear={() => setFilter("")}
                  getRowId={(row) => row.id}
                  classes={s}
                />
              );
            };
            return <RightIconDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Search icon at the <strong>inline end</strong> via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            searchIconPosition="end"
          </code>
          . The clear button moves inward so it sits beside the icon, not on it.
        </p>
      </Section>

      <Section title="Built-in Search (No Icon)"
        codeless="a third value of searchIconPosition, shown in Built-in Search (Icon at End)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const NoIconDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  showSearch
                  searchIconPosition="none"
                  searchPlaceholder="Type to filter rows..."
                  globalFilter={filter}
                  onGlobalFilterChange={setFilter}
                  onSearchClear={() => setFilter("")}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    searchInput:
                      "!rounded-full focus:!ring-cl-warning/30 focus:!border-cl-warning/60",
                  }}
                />
              );
            };
            return <NoIconDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          No icon using{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            searchIconPosition="none"
          </code>
          . Pill shape with amber focus ring. Clean minimal look.
        </p>
      </Section>

      <Section
        title="Built-in Search (Emerald Underline Style)"
        codeless="the same built-in search props as Built-in Search (Icon at End); only the colours differ"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const UnderlineDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  showSearch
                  searchIconPosition="none"
                  searchPlaceholder="Filter table..."
                  globalFilter={filter}
                  onGlobalFilterChange={setFilter}
                  onSearchClear={() => setFilter("")}
                  getRowId={(row) => row.id}
                  classes={{
                    ...s,
                    searchInput:
                      "!rounded-none !border-0 !border-b-2 !bg-transparent !border-cl-border focus:!ring-0 focus:!border-cl-success",
                  }}
                />
              );
            };
            return <UnderlineDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Underline-only input with no background, no border-radius, and emerald
          focus color. Minimalist style that blends into the page.
        </p>
      </Section>

      <Section
        title="Built-in Search (Custom Filter Icon at End)"
        codeless="searchIcon and searchIconPosition together; each has its own snippet (Rose Theme, Icon at End)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const FilterIconDemo = () => {
              const [filter, setFilter] = React.useState("");
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  showSearch
                  searchIconPosition="end"
                  searchPlaceholder="Filter by any column..."
                  globalFilter={filter}
                  onGlobalFilterChange={setFilter}
                  onSearchClear={() => setFilter("")}
                  getRowId={(row) => row.id}
                  searchIcon={
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={"var(--cl-accent)"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                    </svg>
                  }
                  classes={{
                    ...s,
                    searchInput:
                      "rounded-cl-lg focus:!ring-violet-500/25 focus:!border-violet-500/60",
                  }}
                />
              );
            };
            return <FilterIconDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          A funnel/filter icon at the inline end via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            searchIcon
          </code>{" "}
          +{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            searchIconPosition="end"
          </code>
          , with rounded corners and a violet focus ring.
        </p>
      </Section>

      <Section title="Column Header Filters (Default)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const HeaderFilterDemo = () => {
              const [filters, setFilters] = React.useState<
                { id: string; value: unknown }[]
              >([]);
              return (
                <div className="space-y-3">
                  <Table
                    columns={columns}
                    data={sampleData}
                    getRowId={(row) => row.id}
                    filterable
                    columnFilters={filters}
                    onColumnFiltersChange={setFilters}
                    filterableColumns={{
                      role: {
                        options: [
                          { label: "Admin", value: "Admin" },
                          { label: "Manager", value: "Manager" },
                          { label: "Developer", value: "Developer" },
                          { label: "Designer", value: "Designer" },
                          { label: "HR Manager", value: "HR Manager" },
                          { label: "Analyst", value: "Analyst" },
                        ],
                      },
                      status: {
                        options: [
                          { label: "Active", value: "active" },
                          { label: "Inactive", value: "inactive" },
                          { label: "Pending", value: "pending" },
                        ],
                      },
                      department: {
                        options: [
                          { label: "Engineering", value: "Engineering" },
                          { label: "Marketing", value: "Marketing" },
                          { label: "Design", value: "Design" },
                          { label: "Human Resources", value: "Human Resources" },
                          { label: "Finance", value: "Finance" },
                        ],
                      },
                    }}
                    classes={{ ...s, ...stableColumnClasses }}
                  />
                  {filters.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs text-cl-text-tertiary`}
                      >
                        Active filters:
                      </span>
                      {filters.map((f) => (
                        <span
                          key={f.id}
                          className={`text-xs px-2 py-1 rounded-full bg-cl-accent-bg text-cl-accent-hover`}
                        >
                          {f.id}:{" "}
                          {Array.isArray(f.value)
                            ? (f.value as string[]).join(", ")
                            : String(f.value)}
                        </span>
                      ))}
                      <Button
                        onClick={() => setFilters([])}
                        className={`text-xs cursor-pointer text-cl-text-tertiary hover:text-cl-text`}
                      >
                        Clear all
                      </Button>
                    </div>
                  )}
                </div>
              );
            };
            return <HeaderFilterDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Click the filter icon in Role, Status, or Department headers to open a
          multi-select dropdown. Active filters show a filled icon. Uses{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            filterableColumns
          </code>{" "}
          with options arrays.
        </p>
      </Section>

      <Section title="Column Header Filters (Custom Icon)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const CustomFilterIconDemo = () => {
              const [filters, setFilters] = React.useState<
                { id: string; value: unknown }[]
              >([]);
              const DownChevronFilter = ({
                active,
                className,
              }: {
                active: boolean;
                className?: string;
              }) => (
                <svg
                  className={className}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? "2.5" : "2"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              );
              return (
                <Table
                  columns={columns}
                  data={sampleData}
                  getRowId={(row) => row.id}
                  filterable
                  columnFilters={filters}
                  onColumnFiltersChange={setFilters}
                  renderFilterIcon={(state) => <DownChevronFilter {...state} />}
                  filterableColumns={{
                    role: {
                      options: [
                        { label: "Admin", value: "Admin" },
                        { label: "Manager", value: "Manager" },
                        { label: "Developer", value: "Developer" },
                        { label: "Designer", value: "Designer" },
                        { label: "HR Manager", value: "HR Manager" },
                        { label: "Analyst", value: "Analyst" },
                      ],
                    },
                    status: {
                      options: [
                        { label: "Active", value: "active" },
                        { label: "Inactive", value: "inactive" },
                        { label: "Pending", value: "pending" },
                      ],
                    },
                  }}
                  classes={{
                    ...s,
                    ...stableColumnClasses,
                    filterTrigger: "text-cl-accent",
                  }}
                />
              );
            };
            return <CustomFilterIconDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Custom chevron-down filter icon via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderFilterIcon
          </code>{" "}
          prop, coloured with the accent via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.filterTrigger
          </code>
          . The icon gets a bolder stroke when a filter is active.
        </p>
      </Section>

      <Section
        title="Column Header Filters (Custom Dropdown Content)"
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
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
                        { label: "Pending", value: "pending" },
                      ],
                    },
                  }}
                  renderColumnFilter={(columnId, currentValues, setValues) => (
                    <div className="p-3 space-y-2">
                      <p
                        className={`text-xs font-semibold uppercase tracking-wider text-cl-text-secondary`}
                      >
                        Filter by {columnId}
                      </p>
                      <div className="space-y-1">
                        {[
                          {
                            label: "Active",
                            value: "active",
                            color: "text-cl-text bg-cl-success/15",
                          },
                          {
                            label: "Inactive",
                            value: "inactive",
                            color: "text-cl-text-secondary bg-cl-bg-hover",
                          },
                          {
                            label: "Pending",
                            value: "pending",
                            color: "text-cl-text bg-cl-warning/15",
                          },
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
                          className={`w-full text-center text-xs py-1.5 rounded cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover`}
                        >
                          Clear filter
                        </Button>
                      )}
                    </div>
                  )}
                  classes={{
                    ...s,
                    ...stableColumnClasses,
                    filterContent: "bg-cl-bg-panel border-cl-border",
                  }}
                />
              );
            };
            return <CustomDropdownDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Fully custom dropdown content via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderColumnFilter
          </code>
          . Receives{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            columnId
          </code>
          ,{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            currentValues
          </code>
          , and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            setValues
          </code>
          . You can render any UI: your own MultiSelectDropdown, date range
          pickers, sliders, or any custom component.
        </p>
      </Section>

      <Section title="Column Filters + Sorting Combined"
        codeless="filterable and sortable together; each has its own snippet" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const FilterSortDemo = () => {
              const [filters, setFilters] = React.useState<
                { id: string; value: unknown }[]
              >([]);
              return (
                <div className="space-y-3">
                  <Table
                    columns={columns}
                    data={sampleData}
                    getRowId={(row) => row.id}
                    sortable
                    filterable
                    columnFilters={filters}
                    onColumnFiltersChange={setFilters}
                    filterableColumns={{
                      role: {
                        options: [
                          { label: "Admin", value: "Admin" },
                          { label: "Manager", value: "Manager" },
                          { label: "Developer", value: "Developer" },
                          { label: "Designer", value: "Designer" },
                          { label: "HR Manager", value: "HR Manager" },
                          { label: "Analyst", value: "Analyst" },
                        ],
                      },
                      status: {
                        options: [
                          { label: "Active", value: "active" },
                          { label: "Inactive", value: "inactive" },
                          { label: "Pending", value: "pending" },
                        ],
                      },
                      department: {
                        options: [
                          { label: "Engineering", value: "Engineering" },
                          { label: "Marketing", value: "Marketing" },
                          { label: "Design", value: "Design" },
                          { label: "Human Resources", value: "Human Resources" },
                          { label: "Finance", value: "Finance" },
                        ],
                      },
                    }}
                    classes={{ ...s, ...stableColumnClasses }}
                  />
                  <p dir="auto"
                    className={`text-sm text-cl-text-secondary rtl:text-right`}
                  >
                    Click a header name to sort, click the filter icon to filter.
                    Both work together: filter narrows the data, sort reorders the
                    filtered results.
                  </p>
                </div>
              );
            };
            return <FilterSortDemo />;
          })()}
        </DemoWrapper>
      </Section>

      <Section title="Column Filters (Styled Dropdown)"
        codeless="the same renderColumnFilter as Column Header Filters (Custom Dropdown Content); only the styling differs" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const StyledFilterDemo = () => {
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
                    role: {
                      options: [
                        { label: "Admin", value: "Admin" },
                        { label: "Manager", value: "Manager" },
                        { label: "Developer", value: "Developer" },
                        { label: "Designer", value: "Designer" },
                        { label: "HR Manager", value: "HR Manager" },
                        { label: "Analyst", value: "Analyst" },
                      ],
                    },
                    status: {
                      options: [
                        { label: "Active", value: "active" },
                        { label: "Inactive", value: "inactive" },
                        { label: "Pending", value: "pending" },
                      ],
                    },
                  }}
                  renderColumnFilter={(columnId, currentValues, setValues) => (
                    <div className={`p-2 bg-cl-bg`}>
                      <div
                        className={`px-2 py-1.5 mb-1 flex items-center justify-between`}
                      >
                        <span
                          className={`text-[11px] font-bold uppercase tracking-widest text-cl-accent`}
                        >
                          {columnId}
                        </span>
                        {currentValues.length > 0 && (
                          <button
                            onClick={() => setValues([])}
                            className={`text-[10px] px-1.5 py-0.5 rounded cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary hover:bg-cl-bg-hover`}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      {(columnId === "status"
                        ? [
                            {
                              label: "Active",
                              value: "active",
                              dot: "bg-cl-success",
                            },
                            {
                              label: "Inactive",
                              value: "inactive",
                              dot: "bg-cl-text/10",
                            },
                            {
                              label: "Pending",
                              value: "pending",
                              dot: "bg-cl-warning",
                            },
                          ]
                        : [
                            { label: "Admin", value: "Admin", dot: "bg-cl-error" },
                            {
                              label: "Manager",
                              value: "Manager",
                              dot: "bg-cl-accent",
                            },
                            {
                              label: "Developer",
                              value: "Developer",
                              dot: "bg-cl-success",
                            },
                            {
                              label: "Designer",
                              value: "Designer",
                              dot: "bg-cl-warning",
                            },
                            {
                              label: "HR Manager",
                              value: "HR Manager",
                              dot: "bg-cl-text-tertiary",
                            },
                            {
                              label: "Analyst",
                              value: "Analyst",
                              dot: "bg-cl-accent/40",
                            },
                          ]
                      ).map((opt) => {
                        const selected = currentValues.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            onClick={() =>
                              setValues(
                                selected
                                  ? currentValues.filter((v) => v !== opt.value)
                                  : [...currentValues, opt.value],
                              )
                            }
                            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-cl-md text-sm cursor-pointer transition-all mb-0.5 ${
                              selected
                                ? "bg-cl-accent/10 text-cl-text"
                                : "text-cl-text hover:bg-cl-bg-hover"
                            }`}
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${opt.dot}`}
                            />
                            <span className="flex-1 text-start">{opt.label}</span>
                            {selected && (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={
                                  "text-cl-accent"
                                }
                              >
                                <path d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                      {currentValues.length > 0 && (
                        <div
                          className={`mt-1 px-2 py-1 text-[11px] text-cl-text-tertiary`}
                        >
                          {currentValues.length} selected
                        </div>
                      )}
                    </div>
                  )}
                  classes={{
                    ...s,
                    ...stableColumnClasses,
                    filterTrigger: "text-cl-accent",
                    filterContent: `rounded-cl-lg border shadow-2xl bg-cl-bg border-cl-border-input-focus`,
                  }}
                />
              );
            };
            return <StyledFilterDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Custom styled dropdown with a colour-coded dot per option, accent theme,
          rounded items, selection count, and styled via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.filterContent
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderColumnFilter
          </code>
          .
        </p>
      </Section>

      <Section title="Column Filters (Chip Tags Style)"
        codeless="renderColumnFilter and renderFilterIcon together; each has its own snippet" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const ChipFilterDemo = () => {
              const [filters, setFilters] = React.useState<
                { id: string; value: unknown }[]
              >([]);
              return (
                <div className="space-y-3">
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
                          { label: "Pending", value: "pending" },
                        ],
                      },
                      department: {
                        options: [
                          { label: "Engineering", value: "Engineering" },
                          { label: "Marketing", value: "Marketing" },
                          { label: "Design", value: "Design" },
                          { label: "Human Resources", value: "Human Resources" },
                          { label: "Finance", value: "Finance" },
                        ],
                      },
                    }}
                    renderColumnFilter={(columnId, currentValues, setValues) => {
                      const opts =
                        columnId === "status"
                          ? [
                              { label: "Active", value: "active" },
                              { label: "Inactive", value: "inactive" },
                              { label: "Pending", value: "pending" },
                            ]
                          : [
                              { label: "Engineering", value: "Engineering" },
                              { label: "Marketing", value: "Marketing" },
                              { label: "Design", value: "Design" },
                              {
                                label: "Human Resources",
                                value: "Human Resources",
                              },
                              { label: "Finance", value: "Finance" },
                            ];
                      return (
                        <div
                          className={`p-3 bg-cl-bg`}
                        >
                          <p
                            className={`text-xs font-medium mb-2 text-cl-text-tertiary`}
                          >
                            Select {columnId}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {opts.map((opt) => {
                              const selected = currentValues.includes(opt.value);
                              return (
                                <button
                                  key={opt.value}
                                  onClick={() =>
                                    setValues(
                                      selected
                                        ? currentValues.filter(
                                            (v) => v !== opt.value,
                                          )
                                        : [...currentValues, opt.value],
                                    )
                                  }
                                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                                    selected
                                      ? "bg-cl-accent/10 text-cl-text border-cl-border-input-focus"
                                      : "bg-cl-bg-hover text-cl-text-secondary border-cl-border hover:border-cl-border-input-focus"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                          {currentValues.length > 0 && (
                            <button
                              onClick={() => setValues([])}
                              className={`mt-2 text-xs cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary`}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      );
                    }}
                    renderFilterIcon={({ active, className }) => (
                      <svg
                        className={className}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={
                          active ? ("var(--cl-accent)") : "currentColor"
                        }
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    )}
                    classes={{
                      ...s,
                      ...stableColumnClasses,
                      filterContent: `rounded-cl-lg border shadow-2xl bg-cl-bg border-cl-border-input-focus`,
                    }}
                  />
                  {filters.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs text-cl-text-tertiary`}
                      >
                        Filtered by:
                      </span>
                      {filters.map((f) => (
                        <span
                          key={f.id}
                          className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-cl-accent-bg text-cl-accent-hover border border-cl-border-input-focus`}
                        >
                          {f.id}:{" "}
                          {Array.isArray(f.value)
                            ? (f.value as string[]).join(", ")
                            : String(f.value)}
                          <button aria-label={`Remove ${f.id} filter`}
                            onClick={() =>
                              setFilters((prev) =>
                                prev.filter((pf) => pf.id !== f.id),
                              )
                            }
                            className="cursor-pointer hover:opacity-70"
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            >
                              <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                      <button
                        onClick={() => setFilters([])}
                        className={`text-xs cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary`}
                      >
                        Clear all
                      </button>
                    </div>
                  )}
                </div>
              );
            };
            return <ChipFilterDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Chip/tag-style filter selection instead of checkboxes. Cyan theme with
          a search icon as filter trigger. Active filters shown as removable
          chips below the table. Uses{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.filterContent
          </code>{" "}
          for container styling.
        </p>
      </Section>

      <Section title="Server-Side Mode" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="space-y-3">
            <Table
              columns={sortableColumns}
              data={serverData}
              sortable
              sorting={serverSorting}
              onSortingChange={handleServerSortingChange}
              manualSorting
              loading={serverLoading}
              shimmerCount={5}
              getRowId={(row) => row.id}
              classes={s}
            />
            <p
              dir="auto"
              className={`text-sm text-cl-text-secondary rtl:text-right`}
            >
              Sorting:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-hover`}
              >
                {serverSorting.length > 0
                  ? `${serverSorting[0].id} (${serverSorting[0].desc ? "desc" : "asc"})`
                  : "none"}
              </code>
              {serverLoading && <span className="ms-2 italic">Loading...</span>}
            </p>
          </div>
          <p
            dir="auto"
            className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
          >
            With{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              manualSorting={"{true}"}
            </code>
            , the table does not sort data locally. Instead, sorting state
            changes trigger a server request (simulated with 800ms delay).{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              manualFiltering
            </code>{" "}
            does the same for column filters. Table never paginates, so for
            server pages pass one page of rows as{" "}
            <code
              className={`px-1 rounded bg-cl-bg-hover`}
            >
              data
            </code>{" "}
            and drive it with Pagination.
          </p>
        </DemoWrapper>
      </Section>

      <Section title="Server-Side (Real API: dummyjson.com)"
        codeless="it fetches a live third-party API (dummyjson.com), which a pasted snippet should not depend on; Server-Side Mode shows the same props without one" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <ServerApiDemo s={s} />
        </DemoWrapper>
        <div
          dir="auto"
          className={`mt-3 text-sm space-y-2 text-cl-text-secondary rtl:text-right`}
        >
          <p>
            A complete server-side table using the{" "}
            <strong>dummyjson.com</strong> products API. All operations happen
            on the server:
          </p>
          <ul className="list-disc list-inside space-y-1 ms-2 text-xs">
            <li>
              <strong>Server-side pagination</strong>:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                ?limit=10&amp;skip=10
              </code>
              , one page of rows passed as{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                data
              </code>{" "}
              and driven by Pagination
            </li>
            <li>
              <strong>Server-side sorting</strong>:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                ?sortBy=title&amp;order=asc
              </code>{" "}
              with{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                manualSorting
              </code>
            </li>
            <li>
              <strong>Server-side search</strong>:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                /products/search?q=phone
              </code>{" "}
              with debounced input
            </li>
            <li>
              <strong>Server-side category filter</strong>:{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                /products/category/smartphones
              </code>{" "}
              via{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                renderColumnFilter
              </code>{" "}
              with{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                MultiSelectSearchableDropdown
              </code>
            </li>
            <li>
              Categories loaded from{" "}
              <code
                className={`px-1 rounded bg-cl-bg-elevated`}
              >
                /products/category-list
              </code>
            </li>
          </ul>
        </div>
      </Section>

      <Section title="Column Reordering" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const ColumnReorderDemo = () => {
              const [colOrder, setColOrder] = React.useState<string[]>([
                "name",
                "email",
                "role",
                "status",
                "department",
                "joinDate",
              ]);
              const labels: Record<string, string> = {
                name: "Name",
                email: "Email",
                role: "Role",
                status: "Status",
                department: "Department",
                joinDate: "Join Date",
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
                        "joinDate",
                      ])
                    }
                    className={`text-xs cursor-pointer text-cl-accent hover:text-cl-accent`}
                  >
                    Reset order
                  </Button>
                </div>
              );
            };
            return <ColumnReorderDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Reorder columns via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            columnOrder
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            onColumnOrderChange
          </code>
          : the buttons above rewrite the order array, and the table follows it.
        </p>
      </Section>

      <Section title="Row Grouping" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const GroupByDemo = () => {
              const [groupCols, setGroupCols] = React.useState<string[]>([
                "department",
              ]);
              const toggleGroup = (col: string) =>
                setGroupCols((prev) =>
                  prev.includes(col)
                    ? prev.filter((c) => c !== col)
                    : [...prev, col],
                );
              return (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="auto"
                      className={`text-xs text-cl-text-tertiary`}
                    >
                      Group by:
                    </span>
                    {[
                      { id: "department", label: "Department" },
                      { id: "role", label: "Role" },
                      { id: "status", label: "Status" },
                    ].map(({ id, label }) => (
                      <Button
                        key={id}
                        aria-pressed={groupCols.includes(id)}
                        onClick={() => toggleGroup(id)}
                        className={`px-2.5 py-1 rounded-cl-md text-xs cursor-pointer transition-colors ${groupCols.includes(id) ? ("bg-cl-accent/10 text-cl-text") : "bg-cl-bg-hover text-cl-text-secondary hover:bg-cl-bg-hover"}`}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                  <Table
                    columns={columns}
                    data={sampleData}
                    groupBy={groupCols}
                    getRowId={(row) => row.id}
                    classes={{
                      ...s,
                      groupLabel: "bg-cl-bg-hover font-semibold text-cl-text",
                    }}
                  />
                </div>
              );
            };
            return <GroupByDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Group rows by column values via{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            groupBy
          </code>
          . Style grouped headers with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            classes.groupLabel
          </code>
          . Click a group row (or its chevron) to expand it.
        </p>
      </Section>

      <Section title="Mobile Card Layout" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const MobileCardDemo = () => (
              <div className="space-y-3">
                <p
                  dir="auto"
                  className={`text-xs text-cl-text-tertiary rtl:text-right`}
                >
                  Resize below 768px to see cards, or view the forced preview
                  below.
                </p>
                <div
                  className="max-w-[360px] border-cl-border rounded-cl-lg overflow-hidden mx-auto"
                  style={{
                    borderColor: "var(--cl-border)",
                  }}
                >
                  <Table
                    columns={columns}
                    data={sampleData.slice(0, 3)}
                    getRowId={(row) => row.id}
                    responsiveBreakpoint={9999}
                    renderMobileCard={(row) => (
                      <div
                        className={`p-4 border-b last:border-b-0 border-cl-border`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`font-semibold text-sm text-cl-text`}
                          >
                            {row.name}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${row.status === "active" ? ("bg-cl-success/15 text-cl-text") : row.status === "pending" ? ("bg-cl-warning/15 text-cl-text") : "bg-cl-bg-hover text-cl-text-secondary"}`}
                          >
                            {row.status}
                          </span>
                        </div>
                        <div
                          className={`space-y-1 text-xs text-cl-text-secondary`}
                        >
                          <p>{row.email}</p>
                          <p>
                            {row.role} &middot; {row.department}
                          </p>
                        </div>
                      </div>
                    )}
                    classes={{
                      ...s,
                      mobileCard: "bg-cl-bg-panel",
                    }}
                  />
                </div>
              </div>
            );
            return <MobileCardDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Set{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            responsiveBreakpoint
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            renderMobileCard
          </code>{" "}
          to switch to card layout below a viewport width.
        </p>
      </Section>

      <Section title="Select All Mode (Page vs All)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
            const SelectAllDemo = () => {
              const [selectedPage, setSelectedPage] = React.useState<string[]>(
                [],
              );
              const [selectedAll, setSelectedAll] = React.useState<string[]>([]);
              return (
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <p
                      className={`text-xs font-medium text-cl-text-secondary`}
                    >
                      selectAllMode=&quot;page&quot; (default) —{" "}
                      {selectedPage.length} selected
                    </p>
                    <Table
                      columns={columns}
                      data={sampleData}
                      getRowId={(row) => row.id}
                      selectionMode="multiple"
                      selectedRowIds={selectedPage}
                      onSelectedRowIdsChange={setSelectedPage}
                      selectAllMode="page"
                      classes={s}
                      size="sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <p
                      className={`text-xs font-medium text-cl-text-secondary`}
                    >
                      selectAllMode=&quot;all&quot; — {selectedAll.length}{" "}
                      selected
                    </p>
                    <Table
                      columns={columns}
                      data={sampleData}
                      getRowId={(row) => row.id}
                      selectionMode="multiple"
                      selectedRowIds={selectedAll}
                      onSelectedRowIdsChange={setSelectedAll}
                      selectAllMode="all"
                      classes={s}
                      size="sm"
                    />
                  </div>
                </div>
              );
            };
            return <SelectAllDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Control what the header checkbox selects with{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            selectAllMode
          </code>
          . Table never paginates, so both modes select every row the filters
          leave: tick the header checkbox of each table above and each reports
          all 8 selected. They differ only under{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            groupBy
          </code>
          , where &quot;page&quot; also marks the group rows selected and
          &quot;all&quot; selects the data rows alone;{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            onSelectedRowIdsChange
          </code>{" "}
          reports data rows in both.
        </p>
      </Section>

      <Section title="Save View (Presets)" isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          {(() => {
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
                joinDate: true,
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
                              columnVisibility: visState,
                            },
                          },
                        ])
                      }
                      className={`px-3 py-1.5 text-xs rounded-cl-md cursor-pointer transition-colors bg-cl-accent-bg text-cl-accent-hover hover:bg-cl-accent-bg-hover`}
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
                              joinDate: true,
                            },
                          );
                        }}
                        className={`px-2.5 py-1 text-xs rounded-cl-md cursor-pointer bg-cl-bg-hover text-cl-text-secondary hover:bg-cl-bg-hover`}
                      >
                        {sv.name}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span dir="auto" className={`text-xs text-cl-text-tertiary`}>
                      Show columns:
                    </span>
                    {[
                      { id: "email", label: "Email" },
                      { id: "role", label: "Role" },
                      { id: "status", label: "Status" },
                      { id: "department", label: "Department" },
                      { id: "joinDate", label: "Join Date" },
                    ].map(({ id, label }) => (
                      <Button
                        key={id}
                        aria-pressed={visState[id] !== false}
                        onClick={() =>
                          setVisState((prev) => ({
                            ...prev,
                            [id]: prev[id] === false,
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
                    className={`text-xs text-cl-text-tertiary rtl:text-right`}
                  >
                    {savedViews.length === 0
                      ? 'Sort or hide columns, then click "Save current view".'
                      : `${savedViews.length} ${savedViews.length === 1 ? "view" : "views"} saved. Click one to restore it.`}
                  </p>
                </div>
              );
            };
            return <SaveViewDemo />;
          })()}
        </DemoWrapper>
        <p
          dir="auto"
          className={`mt-3 text-sm text-cl-text-secondary rtl:text-right`}
        >
          Keep{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            sorting
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            columnVisibility
          </code>{" "}
          in state through{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            onSortingChange
          </code>{" "}
          and{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            onColumnVisibilityChange
          </code>
          ; a saved view is the pair as a{" "}
          <code
            className={`px-1 rounded bg-cl-bg-elevated`}
          >
            TableView
          </code>{" "}
          object, and restoring one sets both back.
        </p>
      </Section>

      {/* ─── When loading fails ──────────────────────────────────────────── */}
      <Section
        title="When loading fails"
        description="Server-side data the page fetches itself: while it loads, loading shows the shimmer rows; when the fetch rejects, emptyContent carries the error, announced, with a Try again button. Make the next load fail, be slow or return nothing, then reload."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full space-y-4" data-demo-loading={ordersLoading || undefined}>
            <Table
              columns={orderColumns}
              data={orderRows}
              loading={ordersLoading}
              shimmerCount={3}
              getRowId={(row) => row.id}
              emptyContent={
                orders.error ? (
                  <div role="alert" className="space-y-3 py-4 text-center">
                    <p className="text-sm text-cl-text">{orders.error}</p>
                    <Button onClick={reloadOrders} className="border border-cl-border bg-cl-bg-elevated text-cl-text">
                      Try again
                    </Button>
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-cl-text-secondary">No orders yet.</p>
                )
              }
            />
            <div className="flex flex-wrap items-start gap-4">
              <NextLoadControl loader={orders} />
              <Button onClick={reloadOrders} className="border border-cl-border bg-cl-bg-elevated text-cl-text">
                Reload
              </Button>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <ComponentDocs name="Table" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Table is data-in: pass `columns` and `data` from TanStack definitions. Selection, pagination, and pinning are controlled via props; the component does not fetch."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Row ids must be stable for selection and virtualization.",
          "Pinned columns and horizontal scroll interact—test on small screens.",
          "Empty and loading states should be explicit for UX and SR.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `aria-label` (or `aria-labelledby`) naming the table; it defaults to \"Data table\".",
          "Use `getRowId` when rows lack natural keys.",
          "Keep column definitions memoized to avoid unnecessary work.",
        ]}
        donts={[
          "Do not render thousands of rows without virtualization strategy.",
          "Do not put interactive elements in headers without keyboard support.",
          "Do not omit text alternatives for icon-only actions.",
        ]}
      />

      <CopyPasteBlock name="Table" />
    </div>
  );
};

export default TableDemo;
