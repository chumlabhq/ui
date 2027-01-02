import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-col gap-3">
      <Checkbox label="First option" defaultChecked />
      <Checkbox label="Second option" />
      <Checkbox label="Third option" disabled />
    </div>
  );
}
