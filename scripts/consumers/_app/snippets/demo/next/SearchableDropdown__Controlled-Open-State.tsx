"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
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
  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlledValue, setControlledValue] = useState<string | null>(null);
  return (
    <div className="w-full flex flex-wrap items-end gap-4">
      <div className="w-full sm:w-64">
        <SearchableDropdown
          label="Fruit"
          options={fruitOptions}
          value={controlledValue}
          onValueChange={(v) => setControlledValue(v)}
          open={controlledOpen}
          onOpenChange={setControlledOpen}
          placeholder="Controlled dropdown..."
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          }}
        />
      </div>
      <Button
        size="sm"
        className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => setControlledOpen(!controlledOpen)}
      >
        {controlledOpen ? "Close" : "Open"}
      </Button>
      {
        controlledValue && (
          <Button
            size="sm"
            className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11"
            onClick={() => setControlledValue(null)}
          >
            Clear
          </Button>
        )
      }
    </div>
  );
}
