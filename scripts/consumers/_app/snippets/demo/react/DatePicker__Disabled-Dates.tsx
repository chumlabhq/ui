import { DatePicker } from "@chumlab/ui/date-picker";
import { addDays, startOfToday, subDays } from "date-fns";

const today = startOfToday();

export default function DatePickerExample() {
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" disabledDates={{ disablePast: true }} />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" disabledDates={{ daysOfWeek: [0, 6] }} />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" minDate={subDays(today, 7)} maxDate={addDays(today, 30)} />
      </div>
    </>
  );
}
