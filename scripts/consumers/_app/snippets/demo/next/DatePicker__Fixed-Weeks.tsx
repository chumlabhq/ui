import { DatePicker } from "@chumlab/ui/date-picker";
import { addDays, addMonths, differenceInCalendarWeeks, endOfMonth, startOfMonth, startOfToday } from "date-fns";

const today = startOfToday();

const firstFiveRowMonth = (from: Date) => {
  let month = startOfMonth(from);
  while (differenceInCalendarWeeks(endOfMonth(month), month) + 1 !== 5) {
    month = addMonths(month, 1);
  }
  return month;
};

const fiveRowMonth = firstFiveRowMonth(today);

export default function DatePickerExample() {
  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row">
      <div className="w-full sm:max-w-xs">
        <p className="mb-2 text-xs font-medium text-cl-text-tertiary">fixedWeeks — six rows</p>
        <DatePicker
          aria-label="Date, six rows"
          defaultValue={addDays(fiveRowMonth, 14)}
          fixedWeeks
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <p className="mb-2 text-xs font-medium text-cl-text-tertiary">Without it — five rows</p>
        <DatePicker aria-label="Date, five rows" defaultValue={addDays(fiveRowMonth, 14)} />
      </div>
    </div>
  );
}
