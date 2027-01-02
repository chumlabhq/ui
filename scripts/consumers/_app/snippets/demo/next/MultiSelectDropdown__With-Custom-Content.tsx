"use client";

import { useState } from "react";
import { CountryFlag } from "@chumlab/ui/country-flag";
import { MultiSelectDropdown, type MultiSelectOption } from "@chumlab/ui/multi-select-dropdown";

const countryOptions: MultiSelectOption[] = [
  {
    value: "us",
    label: "United States",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="US" size="md" className="rounded-cl-sm" />
        United States
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="US" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">United States</span>
      </span>
    ),
  },
  {
    value: "gb",
    label: "United Kingdom",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="GB" size="md" className="rounded-cl-sm" />
        United Kingdom
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="GB" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">United Kingdom</span>
      </span>
    ),
  },
  {
    value: "ca",
    label: "Canada",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="CA" size="md" className="rounded-cl-sm" />
        Canada
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="CA" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Canada</span>
      </span>
    ),
  },
  {
    value: "au",
    label: "Australia",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="AU" size="md" className="rounded-cl-sm" />
        Australia
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="AU" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Australia</span>
      </span>
    ),
  },
  {
    value: "de",
    label: "Germany",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="DE" size="md" className="rounded-cl-sm" />
        Germany
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="DE" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Germany</span>
      </span>
    ),
  },
  {
    value: "fr",
    label: "France",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="FR" size="md" className="rounded-cl-sm" />
        France
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="FR" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">France</span>
      </span>
    ),
  },
  {
    value: "jp",
    label: "Japan",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="JP" size="md" className="rounded-cl-sm" />
        Japan
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="JP" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Japan</span>
      </span>
    ),
  },
  {
    value: "in",
    label: "India",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="IN" size="md" className="rounded-cl-sm" />
        India
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="IN" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">India</span>
      </span>
    ),
  },
];

export default function MultiSelectDropdownExample() {
  const [countryValue, setCountryValue] = useState<string[]>([]);
  return (
    <div className="w-full sm:max-w-96">
      <MultiSelectDropdown
        label="Countries"
        options={countryOptions}
        value={countryValue}
        onValueChange={(values) => setCountryValue(values)}
        placeholder="Select countries..."
        maxVisible={2}
        classes={{
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[placeholder]:text-cl-text-tertiary data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
          description: "text-xs mb-1 text-cl-text-secondary",
          chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-surface text-cl-text max-w-full sm:max-w-40",
          chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent",
        }}
      />
    </div>
  );
}
