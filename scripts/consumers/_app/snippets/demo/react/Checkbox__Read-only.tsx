import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      <Checkbox
        label="Two-factor authentication"
        description="Required by your organization"
        readOnly
        checked
        size="md"
        shape="rounded"
      />
      <Checkbox
        label="Marketing emails"
        description="Managed in your account settings"
        readOnly
        size="md"
        shape="rounded"
      />
    </div>
  );
}
