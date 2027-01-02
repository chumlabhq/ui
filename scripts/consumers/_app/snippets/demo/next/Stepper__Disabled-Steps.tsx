"use client";

import { useState } from "react";
import { type StepStatus, Stepper } from "@chumlab/ui/stepper";

const skipDisabledGetStatus = (
  stepId: string | number,
  index: number,
  activeIndex: number,
): StepStatus => {
  if (stepId === 3 && index < activeIndex) return "pending";
  if (index < activeIndex) return "completed";
  if (index === activeIndex) return "active";
  return "pending";
};

export default function StepperExample() {
  const [disabledStepsStep, setDisabledStepsStep] = useState<number>(2);
  return (
    <Stepper
      steps={
        [
          { id: 1, label: "Step 1" },
          { id: 2, label: "Step 2" },
          { id: 3, label: "Step 3", disabled: true },
          { id: 4, label: "Step 4" }
        ]
      }
      value={disabledStepsStep}
      onValueChange={(id) => setDisabledStepsStep(id as number)}
      getStepStatus={skipDisabledGetStatus}
      isStepClickable={() => true}
      classes={{ separator: "data-[next-status=active]:bg-cl-accent" }}
    />
  );
}
