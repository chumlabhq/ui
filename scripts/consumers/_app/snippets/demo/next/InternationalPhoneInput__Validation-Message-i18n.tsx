"use client";

import { useState } from "react";
import { InternationalPhoneInput, type PhoneNumberData } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  const [i18nValue, setI18nValue] = useState<PhoneNumberData | undefined>();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
      <div>
        <span
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Spanish
        </span>
        <div className="mt-2">
          <InternationalPhoneInput
            label="Teléfono"
            value={i18nValue}
            onValueChange={setI18nValue}
            validationMessage="Por favor ingrese un número válido"
            placeholder="Ingrese número de teléfono"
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
        </div>
      </div>
      <div>
        <span
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          ReactNode message
        </span>
        <div className="mt-2">
          <InternationalPhoneInput
            label="Phone Number"
            validationMessage={
              <span className="flex items-center gap-1">
                <span>⚠️</span> Invalid number — check length
              </span>
            }
            placeholder="Phone number"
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
        </div>
      </div>
    </div>
  );
}
