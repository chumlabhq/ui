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
  const [customKeyDownValue, setCustomKeyDownValue] = useState<string[]>([]);
  const [keyDownMessage, setKeyDownMessage] = useState("");
  return (
    <>
      <div className="w-full sm:max-w-72">
        <MultiSelectDropdown
          label="Fruits"
          options={staticOptions}
          value={customKeyDownValue}
          onValueChange={setCustomKeyDownValue}
          placeholder="Try pressing 'x'..."
          maxVisible={2}
          onKeyDown={
            (e) => {
              if (e.key === "x" || e.key === "X") {
                e.preventDefault();
                setKeyDownMessage("You pressed 'x' - custom handler!");
                setTimeout(() => setKeyDownMessage(""), 2000);
              }
            }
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
      {
        keyDownMessage && (
          <p className="w-full text-sm mt-2 text-cl-success">
            {keyDownMessage}
          </p>
        )
      }
    </>
  );
}
