import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  return (
    <div className="w-full sm:max-w-xs">
      <DatePicker label="Required date" required error errorMessage="Please select a date" />
    </div>
  );
}
