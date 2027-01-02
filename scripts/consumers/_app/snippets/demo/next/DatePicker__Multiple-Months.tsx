"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  const [multiMonthRange, setMultiMonthRange] = useState<DateRange | null>(null);
  return (
    <div className="w-full sm:max-w-md">
      <DatePicker
        selectionMode="range"
        value={multiMonthRange}
        onValueChange={(range) => setMultiMonthRange(range)}
        label="Date range"
        numberOfMonths={2}
        clearable
      />
    </div>
  );
}
