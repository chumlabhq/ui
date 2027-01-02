"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { type Step, Stepper } from "@chumlab/ui/stepper";

const basicSteps: Step[] = [
  { id: 1, label: "Step 1" },
  { id: 2, label: "Step 2" },
  { id: 3, label: "Step 3" },
  { id: 4, label: "Step 4" },
];

export default function StepperExample() {
  const [refStep, setRefStep] = useState<number>(2);
  const stepperRef = useRef<HTMLDivElement>(null);
  return (
    <div className="w-full space-y-4">
      <Stepper
        ref={stepperRef}
        steps={basicSteps}
        value={refStep}
        onValueChange={(id) => setRefStep(id as number)}
        isStepClickable={() => true}
      />
      <Button
        size="sm"
        onClick={
          () =>
          stepperRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
        }
        className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
      >
        Scroll to Stepper
      </Button>
    </div>
  );
}
