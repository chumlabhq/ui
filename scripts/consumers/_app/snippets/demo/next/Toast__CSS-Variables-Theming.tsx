"use client";

import { Button } from "@chumlab/ui/button";
import { ToastProvider, useToast } from "@chumlab/ui/toast";

function ToastTrigger() {
  const toast = useToast();
  return (
    <>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-success text-cl-bg hover:bg-cl-success"
        onClick={
          () =>
          toast.success("Themed success", {
            description: "--toast-success-bg set to teal on this toast",
            style: {
              "--toast-success-bg": "#0f766e",
              "--toast-success-border": "#0f766e"
            } as React.CSSProperties
          })
        }
      >
        Success (Themed)
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-error text-cl-bg hover:bg-cl-error/90"
        onClick={
          () =>
          toast.error("Themed error", {
            description: "--toast-error-bg set to rose on this toast",
            style: {
              "--toast-error-bg": "#9f1239",
              "--toast-error-border": "#9f1239"
            } as React.CSSProperties
          })
        }
      >
        Error (Themed)
      </Button>
    </>
  );
}

export default function ToastExample() {
  return (
    <ToastProvider>
      <ToastTrigger />
    </ToastProvider>
  );
}
