"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { InternationalPhoneInput, type PhoneNumberData } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  const [controlledResetValue, setControlledResetValue] = useState<PhoneNumberData | undefined>();
  return (
    <div className="w-full sm:max-w-md space-y-4">
      <InternationalPhoneInput
        label="Phone Number"
        value={controlledResetValue}
        onValueChange={setControlledResetValue}
        classes={{
          root: "flex flex-col gap-1",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          /* Replaces the library's input classes, so it restates their shrinking,
             error/valid borders, 16px touch text (no iOS zoom) and RTL alignment. */
          input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus data-[error]:border-cl-error data-[valid]:border-cl-success rtl:text-right dark:[color-scheme:dark]",
          countrySelect: {
                   trigger: "flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] border-cl-border-input bg-cl-bg-input hover:bg-cl-bg-hover text-cl-text-chrome",
                   content: "w-72 rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-text/10",
                   searchControl: "flex items-center gap-2 px-3 py-2 border-b border-cl-text/10",
                   searchInput: "flex-1 bg-transparent focus:outline-none text-sm text-cl-text placeholder:text-cl-text-tertiary",
                   list: "max-h-60 overflow-y-auto",
                   item: "flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-bg-hover text-cl-text-chrome",
                   icon: "w-4 h-4 shrink-0 transition-transform duration-200",
                   itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
                   searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
                   empty: "px-3 py-4 text-sm text-center text-cl-text-tertiary"
                 },
        }}
      />
      <div className="flex gap-2 flex-wrap">
        <Button
          type="button"
          className="px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={() => setControlledResetValue(undefined)}
        >
          Clear
        </Button>
        <Button
          type="button"
          className="px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={
            () =>
            setControlledResetValue({
              countryCode: "US",
              phoneNumber: "5551234567",
              fullNumber: "+15551234567",
              isValid: true
            })
          }
        >
          Set US Number
        </Button>
        <Button
          type="button"
          className="px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={
            () =>
            setControlledResetValue({
              countryCode: "GB",
              phoneNumber: "2071234567",
              fullNumber: "+442071234567",
              isValid: true
            })
          }
        >
          Set UK Number
        </Button>
      </div>
      {
        controlledResetValue?.phoneNumber && (
          <div
            className="rounded-cl-md px-3 py-2 text-xs font-mono break-words bg-cl-bg-elevated text-cl-text-tertiary"
          >
            {`${controlledResetValue.fullNumber} | ${controlledResetValue.isValid ? "Valid" : "Invalid"}`}
          </div>
        )
      }
    </div>
  );
}
