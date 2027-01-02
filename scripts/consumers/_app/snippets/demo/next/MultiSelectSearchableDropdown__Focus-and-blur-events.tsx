"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { type MultiSelectOption, MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

const EventLog = ({
  entries,
  empty,
  onClear,
  btnClassName,
}: {
  entries: string[];
  empty: string;
  onClear: () => void;
  btnClassName: string;
}) => (
  <div
    className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
  >
    <div className="min-h-[5lh]">
      {entries.length === 0 ? <p>{empty}</p> : entries.map((entry, i) => <p key={i}>{entry}</p>)}
    </div>
    <Button type="button" className={`${btnClassName} mt-2`} onClick={onClear}>
      Clear log
    </Button>
  </div>
);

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
  const [formValue, setFormValue] = useState<string[]>([]);
  const [formEvents, setFormEvents] = useState<string[]>([]);
  return (
    <div className="w-full sm:max-w-72">
      <MultiSelectSearchableDropdown
        label="Favorite Fruits"
        required
        options={staticOptions}
        value={formValue}
        onValueChange={(values) => setFormValue(values)}
        onFocus={
          () =>
          setFormEvents((prev) => [
            ...prev.slice(-4),
            `focus @ ${new Date().toLocaleTimeString()}`
          ])
        }
        onBlur={
          () =>
          setFormEvents((prev) => [
            ...prev.slice(-4),
            `blur @ ${new Date().toLocaleTimeString()}`
          ])
        }
        placeholder="Select fruits..."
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
      />
      <EventLog
        entries={formEvents}
        empty="No focus or blur yet"
        onClear={() => setFormEvents([])}
        btnClassName="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
      />
    </div>
  );
}
