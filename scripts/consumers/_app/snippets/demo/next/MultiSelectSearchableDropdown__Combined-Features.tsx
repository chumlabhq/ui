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
  const [combinedFocusCount, setCombinedFocusCount] = useState(0);
  const [combinedBlurCount, setCombinedBlurCount] = useState(0);
  const [combinedTouched, setCombinedTouched] = useState(false);
  const [combinedKey, setCombinedKey] = useState("not fired yet");
  const [combinedValue, setCombinedValue] = useState<string[]>([]);
  return (
    <>
      <div className="w-full sm:max-w-80">
        <div className="min-h-[5.75rem]">
          <MultiSelectSearchableDropdown
            label="Select Countries"
            required
            options={countryOptions}
            value={combinedValue}
            onValueChange={(values) => setCombinedValue(values)}
            error={combinedTouched && combinedValue.length === 0}
            errorMessage={
              combinedTouched && combinedValue.length === 0
                ? "Please select at least one country"
                : undefined
            }
            placeholder="Pick countries..."
            maxVisible={2}
            fullWidth
            keepMounted
            dropdownOffset={8}
            dropdownZIndex={100}
            searchPlaceholder="Filter countries..."
            onFocus={() => setCombinedFocusCount((n) => n + 1)}
            onBlur={
              () => {
                setCombinedBlurCount((n) => n + 1);
                setCombinedTouched(true);
              }
            }
            onKeyDown={(e) => setCombinedKey(JSON.stringify(e.key))}
            classes={{
              root: "",
              trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start border rounded-cl-md transition-colors min-h-[42px] border-cl-border-input-focus bg-cl-accent/10 text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-focus focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-accent)_10%,var(--color-cl-bg-elevated))] border border-cl-border-input-focus",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent/10 text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
              value:
                "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
            }}
          />
        </div>
        <div
          className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
        >
          <div>
            onFocus: {combinedFocusCount ? `fired ${combinedFocusCount}×` : "not fired yet"}
          </div>
          <div>
            onBlur: {combinedBlurCount ? `fired ${combinedBlurCount}×` : "not fired yet"}
          </div>
          <div>onKeyDown: {combinedKey}</div>
        </div>
      </div>
      {
        combinedValue.length > 0 && (
          <p className="w-full text-sm mt-2 text-cl-accent">
            Selected: {combinedValue.join(", ")}
          </p>
        )
      }
    </>
  );
}
