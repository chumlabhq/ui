/**
 * Documented defaults S5 cannot observe, each with the measured reason no test
 * can. Keyed like the contract's rows. An entry whose default becomes checked
 * fails as stale.
 */
export const EXCEPTIONS: Record<string, string> = {
  "Table.manualPagination":
    "Has no effect, and is documented so: Table builds no pagination row model (no getPaginationRowModel in Table.tsx) and exposes no page index or page size, so tanstack's manualPagination, the only thing the prop reaches, has nothing to switch off. Every row of `data` renders either way; no public input can make the two values differ. Measured in run I.",
  "Table.filterable":
    "Has no effect, and is documented so: Table's globalFilter falls back to an internal \"\" rather than undefined, so needsFiltering is true for every Table and the filtered row model is always on; the prop's only other use is an option key tanstack does not read. A columnFilters of Ada renders the same rows with filterable false and true (run I, measured), and filter menus come from filterableColumns.",
  "Accordion/AccordionContent.lazyLoad":
    "Has no effect in any combination, and is documented so: Accordion.test.tsx's recorded-behaviour table (the test named for the two props keepMounted replaced) renders all eight keepMounted × lazyLoad pairs, and each pair mounts identically with lazyLoad on and off — before the first open, while open and after closing. The default keepMounted (\"visited\") already waits for the first open; keepMounted={true} mounts before it by design (the always-mounted mode takes precedence). Measured in run I.",
};
