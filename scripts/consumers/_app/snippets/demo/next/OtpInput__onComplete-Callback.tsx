"use client";

import { useState } from "react";
import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  const [completed, setCompleted] = useState<string | null>(null);
  return (
    <>
      <OtpInput
        onComplete={(val) => setCompleted(val)}
        onValueChange={
          (val) => {
            if (val.length < 6) setCompleted(null);
          }
        }
        classes={{
          group: "flex items-center gap-2",
          input: "w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-border-input hover:border-cl-border-input-hover text-cl-text focus:border-cl-border-input-focus focus:ring-2 focus:ring-cl-accent/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-cl-border-input data-[error]:border-cl-error data-[valid]:border-cl-success data-[error]:focus:border-cl-border-input-focus data-[valid]:focus:border-cl-border-input-focus",
          label: "block text-sm font-medium mb-2 text-cl-text-secondary",
          separator: "text-lg select-none text-cl-text-tertiary",
        }}
      />
      {
        completed && (
          <div
            className="mt-3 px-3 py-2 rounded-cl-md text-sm font-mono bg-cl-success-bg text-cl-text border border-cl-success"
            dir="ltr"
          >
            {`Completed: ${completed}`}
          </div>
        )
      }
    </>
  );
}
