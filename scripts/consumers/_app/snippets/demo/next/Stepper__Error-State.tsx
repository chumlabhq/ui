"use client";

import { useState } from "react";
import { type StepStatus, Stepper } from "@chumlab/ui/stepper";

const errorGetStatus = (
  _stepId: string | number,
  index: number,
  activeIndex: number,
): StepStatus => {
  if (index === 1 && index >= activeIndex) return "error";
  if (index < activeIndex) return "completed";
  if (index === activeIndex) return "active";
  return "pending";
};

export default function StepperExample() {
  const [errorStep, setErrorStep] = useState<number>(2);
  return (
    <Stepper
      steps={
        [
          { id: 1, label: "Account" },
          { id: 2, label: "Verification" },
          { id: 3, label: "Complete" }
        ]
      }
      value={errorStep}
      onValueChange={(id) => setErrorStep(id as number)}
      getStepStatus={errorGetStatus}
      isStepClickable={() => true}
    />
  );
}
