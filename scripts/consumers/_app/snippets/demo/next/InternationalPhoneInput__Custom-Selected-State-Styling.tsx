"use client";

import { useState } from "react";
import { InternationalPhoneInput, type PhoneNumberData } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  const [customSelectedValue, setCustomSelectedValue] = useState<PhoneNumberData | undefined>();
  return (
    <div className="w-full sm:max-w-md">
      <InternationalPhoneInput
        aria-label="Phone number"
        value={customSelectedValue}
        onValueChange={setCustomSelectedValue}
        placeholder="Phone number"
        classes={{
          root: "flex flex-col gap-1",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          /* Replaces the library's input classes, so it restates their shrinking,
             error/valid borders, 16px touch text (no iOS zoom) and RTL alignment. */
          input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus data-[error]:border-cl-error data-[valid]:border-cl-success rtl:text-right dark:[color-scheme:dark]",
          countrySelect: {
            itemIndicator: "w-4 h-4 shrink-0 text-cl-success"
          },
        }}
      />
    </div>
  );
}
