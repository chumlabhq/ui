"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";
import { addDays, endOfMonth, startOfMonth, startOfToday, startOfWeek, subDays, subMonths } from "date-fns";

const today = startOfToday();

const rangePresets = [
  {
    label: "This Week",
    getValue: () => {
      const start = startOfWeek(today, { weekStartsOn: 1 });
      return { start, end: addDays(start, 4) };
    },
  },
  {
    label: "Last 7 Days",
    getValue: () => ({ start: subDays(today, 6), end: today }),
  },
  {
    label: "Last 30 Days",
    getValue: () => ({ start: subDays(today, 29), end: today }),
  },
  {
    label: "This Month",
    getValue: () => ({ start: startOfMonth(today), end: endOfMonth(today) }),
  },
  {
    label: "Last Month",
    getValue: () => ({
      start: startOfMonth(subMonths(today, 1)),
      end: endOfMonth(subMonths(today, 1)),
    }),
  },
];

export default function DatePickerExample() {
  const [customPresetRange, setCustomPresetRange] = useState<DateRange | null>(null);
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker
        selectionMode="range"
        value={customPresetRange}
        onValueChange={(range) => setCustomPresetRange(range)}
        label="Analytics period"
        showPresets
        presets={rangePresets}
        clearable
      />
    </div>
  );
}
