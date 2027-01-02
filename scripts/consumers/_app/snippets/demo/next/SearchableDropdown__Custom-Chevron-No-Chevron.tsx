"use client";

import { useState } from "react";
import { SearchableDropdown, type SearchableDropdownOption } from "@chumlab/ui/searchable-dropdown";

const CustomChevronIcon = ({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className={className}
    style={style}
    aria-hidden="true"
    width={16}
    height={16}
  >
    {/* A solid caret, pointing one way so the component's turn while open
        still reads as open and closed. */}
    <path d="M5.5 7.5h9a.5.5 0 01.38.82l-4.5 5.25a.5.5 0 01-.76 0l-4.5-5.25a.5.5 0 01.38-.82z" />
  </svg>
);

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
  const [noChevronValue, setNoChevronValue] = useState<string | null>(null);
  const [customChevronValue, setCustomChevronValue] = useState<string | null>(
    null,
  );
  return (
    <div className="w-full flex flex-wrap gap-8">
      <div className="w-full sm:w-64">
        <SearchableDropdown
          label="Fruit"
          options={fruitOptions}
          value={customChevronValue}
          onValueChange={(v) => setCustomChevronValue(v)}
          placeholder="Search fruits..."
          chevronIcon={<CustomChevronIcon className="w-4 h-4" />}
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          }}
        />
      </div>
      <div className="w-full sm:w-64">
        <SearchableDropdown
          label="Fruit"
          options={fruitOptions}
          value={noChevronValue}
          onValueChange={(v) => setNoChevronValue(v)}
          showChevron={false}
          placeholder="Search fruits..."
          classes={{
            trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
            content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
            searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          }}
        />
      </div>
    </div>
  );
}
