"use client";

import { useState } from "react";
import { MultiSelectDropdown, type MultiSelectOption } from "@chumlab/ui/multi-select-dropdown";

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

export default function MultiSelectDropdownExample() {
  const [purpleThemeValue, setPurpleThemeValue] = useState<string[]>([]);
  return (
    <div className="w-full sm:max-w-72">
      <MultiSelectDropdown
        aria-label="Fruits"
        options={staticOptions}
        value={purpleThemeValue}
        onValueChange={(values) => setPurpleThemeValue(values)}
        placeholder="Select fruits..."
        maxVisible={2}
        classes={{
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start border rounded-cl-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent min-h-[42px] border-cl-border-input-focus bg-cl-accent/10 text-cl-text hover:border-cl-border-input-focus data-[placeholder]:text-cl-text-tertiary",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-accent)_10%,var(--color-cl-bg-elevated))] border border-cl-border-input-focus",
          label: "block text-sm font-medium mb-1 text-cl-accent",
          description: "text-xs mb-1 text-cl-text-secondary",
          chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent/10 text-cl-text",
          chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent",
          value:
            "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
          item: "flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-accent-hover hover:bg-cl-accent/10",
          icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-accent",
          itemControl: "w-4 h-4 shrink-0 border rounded flex items-center justify-center border-cl-border-input-focus",
          count: "inline-flex items-center px-2 py-0.5 text-xs rounded-cl-md shrink-0 bg-cl-accent/10 text-cl-text",
          message: "text-sm mt-1 text-cl-accent",
        }}
      />
    </div>
  );
}
