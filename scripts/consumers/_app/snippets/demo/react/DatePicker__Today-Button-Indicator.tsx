import { DatePicker } from "@chumlab/ui/date-picker";

export default function DatePickerExample() {
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" showTodayIndicator={false} />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker label="Date" showTodayIndicator={false} showTodayButton />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          showTodayButton
          classes={{
            item: "data-[today]:no-underline data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-cl-accent",
          }}
        />
      </div>
    </>
  );
}
