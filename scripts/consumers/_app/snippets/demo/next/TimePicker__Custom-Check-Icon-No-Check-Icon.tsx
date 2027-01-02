"use client";

import { useState } from "react";
import { TimePicker } from "@chumlab/ui/time-picker";

const StarCheckIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true" width={16} height={16}>
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

export default function TimePickerExample() {
  const [customCheckVal, setCustomCheckVal] = useState<string | null>(null);
  const [noCheckVal, setNoCheckVal] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-8">
      <div>
        <TimePicker
          label="Lunch time"
          value={customCheckVal}
          onValueChange={(v) => setCustomCheckVal(v)}
          selectedIcon={<StarCheckIcon className="w-4 h-4 shrink-0 text-cl-warning" />}
          classes={{
            root: "inline-flex flex-col gap-1 text-cl-text",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary data-[disabled]:opacity-50",
            control: "relative",
            trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent data-[error]:focus-within:ring-cl-error data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[disabled]:cursor-not-allowed",
            input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
            icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
            clearTrigger: "shrink-0 w-6 h-6 p-1 -m-1 rounded-cl-sm cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
            content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border",
            list: "max-h-60 overflow-y-auto",
            item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover",
            itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
            empty: "px-3 py-4 text-sm text-center text-cl-text-tertiary",
            message: "text-sm mt-1 text-cl-error data-[valid]:text-cl-success",
            clockContent: "p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border",
            clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
            clockHours: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
            clockMinutes: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
            clockSeparator: "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
            clockFace: "relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-bg-hover",
            clockHand: "absolute inset-0",
            clockHandLine: "stroke-cl-accent",
            clockHandDot: "w-7 h-7 rounded-full bg-cl-accent",
            clockNumber: "absolute text-sm font-medium cursor-pointer select-none transition-colors text-cl-text-secondary hover:text-cl-text text-xs text-cl-text-tertiary data-[disabled]:cursor-not-allowed data-[selected]:text-cl-on-accent",
            clockCenter: "fill-cl-accent",
            footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
            cancelTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-hover",
            confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 disabled:opacity-50 disabled:cursor-not-allowed",
            row: "flex flex-col gap-1 ms-3",
            periodTrigger: "px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
          }}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${customCheckVal ?? "none"}`}
        </span>
      </div>
      <div>
        <TimePicker
          label="Lunch time"
          value={noCheckVal}
          onValueChange={(v) => setNoCheckVal(v)}
          showSelectedIcon={false}
          classes={{
            root: "inline-flex flex-col gap-1 text-cl-text",
            label: "block text-sm font-medium mb-1 text-cl-text-secondary data-[disabled]:opacity-50",
            control: "relative",
            trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent data-[error]:focus-within:ring-cl-error data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[disabled]:cursor-not-allowed",
            input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
            icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
            clearTrigger: "shrink-0 w-6 h-6 p-1 -m-1 rounded-cl-sm cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
            content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border",
            list: "max-h-60 overflow-y-auto",
            item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover",
            itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
            empty: "px-3 py-4 text-sm text-center text-cl-text-tertiary",
            message: "text-sm mt-1 text-cl-error data-[valid]:text-cl-success",
            clockContent: "p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border",
            clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
            clockHours: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
            clockMinutes: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
            clockSeparator: "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
            clockFace: "relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-bg-hover",
            clockHand: "absolute inset-0",
            clockHandLine: "stroke-cl-accent",
            clockHandDot: "w-7 h-7 rounded-full bg-cl-accent",
            clockNumber: "absolute text-sm font-medium cursor-pointer select-none transition-colors text-cl-text-secondary hover:text-cl-text text-xs text-cl-text-tertiary data-[disabled]:cursor-not-allowed data-[selected]:text-cl-on-accent",
            clockCenter: "fill-cl-accent",
            footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
            cancelTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-hover",
            confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 disabled:opacity-50 disabled:cursor-not-allowed",
            row: "flex flex-col gap-1 ms-3",
            periodTrigger: "px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover",
          }}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${noCheckVal ?? "none"}`}
        </span>
      </div>
    </div>
  );
}
