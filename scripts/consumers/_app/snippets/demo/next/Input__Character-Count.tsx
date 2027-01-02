"use client";

import { useState } from "react";
import { Input } from "@chumlab/ui/input";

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

export default function InputExample() {
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  const userOk = username.length >= 3;
  const userBad = username.length > 0 && username.length < 3;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:max-w-2xl">
      <Input
        label="Bio"
        placeholder="Tell us about yourself..."
        maxLength={100}
        showCount
        value={bio}
        onChange={(e) => setBio(e.target.value)}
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
      <Input
        label="Username"
        placeholder="max 20 chars"
        maxLength={20}
        showCount
        clearable
        onClear={() => setUsername("")}
        prefix="@"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        success={userOk}
        successMessage={
          <>
            <CheckIcon /> Username available
          </>
        }
        error={userBad}
        errorMessage={
          <>
            <AlertIcon /> Minimum 3 characters
          </>
        }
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
    </div>
  );
}
