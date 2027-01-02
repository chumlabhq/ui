"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const checkboxRef = useRef<HTMLInputElement>(null);
  const [refFocused, setRefFocused] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
          onClick={() => checkboxRef.current?.focus()}
        >
          Focus Checkbox
        </Button>
        <Button
          size="sm"
          className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
          onClick={() => checkboxRef.current?.click()}
        >
          Toggle via ref.click()
        </Button>
      </div>
      <Checkbox
        ref={checkboxRef}
        label="Accept terms"
        size="md"
        shape="rounded"
        onFocus={() => setRefFocused(true)}
        onBlur={() => setRefFocused(false)}
      />
      <p className="text-xs font-mono text-cl-text-secondary" aria-live="polite">
        {`Focused: ${String(refFocused)}`}
      </p>
    </div>
  );
}
