"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";
import { Modal } from "@chumlab/ui/modal";

export default function ModalExample() {
  const [initialFocusOpen, setInitialFocusOpen] = useState(false);
  const initialFocusRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
        onClick={() => setInitialFocusOpen(true)}
      >
        Focus Specific Input
      </Button>
      <Modal
        open={initialFocusOpen}
        onOpenChange={setInitialFocusOpen}
        title="Initial Focus"
        description="The email input receives focus automatically on open."
        initialFocus={initialFocusRef}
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
        <div className="space-y-3">
          <Input name="initial-focus-name" label="Name" placeholder="Your name" />
          <Input
            ref={initialFocusRef}
            name="initial-focus-email"
            type="email"
            label="Email"
            placeholder="you@example.com"
          />
          <div className="flex justify-end">
            <Button
              className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
              onClick={() => setInitialFocusOpen(false)}
            >
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
