"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";

export default function InputExample() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [refReadValue, setRefReadValue] = useState("not fired yet");
  return (
    <div className="space-y-4 w-full sm:max-w-sm">
      <Input
        ref={inputRef}
        label="Ref target"
        placeholder="Click buttons below"
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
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
                  if (lbl === "Focus") inputRef.current?.focus();
                  else if (lbl === "Select All") {
                    inputRef.current?.focus();
                    inputRef.current?.select();
                  } else if (lbl === "Get Value")
                    setRefReadValue(JSON.stringify(inputRef.current?.value));
                }
              }
              className="rounded-cl-md bg-cl-text/4 text-cl-text-tertiary hover:bg-cl-bg-hover ring-1 ring-inset ring-border-soft"
            >
              {lbl}
            </Button>
          ))
        }
      </div>
      <div
        className="rounded-cl-md px-3 py-2 text-xs font-mono [overflow-wrap:anywhere] [contain:inline-size] bg-cl-bg-elevated text-cl-text-tertiary [unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]"
      >
        {`ref.current.value: ${refReadValue}`}
      </div>
    </div>
  );
}
