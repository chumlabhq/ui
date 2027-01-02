"use client";

import { useState } from "react";
import { type MultiSelectOption, MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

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

export default function MultiSelectSearchableDropdownExample() {
  const [variantDefaultValue, setVariantDefaultValue] = useState<string[]>([]);
  const [variantBorderlessValue, setVariantBorderlessValue] = useState<
    string[]
  >([]);
  const [variantBottomValue, setVariantBottomValue] = useState<string[]>([]);
  const [variantGhostValue, setVariantGhostValue] = useState<string[]>([]);
  const [variantPillValue, setVariantPillValue] = useState<string[]>([]);
  return (
    <>
      <div>
        <p
          id="multi-select-searchable-dropdown-style-default"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Default (bordered)
        </p>
        <div className="w-full sm:max-w-72">
          <MultiSelectSearchableDropdown
            options={staticOptions}
            value={variantDefaultValue}
            onValueChange={(values) => setVariantDefaultValue(values)}
            placeholder="Select..."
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
            aria-labelledby="multi-select-searchable-dropdown-style-default"
          />
        </div>
      </div>
      <div>
        <p
          id="multi-select-searchable-dropdown-style-borderless"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Borderless
        </p>
        <div className="w-full sm:max-w-72">
          <MultiSelectSearchableDropdown
            options={staticOptions}
            value={variantBorderlessValue}
            onValueChange={(values) => setVariantBorderlessValue(values)}
            placeholder="Select..."
            maxVisible={2}
            classes={{
              root: "",
              trigger: "flex items-center gap-2 w-full px-3 py-2 text-sm rounded-cl-md border-0 transition-colors cursor-pointer min-h-[42px] bg-cl-bg-hover text-cl-text data-[placeholder]:text-cl-text-tertiary hover:bg-cl-bg-hover",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
              value:
                "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
            }}
            aria-labelledby="multi-select-searchable-dropdown-style-borderless"
          />
        </div>
      </div>
      <div>
        <p
          id="multi-select-searchable-dropdown-style-bottom-border"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Bottom border only
        </p>
        <div className="w-full sm:max-w-72">
          <MultiSelectSearchableDropdown
            options={staticOptions}
            value={variantBottomValue}
            onValueChange={(values) => setVariantBottomValue(values)}
            placeholder="Select..."
            maxVisible={2}
            classes={{
              root: "",
              trigger: "flex items-center gap-2 w-full px-1 py-2 text-sm border-0 border-b-2 rounded-none transition-colors cursor-pointer min-h-[42px] border-cl-border text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-focus focus-within:border-cl-border-input-focus",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
              value:
                "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
            }}
            aria-labelledby="multi-select-searchable-dropdown-style-bottom-border"
          />
        </div>
      </div>
      <div>
        <p
          id="multi-select-searchable-dropdown-style-ghost"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Ghost
        </p>
        <div className="w-full sm:max-w-72">
          <MultiSelectSearchableDropdown
            options={staticOptions}
            value={variantGhostValue}
            onValueChange={(values) => setVariantGhostValue(values)}
            placeholder="Select..."
            maxVisible={2}
            classes={{
              root: "",
              trigger: "flex items-center gap-2 w-full px-3 py-2 text-sm rounded-cl-md border-0 bg-transparent transition-colors cursor-pointer min-h-[42px] text-cl-text-secondary data-[placeholder]:text-cl-text-tertiary hover:bg-cl-bg-hover",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
              value:
                "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
            }}
            aria-labelledby="multi-select-searchable-dropdown-style-ghost"
          />
        </div>
      </div>
      <div>
        <p
          id="multi-select-searchable-dropdown-style-pill"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Pill
        </p>
        <div className="w-full sm:max-w-72">
          <MultiSelectSearchableDropdown
            options={staticOptions}
            value={variantPillValue}
            onValueChange={(values) => setVariantPillValue(values)}
            placeholder="Select..."
            maxVisible={2}
            classes={{
              root: "",
              trigger: "flex items-center gap-2 px-4 py-2 text-sm rounded-full transition-colors cursor-pointer min-h-[42px] border border-cl-border bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover shadow-sm",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
              value:
                "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
            }}
            aria-labelledby="multi-select-searchable-dropdown-style-pill"
          />
        </div>
      </div>
    </>
  );
}
