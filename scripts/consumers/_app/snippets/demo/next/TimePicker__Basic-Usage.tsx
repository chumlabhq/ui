"use client";

import { useState } from "react";
import { TimePicker } from "@chumlab/ui/time-picker";

export default function TimePickerExample() {
  const [basic24, setBasic24] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <TimePicker label="Start time" value={basic24} onValueChange={(v) => setBasic24(v)} />
      <span className="text-sm text-cl-text-secondary">
        {`Selected: ${basic24 ?? "none"}`}
      </span>
    </div>
  );
}
