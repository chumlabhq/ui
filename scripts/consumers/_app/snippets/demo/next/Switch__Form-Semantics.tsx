"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [formSwitch, setFormSwitch] = useState(false);
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  return (
    <form
      className="space-y-4"
      onSubmit={
        (e) => {
          e.preventDefault();
          setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
        }
      }
    >
      <Switch
        id="notifications-switch"
        name="notifications"
        value="yes"
        label="Enable notifications"
        checked={formSwitch}
        onCheckedChange={setFormSwitch}
        classes={{
          label: "text-sm font-medium text-cl-text cursor-pointer data-[disabled]:cursor-not-allowed",
          description: "text-xs text-cl-text-secondary",
          thumb:
            "inline-flex items-center justify-center transform h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-200 motion-reduce:transition-none",
        }}
      />
      <Button
        type="submit"
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
      >
        Submit Form
      </Button>
      <div
        className="block whitespace-pre-wrap break-all rounded-cl-md border border-cl-border bg-cl-bg-elevated p-3 font-mono text-xs text-cl-text"
      >
        {`onSubmit: ${formSubmit}`}
      </div>
    </form>
  );
}
