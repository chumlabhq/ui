"use client";

import { useState } from "react";
import { TimePicker } from "@chumlab/ui/time-picker";

export default function TimePickerExample() {
  const [classesVal, setClassesVal] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <TimePicker
        aria-label="Time"
        value={classesVal}
        onValueChange={(v) => setClassesVal(v)}
        classes={{
          trigger: "rounded-full bg-cl-bg-hover",
        }}
      />
      <span className="text-sm text-cl-text-secondary">
        {`Selected: ${classesVal ?? "none"}`}
      </span>
    </div>
  );
}
