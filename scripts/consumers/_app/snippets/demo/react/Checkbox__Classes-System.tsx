import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Checkbox
        label="Mark as done"
        checked
        classes={{
          control: "inline-flex items-center justify-center border-2 transition-colors cursor-pointer bg-cl-success border-cl-success text-cl-on-accent",
          label: "text-sm font-medium text-cl-success",
        }}
        size="md"
        shape="rounded"
      />
      <Checkbox
        label="Pin to top"
        checked
        classes={{
          control: "inline-flex items-center justify-center border-2 transition-colors cursor-pointer bg-cl-accent-bg border-cl-accent text-cl-accent",
          label: "text-sm font-medium text-cl-accent",
        }}
        size="md"
        shape="circle"
      />
    </div>
  );
}
