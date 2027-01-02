"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  const [multipleDates, setMultipleDates] = useState<Date[] | null>(null);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          selectionMode="multiple"
          value={multipleDates}
          onValueChange={(dates) => setMultipleDates(dates)}
          label="Select dates"
          clearable
        />
      </div>
      {
        multipleDates && multipleDates.length > 0 && (
          <p className="mt-3 text-xs font-mono text-cl-text-secondary">
            {`Selected: ${multipleDates.length} date${multipleDates.length !== 1 ? "s" : ""}`}
          </p>
        )
      }
    </>
  );
}
