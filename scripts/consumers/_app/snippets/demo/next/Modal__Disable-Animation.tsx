"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Modal } from "@chumlab/ui/modal";

export default function ModalExample() {
  const [disableAnimOpen, setDisableAnimOpen] = useState(false);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
        onClick={() => setDisableAnimOpen(true)}
      >
        No Animation Modal
      </Button>
      <Modal
        open={disableAnimOpen}
        onOpenChange={setDisableAnimOpen}
        title="No Animation"
        description="This modal opens and closes instantly."
        animationDuration={0}
        classes={{
          content: "w-full max-w-lg rounded-cl-lg shadow-2xl overflow-hidden bg-cl-bg-elevated border border-cl-border",
          header: "flex items-start gap-3 p-6 pb-4",
          title: "font-semibold text-lg text-cl-text",
          description: "mt-1 text-sm text-cl-text-secondary",
          closeTrigger: "shrink-0 inline-flex items-center justify-center p-1.5 rounded-cl-md hover:bg-cl-bg-hover transition-colors ms-auto cursor-pointer pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
          closeIcon: "w-5 h-5 text-cl-text-tertiary",
          body: "px-6 pb-6",
        }}
      >
        <p className="text-sm text-cl-text-secondary">
          <code dir="ltr" className="px-1.5 py-0.5 bg-cl-bg-hover rounded text-sm font-mono">
            {"animationDuration={0}"}
          </code>{" "}
          turns this modal's transitions off outright. It differs from{" "}
          <code dir="ltr" className="px-1.5 py-0.5 bg-cl-bg-hover rounded text-sm font-mono">
            {"reduceMotion={true}"}
          </code>{" "}
          above in intent: that one says "this user wants less motion", this one says "this modal has no animation".
        </p>
      </Modal>
    </>
  );
}
