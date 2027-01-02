"use client";

import { useState } from "react";
import { type DateMarker, DatePicker } from "@chumlab/ui/date-picker";
import { addDays, format, startOfToday } from "date-fns";

const span = (from: number, to: number) =>
  `${format(addDays(today, from), "MMM d")}–${format(addDays(today, to), "MMM d")}`;

const today = startOfToday();

const eventMarkers: DateMarker[] = [
  {
    date: addDays(today, 1),
    label: "Sprint Review",
    description: "End of sprint demo",
    type: "event",
    color: "#6366f1",
  },
  {
    date: addDays(today, 3),
    label: "Public Holiday",
    description: "National holiday — office closed",
    type: "holiday",
    color: "#22c55e",
  },
  {
    date: addDays(today, 4),
    label: "Alice — PTO",
    description: "Approved leave",
    type: "absence",
    color: "#f59e0b",
  },
  {
    date: addDays(today, 6),
    label: "Bob — Sick Leave",
    type: "absence",
    color: "#f59e0b",
  },
  {
    date: addDays(today, 7),
    label: "Team Offsite",
    description: "Annual team building",
    type: "event",
    color: "#6366f1",
  },
  {
    date: addDays(today, 8),
    label: "Release Day",
    description: "v2.0 launch",
    type: "deadline",
    color: "#ef4444",
  },
  {
    date: addDays(today, 12),
    label: "Company holiday",
    type: "holiday",
    color: "#22c55e",
  },
  // One marker per day away: a single marker captioned with a date span
  // left the rest of the absence looking like ordinary working days.
  ...[15, 16, 17].map((offset, i) => ({
    date: addDays(today, offset),
    label: "Charlie — Vacation",
    description: `Day ${i + 1} of 3 (${span(15, 17)})`,
    type: "absence",
    color: "#f59e0b",
  })),
];

export default function DatePickerExample() {
  const [eventsDate, setEventsDate] = useState<Date | null>(null);
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker
        value={eventsDate}
        onValueChange={(date) => setEventsDate(date)}
        label="Team calendar"
        markers={eventMarkers}
        showMarkerIndicator
        showMarkerTooltip
        showTodayIndicator
        clearable
      />
    </div>
  );
}
