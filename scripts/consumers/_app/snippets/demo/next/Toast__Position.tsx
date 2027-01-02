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

const PositionButton = ({
  position,
  selected,
  onSelect,
}: {
  position: (typeof TOAST_POSITIONS)[number];
  selected: boolean;
  onSelect: (position: (typeof TOAST_POSITIONS)[number]) => void;
}) => {
  const toast = useToast();
  return (
    <Button
      size="sm"
      className={
        selected
          ? "rounded-cl-md bg-cl-text text-cl-bg hover:opacity-90"
          : "rounded-cl-md bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
      }
      aria-pressed={selected}
      onClick={() => {
        if (selected) return;
        toast.dismissAll();
        onSelect(position);
      }}
    >
      {position}
    </Button>
  );
};

const TOAST_POSITIONS = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
] as const;

const clearAppNav = (position: string) =>
  position.startsWith("bottom") ? "max-lg:bottom-20" : "top-20";

export default function ToastExample() {
  const [toastPosition, setToastPosition] = useState<(typeof TOAST_POSITIONS)[number]>("bottom-end");
  return (
    <ToastProvider
      position={toastPosition}
      containerClassName={clearAppNav(toastPosition)}
      containerAriaLabel="Position example"
    >
      <div className="flex flex-col gap-4 w-full">
        <div className="flex flex-wrap gap-2">
          {
            TOAST_POSITIONS.map((pos) => (
              <PositionButton
                key={pos}
                position={pos}
                selected={toastPosition === pos}
                onSelect={setToastPosition}
              />
            ))
          }
        </div>
        <p className="text-xs text-cl-text-secondary">
          Current position:{" "}
          <strong className="text-cl-text">
            {toastPosition}
          </strong>
        </p>
        <ToastButton
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 self-start"
          message={`Toast at ${toastPosition}`}
          description="See the position in action!"
        >
          Show Toast at Current Position
        </ToastButton>
      </div>
    </ToastProvider>
  );
}
