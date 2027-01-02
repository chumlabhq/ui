import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Checkbox label="Email notifications" disabled size="md" shape="rounded" />
      <Checkbox label="SMS notifications" disabled checked size="md" shape="rounded" />
    </div>
  );
}
