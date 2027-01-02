"use client";

import { useState } from "react";
import { type Step, type StepTooltipConfig, Stepper } from "@chumlab/ui/stepper";

const tooltipConfigSteps: Step[] = [
  {
    id: 1,
    label: "Info",
    tooltip: {
      content: "Hover for more details about this step",
      side: "bottom",
      showArrow: true,
    } as StepTooltipConfig,
  },
  {
    id: 2,
    label: "Settings",
    tooltip: {
      content: (
        <div className="space-y-1">
          <div className="font-semibold">Configure Settings</div>
          <div className="text-cl-text-tertiary text-xs">
            Customize your preferences here
          </div>
        </div>
      ),
      maxWidth: 200,
    } as StepTooltipConfig,
  },
  {
    id: 3,
    label: "Review",
    tooltip: {
      content: "Review all your changes before proceeding",
      side: "top",
      shadow: "xl",
    } as StepTooltipConfig,
  },
];

export default function StepperExample() {
  const [tooltipConfigStep, setTooltipConfigStep] = useState<number>(2);
  return (
    <div className="w-full space-y-3">
      <Stepper
        steps={tooltipConfigSteps}
        value={tooltipConfigStep}
        onValueChange={(id) => setTooltipConfigStep(id as number)}
        showTooltips
        isStepClickable={() => true}
        classes={{
          itemIndicator: "shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 border-transparent transition-colors data-[status=active]:bg-cl-accent data-[status=active]:text-cl-on-accent data-[status=active]:border-cl-border-input-focus data-[status=completed]:bg-cl-accent data-[status=completed]:text-cl-on-accent data-[status=completed]:border-cl-accent data-[status=pending]:bg-cl-bg-hover data-[status=pending]:text-cl-text-secondary data-[status=pending]:border-cl-border-strong",
          itemIcon: "w-5 h-5",
        }}
      />
      <p className="text-sm text-cl-text-secondary">
        Uses{" "}
        <code
          className="px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary"
        >
          data-[status]
        </code>{" "}
        selectors for per-status styling
      </p>
    </div>
  );
}
