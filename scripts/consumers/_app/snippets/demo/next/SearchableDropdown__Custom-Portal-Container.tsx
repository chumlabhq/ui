"use client";

import { useState } from "react";
import { SearchableDropdown, type SearchableDropdownOption } from "@chumlab/ui/searchable-dropdown";

const fruitOptions: SearchableDropdownOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
  { value: "kiwi", label: "Kiwi" },
  { value: "lemon", label: "Lemon" },
];

export default function SearchableDropdownExample() {
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <div
        ref={setPortalEl}
        className="relative min-h-[60px] rounded-cl-md border-2 border-dashed p-3 border-cl-border-input bg-cl-bg-hover has-[[data-dropdown-id]]:border-cl-accent"
      >
        <p className="text-xs text-cl-text-tertiary">
          Portal target container. The open panel is mounted in here in the DOM (this border turns accent while it is), but it is still drawn next to its trigger: it is positioned against the viewport, not inside this box.
        </p>
      </div>
      <div className="w-full sm:max-w-64">
        <SearchableDropdown
          options={fruitOptions}
          placeholder="Select a fruit"
          portalContainer={portalEl}
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          }}
          aria-label="Fruit"
        />
      </div>
    </div>
  );
}
