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
  const [connectorStep, setConnectorStep] = useState<number>(2);
  return (
    <Stepper
      steps={basicSteps}
      value={connectorStep}
      onValueChange={(id) => setConnectorStep(id as number)}
      isStepClickable={() => true}
      showConnectors={false}
      classes={{ list: "flex items-center gap-3 sm:gap-4" }}
    />
  );
}
