"use client";

import { useState } from "react";
import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  const [commitVal, setCommitVal] = useState(50);
  const [lastCommit, setLastCommit] = useState(50);
  return (
    <div className="w-full sm:max-w-sm space-y-3 pt-6 px-4">
      <Slider
        value={commitVal}
        onValueChange={(v) => setCommitVal(v as number)}
        onValueCommit={(v) => setLastCommit(v as number)}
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
        aria-label="Committed value"
      />
      <div className="text-sm text-cl-text-secondary rtl:text-right" dir="auto">
        {"Live: "}
        <span
          className="inline-flex px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-cl-bg-hover text-cl-text-chrome border border-cl-text/10"
        >
          {commitVal}
        </span>
        {" Committed: "}
        <span
          className="inline-flex px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-cl-bg-hover text-cl-text-chrome border border-cl-text/10"
        >
          {lastCommit}
        </span>
      </div>
    </div>
  );
}
