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
  const [fullWidthStep, setFullWidthStep] = useState<number>(2);
  return (
    <Stepper
      steps={basicSteps}
      value={fullWidthStep}
      onValueChange={(id) => setFullWidthStep(id as number)}
      isStepClickable={() => true}
      fullWidth
    />
  );
}
