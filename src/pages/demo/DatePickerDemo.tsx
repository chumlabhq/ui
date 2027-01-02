import {
  useState } from "react";
import {
  DatePicker,
  type DateRange,
  type DateMarker,
  } from "../../components/DatePicker/index.js";
import { Button } from "../../components/Button/index.js";
import { TimePicker } from "../../components/TimePicker/index.js";
import { useTheme } from "./ThemeContext.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { FormDemo } from "./components/FormDemo.js";
import {
  subDays,
  addDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfWeek,
  startOfToday,
  addMonths,
  format,
  differenceInCalendarWeeks,
} from "date-fns";
import { fr, de } from "date-fns/locale";
import { PhoneFrame } from "./components/PhoneFrame.js";

const getClasses = () => ({
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `mb-2 text-xs font-medium text-cl-text-tertiary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
});

/** A text glyph standing in for an icon, in the icon's own box. */
const Glyph = ({ children, size = "size-4" }: { children: string; size?: string }) => (
  <span aria-hidden="true" className={`inline-flex ${size} shrink-0 items-center justify-center text-base leading-none text-cl-text-tertiary`}>
    {children}
  </span>
);

const sampleRange = (): DateRange => {
  const today = startOfToday();
  return { start: addDays(today, 3), end: addDays(today, 8) };
};

// Page data at module scope: the snippets carry these declarations as they
// are written here, so they keep their own indentation when pasted.
const today = startOfToday();
// Next month's first day: the marked-days example sits wholly in one future
// month, so its marked-days line always lists both markers.
const nextMonth = startOfMonth(addMonths(startOfToday(), 1));
// The first month from now that fills exactly five rows, so fixedWeeks has
// a row to add. A function, so the snippet carries the search with it.
const firstFiveRowMonth = (from: Date) => {
  let month = startOfMonth(from);
  while (differenceInCalendarWeeks(endOfMonth(month), month) + 1 !== 5) {
    month = addMonths(month, 1);
  }
  return month;
};
const fiveRowMonth = firstFiveRowMonth(today);
const span = (from: number, to: number) =>
  `${format(addDays(today, from), "MMM d")}–${format(addDays(today, to), "MMM d")}`;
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

const customPresets = [
  { label: "Today", getValue: () => today },
  { label: "Yesterday", getValue: () => subDays(today, 1) },
  { label: "Start of Month", getValue: () => startOfMonth(today) },
  { label: "End of Month", getValue: () => endOfMonth(today) },
];

const rangePresets = [
  {
    label: "This Week",
    getValue: () => {
      const start = startOfWeek(today, { weekStartsOn: 1 });
      return { start, end: addDays(start, 4) };
    },
  },
  {
    label: "Last 7 Days",
    getValue: () => ({ start: subDays(today, 6), end: today }),
  },
  {
    label: "Last 30 Days",
    getValue: () => ({ start: subDays(today, 29), end: today }),
  },
  {
    label: "This Month",
    getValue: () => ({ start: startOfMonth(today), end: endOfMonth(today) }),
  },
  {
    label: "Last Month",
    getValue: () => ({
      start: startOfMonth(subMonths(today, 1)),
      end: endOfMonth(subMonths(today, 1)),
    }),
  },
];

const DatePickerDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const [appointmentDay, setAppointmentDay] = useState<Date | null>(null);
  const [appointmentTime, setAppointmentTime] = useState<string | null>(null);
  const c = getClasses();

  const [singleDate, setSingleDate] = useState<Date | null>(null);
  const [rangeValue, setRangeValue] = useState<DateRange | null>(null);
  // Independent state for each "Range Selection — Custom Colors" example
  // so picking dates in one variant doesn't propagate into the others.
  // Each starts with a range a few days out, so opening one shows its colours
  // before anything is picked.
  const [rangeEmerald, setRangeEmerald] = useState<DateRange | null>(sampleRange);
  const [rangeAmber, setRangeAmber] = useState<DateRange | null>(sampleRange);
  const [rangeRose, setRangeRose] = useState<DateRange | null>(sampleRange);
  const [rangeGradient, setRangeGradient] = useState<DateRange | null>(sampleRange);
  const [multipleDates, setMultipleDates] = useState<Date[] | null>(null);
  const [controlledDate, setControlledDate] = useState<Date | null>(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [openControlDate, setOpenControlDate] = useState<Date | null>(null);
  const [eventLog, setEventLog] = useState<string[]>([]);
  // One state per section. Twelve pickers shared three variables, so picking
  // a date in Basic Usage moved Date Markers, Events Calendar, Custom Presets
  // and Event Callbacks with it, and no section showed what it is captioned
  // with once the reader touched any of them.
  const [markersDate, setMarkersDate] = useState<Date | null>(null);
  const [eventsDate, setEventsDate] = useState<Date | null>(null);
  const [singlePresetDate, setSinglePresetDate] = useState<Date | null>(null);
  const [callbackDate, setCallbackDate] = useState<Date | null>(null);
  const [presetRange, setPresetRange] = useState<DateRange | null>(null);
  const [multiMonthRange, setMultiMonthRange] = useState<DateRange | null>(null);
  const [customPresetRange, setCustomPresetRange] = useState<DateRange | null>(null);
  const [classesRange, setClassesRange] = useState<DateRange | null>(null);
  const [formatDate, setFormatDate] = useState<Date | null>(new Date());
  const [successDate, setSuccessDate] = useState<Date | null>(new Date());
  const [clearableDate, setClearableDate] = useState<Date | null>(new Date());
  const [forceBotDate, setForceBotDate] = useState<Date | null>(null);
  const [forceTopDate, setForceTopDate] = useState<Date | null>(null);
  const [checkIn, setCheckIn] = useState<Date | null>(() => addDays(startOfToday(), 7));
  // The check-out picker stays uncontrolled; the page only hears its value, so
  // a check-in moved past it can start the check-out afresh (a new key) rather
  // than leave a stay that ends before it begins.
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [checkOutKey, setCheckOutKey] = useState(0);
  const changeCheckIn = (day: Date | null) => {
    setCheckIn(day);
    if (day && checkOut && checkOut <= day) {
      setCheckOut(null);
      setCheckOutKey((k) => k + 1);
    }
  };
  const log = (msg: string) =>
    setEventLog((prev) => [msg, ...prev.slice(0, 4)]);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Date Picker"
        description="A full-featured date picker supporting single, range, and multiple date selection. Includes presets, markers, locale support, keyboard navigation, week numbers, and fully customizable styling via the classes system. Requires date-fns as a peer dependency — install it alongside @chumlab/ui."
        code={`npm install @chumlab/ui date-fns

import { DatePicker } from "@chumlab/ui/date-picker";`}
      />

      <SetupNote />

      <ComponentAnatomy name="DatePicker" />

      <Section
        title="Basic Usage"
        description="Default single-date mode. Click a day to select it."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            {}
            <DatePicker
              value={singleDate}
              onValueChange={(date) => setSingleDate(date)}
              label="Date"
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Date Range Selection"
        description='Use selectionMode="range" to select a start and end date.'
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              selectionMode="range"
              value={rangeValue}
              onValueChange={(range) => setRangeValue(range)}
              label="Select a range"
              placeholder="Start date – End date"
              clearable
            />
          </div>
          {rangeValue?.start && rangeValue?.end && (
            <p
              className={`mt-3 text-xs font-mono text-cl-text-secondary`}
            >
              {/* One expression, not text runs around expressions: the
                  copied snippet puts each run on its own line, and JSX drops
                  the spaces at a line break. */}
              {`Range: ${format(rangeValue.start, "PP")} – ${format(rangeValue.end, "PP")}`}
            </p>
          )}
        </DemoWrapper>
      </Section>

      <Section
        title="Range Selection — Custom Colors"
        description="Customize the range start, end, and middle day colors, plus the trigger and calendar accent."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Emerald / teal range
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Amber / warm range
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Rose / pink with bold text
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  aria-label="Date range"
                  selectionMode="range"
                  value={rangeRose}
                  onValueChange={(range) => setRangeRose(range)}
                  clearable
                  // No token is pink, so the palette: one hue for the trigger,
                  // the days, the weekday row, the title and the arrows.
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Gradient-style range with rounded ends
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  aria-label="Date range"
                  selectionMode="range"
                  value={rangeGradient}
                  onValueChange={(range) => setRangeGradient(range)}
                  clearable
                  // Violet at the start, fuchsia through the band, pink at the
                  // end: each endpoint carries its half of the gradient.
                  classes={{
                    trigger: "border-fuchsia-500 hover:border-fuchsia-600 focus-visible:ring-fuchsia-500",
                    item: "data-[selected]:text-white data-[range=start]:bg-linear-to-r data-[range=start]:from-violet-700 data-[range=start]:to-fuchsia-700 data-[range=end]:data-[selected]:bg-linear-to-r data-[range=end]:from-fuchsia-700 data-[range=end]:to-pink-700 data-[range=middle]:bg-fuchsia-500/15 data-[range=middle]:hover:bg-fuchsia-500/25 data-[range=middle]:text-cl-text data-[range=end]:not-data-[selected]:ring-fuchsia-600 data-[range=end]:not-data-[selected]:text-cl-text focus-visible:ring-fuchsia-500",
                  }}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Multiple Selection ─────────────────────────────────────────── */}
      <Section
        title="Multiple Date Selection"
        description='Use selectionMode="multiple" to select multiple individual dates.'
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              selectionMode="multiple"
              value={multipleDates}
              onValueChange={(dates) => setMultipleDates(dates)}
              label="Select dates"
              clearable
            />
          </div>
          {multipleDates && multipleDates.length > 0 && (
            <p
              className={`mt-3 text-xs font-mono text-cl-text-secondary`}
            >
              {`Selected: ${multipleDates.length} date${multipleDates.length !== 1 ? "s" : ""}`}
            </p>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── With Presets ───────────────────────────────────────────────── */}
      <Section
        title="Date Presets"
        description="Quick-select common dates with showPresets."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              selectionMode="range"
              value={presetRange}
              onValueChange={(range) => setPresetRange(range)}
              label="Date range"
              showPresets
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Markers ────────────────────────────────────────────────────── */}
      <Section
        title="Date Markers"
        description="Highlight specific dates with colored indicator dots and hover tooltips showing event details. Each month also lists its marked days and their labels under the grid, so a label can be read without hovering."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Indicator dots + tooltips (hover to see details)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Indicator dots only (no tooltip)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  markers={markers}
                  showMarkerIndicator
                  showMarkerTooltip={false}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Dots with custom colors (no tooltips)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  markers={[
                    { date: addDays(today, 1), label: "Red", color: "#ef4444" },
                    {
                      date: addDays(today, 3),
                      label: "Green",
                      color: "#22c55e",
                    },
                    {
                      date: addDays(today, 5),
                      label: "Blue",
                      color: "#3b82f6",
                    },
                    {
                      date: addDays(today, 7),
                      label: "Amber",
                      color: "#f59e0b",
                    },
                    {
                      date: addDays(today, 9),
                      label: "Purple",
                      color: "#8b5cf6",
                    },
                  ]}
                  showMarkerIndicator
                  showMarkerTooltip={false}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Marked days listed under the grid
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Release date"
                  defaultValue={addDays(nextMonth, 9)}
                  markers={[
                    { date: addDays(nextMonth, 13), label: "Release", color: "#6366f1" },
                    { date: addDays(nextMonth, 19), label: "Freeze", color: "#ef4444" },
                  ]}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Disabled Dates ─────────────────────────────────────────────── */}
      <Section
        title="Disabled Dates"
        description="Disable specific dates, date ranges, days of week, or custom logic."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Disable past dates
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  disabledDates={{ disablePast: true }}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Disable weekends
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  disabledDates={{ daysOfWeek: [0, 6] }}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Min/max date range
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  minDate={subDays(today, 7)}
                  maxDate={addDays(today, 30)}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Two Months ─────────────────────────────────────────────────── */}
      <Section
        title="Multiple Months"
        description="numberOfMonths={2} shows two months side by side, stacked on narrow screens. Beside another month the outside days are hidden by default, so no day appears twice; pass showOutsideDays to bring them back."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-md">
            <DatePicker
              selectionMode="range"
              value={multiMonthRange}
              onValueChange={(range) => setMultiMonthRange(range)}
              label="Date range"
              numberOfMonths={2}
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Week Numbers ───────────────────────────────────────────────── */}
      <Section
        title="Week Numbers"
        description="showWeekNumbers adds a column of ISO 8601 week numbers. ISO weeks run Monday to Sunday, so this example starts its weeks on Monday; with another weekStartsOn, a row shows the ISO week that holds most of its days."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          {/* A column wider than the usual field: the week numbers add one,
              and a field narrower than its calendar leaves the panel hanging
              past the field's far edge. */}
          <div className="w-full sm:max-w-sm">
            <DatePicker
              label="Date"
              showWeekNumbers
              weekStartsOn={1}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Today Button & Indicator ─────────────────────────────────── */}
      <Section
        title="Today Button & Indicator"
        description="showTodayIndicator, on by default, underlines today's date; the underline stays when today is also selected or in a range. Restyle it through classes.item with a data-[today]: variant. showTodayButton, off by default, adds a footer button that jumps to today."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Default — today underlined, no footer
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              showTodayIndicator={"{false}"} — a clean calendar, today unmarked
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  showTodayIndicator={false}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              showTodayButton with showTodayIndicator={"{false}"} — the footer button only
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  showTodayIndicator={false}
                  showTodayButton
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Both — today ringed through classes.item, plus the footer button
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  showTodayButton
                  classes={{
                    item: "data-[today]:no-underline data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-cl-accent",
                  }}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Monday Start ───────────────────────────────────────────────── */}
      <Section
        title="Week Starts On Monday"
        description="Set weekStartsOn={1} for Monday-first calendars."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              weekStartsOn={1}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Error State ────────────────────────────────────────────────── */}
      <Section
        title="Error State"
        description="Show validation errors with error and errorMessage."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Required date"
              required
              error
              errorMessage="Please select a date"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Description ──────────────────────────────────────────── */}
      <Section
        title="With Description"
        description="Add helper text below the label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Start date"
              description="Select the project start date"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Success State ────────────────────────────────────────────────── */}
      <Section
        title="Success State"
        description="Display a success message when a valid date is selected."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Event date"
              value={successDate}
              onValueChange={(d) => setSuccessDate(d)}
              success={!!successDate}
              successMessage="Date is available"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Loading State ────────────────────────────────────────────────── */}
      <Section
        title="Loading State"
        description="Show a loading state while checking date availability."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              loading
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Clearable ────────────────────────────────────────────────────── */}
      <Section
        title="Clearable (Unified API)"
        description="Shows the clear button in the trigger when a value is set. Defaults to true."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              value={clearableDate}
              onValueChange={(d) => setClearableDate(d)}
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled ───────────────────────────────────────────────────── */}
      <Section
        title="Disabled"
        description="Disable the entire date picker."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              disabled
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Controlled ─────────────────────────────────────────────────── */}
      <Section
        title="Controlled Mode"
        description="External state control via value + onValueChange."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div
            className={`w-full mb-3 p-3 rounded-cl-md flex items-center gap-3 flex-wrap bg-cl-bg-elevated`}
          >
            <span
              className={`text-xs font-medium text-cl-text-secondary`}
            >
              Value:
            </span>
            <span
              className={`text-sm font-mono text-cl-text-secondary`}
            >
              {controlledDate ? format(controlledDate, "PP") : "null"}
            </span>
            {/* The two actions wrap together, so they never end up on
                opposite corners of the bar. */}
            <div className="ms-auto flex gap-3">
              <Button
                size="sm"
                className={`rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover`}
                onClick={() => setControlledDate(null)}
              >
                Clear
              </Button>
              <Button
                size="sm"
                className={`rounded-cl-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90`}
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
        </DemoWrapper>
      </Section>

      {/* ─── Controlled Open State ──────────────────────────────────────── */}
      <Section
        title="Controlled Open"
        description="Externally control the calendar open state with open + onOpenChange."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          {/* Bottom-aligned, with the button and the readout as tall as the
              field, so both centre on the field rather than on field + label. */}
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
        </DemoWrapper>
      </Section>

      {/* ─── Full Width ─────────────────────────────────────────────────── */}
      <Section
        title="Full Width"
        description="Use fullWidth to span the trigger across the container."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <DatePicker
            label="Date"
            fullWidth
          />
        </DemoWrapper>
      </Section>

      {/* ─── Events Calendar (Holidays, Absences, Deadlines) ────────────── */}
      <Section
        title="Events Calendar (Holidays, Absences, Deadlines)"
        description="Real-world SaaS use case: team calendar with different event types. Each marker type has a unique color. Hover marked dates to see tooltip with event details."
        isDarkMode={dark}
      >
        <div
          className={`mb-3 p-3 rounded-cl-md bg-cl-bg-elevated`}
        >
          <p
            className={`text-xs font-medium mb-2 text-cl-text-secondary`}
          >
            Legend
          </p>
          <div className="flex flex-wrap gap-4">
            {[
              { color: "#6366f1", label: "Event" },
              { color: "#22c55e", label: "Holiday" },
              { color: "#f59e0b", label: "Absence / PTO" },
              { color: "#ef4444", label: "Deadline" },
            ].map(({ color, label: lbl }) => (
              <div key={lbl} className="flex items-center gap-2 whitespace-nowrap">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: color,
                  }}
                />
                <span
                  className={`text-xs text-cl-text-secondary`}
                >
                  {lbl}
                </span>
              </div>
            ))}
          </div>
        </div>
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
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
        </DemoWrapper>
        <div className={c.note}>
          Each marker has{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-elevated text-cl-text-secondary`}
          >
            type
          </code>
          ,{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-elevated text-cl-text-secondary`}
          >
            color
          </code>
          ,{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-elevated text-cl-text-secondary`}
          >
            label
          </code>
          , and optional{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-elevated text-cl-text-secondary`}
          >
            description
          </code>
          . Colored dots appear on marked dates. Hover to see the tooltip with
          event name, description, and type.
        </div>
      </Section>

      {/* ─── Custom Presets ──────────────────────────────────────────────── */}
      <Section
        title="Custom Presets (Single)"
        description="Provide your own preset options with the presets prop."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              value={singlePresetDate}
              onValueChange={(date) => setSinglePresetDate(date)}
              label="Date"
              showPresets
              presets={customPresets}
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Range Presets ───────────────────────────────────────────────── */}
      <Section
        title="Custom Range Presets"
        description="Common range presets for analytics dashboards."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              selectionMode="range"
              value={customPresetRange}
              onValueChange={(range) => setCustomPresetRange(range)}
              label="Analytics period"
              showPresets
              presets={rangePresets}
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Locale ─────────────────────────────────────────────────────── */}
      <Section
        title="Locale Support"
        description="Pass a date-fns locale for localized month names, weekdays, and formatting. With no dateFormat, the value follows the locale's own order."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>French</p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  placeholder="Choisir une date"
                  defaultValue={addDays(today, 10)}
                  locale={fr}
                  weekStartsOn={1}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>German</p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  placeholder="Datum auswählen"
                  defaultValue={addDays(today, 10)}
                  locale={de}
                  weekStartsOn={1}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Date Format ────────────────────────────────────────────────── */}
      <Section
        title="Custom Date Format"
        description="Control how the selected date is displayed in the trigger."
        isDarkMode={dark}
      >
        {/* One card around the loop rather than a card inside it, so the
            copied code carries all four formats and not just the first. */}
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full space-y-4">
            {[
              { label: 'Default: "PP", the locale\'s medium date', format: "PP" },
              { label: '"dd/MM/yyyy"', format: "dd/MM/yyyy" },
              { label: '"yyyy-MM-dd" (ISO)', format: "yyyy-MM-dd" },
              { label: '"EEEE, MMMM d" (full day)', format: "EEEE, MMMM d" },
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
            ))}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Outside Days ───────────────────────────────────────────────── */}
      <Section
        title="Outside Days"
        description="Toggle visibility and selectability of days from adjacent months."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              showOutsideDays=true (default) + selectable
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  showOutsideDays
                  outsideDaysSelectable
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              showOutsideDays=false
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  showOutsideDays={false}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Fixed Weeks ────────────────────────────────────────────────── */}
      <Section
        title="Fixed Weeks"
        description={`Always render 6 rows so the calendar height never changes between months. Both fields open on ${format(fiveRowMonth, "MMMM yyyy")}, a month that fills five rows: fixedWeeks adds a sixth from the next month, and without it the calendar is a row shorter.`}
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <div className="w-full sm:max-w-xs">
              <p className={c.label}>fixedWeeks — six rows</p>
              <DatePicker
                aria-label="Date, six rows"
                defaultValue={addDays(fiveRowMonth, 14)}
                fixedWeeks
              />
            </div>
            <div className="w-full sm:max-w-xs">
              <p className={c.label}>Without it — five rows</p>
              <DatePicker
                aria-label="Date, five rows"
                defaultValue={addDays(fiveRowMonth, 14)}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Specific Disabled Dates ────────────────────────────────────── */}
      <Section
        title="Disable Specific Dates"
        description="Blacklist individual dates or use a custom function."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Specific dates disabled
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  disabledDates={{
                    dates: [
                      addDays(today, 1),
                      addDays(today, 3),
                      addDays(today, 7),
                    ],
                  }}
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Custom function (only allow Tuesdays and Thursdays)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  disabledDates={{
                    custom: (date) =>
                      date.getDay() !== 2 && date.getDay() !== 4,
                  }}
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Callbacks ──────────────────────────────────────────────────── */}
      <Section
        title="Event Callbacks"
        description="onOpenChange, onMonthChange, and onClear callbacks."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              clearable
              onOpenChange={(isOpen) =>
                log(`onOpenChange: ${isOpen ? "opened" : "closed"}`)
              }
              onMonthChange={(month) =>
                log(`onMonthChange: ${format(month, "MMMM yyyy")}`)
              }
              onClear={() => log("onClear fired")}
              onValueChange={(date) => {
                setCallbackDate(date);
                if (date) log(`onValueChange: ${format(date, "PP")}`);
              }}
              value={callbackDate}
            />
          </div>
          {eventLog.length > 0 && (
            <div
              className={`mt-3 text-xs font-mono space-y-1 text-cl-text-secondary`}
            >
              {eventLog.map((entry, i) => (
                <div key={i}>{entry}</div>
              ))}
            </div>
          )}
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Override any internal element via the classes prop — 40+ slots for trigger, calendar, days, header, weekdays, presets, footer, dropdowns, and more."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Custom accent color (pink)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Large fonts — bigger weekdays, day numbers, header
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="max-w-sm">
                <DatePicker
                  // Sizes only: the day slot keeps the library's state colours,
                  // so outside, disabled and selected days still read as such.
                  // A step smaller below 640px, where seven 48px days and the
                  // padding outgrow a phone's width. Sized to fit inside the
                  // field at both widths, so the two share their edges.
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Compact — smaller everything
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              {/* The field and the calendar share one width, so their edges
                  line up. The header (four arrows, month and year) sets the
                  calendar's width and changes with the month, up to 276px for
                  September; a 40px touch day makes it 302px. The calendar is
                  held at that width and the field matches it. */}
              <div className="max-w-[280px] pointer-coarse:max-w-[302px]">
                <DatePicker
                  aria-label="Date"
                  // Smaller everywhere but the touch target: on a coarse
                  // pointer a day stays 40px, the size a finger needs.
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Custom nav buttons and trigger border
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              Custom presets styling
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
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
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Scroll Behavior ───────────────────────────────────────────── */}
      <Section
        title="Scroll Behavior"
        description="By default the calendar follows the trigger on scroll. Set lockScroll to lock body scroll while the calendar is open."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              Default — calendar repositions on scroll
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  clearable
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              lockScroll=true — body scroll disabled while open
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  lockScroll
                  clearable
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Dropdown Position ───────────────────────────────────────────── */}
      <Section
        title="Dropdown Position"
        description="Control whether the calendar opens above or below the trigger. Auto-flips when there isn't enough space."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={c.label}>
              dropdownSide=&quot;bottom&quot; (default, auto-flips)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  value={forceBotDate}
                  onValueChange={(d) => setForceBotDate(d)}
                  dropdownSide="bottom"
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              forceDropdownSide (forced bottom, no auto-flip)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  value={forceTopDate}
                  onValueChange={(d) => setForceTopDate(d)}
                  dropdownSide="bottom"
                  forceDropdownSide
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              forceDropdownSide (forced top, no auto-flip)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  dropdownSide="top"
                  forceDropdownSide
                />
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={c.label}>
              forceDropdownSide + lockScroll
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <div className="w-full sm:max-w-xs">
                <DatePicker
                  label="Date"
                  dropdownSide="bottom"
                  forceDropdownSide
                  lockScroll
                />
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Custom Icons ───────────────────────────────────────────────── */}
      <Section
        title="Custom Icons"
        description="Replace any icon — calendar, clear, nav arrows, today button."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              aria-label="Date"
              // One family of text glyphs, each in a box the size of the icon it
              // replaces: an emoji stretched the trigger 8px taller, and boxed
              // emoji beside plain arrows read as two icon sets.
              calendarIcon={<Glyph size="size-5">▦</Glyph>}
              clearIcon={<Glyph>✕</Glyph>}
              prevMonthIcon={<Glyph>‹</Glyph>}
              nextMonthIcon={<Glyph>›</Glyph>}
              prevYearIcon={<Glyph>«</Glyph>}
              nextYearIcon={<Glyph>»</Glyph>}
              todayIcon={<Glyph>◉</Glyph>}
              showTodayButton
              clearable
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reduce Motion ──────────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description="Set reduceMotion={true} to disable all transitions."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <div className="w-full sm:max-w-xs">
            <DatePicker
              label="Date"
              reduceMotion={true}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── In a form ───────────────────────────────────────────────────── */}
      <Section
        title="In a form"
        description="A real form: the field with name and required, Submit and Reset, and the FormData the browser built, read back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <FormDemo onEmpty="Submit with no day: the browser blocks the submit and moves focus to the trigger. A day submits YYYY-MM-DD, a range one YYYY-MM-DD/YYYY-MM-DD interval, and multiple dates one entry each.">
            <DatePicker name="day" label="Day" required />
            <DatePicker name="stay" label="Stay" selectionMode="range" />
            <DatePicker name="days" label="Days" selectionMode="multiple" />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Uncontrolled ────────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled"
        description="defaultValue sets the first date and defaultOpen opens the calendar on first render; after that each picker keeps its own selection. The page only listens: the check-out starts the day after the check-in, and moving the check-in past the check-out clears it."
        isDarkMode={dark}
      >
        {/* The card keeps room for the calendar that is open on load, and the
            calendar always opens into it: flipped above the field, it covered
            this description and the section before it. */}
        <DemoWrapper isDarkMode={dark} layout="block" className="min-h-[36rem] sm:min-h-[30rem]">
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <div className="w-full sm:max-w-xs">
              <DatePicker
                label="Check-in"
                defaultValue={addDays(today, 7)}
                disabledDates={{ disablePast: true }}
                onValueChange={changeCheckIn}
              />
            </div>
            <div className="w-full sm:max-w-xs">
              <DatePicker
                key={checkOutKey}
                label="Check-out"
                // Open on the page's first render only, not each time a new
                // check-in resets it.
                defaultOpen={checkOutKey === 0}
                dropdownSide="bottom"
                forceDropdownSide
                minDate={addDays(checkIn ?? today, 1)}
                onValueChange={(day) => setCheckOut(day)}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label and the description wrap above the field, which keeps its width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-xs">
            <DatePicker
              label="The first day you can start working at the new office"
              description="Pick a weekday at least two weeks from today, so the equipment can be ordered."
              disabledDates={{ before: addDays(today, 14), daysOfWeek: [0, 6] }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Date and time together ─────────────────────────────────────── */}
      <Section
        title="Date and time together"
        description="A DatePicker and a TimePicker setting one appointment. Each holds its half; the readout below joins them once both are set."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div data-demo-recipe="date-and-time" className="w-full space-y-4">
            <div className="flex w-full flex-col gap-4 sm:flex-row">
              <div className="w-full sm:max-w-xs">
                <DatePicker label="Day" value={appointmentDay} onValueChange={(day) => setAppointmentDay(day)} />
              </div>
              <div className="w-full sm:max-w-xs">
                <TimePicker label="Time" value={appointmentTime} onValueChange={(time) => setAppointmentTime(time)} />
              </div>
            </div>
            {/* The inner `dir="auto"` span keeps the English readout's trailing
                period at its end in a right-to-left page, while the paragraph
                itself stays start-aligned with the pickers above. */}
            <p aria-live="polite" data-demo-appointment="" className="text-sm text-cl-text">
              <span dir="auto">
                {appointmentDay && appointmentTime
                  ? `Appointment: ${format(appointmentDay, "EEE, PP")} at ${appointmentTime}`
                  : "Pick a day and a time."}
              </span>
            </p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/DatePicker/phone"
          lookFor="The calendar opens below the field, lined up with its start edge, and stays inside the screen. With a mouse the days are 32 px; on a touch screen they grow to 40 px."
        />
      </Section>

      <ComponentDocs name="DatePicker" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` with `onValueChange` for controlled usage — the value type depends on `selectionMode` (Date for single, DateRange for range, Date[] for multiple). For calendar visibility, omit `open` to let the component manage it, or pass `open` + `onOpenChange` for external control. Use `defaultOpen` to start with the calendar open."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Time zones: store UTC in backend and format in UI when locale matters.",
          "Disabled and blackout dates must stay in sync with server rules.",
          "Mobile viewports: verify popover position and scroll lock with your layout shell.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide a visible label or `aria-label` / `aria-labelledby` on the trigger.",
          "Use `minDate` / `maxDate` to match business constraints.",
          "Announce errors with `errorMessage` and `error` for assistive tech.",
        ]}
        donts={[
          "Do not switch modes (single/range/multiple) after mount without resetting state.",
          "Do not block keyboard navigation inside the calendar for custom skins.",
          "Do not rely on placeholder alone for the accessible name.",
        ]}
      />

      <CopyPasteBlock name="DatePicker" />
    </div>
  );
};

export default DatePickerDemo;
