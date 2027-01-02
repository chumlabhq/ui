"use client";

import { useState } from "react";
import { Slider, type SliderValue } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [minDist, setMinDist] = useState<SliderValue>([20, 80]);
  return (
    <div className="w-full sm:max-w-sm space-y-3 pt-6 px-4">
      <Slider
        value={minDist}
        onValueChange={setMinDist}
        minStepsBetweenThumbs={10}
        showTooltip
        classes={{
          root: "flex flex-col gap-2 w-full",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
          track: "rounded-full bg-cl-bg-track",
          range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
          // The accent rim is the thumb's edge: white on the light card is 1.05:1.
          thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
        }}
        aria-labelledby="slider-demo-min-steps"
      />
      <span id="slider-demo-min-steps" hidden>Range with a minimum gap</span>
      <div className="text-xs text-cl-text-secondary rtl:text-right" dir="auto">
        {`Min gap: 10 — Values: ${(minDist as [number, number]).join(" – ")}`}
      </div>
    </div>
  );
}
