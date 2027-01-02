"use client";

import { useState } from "react";
import { type MultiSelectOption, MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

const staticOptions: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
];

export default function MultiSelectSearchableDropdownExample() {
  const [scrollLockValue, setScrollLockValue] = useState<string[]>([]);
  const [scrollUnlockedValue, setScrollUnlockedValue] = useState<string[]>([]);
  return (
    <>
      <div className="w-full sm:max-w-72">
        <p
          id="multi-select-searchable-dropdown-scroll-default"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Default: the page scrolls
        </p>
        <MultiSelectSearchableDropdown
          options={staticOptions}
          value={scrollUnlockedValue}
          onValueChange={(values) => setScrollUnlockedValue(values)}
          placeholder="Select fruits"
          maxVisible={2}
          classes={{
            root: "",
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
            // Room for a name like "United States" before it truncates; the chip's
            // title shows the rest.
            chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
            chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
          }}
          aria-labelledby="multi-select-searchable-dropdown-scroll-default"
        />
      </div>
      <div className="w-full sm:max-w-72">
        <p
          id="multi-select-searchable-dropdown-scroll-locked"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          lockScroll: the page stays put
        </p>
        <MultiSelectSearchableDropdown
          options={staticOptions}
          value={scrollLockValue}
          onValueChange={(values) => setScrollLockValue(values)}
          placeholder="Select fruits"
          lockScroll
          maxVisible={2}
          classes={{
            root: "",
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
            // Room for a name like "United States" before it truncates; the chip's
            // title shows the rest.
            chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
            chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
          }}
          aria-labelledby="multi-select-searchable-dropdown-scroll-locked"
        />
      </div>
    </>
  );
}
