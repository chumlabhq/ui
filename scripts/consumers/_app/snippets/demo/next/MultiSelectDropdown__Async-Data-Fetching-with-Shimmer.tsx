"use client";

import { useCallback, useState } from "react";
import { CountryFlag } from "@chumlab/ui/country-flag";
import { MultiSelectDropdown, type MultiSelectOption } from "@chumlab/ui/multi-select-dropdown";

const LATENCY_MS = 400;

const withLatency = (value: Country[]): Promise<Country[]> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

const fetchCountries = (): Promise<Country[]> => withLatency(COUNTRIES);

interface Country {
  name: string;
  /** ISO 3166-1 alpha-2, which CountryFlag takes. */
  code: string;
  capital: string;
  region: string;
}

const COUNTRIES: Country[] = [
  { name: "Egypt", code: "EG", capital: "Cairo", region: "Africa" },
  { name: "Ghana", code: "GH", capital: "Accra", region: "Africa" },
  { name: "Kenya", code: "KE", capital: "Nairobi", region: "Africa" },
  { name: "Morocco", code: "MA", capital: "Rabat", region: "Africa" },
  { name: "Nigeria", code: "NG", capital: "Abuja", region: "Africa" },
  { name: "South Africa", code: "ZA", capital: "Pretoria", region: "Africa" },
  { name: "Argentina", code: "AR", capital: "Buenos Aires", region: "Americas" },
  { name: "Brazil", code: "BR", capital: "Brasília", region: "Americas" },
  { name: "Canada", code: "CA", capital: "Ottawa", region: "Americas" },
  { name: "Chile", code: "CL", capital: "Santiago", region: "Americas" },
  { name: "Colombia", code: "CO", capital: "Bogotá", region: "Americas" },
  { name: "Mexico", code: "MX", capital: "Mexico City", region: "Americas" },
  { name: "United States", code: "US", capital: "Washington, D.C.", region: "Americas" },
  { name: "China", code: "CN", capital: "Beijing", region: "Asia" },
  { name: "India", code: "IN", capital: "New Delhi", region: "Asia" },
  { name: "Indonesia", code: "ID", capital: "Jakarta", region: "Asia" },
  { name: "Japan", code: "JP", capital: "Tokyo", region: "Asia" },
  { name: "Singapore", code: "SG", capital: "Singapore", region: "Asia" },
  { name: "South Korea", code: "KR", capital: "Seoul", region: "Asia" },
  { name: "Vietnam", code: "VN", capital: "Hanoi", region: "Asia" },
  { name: "France", code: "FR", capital: "Paris", region: "Europe" },
  { name: "Germany", code: "DE", capital: "Berlin", region: "Europe" },
  { name: "Ireland", code: "IE", capital: "Dublin", region: "Europe" },
  { name: "Italy", code: "IT", capital: "Rome", region: "Europe" },
  { name: "Netherlands", code: "NL", capital: "Amsterdam", region: "Europe" },
  { name: "Spain", code: "ES", capital: "Madrid", region: "Europe" },
  { name: "Sweden", code: "SE", capital: "Stockholm", region: "Europe" },
  { name: "United Kingdom", code: "GB", capital: "London", region: "Europe" },
  { name: "Australia", code: "AU", capital: "Canberra", region: "Oceania" },
  { name: "Fiji", code: "FJ", capital: "Suva", region: "Oceania" },
  { name: "New Zealand", code: "NZ", capital: "Wellington", region: "Oceania" },
  { name: "Papua New Guinea", code: "PG", capital: "Port Moresby", region: "Oceania" },
];

export default function MultiSelectDropdownExample() {
  const [asyncValue, setAsyncValue] = useState<string[]>([]);
  const mapCountryToOption = useCallback(
    (country: Country): MultiSelectOption => ({
      value: country.code,
      label: country.name,
      content: (
        <div className="flex items-center gap-2">
          <CountryFlag
            code={country.code}
            size="md"
            alt={`${country.name} flag`}
            className="rounded-cl-sm"
          />
          <div className="flex flex-col">
            <span className="text-sm">{country.name}</span>
            <span
              className={"text-xs text-cl-text-secondary"}
            >
              {country.capital || country.region}
            </span>
          </div>
        </div>
      ),
      // The flag and the two-letter code: "United States" and "United
      // Kingdom" both cut to "United …" in a chip. The remove button is still
      // named from `label` ("Remove United States").
      selectedContent: (
        <span className="flex items-center gap-1">
          <CountryFlag code={country.code} size="sm" alt="" className="shrink-0 rounded-cl-sm" />
          <span dir="ltr">{country.code}</span>
        </span>
      ),
    }),
    [],
  );
  const handleLoadOptions = useCallback(async (): Promise<
    MultiSelectOption[]
  > => {
    const data = await fetchCountries();
    const codes = ["US", "GB", "DE", "FR", "JP", "CA", "AU", "IN", "BR", "IT"];
    return codes
      .map((code) => data.find((r) => r.code === code))
      .filter((r): r is Country => r !== undefined)
      .map(mapCountryToOption);
  }, [mapCountryToOption]);
  return (
    <div className="w-full sm:max-w-80">
      <MultiSelectDropdown
        label="Countries"
        value={asyncValue}
        onValueChange={(values) => setAsyncValue(values)}
        placeholder="Select countries..."
        loadOptions={handleLoadOptions}
        loadOnOpen
        shimmerCount={5}
        maxVisible={2}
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
  );
}
