"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";
import { addDays, startOfToday } from "date-fns";

const today = startOfToday();

export default function DatePickerExample() {
  const [checkIn, setCheckIn] = useState<Date | null>(() => addDays(startOfToday(), 7));
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [checkOutKey, setCheckOutKey] = useState(0);
  const changeCheckIn = (day: Date | null) => {
    setCheckIn(day);
    if (day && checkOut && checkOut <= day) {
      setCheckOut(null);
      setCheckOutKey((k) => k + 1);
    }
  };
  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row">
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Check-in"
          defaultValue={addDays(today, 7)}
          disabledDates={{ disablePast: true }}
          onValueChange={changeCheckIn}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          key={checkOutKey}
          label="Check-out"
          defaultOpen={checkOutKey === 0}
          dropdownSide="bottom"
          forceDropdownSide
          minDate={addDays(checkIn ?? today, 1)}
          onValueChange={(day) => setCheckOut(day)}
        />
      </div>
    </div>
  );
}
