"use client";

import { useState } from "react";
import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  const [feedback, setFeedback] = useState("");
  return (
    <div className="w-full max-w-md space-y-3">
      <TextArea
        label="Message"
        placeholder="Watch the value below..."
        value={feedback}
        onValueChange={setFeedback}
        clearable
        onClear={() => setFeedback("")}
        classes={{
          control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
          input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
      <div
        className="rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary"
      >
        <span dir="ltr">
          {`value: ${JSON.stringify(feedback)}`}
        </span>
      </div>
    </div>
  );
}
