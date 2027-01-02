import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" showOutsideDays outsideDaysSelectable />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" showOutsideDays={false} />
      </div>
    </>
  );
}
