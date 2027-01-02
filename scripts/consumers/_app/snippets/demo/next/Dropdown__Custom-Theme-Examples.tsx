"use client";

import { useState } from "react";
import { Dropdown, type DropdownClasses, type DropdownOption } from "@chumlab/ui/dropdown";

const getMinimalTheme = (): DropdownClasses => ({
  trigger: "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start bg-transparent focus:outline-none border border-cl-border-input text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus-visible:border-cl-text",
  content: "rounded shadow-sm overflow-hidden border bg-cl-bg-panel border-cl-border",
  // No check mark in this theme (showSelectedIcon={false}), so the selected
  // row says so itself.
  item: "px-3 py-2.5 text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover data-[selected]:font-semibold",
  icon: "text-cl-text-secondary",
});

const minimalTheme = getMinimalTheme();

const coolTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start border border-cl-border-input-focus rounded-cl-md bg-cl-accent/10 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-accent)_10%,var(--color-cl-bg-elevated))] border border-cl-border-input-focus",
  item:
    "px-3 py-2.5 text-cl-text hover:bg-cl-accent/20 data-[highlighted]:bg-cl-accent/20 data-[selected]:bg-cl-accent/25 data-[selected]:font-medium",
  icon: "text-cl-accent",
  itemIndicator: "text-cl-accent",
} satisfies DropdownClasses;

const warmTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-warning/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-warning",
  // The menu floats over page content, so its background has to be opaque -
  // a translucent tint lets the text underneath bleed through. color-mix keeps
  // the warm wash while compositing it onto the elevated surface.
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-warning)_15%,var(--color-cl-bg-elevated))] border border-cl-warning",
  item:
    "px-3 py-2.5 text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 data-[selected]:bg-cl-warning/30 data-[selected]:font-medium",
  icon: "text-cl-warning",
  itemIndicator: "text-cl-warning",
} satisfies DropdownClasses;

const darkTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white data-[placeholder]:text-white/60 hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  value: "flex-1 truncate",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
  item:
    "px-3 py-2.5 text-white hover:bg-white/[0.08] data-[highlighted]:bg-white/[0.08] data-[selected]:bg-white/[0.12] data-[selected]:font-medium",
  icon: "text-white/60",
  itemIndicator: "text-cl-accent",
  empty: "text-white/60",
} satisfies DropdownClasses;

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
  const [darkThemeValue, setDarkThemeValue] = useState<string | null>(null);
  const [warmThemeValue, setWarmThemeValue] = useState<string | null>(null);
  const [coolThemeValue, setCoolThemeValue] = useState<string | null>(null);
  const [minimalThemeValue, setMinimalThemeValue] = useState<string | null>(
    null,
  );
  return (
    <div className="w-full flex flex-wrap gap-8">
      <div className="w-full sm:max-w-64">
        <Dropdown
          label="Fruit"
          options={fruitOptions}
          value={darkThemeValue}
          onValueChange={(v) => setDarkThemeValue(v)}
          placeholder="Select a fruit..."
          classes={darkTheme}
        />
      </div>
      <div className="w-full sm:max-w-64">
        <Dropdown
          label="Fruit"
          options={fruitOptions}
          value={warmThemeValue}
          onValueChange={(v) => setWarmThemeValue(v)}
          placeholder="Select a fruit..."
          classes={warmTheme}
        />
      </div>
      <div className="w-full sm:max-w-64">
        <Dropdown
          label="Fruit"
          options={fruitOptions}
          value={coolThemeValue}
          onValueChange={(v) => setCoolThemeValue(v)}
          placeholder="Select a fruit..."
          classes={coolTheme}
        />
      </div>
      <div className="w-full sm:max-w-64">
        <Dropdown
          label="Fruit"
          options={fruitOptions}
          value={minimalThemeValue}
          onValueChange={(v) => setMinimalThemeValue(v)}
          placeholder="Select a fruit..."
          showSelectedIcon={false}
          classes={minimalTheme}
        />
      </div>
    </div>
  );
}
