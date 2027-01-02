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
  const [errorValue, setErrorValue] = useState<string | null>(null);
  return (
    <div className="w-full sm:max-w-64">
      <SearchableDropdown
        label="Fruit"
        options={fruitOptions}
        value={errorValue}
        onValueChange={(v) => setErrorValue(v)}
        required
        error
        errorMessage="This field is required"
        placeholder="Search fruits..."
        classes={{
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        }}
      />
    </div>
  );
}
