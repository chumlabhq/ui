"use client";

import { useState } from "react";
import { CountryFlag } from "@chumlab/ui/country-flag";
import { type MultiSelectOption, MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

const countryOption = (code: string, name: string): MultiSelectOption => ({
  value: code.toLowerCase(),
  label: name,
  content: (
    <span className="flex items-center gap-2">
      <CountryFlag code={code} size="md" className="rounded-cl-sm" />
      <span dir="auto">{name}</span>
    </span>
  ),
  selectedContent: (
    <span className="flex items-center gap-1 min-w-0">
      <CountryFlag code={code} size="sm" className="shrink-0 rounded-cl-sm" />
      <span className="truncate" dir="auto">{name}</span>
    </span>
  ),
});

const countryOptions: MultiSelectOption[] = [
  countryOption("US", "United States"),
  countryOption("GB", "United Kingdom"),
  countryOption("CA", "Canada"),
  countryOption("AU", "Australia"),
  countryOption("DE", "Germany"),
  countryOption("FR", "France"),
  countryOption("JP", "Japan"),
  countryOption("IN", "India"),
];

export default function MultiSelectSearchableDropdownExample() {
  const [ariaLabelValue, setAriaLabelValue] = useState<string[]>([]);
  return (
    <div className="w-full sm:max-w-72">
      <MultiSelectSearchableDropdown
        options={countryOptions}
        value={ariaLabelValue}
        onValueChange={(values) => setAriaLabelValue(values)}
        placeholder="Select countries..."
        maxVisible={2}
        classes={{
          root: "",
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
          loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          // Room for a name like "United States" before it truncates; the chip's
          // title shows the rest.
          chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
          chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
        }}
        aria-label="Countries"
      />
    </div>
  );
}
