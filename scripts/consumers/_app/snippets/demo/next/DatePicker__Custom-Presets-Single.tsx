"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";
import { endOfMonth, startOfMonth, startOfToday, subDays } from "date-fns";

const today = startOfToday();

const customPresets = [
  { label: "Today", getValue: () => today },
  { label: "Yesterday", getValue: () => subDays(today, 1) },
  { label: "Start of Month", getValue: () => startOfMonth(today) },
  { label: "End of Month", getValue: () => endOfMonth(today) },
];

export default function DatePickerExample() {
  const [singlePresetDate, setSinglePresetDate] = useState<Date | null>(null);
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker
        value={singlePresetDate}
        onValueChange={(date) => setSinglePresetDate(date)}
        label="Date"
        showPresets
        presets={customPresets}
        clearable
      />
    </div>
  );
}
