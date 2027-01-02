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
  const [autoStep, setAutoStep] = useState<number>(2);
  return (
    <div className="w-full space-y-3">
      <Stepper
        steps={basicSteps}
        value={autoStep}
        onValueChange={(id) => setAutoStep(id as number)}
        activationMode="automatic"
        loop
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        Arrow keys move focus and activate the step in one action
      </p>
    </div>
  );
}
