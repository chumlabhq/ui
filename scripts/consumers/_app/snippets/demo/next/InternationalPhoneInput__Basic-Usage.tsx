"use client";

import { useState } from "react";
import { InternationalPhoneInput, type PhoneNumberData } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  const [basicValue, setBasicValue] = useState<PhoneNumberData | undefined>();
  return (
    <div className="w-full sm:max-w-md">
      <InternationalPhoneInput
        aria-label="Phone number"
        value={basicValue}
        onValueChange={setBasicValue}
        placeholder="Phone number"
      />
      <div
        className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono break-all bg-cl-bg-elevated text-cl-text-tertiary"
      >
        {`onValueChange: ${basicValue ? JSON.stringify(basicValue) : "not fired yet"}`}
      </div>
    </div>
  );
}
