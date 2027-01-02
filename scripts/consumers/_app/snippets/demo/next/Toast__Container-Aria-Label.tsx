"use client";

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

function ToastTrigger() {
  const toast = useToast();
  return (
    <>
      <ToastProvider
        containerAriaLabel="Order updates"
        position="top-end"
        containerClassName={CLEAR_APP_HEADER}
      >
        <ToastButton
          className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
          message="This one lands in a region named Order updates"
        >
          {'containerAriaLabel="Order updates"'}
        </ToastButton>
      </ToastProvider>
      <Button
        className="px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90"
        onClick={() => toast.info("This one lands in the default region")}
      >
        {'Default ("Notifications")'}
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
