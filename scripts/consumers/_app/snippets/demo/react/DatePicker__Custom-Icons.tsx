import { DatePicker } from "@chumlab/ui/date-picker";

const Glyph = ({ children, size = "size-4" }: { children: string; size?: string }) => (
  <span aria-hidden="true" className={`inline-flex ${size} shrink-0 items-center justify-center text-base leading-none text-cl-text-tertiary`}>
    {children}
  </span>
);

export default function DatePickerExample() {
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker
        aria-label="Date"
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
  );
}
