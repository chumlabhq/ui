"use client";

import { useState } from "react";
import { Stepper } from "@chumlab/ui/stepper";

export default function StepperExample() {
  const [customStep, setCustomStep] = useState<number>(2);
  return (
    <Stepper
      steps={
        [
          { id: 1, label: "Design" },
          { id: 2, label: "Develop" },
          { id: 3, label: "Deploy" }
        ]
      }
      value={customStep}
      onValueChange={(id) => setCustomStep(id as number)}
      isStepClickable={() => true}
      classes={{
        trigger: "flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-cl-lg border-2 border-transparent transition-all hover:border-cl-border-input-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent",
        // Each data-[state] token replaces the default one for that state;
        // a plain bg- or text- utility here would override every state at once.
        itemIndicator: "shrink-0 rounded-cl-lg flex items-center justify-center data-[state=active]:bg-cl-accent data-[state=active]:text-cl-on-accent data-[state=active]:ring-2 data-[state=active]:ring-cl-accent/30 data-[state=completed]:bg-cl-accent data-[state=completed]:text-cl-on-accent data-[state=inactive]:bg-cl-bg-hover data-[state=inactive]:text-cl-text-secondary",
        itemIcon: "w-5 h-5",
        itemText: "text-xs sm:text-sm font-semibold data-[state=active]:text-cl-accent data-[state=completed]:text-cl-text data-[state=inactive]:text-cl-text-tertiary",
      }}
    />
  );
}
