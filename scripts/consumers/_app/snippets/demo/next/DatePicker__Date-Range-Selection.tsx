"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";
import { format } from "date-fns";

export default function DatePickerExample() {
  const [rangeValue, setRangeValue] = useState<DateRange | null>(null);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          selectionMode="range"
          value={rangeValue}
          onValueChange={(range) => setRangeValue(range)}
          label="Select a range"
          placeholder="Start date – End date"
          clearable
        />
      </div>
      {
        rangeValue?.start && rangeValue?.end && (
          <p className="mt-3 text-xs font-mono text-cl-text-secondary">
            {`Range: ${format(rangeValue.start, "PP")} – ${format(rangeValue.end, "PP")}`}
          </p>
        )
      }
    </>
  );
}
