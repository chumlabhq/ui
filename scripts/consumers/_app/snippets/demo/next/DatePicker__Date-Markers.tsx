"use client";

import { useState } from "react";
import { type DateMarker, DatePicker } from "@chumlab/ui/date-picker";
import { addDays, addMonths, startOfMonth, startOfToday } from "date-fns";

const nextMonth = startOfMonth(addMonths(startOfToday(), 1));

const today = startOfToday();

const markers: DateMarker[] = [
  {
    date: addDays(today, 2),
    label: "Team Meeting",
    type: "meeting",
    color: "#6366f1",
  },
  {
    date: addDays(today, 5),
    label: "Deadline",
    description: "Project submission",
    type: "deadline",
    color: "#ef4444",
  },
  {
    date: addDays(today, 10),
    label: "Holiday",
    type: "holiday",
    color: "#22c55e",
  },
];

export default function DatePickerExample() {
  const [markersDate, setMarkersDate] = useState<Date | null>(null);
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          value={markersDate}
          onValueChange={(date) => setMarkersDate(date)}
          label="Date"
          markers={markers}
          showMarkerIndicator
          showMarkerTooltip
          showTodayIndicator
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          markers={markers}
          showMarkerIndicator
          showMarkerTooltip={false}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          markers={
            [
              { date: addDays(today, 1), label: "Red", color: "#ef4444" },
              {
                date: addDays(today, 3),
                label: "Green",
                color: "#22c55e"
              },
              {
                date: addDays(today, 5),
                label: "Blue",
                color: "#3b82f6"
              },
              {
                date: addDays(today, 7),
                label: "Amber",
                color: "#f59e0b"
              },
              {
                date: addDays(today, 9),
                label: "Purple",
                color: "#8b5cf6"
              }
            ]
          }
          showMarkerIndicator
          showMarkerTooltip={false}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Release date"
          defaultValue={addDays(nextMonth, 9)}
          markers={
            [
              { date: addDays(nextMonth, 13), label: "Release", color: "#6366f1" },
              { date: addDays(nextMonth, 19), label: "Freeze", color: "#ef4444" }
            ]
          }
        />
      </div>
    </>
  );
}
