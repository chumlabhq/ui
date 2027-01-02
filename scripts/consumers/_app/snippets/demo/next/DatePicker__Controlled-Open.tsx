"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { DatePicker } from "@chumlab/ui/date-picker";
import { format } from "date-fns";

export default function DatePickerExample() {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [openControlDate, setOpenControlDate] = useState<Date | null>(null);
  return (
    <div className="flex flex-col sm:flex-row sm:items-end gap-4">
      <div className="flex shrink-0 items-center sm:h-[42px]">
        <Button
          size="sm"
          className="rounded-cl-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setCalendarOpen((o) => !o)}
        >
          {calendarOpen ? "Close calendar" : "Open calendar"}
        </Button>
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          value={openControlDate}
          onValueChange={(date) => setOpenControlDate(date)}
          open={calendarOpen}
          onOpenChange={setCalendarOpen}
        />
      </div>
      <span className="flex items-center text-sm text-cl-text-secondary sm:h-[42px]">
        {`Open: ${String(calendarOpen)} | Selected: ${openControlDate ? format(openControlDate, "PP") : "none"}`}
      </span>
    </div>
  );
}
