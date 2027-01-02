"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [controlled, setControlled] = useState(30);
  return (
    <div className="w-full sm:max-w-sm space-y-4 pt-6 px-4">
      <Slider
        value={controlled}
        onValueChange={(v) => setControlled(v as number)}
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
        aria-label="Controlled value"
      />
      <div className="flex gap-2 flex-wrap">
        {
          [0, 25, 50, 75, 100].map((v) => (
            <Button
              key={v}
              size="sm"
              className={
                controlled === v
                  ? "rounded-cl-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90"
                  : "rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
              }
              onClick={() => setControlled(v)}
            >
              {v}
            </Button>
          ))
        }
      </div>
      <div className="text-sm text-cl-text-secondary rtl:text-right" dir="auto">
        {"Value: "}
        <span
          className="inline-flex px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-cl-bg-hover text-cl-text-chrome border border-cl-text/10"
        >
          {controlled}
        </span>
      </div>
    </div>
  );
}
