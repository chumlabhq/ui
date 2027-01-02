"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Modal } from "@chumlab/ui/modal";

export default function ModalExample() {
  const [customCloseIconOpen, setCustomCloseIconOpen] = useState(false);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
        onClick={() => setCustomCloseIconOpen(true)}
      >
        Custom Close Icon
      </Button>
      <Modal
        open={customCloseIconOpen}
        onOpenChange={setCustomCloseIconOpen}
        title="Custom Close Icon"
        description="This modal uses a custom close icon."
        closeIcon={
          <span
            className="inline-flex items-center gap-1.5 px-1 text-sm font-medium text-cl-text-secondary"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Close
          </span>
        }
        classes={{
          content: "w-full max-w-lg rounded-cl-lg shadow-2xl overflow-hidden bg-cl-bg-elevated border border-cl-border",
          header: "flex items-start gap-3 p-6 pb-4",
          title: "font-semibold text-lg text-cl-text",
          description: "mt-1 text-sm text-cl-text-secondary",
          closeTrigger: "shrink-0 inline-flex items-center justify-center p-1.5 rounded-cl-md hover:bg-cl-bg-hover transition-colors ms-auto cursor-pointer pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
          body: "px-6 pb-6",
        }}
      >
        <p className="text-sm text-cl-text-secondary">
          Pass any ReactNode to the{" "}
          <code dir="ltr" className="px-1.5 py-0.5 bg-cl-bg-hover rounded text-sm font-mono">
            closeIcon
          </code>{" "}
          prop to replace the default close icon.
        </p>
      </Modal>
    </>
  );
}
