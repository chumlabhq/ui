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
  const [uncontrolledStepChange, setUncontrolledStepChange] = useState("not fired yet");
  return (
    <>
      <Stepper
        steps={basicSteps}
        defaultValue={2}
        onValueChange={(id) => setUncontrolledStepChange(JSON.stringify(id))}
        isStepClickable={() => true}
      />
      <div
        className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
      >
        {`onValueChange: ${uncontrolledStepChange}`}
      </div>
    </>
  );
}
