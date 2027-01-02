"use client";

import { useState } from "react";
import { ResizablePanel } from "@chumlab/ui/resizable-panel";

export default function ResizablePanelExample() {
  const [styledWidth, setStyledWidth] = useState(300);
  return (
    <ResizablePanel
      defaultValue={styledWidth}
      minValue={200}
      maxValue={500}
      onValueChange={setStyledWidth}
      classes={{
        // Accent tint fading to the card's surface at the handle's
        // edge, so the focus ring's offset (the card colour) reads as
        // a gap around the bar and not a hole cut in the panel.
        root: "h-32 max-w-full rounded-cl-md border bg-linear-to-r rtl:bg-linear-to-l from-cl-accent-surface to-cl-bg-elevated border-cl-border-input-focus",
        // The focus ring is text-coloured and offset: an accent ring on
        // an accent bar only looked 2px wider. The bar runs accent to
        // accent-hover, which differ in both themes (accent-fill is the
        // accent itself in light, so it painted a flat bar there), and
        // the stops swap on hover and drag.
        handle: "inset-y-2 h-auto rounded-full bg-linear-to-b from-cl-accent to-cl-accent-hover hover:from-cl-accent-hover hover:to-cl-accent data-[resizing]:from-cl-accent-hover data-[resizing]:to-cl-accent transition-colors focus-visible:ring-cl-text focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg-elevated",
      }}
    >
      <div className="p-4">
        <p className="font-medium text-cl-text">Gradient Styling</p>
        <p className="text-sm mt-2 text-cl-text-tertiary">
          Custom handle and root styles via classes
        </p>
      </div>
    </ResizablePanel>
  );
}
