"use client";

import { useState } from "react";
import { TimePicker, type TimePickerClasses } from "@chumlab/ui/time-picker";

const getMinimalTheme = (): TimePickerClasses => ({
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border-b bg-transparent cursor-text border border-cl-border-input text-cl-text hover:border-cl-border-input-hover focus-within:border-cl-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
  content: "rounded shadow-sm overflow-hidden border bg-cl-bg-panel border-cl-border",
  list: "max-h-60 overflow-y-auto",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm transition-colors text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-text-secondary",
  empty: "px-3 py-4 text-sm text-center text-cl-text-tertiary",
});

const coolTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-border-input-focus rounded-cl-md bg-cl-accent/10 text-cl-text focus-within:ring-2 focus-within:ring-cl-accent cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-secondary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-accent",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border-input-focus",
  list: "max-h-60 overflow-y-auto bg-cl-accent/10",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-accent/20 data-[highlighted]:bg-cl-accent/20 transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  empty: "px-3 py-4 text-sm text-cl-text-secondary text-center bg-cl-accent/10",
};

const warmTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text focus-within:ring-2 focus-within:ring-cl-warning cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-secondary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-warning",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-warning",
  list: "max-h-60 overflow-y-auto bg-cl-warning/15",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-warning",
  empty: "px-3 py-4 text-sm text-cl-text-secondary text-center bg-cl-warning/15",
};

const elevatedTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  label: "block text-sm font-medium mb-1 text-cl-text-secondary",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-border-input rounded-cl-md bg-cl-bg-elevated hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-elevated border-cl-border",
  list: "max-h-60 overflow-y-auto",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  empty: "px-3 py-4 text-sm text-cl-text-tertiary text-center",
};

export default function TimePickerExample() {
  const [elevatedThemeVal, setElevatedThemeVal] = useState<string | null>(null);
  const [warmThemeVal, setWarmThemeVal] = useState<string | null>(null);
  const [coolThemeVal, setCoolThemeVal] = useState<string | null>(null);
  const [minimalThemeVal, setMinimalThemeVal] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-6">
      <div>
        <p id="time-picker-theme-elevated">Elevated</p>
        <TimePicker
          aria-labelledby="time-picker-theme-elevated"
          value={elevatedThemeVal}
          onValueChange={(v) => setElevatedThemeVal(v)}
          placeholder="Select time..."
          classes={elevatedTheme}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${elevatedThemeVal ?? "none"}`}
        </span>
      </div>
      <div>
        <p id="time-picker-theme-warm">Warm</p>
        <TimePicker
          aria-labelledby="time-picker-theme-warm"
          value={warmThemeVal}
          onValueChange={(v) => setWarmThemeVal(v)}
          placeholder="Select time..."
          classes={warmTheme}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${warmThemeVal ?? "none"}`}
        </span>
      </div>
      <div>
        <p id="time-picker-theme-cool">Cool</p>
        <TimePicker
          aria-labelledby="time-picker-theme-cool"
          value={coolThemeVal}
          onValueChange={(v) => setCoolThemeVal(v)}
          placeholder="Select time..."
          classes={coolTheme}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${coolThemeVal ?? "none"}`}
        </span>
      </div>
      <div>
        <p id="time-picker-theme-minimal">Minimal</p>
        <TimePicker
          aria-labelledby="time-picker-theme-minimal"
          value={minimalThemeVal}
          onValueChange={(v) => setMinimalThemeVal(v)}
          placeholder="Select time..."
          showSelectedIcon={false}
          classes={getMinimalTheme()}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${minimalThemeVal ?? "none"}`}
        </span>
      </div>
    </div>
  );
}
