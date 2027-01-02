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
  const [renderTriggerValue, setRenderTriggerValue] = useState<string | null>(
    null,
  );
  return (
    <div className="w-full sm:max-w-72">
      <Dropdown
        aria-label="Fruit"
        options={fruitOptions}
        value={renderTriggerValue}
        onValueChange={(v) => setRenderTriggerValue(v)}
        placeholder="Pick a fruit..."
        classes={{
          root: "w-full",
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        }}
        renderTrigger={
          (
            { ref, ...triggerProps },
            { isOpen, selectedOption, placeholder },
          ) => (
            <button
              ref={ref as React.RefCallback<HTMLButtonElement>}
              {...triggerProps}
              type="button"
              className={`flex items-center gap-3 w-full px-4 py-3 text-start rounded-cl-lg border-2 transition-all ${
                isOpen
                  ? "border-cl-border-input-focus bg-cl-bg-input text-cl-text shadow-lg shadow-accent/20"
                  : "border-cl-border-input bg-cl-bg-input text-cl-text hover:border-cl-border-input"
              } cursor-pointer`}
            >
              {selectedOption ? (
                <span
                  aria-hidden="true"
                  className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full text-sm font-semibold bg-cl-accent/15 text-cl-text"
                >
                  {selectedOption.label.charAt(0)}
                </span>
              ) : (
                <span aria-hidden="true" className="text-xl opacity-50">
                  🔍
                </span>
              )}
              <span className="flex-1 truncate font-medium">
                {/* <bdi> keeps a Latin label's trailing "..." at its end
                    in a right-to-left page. */}
                <bdi>{selectedOption?.label ?? placeholder}</bdi>
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  isOpen
                    ? "bg-cl-accent/10 text-cl-text"
                    : "bg-cl-bg-hover text-cl-text-secondary"
                }`}
              >
                {isOpen ? "Open" : "Closed"}
              </span>
            </button>
          )
        }
      />
    </div>
  );
}
