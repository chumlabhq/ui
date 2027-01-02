"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const LockIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const MailIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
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
  const [registrationSubmit, setRegistrationSubmit] = useState("not fired yet");
  const [email2, setEmail2] = useState("");
  const [username2, setUsername2] = useState("");
  const email2Ok = email2.length > 0 && isEmail(email2);
  const email2Bad = email2.length > 0 && !email2Ok;
  const user2Ok = username2.length >= 3;
  const user2Bad = username2.length > 0 && username2.length < 3;
  return (
    <>
      <form
        onSubmit={
          (e) => {
            e.preventDefault();
            setRegistrationSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
          }
        }
        className="w-full sm:w-md space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            name="firstName"
            label="First name"
            placeholder="John"
            required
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
            name="lastName"
            label="Last name"
            placeholder="Doe"
            required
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
        <Input
          label="Username"
          placeholder="johndoe"
          required
          prefix="@"
          clearable
          maxLength={20}
          showCount
          name="username"
          onClear={() => setUsername2("")}
          value={username2}
          onChange={(e) => setUsername2(e.target.value)}
          success={user2Ok}
          successMessage={
            <>
              <CheckIcon /> Available
            </>
          }
          error={user2Bad}
          errorMessage={
            <>
              <AlertIcon /> Min 3 characters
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
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          required
          startIcon={<MailIcon className="text-cl-text-tertiary" />}
          clearable
          name="email"
          onClear={() => setEmail2("")}
          value={email2}
          onChange={(e) => setEmail2(e.target.value)}
          success={email2Ok}
          successMessage={
            <>
              <CheckIcon /> Valid
            </>
          }
          error={email2Bad}
          errorMessage={
            <>
              <AlertIcon /> Invalid format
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
        <Input
          name="password"
          label="Password"
          type="password"
          placeholder="Min 8 characters"
          minLength={8}
          required
          startIcon={<LockIcon className="text-cl-text-tertiary" />}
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
          name="website"
          label="Website"
          placeholder="yoursite"
          prefix="https://"
          suffix=".com"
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
        <Button
          type="submit"
          fullWidth
          className="bg-cl-text text-cl-bg hover:opacity-90 shadow-lg shadow-accent/20"
        >
          Create Account
        </Button>
      </form>
      <div
        className="rounded-cl-md px-3 py-2 text-xs font-mono [overflow-wrap:anywhere] [contain:inline-size] bg-cl-bg-elevated text-cl-text-tertiary [unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]"
      >
        {`onSubmit: ${registrationSubmit}`}
      </div>
    </>
  );
}
