"use client";

import { useState } from "react";
import { Dropdown, type DropdownOption } from "@chumlab/ui/dropdown";

const fruitOptions: DropdownOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
];

export default function DropdownExample() {
  const [errorValue, setErrorValue] = useState<string | null>(null);
  return (
    <div className="w-full sm:max-w-64">
      <Dropdown
        label="Fruit"
        options={fruitOptions}
        value={errorValue}
        onValueChange={(v) => setErrorValue(v)}
        required
        error
        errorMessage="This field is required"
        placeholder="Select a fruit..."
        classes={{
          root: "w-full",
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        }}
      />
    </div>
  );
}
