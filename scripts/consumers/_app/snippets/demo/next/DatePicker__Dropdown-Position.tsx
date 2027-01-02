"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  const [forceBotDate, setForceBotDate] = useState<Date | null>(null);
  const [forceTopDate, setForceTopDate] = useState<Date | null>(null);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          value={forceBotDate}
          onValueChange={(d) => setForceBotDate(d)}
          dropdownSide="bottom"
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          value={forceTopDate}
          onValueChange={(d) => setForceTopDate(d)}
          dropdownSide="bottom"
          forceDropdownSide
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" dropdownSide="top" forceDropdownSide />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" dropdownSide="bottom" forceDropdownSide lockScroll />
      </div>
    </>
  );
}
