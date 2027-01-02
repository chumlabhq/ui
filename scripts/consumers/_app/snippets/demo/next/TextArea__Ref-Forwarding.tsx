"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [refReadValue, setRefReadValue] = useState("not fired yet");
  return (
    <div className="space-y-4 w-full max-w-md">
      <TextArea
        ref={textAreaRef}
        aria-label="Note"
        placeholder="Click buttons below"
        classes={{
          control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
          input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
      />
      <div className="flex gap-2 flex-wrap">
        {
          (["Focus", "Select All", "Get Value"] as const).map((lbl) => (
            <Button
              key={lbl}
              size="sm"
              onClick={
                () => {
                  if (lbl === "Focus") textAreaRef.current?.focus();
                  else if (lbl === "Select All") {
                    textAreaRef.current?.focus();
                    textAreaRef.current?.select();
                  } else if (lbl === "Get Value")
                    setRefReadValue(JSON.stringify(textAreaRef.current?.value));
                }
              }
              className="rounded-cl-md bg-cl-text/4 text-cl-text-tertiary hover:bg-cl-bg-hover ring-1 ring-inset ring-border-soft pointer-coarse:min-h-11"
            >
              {lbl}
            </Button>
          ))
        }
      </div>
      <div
        className="rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary"
      >
        <span dir="ltr">
          {`ref.current.value: ${refReadValue}`}
        </span>
      </div>
    </div>
  );
}
