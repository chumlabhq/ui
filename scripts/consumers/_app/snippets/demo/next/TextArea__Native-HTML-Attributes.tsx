"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  const [wrapSubmit, setWrapSubmit] = useState("not fired yet");
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
      <TextArea
        label="Code snippet"
        placeholder="Code snippets, IDs..."
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={3}
        classes={{
          control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
          input: "w-full bg-transparent outline-none resize-none text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
      <form
        className="space-y-2"
        onSubmit={
          (e) => {
            e.preventDefault();
            setWrapSubmit(
              JSON.stringify(new FormData(e.currentTarget).get("wrapped") ?? ""),
            );
          }
        }
      >
        <TextArea
          name="wrapped"
          label='Message (wrap="hard")'
          placeholder="Type a long line, then Submit..."
          wrap="hard"
          rows={3}
          classes={{
            control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
            input: "w-full bg-transparent outline-none resize-none text-cl-text placeholder:text-cl-text-tertiary",
            label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
            description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
            message: "text-xs mt-1.5 flex items-center gap-1.5",
            count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
          }}
          className="flex flex-col"
        />
        <Button
          type="submit"
          size="sm"
          className="rounded-cl-md bg-cl-text/4 text-cl-text-tertiary hover:bg-cl-bg-hover ring-1 ring-inset ring-border-soft pointer-coarse:min-h-11"
        >
          Submit
        </Button>
        <div
          className="rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary whitespace-pre-wrap [overflow-wrap:anywhere]"
        >
          <span dir="ltr">
            {`submitted: ${wrapSubmit}`}
          </span>
        </div>
      </form>
    </div>
  );
}
