"use client";

import { useState } from "react";
import { TextArea } from "@chumlab/ui/textarea";

const wrapperFor = (err: boolean, ok: boolean) =>
  err ? "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-error shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-error/50" : ok ? "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-success shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-success/50" : "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus";

const CheckIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const AlertIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

export default function TextAreaExample() {
  const [bio2, setBio2] = useState("");
  const bio2Ok = bio2.length >= 10;
  const bio2Bad = bio2.length > 0 && bio2.length < 10;
  return (
    <div className="w-full max-w-md">
      <TextArea
        label="Bio"
        placeholder="Tell us about yourself..."
        maxLength={200}
        showCount
        clearable
        value={bio2}
        onChange={(e) => setBio2(e.target.value)}
        onClear={() => setBio2("")}
        error={bio2Bad}
        errorMessage={
          <>
            <AlertIcon /> At least 10 characters required
          </>
        }
        success={bio2Ok}
        successMessage={
          <>
            <CheckIcon /> Looks great!
          </>
        }
        classes={{
          control: wrapperFor(bio2Bad, bio2Ok),
          input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
    </div>
  );
}
