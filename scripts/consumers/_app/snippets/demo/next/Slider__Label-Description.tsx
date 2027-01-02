"use client";

import { useState } from "react";
import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [volume, setVolume] = useState(65);
  const [budget, setBudget] = useState(30);
  return (
    <div className="flex flex-col gap-8 w-full sm:max-w-sm px-4">
      <Slider
        label="Volume"
        description="Adjust the playback volume"
        value={volume}
        onValueChange={(v) => setVolume(v as number)}
        classes={{
          root: "flex flex-col gap-2 w-full",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary mb-7",
          track: "rounded-full bg-cl-bg-track",
          range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
          // The accent rim is the thumb's edge: white on the light card is 1.05:1.
          thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
        }}
        showTooltip
        formatTooltip={(v) => `${v}%`}
      />
      <Slider
        label="Budget"
        description="This field is required"
        required
        error
        errorMessage="Please select a valid budget range"
        value={budget}
        onValueChange={(v) => setBudget(v as number)}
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
  );
}
