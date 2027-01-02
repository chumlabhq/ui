"use client";

import { useState } from "react";
import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  const [formatDate, setFormatDate] = useState<Date | null>(new Date());
  return (
    <div className="w-full space-y-4">
      {
        [
          { label: 'Default: "PP", the locale\'s medium date', format: "PP" },
          { label: '"dd/MM/yyyy"', format: "dd/MM/yyyy" },
          { label: '"yyyy-MM-dd" (ISO)', format: "yyyy-MM-dd" },
          { label: '"EEEE, MMMM d" (full day)', format: "EEEE, MMMM d" }
        ].map(({ label: lbl, format: fmt }) => (
          <div key={fmt} className="w-full sm:max-w-xs">
            <DatePicker
              label={lbl}
              value={formatDate}
              onValueChange={setFormatDate}
              dateFormat={fmt}
              clearable
            />
          </div>
        ))
      }
    </div>
  );
}
