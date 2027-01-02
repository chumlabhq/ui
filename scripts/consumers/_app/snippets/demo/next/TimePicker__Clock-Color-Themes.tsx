"use client";

import { useState } from "react";
import { TimePicker, type TimePickerClasses } from "@chumlab/ui/time-picker";

const getAmberClockTheme = (): TimePickerClasses => ({
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-warning focus-within:border-transparent",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-warning",
  clockContent: "p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border",
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text",
  clockMinutes: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text",
  clockSeparator: "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
  clockFace: "relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-warning/15",
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-warning",
  clockHandDot: "w-7 h-7 rounded-full bg-cl-warning",
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-on-warning",
  clockCenter: "fill-cl-warning",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated",
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-warning text-cl-on-warning hover:bg-cl-warning/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: "px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text",
});

const getRoseClockTheme = (): TimePickerClasses => ({
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-error focus-within:border-transparent",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-error",
  clockContent: "p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border",
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text",
  clockMinutes: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text",
  clockSeparator: "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
  clockFace: "relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-error-bg",
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-error",
  clockHandDot: "w-7 h-7 rounded-full bg-cl-error",
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-on-error",
  clockCenter: "fill-cl-error",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated",
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-error text-cl-on-error hover:bg-cl-error/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: "px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text",
});

const getEmeraldClockTheme = (): TimePickerClasses => ({
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-success focus-within:border-transparent",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-success",
  clockContent: "p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border",
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text",
  clockMinutes: "px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text",
  clockSeparator: "text-xl sm:text-2xl font-semibold text-cl-text-tertiary",
  clockFace: "relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-success-bg",
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-success",
  clockHandDot: "w-7 h-7 rounded-full bg-cl-success",
  // There is no on-success token: the panel colour is the one that reads on the
  // fill, white on the light theme's deep green, near-black on the dark theme's bright one.
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-bg-panel",
  clockCenter: "fill-cl-success",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated",
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-success text-cl-bg-panel hover:bg-cl-success/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: "px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text",
});

export default function TimePickerExample() {
  const [clockEmerald, setClockEmerald] = useState<string | null>(null);
  const [clockRose, setClockRose] = useState<string | null>(null);
  const [clockAmber, setClockAmber] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-6">
      <div>
        <p id="time-picker-clock-emerald">Emerald</p>
        <TimePicker
          aria-labelledby="time-picker-clock-emerald"
          value={clockEmerald}
          onValueChange={(v) => setClockEmerald(v)}
          mode="clock"
          format="12h"
          classes={getEmeraldClockTheme()}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${clockEmerald ?? "none"}`}
        </span>
      </div>
      <div>
        <p id="time-picker-clock-rose">Rose</p>
        <TimePicker
          aria-labelledby="time-picker-clock-rose"
          value={clockRose}
          onValueChange={(v) => setClockRose(v)}
          mode="clock"
          format="12h"
          classes={getRoseClockTheme()}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${clockRose ?? "none"}`}
        </span>
      </div>
      <div>
        <p id="time-picker-clock-amber">Amber</p>
        <TimePicker
          aria-labelledby="time-picker-clock-amber"
          value={clockAmber}
          onValueChange={(v) => setClockAmber(v)}
          mode="clock"
          format="12h"
          classes={getAmberClockTheme()}
        />
        <span className="text-xs mt-1 block text-cl-text-secondary">
          {`Selected: ${clockAmber ?? "none"}`}
        </span>
      </div>
    </div>
  );
}
