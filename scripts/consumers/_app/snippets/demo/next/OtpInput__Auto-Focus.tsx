"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  const [showAutoFocus, setShowAutoFocus] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      {
        showAutoFocus && (
          <OtpInput
            autoFocusFirst
            label="Verification code"
            classes={{
              group: "flex items-center gap-2",
              input: "w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-border-input hover:border-cl-border-input-hover text-cl-text focus:border-cl-border-input-focus focus:ring-2 focus:ring-cl-accent/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-cl-border-input data-[error]:border-cl-error data-[valid]:border-cl-success data-[error]:focus:border-cl-border-input-focus data-[valid]:focus:border-cl-border-input-focus",
              label: "block text-sm font-medium mb-2 text-cl-text-secondary",
              separator: "text-lg select-none text-cl-text-tertiary",
            }}
          />
        )
      }
      <Button
        type="button"
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:bg-cl-bg-hover hover:border-cl-border-input-hover cursor-pointer pointer-coarse:min-h-11"
        onClick={() => setShowAutoFocus((shown) => !shown)}
      >
        {showAutoFocus ? "Unmount to try again" : "Mount an auto-focused OtpInput"}
      </Button>
    </div>
  );
}
