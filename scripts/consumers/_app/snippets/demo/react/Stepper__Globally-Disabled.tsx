import { type Step, Stepper } from "@chumlab/ui/stepper";

const basicSteps: Step[] = [
  { id: 1, label: "Step 1" },
  { id: 2, label: "Step 2" },
  { id: 3, label: "Step 3" },
  { id: 4, label: "Step 4" },
];

export default function StepperExample() {
  return (
    <div className="w-full space-y-2">
      <Stepper steps={basicSteps} value={2} disabled />
      <p className="text-sm text-cl-text-secondary">
        All steps are non-interactive when the stepper is globally disabled
      </p>
    </div>
  );
}
