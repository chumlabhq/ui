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
  const [preventStep, setPreventStep] = useState<number>(1);
  const [preventMessage, setPreventMessage] = useState("");
  return (
    <div className="w-full space-y-3">
      <Stepper
        steps={basicSteps}
        value={preventStep}
        onValueChange={
          (id) => {
            setPreventStep(id as number);
            setPreventMessage("");
          }
        }
        beforeStepChange={
          (nextId) => {
            const nextIndex = basicSteps.findIndex((s) => s.id === nextId);
            const currentIndex = basicSteps.findIndex(
              (s) => s.id === preventStep,
            );
            const allowed = nextIndex <= currentIndex + 1;
            setPreventMessage(
              allowed
                ? ""
                : `Step ${nextIndex + 1} is blocked: you can move ahead one step at a time, to Step ${currentIndex + 2}.`,
            );
            return allowed;
          }
        }
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        Click any step &mdash; cannot skip ahead more than one step at a time
      </p>
      <p role="status" aria-live="polite" className="text-sm text-cl-error min-h-5">
        {preventMessage}
      </p>
    </div>
  );
}
