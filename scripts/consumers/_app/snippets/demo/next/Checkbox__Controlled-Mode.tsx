"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [controlled, setControlled] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        label="Remember me"
        checked={controlled}
        onCheckedChange={setControlled}
        size="md"
        shape="rounded"
      />
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs font-mono text-cl-text-secondary">
          {`State: ${String(controlled)}`}
        </p>
        <Button
          size="sm"
          className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
          onClick={() => setControlled((prev) => !prev)}
        >
          Toggle Externally
        </Button>
      </div>
    </div>
  );
}
