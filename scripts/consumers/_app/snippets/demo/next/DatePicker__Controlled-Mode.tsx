"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { DatePicker } from "@chumlab/ui/date-picker";
import { format } from "date-fns";

export default function DatePickerExample() {
  const [controlledDate, setControlledDate] = useState<Date | null>(new Date());
  return (
    <>
      <div
        className="w-full mb-3 p-3 rounded-cl-md flex items-center gap-3 flex-wrap bg-cl-bg-elevated"
      >
        <span className="text-xs font-medium text-cl-text-secondary">Value:</span>
        <span className="text-sm font-mono text-cl-text-secondary">
          {controlledDate ? format(controlledDate, "PP") : "null"}
        </span>
        <div className="ms-auto flex gap-3">
          <Button
            size="sm"
            className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
            onClick={() => setControlledDate(null)}
          >
            Clear
          </Button>
          <Button
            size="sm"
            className="rounded-cl-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90"
            onClick={() => setControlledDate(new Date())}
          >
            Set Today
          </Button>
        </div>
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          value={controlledDate}
          onValueChange={(date) => setControlledDate(date)}
          label="Date"
          clearable
        />
      </div>
    </>
  );
}
