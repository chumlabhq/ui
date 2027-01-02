"use client";

import { MultiSelectDropdown } from "@chumlab/ui/multi-select-dropdown";

export default function MultiSelectDropdownExample() {
  return (
    <div className="flex flex-wrap gap-8">
      <div className="w-full sm:max-w-72">
        <p id="multi-select-dropdown-empty-default">Default emptyContent</p>
        <MultiSelectDropdown
          aria-labelledby="multi-select-dropdown-empty-default"
          options={[]}
          value={[]}
          onValueChange={() => {}}
          placeholder="No options..."
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[placeholder]:text-cl-text-tertiary data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
            description: "text-xs mb-1 text-cl-text-secondary",
            chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-surface text-cl-text",
            chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent",
          }}
        />
      </div>
      <div className="w-full sm:max-w-72">
        <p id="multi-select-dropdown-empty-custom">Custom emptyContent</p>
        <MultiSelectDropdown
          aria-labelledby="multi-select-dropdown-empty-custom"
          options={[]}
          value={[]}
          onValueChange={() => {}}
          placeholder="Select an item"
          emptyContent={
            <span className="flex flex-col items-center gap-1 py-2">
              <span className="text-lg text-cl-text-tertiary">📭</span>
              <span className="text-sm text-cl-text-secondary">Nothing here yet</span>
            </span>
          }
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[placeholder]:text-cl-text-tertiary data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
            description: "text-xs mb-1 text-cl-text-secondary",
            chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-surface text-cl-text",
            chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent",
          }}
        />
      </div>
    </div>
  );
}
