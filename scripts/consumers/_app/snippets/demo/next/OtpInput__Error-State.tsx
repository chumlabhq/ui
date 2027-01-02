"use client";

import { useState } from "react";
import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  const [errorVal, setErrorVal] = useState("");
  const [errorShown, setErrorShown] = useState(false);
  return (
    <OtpInput
      value={errorVal}
      onValueChange={
        (val) => {
          setErrorVal(val);
          if (val.length === 6) setErrorShown(false);
        }
      }
      onBlur={
        (e) => {
          // Judge the code once the reader leaves the field, not mid-typing.
          if (!e.currentTarget.contains(e.relatedTarget)) setErrorShown(true);
        }
      }
      label="Verification code"
      error={errorShown && errorVal.length > 0 && errorVal.length < 6}
      errorMessage={
        errorShown && errorVal.length > 0 && errorVal.length < 6
          ? "Please enter all 6 digits"
          : undefined
      }
      classes={{
        group: "flex items-center gap-2",
        input: "w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-border-input hover:border-cl-border-input-hover text-cl-text focus:border-cl-border-input-focus focus:ring-2 focus:ring-cl-accent/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-cl-border-input data-[error]:border-cl-error data-[valid]:border-cl-success data-[error]:focus:border-cl-border-input-focus data-[valid]:focus:border-cl-border-input-focus",
        label: "block text-sm font-medium mb-2 text-cl-text-secondary",
        separator: "text-lg select-none text-cl-text-tertiary",
      }}
    />
  );
}
