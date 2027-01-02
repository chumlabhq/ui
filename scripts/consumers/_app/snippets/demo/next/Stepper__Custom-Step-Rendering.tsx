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
  const [renderStepStep, setRenderStepStep] = useState<number>(2);
  return (
    <Stepper
      steps={basicSteps}
      value={renderStepStep}
      onValueChange={(id) => setRenderStepStep(id as number)}
      isStepClickable={() => true}
      renderStep={
        (props, defaultElement) => {
          if (props.status === "active") {
            return (
              <li
                key={props.step.id}
                // From sm up the negative margin is the default step's
                // overhang, so this step takes no more room than the one
                // it replaces. Below sm that overhang would run the narrow
                // phone connectors (px-0.5 ps-1) into the bordered box, so
                // it shrinks to the 2 px the end-side connector's ps-1 can
                // spare, and the box's padding and gap are trimmed to pay
                // back the rest. Both lines then stop 2 px short of the box.
                // The box keeps an even 4 px inset on all four sides below
                // sm (p-1): with the circle at 28 px the four-step row still
                // fits a 390 px phone, with each line at its 6 px minimum.
                className="shrink-0 -me-0.5 sm:-mx-1.5"
                data-status={props.status}
                aria-current="step"
              >
                <div
                  className="flex items-center gap-0.5 sm:gap-2 p-1 sm:px-3 sm:py-2 rounded-cl-lg bg-cl-accent-surface border border-cl-border-input-focus"
                >
                  <div
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold bg-cl-accent text-cl-on-accent"
                  >
                    {props.index + 1}
                  </div>
                  <span
                    className="text-sm font-semibold max-sm:text-xs text-cl-accent"
                  >
                    {typeof props.step.label === "string"
                      ? props.step.label
                      : `Step ${props.index + 1}`}
                  </span>
                </div>
              </li>
            );
          }
          return defaultElement;
        }
      }
    />
  );
}
