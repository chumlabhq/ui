"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";
import { addDays, startOfToday } from "date-fns";

const sampleRange = (): DateRange => {
  const today = startOfToday();
  return { start: addDays(today, 3), end: addDays(today, 8) };
};

export default function DatePickerExample() {
  const [rangeEmerald, setRangeEmerald] = useState<DateRange | null>(sampleRange);
  const [rangeAmber, setRangeAmber] = useState<DateRange | null>(sampleRange);
  const [rangeRose, setRangeRose] = useState<DateRange | null>(sampleRange);
  const [rangeGradient, setRangeGradient] = useState<DateRange | null>(sampleRange);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date range"
          selectionMode="range"
          value={rangeEmerald}
          onValueChange={(range) => setRangeEmerald(range)}
          clearable
          classes={{
            trigger: "border-cl-success hover:border-cl-success focus-visible:ring-cl-success",
            // Only state variants on the day slot: a plain colour here
            // replaces the library's, outside-day dimming included.
            item: "data-[selected]:bg-cl-success data-[selected]:text-cl-bg data-[selected]:hover:bg-cl-success data-[range=middle]:bg-cl-success/15 data-[range=middle]:hover:bg-cl-success/25 data-[range=middle]:text-cl-text data-[range=end]:not-data-[selected]:ring-cl-success data-[range=end]:not-data-[selected]:text-cl-text data-[today]:no-underline data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-cl-success focus-visible:ring-cl-success",
          }}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date range"
          selectionMode="range"
          value={rangeAmber}
          onValueChange={(range) => setRangeAmber(range)}
          clearable
          classes={{
            trigger: "border-cl-warning hover:border-cl-warning focus-visible:ring-cl-warning",
            item: "data-[selected]:bg-cl-warning data-[selected]:text-cl-on-warning data-[selected]:hover:bg-cl-warning data-[range=middle]:bg-cl-warning/15 data-[range=middle]:hover:bg-cl-warning/25 data-[range=middle]:text-cl-text data-[range=end]:not-data-[selected]:ring-cl-warning data-[range=end]:not-data-[selected]:text-cl-text data-[today]:no-underline data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-cl-warning focus-visible:ring-cl-warning",
          }}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date range"
          selectionMode="range"
          value={rangeRose}
          onValueChange={(range) => setRangeRose(range)}
          clearable
          classes={{
            trigger: "border-pink-500 hover:border-pink-600 focus-visible:ring-pink-500",
            item: "font-semibold data-[selected]:bg-pink-700 data-[selected]:text-white data-[selected]:font-bold data-[selected]:hover:bg-pink-800 data-[range=middle]:bg-pink-500/15 data-[range=middle]:hover:bg-pink-500/25 data-[range=middle]:text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))] data-[range=end]:not-data-[selected]:ring-pink-600 data-[range=end]:not-data-[selected]:text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))] data-[today]:decoration-pink-500 focus-visible:ring-pink-500",
            weekday: "font-bold tracking-wider text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))]",
            monthSelect: "font-bold text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))]",
            yearSelect: "font-bold text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))]",
            navTrigger: "text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))] hover:text-[color-mix(in_srgb,#db2777_40%,var(--cl-text))] hover:bg-pink-500/10",
          }}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date range"
          selectionMode="range"
          value={rangeGradient}
          onValueChange={(range) => setRangeGradient(range)}
          clearable
          classes={{
            trigger: "border-fuchsia-500 hover:border-fuchsia-600 focus-visible:ring-fuchsia-500",
            item: "data-[selected]:text-white data-[range=start]:bg-linear-to-r data-[range=start]:from-violet-700 data-[range=start]:to-fuchsia-700 data-[range=end]:data-[selected]:bg-linear-to-r data-[range=end]:from-fuchsia-700 data-[range=end]:to-pink-700 data-[range=middle]:bg-fuchsia-500/15 data-[range=middle]:hover:bg-fuchsia-500/25 data-[range=middle]:text-cl-text data-[range=end]:not-data-[selected]:ring-fuchsia-600 data-[range=end]:not-data-[selected]:text-cl-text focus-visible:ring-fuchsia-500",
          }}
        />
      </div>
    </>
  );
}
