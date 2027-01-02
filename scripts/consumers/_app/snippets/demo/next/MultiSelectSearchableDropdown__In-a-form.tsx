import { type ReactNode, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

function FormDemo({
  children,
  onEmpty,
  className = "sm:max-w-sm",
}: {
  children: ReactNode;
  onEmpty: string;
  /** Replaces the form's width cap. Inside a dialog, pass `sm:max-w-none` so it fills the panel. */
  className?: string;
}) {
  const [submitted, setSubmitted] = useState<string[] | null>(null);
  return (
    <form
      className={`w-full space-y-4 ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`));
      }}
      onReset={() => setSubmitted(null)}
    >
      {children}
      {/* <bdi>, not dir on the element: the English keeps its full stop at
          its end in an RTL page while the text still starts at the page's start. */}
      <p className="text-sm text-cl-text-secondary">
        <bdi>{onEmpty}</bdi>
      </p>
      <div className="flex gap-2">
        <Button type="submit" className="bg-cl-text text-cl-bg hover:opacity-90 pointer-coarse:min-h-11">
          Submit
        </Button>
        <Button type="reset" className="border border-cl-border bg-cl-bg-elevated text-cl-text hover:border-cl-border-input pointer-coarse:min-h-11">
          Reset
        </Button>
      </div>
      <output
        aria-live="polite"
        aria-label="What the form submitted"
        className="block whitespace-pre-wrap break-all rounded-cl-md border border-cl-border bg-cl-bg-elevated p-3 font-mono text-xs text-cl-text"
      >
        <bdi>{submitted === null ? "Nothing submitted yet." : submitted.length ? submitted.join("\n") : "(no entries)"}</bdi>
      </output>
    </form>
  );
}

export default function MultiSelectSearchableDropdownExample() {
  return (
    <FormDemo
      onEmpty="Submit with nothing selected: a required field needs one value, so the submit is blocked and focus moves to the trigger. It submits one entry per selected value, as a native multiple select does."
    >
      <MultiSelectSearchableDropdown
        name="fruits"
        label="Fruits"
        required
        options={[{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }, { value: "c", label: "Cherry" }]}
      />
    </FormDemo>
  );
}
