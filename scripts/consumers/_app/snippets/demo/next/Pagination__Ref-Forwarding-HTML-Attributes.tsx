"use client";

import { useRef, useState } from "react";
import { Pagination, type PaginationClasses } from "@chumlab/ui/pagination";

const PAGINATION_CLASSES = {
  root: "flex flex-wrap items-center gap-2",
  navTrigger: "p-1.5 sm:p-2 rounded-cl-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border border-cl-border hover:bg-cl-bg-hover text-cl-text-secondary",
  ellipsis: "px-2 select-none text-cl-text-tertiary",
  rowsPerPage: {
    trigger: "flex items-center gap-2 px-3 py-1.5 rounded-cl-md transition-colors cursor-pointer border border-cl-border bg-cl-bg-panel hover:bg-cl-bg-hover text-cl-text",
    content: "rounded-cl-md shadow-lg py-1 min-w-[64px] bg-cl-bg-panel border border-cl-border",
    icon: "w-4 h-4 transition-transform text-cl-text-secondary",
    positioner: "",
    item: "px-4 py-1.5 w-full text-start cursor-pointer transition-colors hover:bg-cl-bg-hover data-[selected]:bg-cl-accent-bg data-[selected]:text-cl-accent-hover data-[highlighted]:bg-cl-bg-hover text-cl-text",
  },
  label: "text-sm text-cl-text-secondary",
  pageInfo: "flex items-center",
} satisfies PaginationClasses;

export default function PaginationExample() {
  const paginationRef = useRef<HTMLElement>(null);
  const [refPage, setRefPage] = useState(1);
  return (
    <Pagination
      ref={paginationRef}
      id="ref-demo-pagination"
      data-section="footer"
      tabIndex={-1}
      value={refPage}
      totalPages={5}
      onValueChange={setRefPage}
      className="px-1.5 py-3 sm:p-3 rounded-cl-md transition-all focus:bg-cl-accent-surface"
      classes={PAGINATION_CLASSES}
    />
  );
}
