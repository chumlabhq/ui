"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";
import { format } from "date-fns";

export default function DatePickerExample() {
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [callbackDate, setCallbackDate] = useState<Date | null>(null);
  const log = (msg: string) =>
    setEventLog((prev) => [msg, ...prev.slice(0, 4)]);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          clearable
          onOpenChange={
            (isOpen) =>
            log(`onOpenChange: ${isOpen ? "opened" : "closed"}`)
          }
          onMonthChange={
            (month) =>
            log(`onMonthChange: ${format(month, "MMMM yyyy")}`)
          }
          onClear={() => log("onClear fired")}
          onValueChange={
            (date) => {
              setCallbackDate(date);
              if (date) log(`onValueChange: ${format(date, "PP")}`);
            }
          }
          value={callbackDate}
        />
      </div>
      {
        eventLog.length > 0 && (
          <div className="mt-3 text-xs font-mono space-y-1 text-cl-text-secondary">
            {
              eventLog.map((entry, i) => (
                <div key={i}>
                  {entry}
                </div>
              ))
            }
          </div>
        )
      }
    </>
  );
}
