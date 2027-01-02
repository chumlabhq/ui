"use client";

import { useState } from "react";
import { Slider, type SliderMark } from "@chumlab/ui/slider";

const ratingMarks: SliderMark[] = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
];

export default function SliderExample() {
  const [stepped, setStepped] = useState(50);
  const [custom2, setCustom2] = useState(3);
  return (
    <div className="flex flex-col gap-10 w-full sm:max-w-sm pt-6 px-4">
      <div className="space-y-2">
        <Slider
          value={stepped}
          onValueChange={(v) => setStepped(v as number)}
          step={10}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
          showTooltip
          aria-label="Step 10"
        />
        <div className="text-xs text-cl-text-secondary rtl:text-right" dir="auto">
          {`Step: 10 — Value: ${stepped}`}
        </div>
      </div>
      <div className="space-y-2">
        <Slider
          value={custom2}
          onValueChange={(v) => setCustom2(v as number)}
          min={1}
          max={5}
          step={1}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
          showTooltip
          marks={ratingMarks}
          aria-label="Rating"
        />
        <div className="text-xs text-cl-text-secondary rtl:text-right" dir="auto">
          {`Rating: ${custom2} / 5`}
        </div>
      </div>
    </div>
  );
}
