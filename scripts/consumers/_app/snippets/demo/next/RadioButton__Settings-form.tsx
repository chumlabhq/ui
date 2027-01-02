import { type ReactNode, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Checkbox } from "@chumlab/ui/checkbox";
import { RadioButton, RadioGroup } from "@chumlab/ui/radio-button";
import { Switch } from "@chumlab/ui/switch";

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

export default function RadioButtonExample() {
  return (
    <div className="w-full">
      <FormDemo onEmpty="Nothing here is required: every setting has a default.">
        <RadioGroup name="theme" label="Theme" defaultValue="system">
          <RadioButton value="light" label="Light" />
          <RadioButton value="dark" label="Dark" />
          <RadioButton value="system" label="Match the system" />
        </RadioGroup>
        <Switch name="digest" value="weekly" label="Weekly email digest" defaultChecked />
        <Checkbox name="beta" label="Try features before they ship" />
      </FormDemo>
    </div>
  );
}
