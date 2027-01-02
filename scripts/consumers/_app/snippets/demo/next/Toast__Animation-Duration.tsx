"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { ToastProvider, useToast } from "@chumlab/ui/toast";

const ToastButton = ({
  className,
  message,
  description,
  duration,
  children,
}: {
  className?: string;
  message: string;
  description?: string;
  duration?: number;
  children: React.ReactNode;
}) => {
  const toast = useToast();
  return (
    <Button className={className} onClick={() => toast.info(message, { description, duration })}>
      {children}
    </Button>
  );
};

const CLEAR_APP_HEADER = "top-20";

export default function ToastExample() {
  const [animationDuration, setAnimationDuration] = useState(500);
  return (
    <ToastProvider
      animationDuration={animationDuration}
      position="top-end"
      containerClassName={CLEAR_APP_HEADER}
      containerAriaLabel="Animation example"
    >
      <div className="flex flex-col gap-4 w-full">
        <div className="flex flex-wrap gap-2">
          {
            [
              { ms: 1600, label: "Slow (1600ms)" },
              { ms: 500, label: "Default (500ms)" },
              { ms: 60, label: "Fast (60ms)" }
            ].map(({ ms, label }) => (
              <Button
                key={ms}
                size="sm"
                className={
                  animationDuration === ms
                    ? "rounded-cl-md bg-cl-text text-cl-bg hover:opacity-90"
                    : "rounded-cl-md bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
                }
                aria-pressed={animationDuration === ms}
                onClick={() => setAnimationDuration(ms)}
              >
                {label}
              </Button>
            ))
          }
        </div>
        <ToastButton
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 self-start"
          message={`Slid in over ${animationDuration}ms`}
        >
          Show Toast
        </ToastButton>
      </div>
    </ToastProvider>
  );
}
