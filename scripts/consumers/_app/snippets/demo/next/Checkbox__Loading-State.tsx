"use client";

import { useRef, useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [sms, setSms] = useState(true);
  const [smsSaving, setSmsSaving] = useState(false);
  const smsTimer = useRef<number | undefined>(undefined);
  return (
    <div className="flex flex-col gap-4">
      <Checkbox
        label="Email notifications"
        description="Always loading, for reference"
        loading
        checked
        size="md"
        shape="rounded"
      />
      <Checkbox
        label="SMS notifications"
        description={smsSaving ? "Saving…" : "Click to save a change"}
        loading={smsSaving}
        checked={sms}
        onCheckedChange={
          (next) => {
            setSms(next);
            setSmsSaving(true);
            window.clearTimeout(smsTimer.current);
            smsTimer.current = window.setTimeout(() => setSmsSaving(false), 1500);
          }
        }
        size="md"
        shape="rounded"
      />
    </div>
  );
}
