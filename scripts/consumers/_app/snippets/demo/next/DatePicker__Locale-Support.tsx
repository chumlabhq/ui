import { DatePicker } from "@chumlab/ui/date-picker";
import { addDays, startOfToday } from "date-fns";
import { de, fr } from "date-fns/locale";

const today = startOfToday();

export default function DatePickerExample() {
  return (
    <>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          placeholder="Choisir une date"
          defaultValue={addDays(today, 10)}
          locale={fr}
          weekStartsOn={1}
        />
      </div>
      <div className="w-full sm:max-w-xs">
        <DatePicker
          label="Date"
          placeholder="Datum auswählen"
          defaultValue={addDays(today, 10)}
          locale={de}
          weekStartsOn={1}
        />
      </div>
    </>
  );
}
