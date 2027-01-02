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
  const [loopStep, setLoopStep] = useState<number>(2);
  return (
    <div className="w-full space-y-3">
      <Stepper
        steps={basicSteps}
        value={loopStep}
        onValueChange={(id) => setLoopStep(id as number)}
        loop
        isStepClickable={() => true}
      />
      <p className="text-sm text-cl-text-secondary">
        {"Use "}
        <kbd
          className="px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary"
        >
          {"\u2190"}
        </kbd>{" "}
        <kbd
          className="px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary"
        >
          {"\u2192"}
        </kbd>
        {" to move focus, "}
        <kbd
          className="px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary"
        >
          Enter
        </kbd>
        {" / "}
        <kbd
          className="px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary"
        >
          Space
        </kbd>
        {" to activate. Focus loops from last to first and first to last."}
      </p>
    </div>
  );
}
