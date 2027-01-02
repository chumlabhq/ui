"use client";

import { useState } from "react";
import { DatePicker, type DateRange } from "@chumlab/ui/date-picker";
import { addDays, startOfToday } from "date-fns";

const today = startOfToday();

export default function DatePickerExample() {
  const [classesRange, setClassesRange] = useState<DateRange | null>(null);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date"
          defaultValue={addDays(today, 4)}
          classes={{
            trigger: "border-pink-500 hover:border-pink-600 focus-visible:ring-pink-500",
            item: "data-[selected]:bg-pink-700 data-[selected]:text-white data-[selected]:hover:bg-pink-800 data-[today]:decoration-pink-500 focus-visible:ring-pink-500",
            navTrigger: "text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))] hover:text-[color-mix(in_srgb,#db2777_40%,var(--cl-text))] hover:bg-pink-500/10",
            monthSelect: "text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))]",
            yearSelect: "text-[color-mix(in_srgb,#db2777_60%,var(--cl-text))]",
          }}
          clearable
        />
      </div>
      <div className="max-w-sm">
        <DatePicker
          classes={{
            content: "p-3 sm:p-5",
            weekday: "text-sm font-bold py-3 tracking-wider text-cl-text-secondary",
            item: "w-10 h-10 sm:w-12 sm:h-12 text-base font-semibold",
            header: "mb-6",
            monthSelect: "px-1.5 sm:px-3 py-2 text-base font-bold",
            yearSelect: "px-1.5 sm:px-3 py-2 text-base font-bold",
            label: "text-base font-semibold mb-2 text-cl-text",
          }}
          label="Date"
          showTodayIndicator
        />
      </div>
      <div className="max-w-[280px] pointer-coarse:max-w-[302px]">
        <DatePicker
          aria-label="Date"
          classes={{
            trigger: "gap-1.5 px-2.5 py-1.5 text-xs",
            content: "min-w-[280px] pointer-coarse:min-w-[302px] p-2.5 rounded-cl-md shadow-lg",
            icon: "w-3.5 h-3.5",
            header: "mb-2",
            weekday: "text-[10px] py-1 tracking-normal",
            item: "w-7 h-7 text-[11px] pointer-coarse:w-10 pointer-coarse:h-10",
            monthSelect: "gap-0.5 px-1.5 py-1 text-xs",
            yearSelect: "gap-0.5 px-1.5 py-1 text-xs",
            navTrigger: "p-1",
            subContent: "min-w-[100px]",
            subItem: "px-2.5 py-1.5 text-xs",
            footer: "pt-2 mt-2",
            todayTrigger: "gap-1.5 px-3 py-1 text-xs",
          }}
          showTodayButton
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date"
          classes={{
            trigger: "rounded-cl-lg border-cl-success hover:border-cl-success focus-visible:ring-cl-success",
            navTrigger: "p-1.5 rounded-cl-lg text-cl-success hover:text-cl-success hover:bg-cl-success-bg",
          }}
          clearable
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          aria-label="Date range"
          selectionMode="range"
          value={classesRange}
          onValueChange={(range) => setClassesRange(range)}
          showPresets
          clearable
          classes={{
            presetTrigger: "font-medium rounded-cl-md bg-cl-bg-hover text-cl-text-secondary hover:bg-cl-text/[0.14] border border-cl-border data-[active]:border-cl-accent data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent data-[active]:hover:bg-cl-accent-bg-hover",
          }}
        />
      </div>
    </>
  );
}
