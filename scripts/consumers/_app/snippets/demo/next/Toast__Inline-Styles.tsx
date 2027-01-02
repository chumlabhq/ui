"use client";

import { Button } from "@chumlab/ui/button";
import { ToastProvider, useToast } from "@chumlab/ui/toast";

function ToastTrigger() {
  const toast = useToast();
  return (
    <>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "info",
            message: "Custom shadow",
            description: "Using style prop for box-shadow",
            style: {
              boxShadow: "0 10px 40px rgba(59, 130, 246, 0.5)"
            }
          })
        }
      >
        Custom Shadow
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "success",
            message: "Custom width",
            description: "This toast is 36rem wide, or the screen's width where that is less",
            style: {
              width: "36rem",
              maxWidth: "100%"
            }
          })
        }
      >
        Custom Width
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "warning",
            message: "Gradient background",
            description: "Using style for gradient",
            // Deep ambers, so the white text keeps a 4.5:1 contrast
            // across the whole gradient.
            style: {
              background:
                "linear-gradient(135deg, #92400e 0%, #78350f 100%)",
              border: "none"
            },
            progressColor: "#fde68a"
          })
        }
      >
        Gradient Background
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
