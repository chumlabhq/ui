"use client";

import { useState } from "react";
import { Slider, type SliderValue } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [range, setRange] = useState<SliderValue>([25, 75]);
  return (
    <div className="w-full sm:max-w-sm space-y-3">
      <span id="slider-demo-range" className="text-xs font-medium text-cl-text-tertiary">
        Range
      </span>
      <Slider
        value={range}
        onValueChange={setRange}
        classes={{
          root: "flex flex-col gap-2 w-full",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
          track: "rounded-full bg-cl-bg-track",
          range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
          // The accent rim is the thumb's edge: white on the light card is 1.05:1.
          thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
        }}
        aria-labelledby="slider-demo-range"
      />
      <div className="text-sm text-cl-text-secondary rtl:text-right" dir="auto">
        {"Range: "}
        <span
          className="inline-flex px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-cl-bg-hover text-cl-text-chrome border border-cl-text/10"
        >
          {(range as [number, number])[0]}
        </span>
        {" – "}
        <span
          className="inline-flex px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-cl-bg-hover text-cl-text-chrome border border-cl-text/10"
        >
          {(range as [number, number])[1]}
        </span>
      </div>
    </div>
  );
}
