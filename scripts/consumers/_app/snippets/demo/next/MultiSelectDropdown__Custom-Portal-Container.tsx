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
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [portalValue, setPortalValue] = useState<string[]>([]);
  const [portalOpen, setPortalOpen] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div
        ref={setPortalEl}
        className="relative min-h-[60px] rounded-cl-md border-2 border-dashed p-3 border-cl-border-input bg-cl-bg-hover"
      >
        <p dir="auto" className="text-xs text-cl-text-tertiary">
          {
            portalOpen
             ? "Portal target: the open list's element is now a child of this box in the DOM. It is still positioned against the trigger below, so it paints there, not here."
             : "Portal target: open the list below and its element is mounted inside this box in the DOM, while it stays positioned against the trigger."
          }
        </p>
      </div>
      <div className="w-full sm:max-w-72">
        <MultiSelectDropdown
          options={staticOptions}
          value={portalValue}
          onValueChange={setPortalValue}
          open={portalOpen}
          onOpenChange={setPortalOpen}
          placeholder="Select fruits"
          maxVisible={2}
          portalContainer={portalEl}
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[placeholder]:text-cl-text-tertiary data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
            description: "text-xs mb-1 text-cl-text-secondary",
            chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-surface text-cl-text",
            chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent",
          }}
          aria-label="Fruits"
        />
      </div>
    </div>
  );
}
