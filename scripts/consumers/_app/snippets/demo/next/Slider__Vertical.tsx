"use client";

import { useState } from "react";
import { Slider, type SliderClasses, type SliderValue } from "@chumlab/ui/slider";

const verticalClasses: SliderClasses = {
  root: "flex flex-col gap-2",
  label: "text-sm font-medium text-cl-text",
  description: "text-xs text-cl-text-secondary",
  track: "rounded-full bg-cl-bg-track",
  range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
  // The accent rim is the thumb's edge: white on the light card is 1.05:1.
  thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
};

export default function SliderExample() {
  const [vertical, setVertical] = useState(40);
  const [verticalRange, setVerticalRange] = useState<SliderValue>([20, 70]);
  return (
    <div className="flex flex-wrap items-end gap-10 h-52 ps-8">
      <div className="flex flex-col items-center gap-2">
        <Slider
          value={vertical}
          onValueChange={(v) => setVertical(v as number)}
          orientation="vertical"
          classes={verticalClasses}
          showTooltip
          style={{ height: "180px" }}
          aria-label="Vertical"
        />
        <span className="text-xs font-medium text-cl-text-tertiary">
          {vertical}
        </span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Slider
          value={verticalRange}
          onValueChange={setVerticalRange}
          orientation="vertical"
          classes={verticalClasses}
          showTooltip
          style={{ height: "180px" }}
          aria-labelledby="slider-demo-vertical-range"
        />
        <span
          id="slider-demo-vertical-range"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Range
        </span>
      </div>
    </div>
  );
}
