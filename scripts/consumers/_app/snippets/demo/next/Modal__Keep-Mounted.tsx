"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";
import { Modal } from "@chumlab/ui/modal";

export default function ModalExample() {
  const [keepMountedOpen, setKeepMountedOpen] = useState(false);
  const [keepMountedLog, setKeepMountedLog] = useState<string[]>([]);
  const logKeepMounted = (msg: string) =>
    setKeepMountedLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  const setKeepMounted = (next: boolean) => {
    setKeepMountedOpen(next);
    if (next) {
      logKeepMounted("Opened");
      return;
    }
    // Read after the close animation, when a modal without keepMounted
    // would already have unmounted.
    setTimeout(() => {
      const inDom = document.getElementById("keep-mounted-dialog") !== null;
      logKeepMounted(`Closed - dialog still in the DOM: ${inDom ? "yes" : "no"}`);
    }, 400);
  };
  return (
    <>
      <div className="space-y-3">
        <Button
          className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
          onClick={() => setKeepMounted(true)}
        >
          Keep Mounted Modal
        </Button>
        {
          keepMountedLog.length > 0 && (
            <div
              role="log"
              aria-label="Keep Mounted events"
              className="text-xs font-mono p-3 rounded-cl-md max-h-32 overflow-auto bg-cl-bg-elevated text-cl-text-secondary"
            >
              {
                keepMountedLog.map((log, i) => (
                  <div key={i}>
                    {log}
                  </div>
                ))
              }
            </div>
          )
        }
      </div>
      <Modal
        id="keep-mounted-dialog"
        open={keepMountedOpen}
        onOpenChange={setKeepMounted}
        title="Keep Mounted"
        description="This modal stays in the DOM even when closed."
        keepMounted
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
        <p className="text-sm text-cl-text-secondary mb-3">
          Type a draft, close the modal and open it again: the text is still there, because the content was never unmounted.
        </p>
        <Input name="keep-mounted-draft" label="Draft" placeholder="Type something" />
        <div className="flex justify-end mt-4">
          <Button
            className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
            onClick={() => setKeepMounted(false)}
          >
            Close
          </Button>
        </div>
      </Modal>
    </>
  );
}
