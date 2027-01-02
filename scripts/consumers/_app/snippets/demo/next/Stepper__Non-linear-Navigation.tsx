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
  const [nonLinearStep, setNonLinearStep] = useState<number>(2);
  return (
    <div className="w-full space-y-2">
      <Stepper
        steps={basicSteps}
        value={nonLinearStep}
        onValueChange={(id) => setNonLinearStep(id as number)}
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        All steps are clickable regardless of status
      </p>
    </div>
  );
}
