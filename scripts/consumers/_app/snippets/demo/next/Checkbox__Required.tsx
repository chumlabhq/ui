"use client";

import { useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [agreed, setAgreed] = useState(false);
  return (
    <Checkbox
      label="I agree to the privacy policy"
      required
      checked={agreed}
      onCheckedChange={setAgreed}
      size="md"
      shape="rounded"
    />
  );
}
