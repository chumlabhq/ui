"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Tooltip } from "@chumlab/ui/tooltip";

export default function TooltipExample() {
  const [controlled, setControlled] = useState(false);
  const toggleSawOpen = useRef<boolean | null>(null);
  return (
    <div className="w-full space-y-4 pt-8">
      <Tooltip
        content="This tooltip is controlled programmatically"
        align="start"
        open={controlled}
        onOpenChange={setControlled}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Controlled
        </Button>
      </Tooltip>
      <div className="p-3 rounded-cl-md flex items-center gap-3 bg-cl-bg-elevated">
        <span className="text-xs font-medium text-cl-text-secondary">State:</span>
        <span className="text-sm font-mono text-cl-text-secondary">
          {controlled ? "Open" : "Closed"}
        </span>
        <Button
          className="ms-auto px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onPointerDown={
            () => {
              toggleSawOpen.current = controlled;
            }
          }
          onClick={
            (event) => {
              // A keyboard click (detail 0) has no pointer down of its own, and a
              // press dragged off the button left a stale value: use the state.
              const sawOpen =
                event.detail > 0 && toggleSawOpen.current !== null ? toggleSawOpen.current : controlled;
              toggleSawOpen.current = null;
              setControlled(!sawOpen);
            }
          }
        >
          {controlled ? "Close tooltip" : "Open tooltip"}
        </Button>
      </div>
    </div>
  );
}
