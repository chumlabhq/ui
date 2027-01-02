"use client";

import { useState } from "react";
import { InternationalPhoneInput, type PhoneNumberData } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  const [purpleFocusValue, setPurpleFocusValue] = useState<PhoneNumberData | undefined>();
  const [greenFocusValue, setGreenFocusValue] = useState<PhoneNumberData | undefined>();
  const [orangeFocusValue, setOrangeFocusValue] = useState<PhoneNumberData | undefined>();
  return (
    <div className="flex flex-wrap gap-8">
      <div className="w-full sm:max-w-md">
        <span
          id="phone-theme-accent"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Accent theme
        </span>
        <div className="mt-2">
          <InternationalPhoneInput
            aria-labelledby="phone-theme-accent"
            value={purpleFocusValue}
            onValueChange={setPurpleFocusValue}
            placeholder="Phone number"
            classes={{
              root: "flex flex-col gap-1",
              label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
              input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus",
              countrySelect: {
                item: "flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-accent/10 data-[highlighted]:bg-cl-accent/10 text-cl-text-chrome",
                itemIndicator: "w-4 h-4 shrink-0 text-cl-accent"
              },
            }}
          />
        </div>
      </div>
      <div className="w-full sm:max-w-md">
        <span
          id="phone-theme-green"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Green theme
        </span>
        <div className="mt-2">
          <InternationalPhoneInput
            aria-labelledby="phone-theme-green"
            value={greenFocusValue}
            onValueChange={setGreenFocusValue}
            placeholder="Phone number"
            classes={{
              root: "flex flex-col gap-1",
              label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
              input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-success focus:border-cl-success",
              countrySelect: {
                item: "flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-success-bg data-[highlighted]:bg-cl-success-bg text-cl-text-chrome",
                itemIndicator: "w-4 h-4 shrink-0 text-cl-success"
              },
            }}
          />
        </div>
      </div>
      <div className="w-full sm:max-w-md">
        <span
          id="phone-theme-orange"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Orange theme
        </span>
        <div className="mt-2">
          <InternationalPhoneInput
            aria-labelledby="phone-theme-orange"
            value={orangeFocusValue}
            onValueChange={setOrangeFocusValue}
            placeholder="Phone number"
            classes={{
              root: "flex flex-col gap-1",
              label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
              input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 text-cl-text placeholder:text-cl-text-tertiary border-cl-border-input bg-cl-bg-input focus:ring-2 focus:ring-cl-warning focus:border-cl-warning",
              countrySelect: {
                item: "flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-cl-warning/15 data-[highlighted]:bg-cl-warning/15 text-cl-text-chrome",
                itemIndicator: "w-4 h-4 shrink-0 text-cl-warning"
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
