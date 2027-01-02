"use client";

import { useState } from "react";
import { type Step, Stepper } from "@chumlab/ui/stepper";

const tooltipSteps: Step[] = [
  { id: 1, label: "Step 1", tooltip: "This is the first step" },
  { id: 2, label: "Step 2", tooltip: "Complete the second step here" },
  { id: 3, label: "Step 3", tooltip: "Almost done!" },
  { id: 4, label: "Step 4", tooltip: "Final step - you're done!" },
];

export default function StepperExample() {
  const [tooltipStep, setTooltipStep] = useState<number>(2);
  return (
    <div className="w-full space-y-3">
      <Stepper
        steps={tooltipSteps}
        value={tooltipStep}
        onValueChange={(id) => setTooltipStep(id as number)}
        showTooltips
        tooltipDefaults={{ side: "top", delayDuration: 100 }}
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        Hover over or focus a step (tap it on touch) to see the tooltip
      </p>
    </div>
  );
}
