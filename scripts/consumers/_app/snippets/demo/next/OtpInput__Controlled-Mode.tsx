"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  const [controlled, setControlled] = useState("123");
  return (
    <>
      <div
        className="w-full mb-3 p-3 rounded-cl-md flex flex-wrap items-center gap-3 bg-cl-bg-elevated"
      >
        <span className="text-xs font-medium text-cl-text-secondary" dir="auto">Value:</span>
        <span className="text-sm font-mono text-cl-text-secondary" dir="ltr">
          &quot;{controlled}&quot;
        </span>
        <Button
          className="ms-auto px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:bg-cl-bg-hover hover:border-cl-border-input-hover cursor-pointer pointer-coarse:min-h-11"
          onClick={() => setControlled("")}
        >
          Clear
        </Button>
        <Button
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 cursor-pointer pointer-coarse:min-h-11"
          onClick={() => setControlled("123456")}
        >
          Set 123456
        </Button>
      </div>
      <OtpInput
        value={controlled}
        onValueChange={setControlled}
        classes={{
          group: "flex items-center gap-2",
          input: "w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-border-input hover:border-cl-border-input-hover text-cl-text focus:border-cl-border-input-focus focus:ring-2 focus:ring-cl-accent/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-cl-border-input data-[error]:border-cl-error data-[valid]:border-cl-success data-[error]:focus:border-cl-border-input-focus data-[valid]:focus:border-cl-border-input-focus",
          label: "block text-sm font-medium mb-2 text-cl-text-secondary",
          separator: "text-lg select-none text-cl-text-tertiary",
        }}
      />
    </>
  );
}
