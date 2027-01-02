"use client";

import { useState } from "react";
import { SearchableDropdown, type SearchableDropdownClasses, type SearchableDropdownOption } from "@chumlab/ui/searchable-dropdown";

const warmTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2 text-start border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-warning/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-warning",
  // The menu floats over page content, so its background has to be opaque -
  // a translucent tint lets the text underneath bleed through. color-mix keeps
  // the warm wash while compositing it onto the elevated surface.
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-warning)_15%,var(--color-cl-bg-elevated))] border border-cl-warning",
  searchControl: "border-b border-cl-warning bg-transparent focus-within:shadow-[inset_0_-2px_0_0_var(--color-cl-warning)]",
  searchInput: "text-cl-text placeholder:text-cl-text-secondary",
  searchIcon: "w-4 h-4 shrink-0 text-cl-warning",
  item:
    "text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 data-[selected]:bg-cl-warning/30 data-[selected]:font-medium",
  icon: "text-cl-warning",
  itemIndicator: "text-cl-warning",
  empty: "text-cl-text-secondary",
} satisfies SearchableDropdownClasses;

const darkTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white data-[placeholder]:text-white/60 hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  value: "flex-1 truncate",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
  searchControl: "border-b border-[#2a2f3a] bg-[#0a0d12]",
  searchInput: "text-white placeholder:text-white/50",
  searchIcon: "w-4 h-4 shrink-0 text-white/60",
  item:
    "text-white hover:bg-white/[0.08] data-[highlighted]:bg-white/[0.08] data-[selected]:bg-white/[0.12] data-[selected]:font-medium",
  icon: "text-white/60",
  itemIndicator: "text-cl-accent",
  empty: "text-white/60",
} satisfies SearchableDropdownClasses;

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
  const [darkThemeValue, setDarkThemeValue] = useState<string | null>(null);
  const [warmThemeValue, setWarmThemeValue] = useState<string | null>(null);
  return (
    <div className="w-full flex flex-wrap gap-8">
      <div className="w-full sm:w-64">
        <SearchableDropdown
          aria-label="Fruit"
          options={fruitOptions}
          value={darkThemeValue}
          onValueChange={(v) => setDarkThemeValue(v)}
          placeholder="Search fruits..."
          classes={darkTheme}
        />
      </div>
      <div className="w-full sm:w-64">
        <SearchableDropdown
          aria-label="Fruit"
          options={fruitOptions}
          value={warmThemeValue}
          onValueChange={(v) => setWarmThemeValue(v)}
          placeholder="Search fruits..."
          classes={warmTheme}
        />
      </div>
    </div>
  );
}
