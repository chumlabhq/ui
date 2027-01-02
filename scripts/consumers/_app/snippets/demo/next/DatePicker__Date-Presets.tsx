"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  const [presetRange, setPresetRange] = useState<DateRange | null>(null);
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker
        selectionMode="range"
        value={presetRange}
        onValueChange={(range) => setPresetRange(range)}
        label="Date range"
        showPresets
        clearable
      />
    </div>
  );
}
