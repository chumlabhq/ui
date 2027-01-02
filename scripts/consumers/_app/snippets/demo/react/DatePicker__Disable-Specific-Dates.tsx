import { DatePicker } from "@chumlab/ui/date-picker";
import { addDays, startOfToday } from "date-fns";

const today = startOfToday();

export default function DatePickerExample() {
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          disabledDates={{
            dates: [
              addDays(today, 1),
              addDays(today, 3),
              addDays(today, 7)
            ],
          }}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          disabledDates={{
            custom: (date) =>
              date.getDay() !== 2 && date.getDay() !== 4,
          }}
        />
      </div>
    </>
  );
}
