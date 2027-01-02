import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  return (
    <div className="w-full sm:max-w-sm">
      <DatePicker label="Date" showWeekNumbers weekStartsOn={1} />
    </div>
  );
}
