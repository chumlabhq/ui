"use client";

import { useState } from "react";
import { Stepper } from "@chumlab/ui/stepper";

export default function StepperExample() {
  const [longLabelStep, setLongLabelStep] = useState<string>("details");
  return (
    <div className="w-full max-w-lg">
      <Stepper
        steps={
          [
            { id: "details", label: "Your contact details", description: "Name, email and phone number" },
            { id: "address", label: "Delivery address and time slot", description: "Where and when it should arrive" },
            { id: "payment", label: "Payment and billing address", description: "Card, invoice or bank transfer" },
            { id: "review", label: "Review everything and place the order", description: "Nothing is charged until this step" }
          ]
        }
        value={longLabelStep}
        onValueChange={(id) => setLongLabelStep(id as string)}
        showDescriptions
      />
    </div>
  );
}
