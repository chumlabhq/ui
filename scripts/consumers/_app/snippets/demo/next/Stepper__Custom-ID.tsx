"use client";

import { useState } from "react";
import { type Step, Stepper } from "@chumlab/ui/stepper";

const basicSteps: Step[] = [
  { id: 1, label: "Step 1" },
  { id: 2, label: "Step 2" },
  { id: 3, label: "Step 3" },
  { id: 4, label: "Step 4" },
];

export default function StepperExample() {
  const [customIdStep, setCustomIdStep] = useState<number>(2);
  return (
    <div className="w-full space-y-2">
      <Stepper
        id="checkout-stepper"
        steps={basicSteps}
        value={customIdStep}
        onValueChange={(id) => setCustomIdStep(id as number)}
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        Root element has{" "}
        <code
          className="px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary"
        >
          id=&quot;checkout-stepper&quot;
        </code>
      </p>
    </div>
  );
}
