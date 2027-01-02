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
            message: "Light themed toast",
            description: "Using classes.root to override styles",
            classes: {
              // bg is hardcoded white, so the text needs to be
              // hardcoded dark too — text-cl-text would invert to
              // near-white in dark mode and disappear on the white
              // surface. Using the light-mode --cl-text hex value.
              root: "bg-white border border-[#c9ccd1] text-[#0f1218] shadow-xl",
              // opacity-100 lifts the slot's default opacity-80, which
              // would fade this grey to 4.4:1. Alone it is 7.6:1.
              description: "opacity-100 text-[#4b5563]",
              // Fixed, like the surface: the theme's accent turns light
              // in dark mode (2.8:1 on white). This blue is 5.2:1.
              icon: "text-[#2563eb]",
              closeTrigger: "text-[#0f1218]/60 hover:text-[#0f1218] hover:bg-black/5"
            }
          })
        }
      >
        Light Theme
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "success",
            message: "Custom border radius",
            description: "Rounded-full style",
            classes: {
              root: "rounded-full bg-[#195030]"
            }
          })
        }
      >
        Rounded Full
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "info",
            message: "Custom message style",
            description: "Description with custom styling",
            // Fixed light tints, not theme tokens: the info fill is the
            // same navy in both themes, and text-cl-accent is a navy blue
            // in light mode (1.76:1 on it).
            classes: {
              title: "text-lg font-bold text-[#fcd34d]",
              description: "text-xs italic text-[#bae6fd]"
            }
          })
        }
      >
        Custom Text Styles
      </Button>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
        onClick={
          () =>
          toast.toast({
            variant: "success",
            message: "Custom content wrapper",
            description: "Using classes.body for padding",
            classes: {
              body: "p-6 gap-4"
            }
          })
        }
      >
        Custom Content Wrapper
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
