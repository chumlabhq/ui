"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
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
  const [zIndexPage, setZIndexPage] = useState(1);
  const [zIndexRowsPerPage, setZIndexRowsPerPage] = useState(10);
  const [zIndexValue, setZIndexValue] = useState<number | undefined>(100);
  const [zIndexHost, setZIndexHost] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setZIndexHost} className="isolate flex flex-col gap-4">
        <div
          className="relative z-[60] flex h-14 items-center rounded-cl-md px-4 text-sm font-medium shadow-md bg-cl-bg-panel border border-cl-border text-cl-text-secondary"
        >
          Sticky bar, z-index 60
        </div>
        <Pagination
          value={zIndexPage}
          totalPages={10}
          onValueChange={setZIndexPage}
          showRowsPerPage
          rowsPerPage={zIndexRowsPerPage}
          onRowsPerPageChange={
            (rows) => {
              setZIndexRowsPerPage(rows);
              setZIndexPage(1);
            }
          }
          dropdownZIndex={zIndexValue}
          portalContainer={zIndexHost}
          classes={{
            ...PAGINATION_CLASSES,
            root: "flex flex-wrap items-center justify-between gap-4",
          }}
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dropdown layer">
        {
          [undefined, 100].map((z) => (
            <Button
              key={z ?? "default"}
              size="md"
              aria-pressed={zIndexValue === z}
              onClick={() => setZIndexValue(z)}
              className={
                `rounded-cl-md border ${
                  zIndexValue === z
                    ? "bg-cl-accent text-cl-on-accent border-cl-border-input-focus"
                    : "border-cl-border text-cl-text hover:bg-cl-bg-hover"
                }`
              }
            >
              {z === undefined ? "Default (50)" : `dropdownZIndex={${z}}`}
            </Button>
          ))
        }
      </div>
    </>
  );
}
