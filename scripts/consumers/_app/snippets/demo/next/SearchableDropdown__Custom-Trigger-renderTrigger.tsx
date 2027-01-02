"use client";

import { useState } from "react";
import { SearchableDropdown, type SearchableDropdownOption } from "@chumlab/ui/searchable-dropdown";

const FRUIT_EMOJI: Record<string, string> = {
  apple: "🍎",
  banana: "🍌",
  cherry: "🍒",
  date: "🌴",
  elderberry: "🫐",
  fig: "🟣",
  grape: "🍇",
  honeydew: "🍈",
  kiwi: "🥝",
  lemon: "🍋",
};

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
  const [renderTriggerValue, setRenderTriggerValue] = useState<string | null>(
    null,
  );
  return (
    <div className="w-full sm:max-w-72">
      <SearchableDropdown
        aria-label="Fruit"
        options={fruitOptions}
        value={renderTriggerValue}
        onValueChange={(v) => setRenderTriggerValue(v)}
        placeholder="Pick a fruit..."
        classes={{
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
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
              className={`flex items-center gap-3 w-full px-4 py-3 text-start rounded-cl-lg border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent ${isOpen ? ("border-cl-border-input-focus bg-cl-bg-input text-cl-text shadow-lg") : "border-cl-border-input bg-cl-bg-input text-cl-text hover:border-cl-border-input-hover"} cursor-pointer`}
            >
              <span
                aria-hidden="true"
                className={`text-xl ${selectedOption ? "" : "opacity-50"}`}
              >
                {(selectedOption && FRUIT_EMOJI[selectedOption.value]) ?? "🔍"}
              </span>
              <span className="flex-1 truncate font-medium">
                {selectedOption?.label ?? placeholder}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${isOpen ? ("bg-cl-accent/10 text-cl-text") : "bg-cl-bg-hover text-cl-text-secondary"}`}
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
