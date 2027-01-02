"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";
import { Modal } from "@chumlab/ui/modal";

function FormDemo({
  children,
  onEmpty,
  className = "sm:max-w-sm",
}: {
  children: ReactNode;
  onEmpty: string;
  /** Replaces the form's width cap. Inside a dialog, pass `sm:max-w-none` so it fills the panel. */
  className?: string;
}) {
  const [submitted, setSubmitted] = useState<string[] | null>(null);
  return (
    <form
      className={`w-full space-y-4 ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`));
      }}
      onReset={() => setSubmitted(null)}
    >
      {children}
      {/* <bdi>, not dir on the element: the English keeps its full stop at
          its end in an RTL page while the text still starts at the page's start. */}
      <p className="text-sm text-cl-text-secondary">
        <bdi>{onEmpty}</bdi>
      </p>
      <div className="flex gap-2">
        <Button type="submit" className="bg-cl-text text-cl-bg hover:opacity-90 pointer-coarse:min-h-11">
          Submit
        </Button>
        <Button type="reset" className="border border-cl-border bg-cl-bg-elevated text-cl-text hover:border-cl-border-input pointer-coarse:min-h-11">
          Reset
        </Button>
      </div>
      <output
        aria-live="polite"
        aria-label="What the form submitted"
        className="block whitespace-pre-wrap break-all rounded-cl-md border border-cl-border bg-cl-bg-elevated p-3 font-mono text-xs text-cl-text"
      >
        <bdi>{submitted === null ? "Nothing submitted yet." : submitted.length ? submitted.join("\n") : "(no entries)"}</bdi>
      </output>
    </form>
  );
}

export default function ModalExample() {
  const [formModalOpen, setFormModalOpen] = useState(false);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer"
        onClick={() => setFormModalOpen(true)}
      >
        Open the form
      </Button>
      <Modal open={formModalOpen} onOpenChange={setFormModalOpen} title="Contact us">
        <FormDemo
          className="sm:max-w-none"
          onEmpty="Submit with the email empty: the browser blocks the submit and focuses the email field, which is inside the dialog's focus trap."
        >
          <Input name="email" type="email" label="Email" required />
        </FormDemo>
      </Modal>
    </>
  );
}
