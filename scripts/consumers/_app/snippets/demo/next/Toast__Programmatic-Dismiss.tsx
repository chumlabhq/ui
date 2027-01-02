"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { ToastProvider, useToast } from "@chumlab/ui/toast";

function ToastTrigger() {
  const toast = useToast();
  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-wrap gap-3">
        <Button
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90"
          onClick={
            () => {
              const id = toast.info("Persistent toast", {
                duration: Infinity,
                description: "Use the dismiss button to remove this",
                onDismiss: (gone) => setTrackedIds((ids) => ids.filter((x) => x !== gone))
              });
              setTrackedIds((ids) => [...ids, id]);
            }
          }
        >
          Create Tracked Toast
        </Button>
        <Button
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
          onClick={
            () => {
              const newest = trackedIds.at(-1);
              if (!newest) return;
              toast.dismiss(newest);
              setTrackedIds((ids) => ids.filter((x) => x !== newest));
            }
          }
        >
          Dismiss by ID
        </Button>
        <Button
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-error text-cl-bg hover:bg-cl-error/90"
          onClick={
            () => {
              toast.dismissAll();
              setTrackedIds([]);
            }
          }
        >
          Dismiss All
        </Button>
      </div>
      <p className="text-xs font-mono text-cl-text-secondary" aria-live="polite">
        {
          trackedIds.length
           ? `Tracked toasts on screen: ${trackedIds.length} (Dismiss by ID removes the newest)`
           : "No tracked toast on screen"
        }
      </p>
    </div>
  );
}

export default function ToastExample() {
  return (
    <ToastProvider>
      <ToastTrigger />
    </ToastProvider>
  );
}
