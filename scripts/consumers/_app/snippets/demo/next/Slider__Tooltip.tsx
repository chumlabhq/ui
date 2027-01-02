"use client";

import { useState } from "react";
import { Slider, type SliderValue } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [basic2, setBasic2] = useState(50);
  const [price, setPrice] = useState<SliderValue>([200, 800]);
  const [opacity, setOpacity] = useState(80);
  return (
    <div className="flex flex-col gap-10 w-full sm:max-w-sm px-4">
      <div className="flex flex-col gap-2">
        <span id="slider-demo-tip-hover" className="text-xs font-medium text-cl-text-tertiary">
          On hover/drag
        </span>
        <Slider
          aria-labelledby="slider-demo-tip-hover"
          value={basic2}
          onValueChange={(v) => setBasic2(v as number)}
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
        />
      </div>
      <div className="flex flex-col gap-3">
        <span id="slider-demo-tip-always" className="text-xs font-medium text-cl-text-tertiary">
          Always visible
        </span>
        <Slider
          aria-labelledby="slider-demo-tip-always"
          value={opacity}
          onValueChange={(v) => setOpacity(v as number)}
          showTooltip
          tooltipAlways
          formatTooltip={(v) => `${v}%`}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span id="slider-demo-tip-range" className="text-xs font-medium text-cl-text-tertiary">
          Custom format (range)
        </span>
        <Slider
          aria-labelledby="slider-demo-tip-range"
          value={price}
          onValueChange={setPrice}
          min={0}
          max={1000}
          step={10}
          showTooltip
          formatTooltip={(v) => `$${v}`}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
    </div>
  );
}
