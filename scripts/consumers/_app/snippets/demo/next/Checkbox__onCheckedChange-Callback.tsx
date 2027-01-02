"use client";

import { useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [onCheckedChangeDemo, setOnCheckedChangeDemo] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Checkbox
        label="Subscribe to newsletter"
        onCheckedChange={setOnCheckedChangeDemo}
        checked={onCheckedChangeDemo}
        size="md"
        shape="rounded"
      />
      <p className="text-xs font-mono text-cl-text-secondary">
        {`Checked: ${String(onCheckedChangeDemo)}`}
      </p>
    </div>
  );
}
