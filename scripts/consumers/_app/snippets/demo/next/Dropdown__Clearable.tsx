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
  const [clearableValue, setClearableValue] = useState<string | null>(null);
  return (
    <div className="w-full sm:max-w-64">
      <Dropdown
        label="Fruit"
        options={fruitOptions}
        value={clearableValue}
        onValueChange={(v) => setClearableValue(v)}
        clearable
        placeholder="Select (clearable)..."
        classes={{
          root: "w-full",
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        }}
      />
      <div
        className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
      >
        {`Selected: ${fruitOptions.find((o) => o.value === clearableValue)?.label ?? "none"}`}
      </div>
    </div>
  );
}
