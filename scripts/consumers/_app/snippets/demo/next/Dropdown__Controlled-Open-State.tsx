"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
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
  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlledValue, setControlledValue] = useState<string | null>(null);
  return (
    <div className="w-full flex flex-col sm:flex-row sm:items-end gap-4">
      <div className="w-full sm:max-w-64">
        <Dropdown
          label="Fruit"
          options={fruitOptions}
          value={controlledValue}
          onValueChange={(v) => setControlledValue(v)}
          open={controlledOpen}
          onOpenChange={setControlledOpen}
          placeholder="Controlled dropdown..."
          classes={{
            root: "w-full",
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          }}
        />
      </div>
      <div className="flex items-center gap-2 sm:min-h-[2.875rem]">
        <Button
          size="sm"
          className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setControlledOpen(!controlledOpen)}
        >
          {controlledOpen ? "Close" : "Open"}
        </Button>
        {
          controlledValue && (
            <Button
              size="sm"
              className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              onClick={() => setControlledValue(null)}
            >
              Clear
            </Button>
          )
        }
      </div>
    </div>
  );
}
