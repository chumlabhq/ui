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
  const [darkThemeValue, setDarkThemeValue] = useState<string[]>([]);
  return (
    <div className="w-full sm:max-w-72">
      <MultiSelectSearchableDropdown
        options={staticOptions}
        value={darkThemeValue}
        onValueChange={(values) => setDarkThemeValue(values)}
        placeholder="Select fruits..."
        maxVisible={2}
        classes={{
          root: "",
          trigger:
            "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white data-[placeholder]:text-white/60 hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent min-h-[42px]",
          content:
            "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
          searchIcon: "w-4 h-4 shrink-0 text-white/60",
          loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-white/[0.10] text-white rounded-cl-md shrink-0 max-w-[100px]",
          chipRemoveTrigger:
            "w-3 h-3 shrink-0 cursor-pointer text-white/70 hover:text-white",
          searchControl:
            "flex items-center gap-2 px-3 py-2 border-b border-[#2a2f3a] bg-[#0a0d12]",
          searchInput: "text-white placeholder:text-white/50",
          item:
            "flex items-center gap-2 px-3 py-2 cursor-pointer text-white data-[highlighted]:bg-white/[0.08] transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
          icon:
            "w-4 h-4 shrink-0 transition-transform duration-200 text-white/60",
          itemControl:
            "w-4 h-4 shrink-0 border border-white/40 rounded flex items-center justify-center",
          count:
            "inline-flex items-center px-2 py-0.5 text-xs bg-white/[0.10] text-white/80 rounded-cl-md shrink-0",
          empty: "px-3 py-4 text-sm text-white/60 text-center",
        }}
        aria-label="Fruits"
      />
    </div>
  );
}
