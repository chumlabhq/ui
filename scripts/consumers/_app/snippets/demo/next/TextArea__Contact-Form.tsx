"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";
import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  const [contactSubmit, setContactSubmit] = useState("not fired yet");
  const [feedback2, setFeedback2] = useState("");
  return (
    <div className="mx-auto w-full max-w-md">
      <form
        onSubmit={
          (e) => {
            e.preventDefault();
            setContactSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
          }
        }
        className="w-full max-w-md space-y-4"
      >
        <div className="text-center space-y-1 mb-6">
          <h3 className="text-xl font-semibold tracking-tight text-cl-text">Get in touch</h3>
          <p className="text-sm text-cl-text-tertiary">We'd love to hear from you</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            name="name"
            label="Name"
            id="contact-name"
            placeholder="John Doe"
            required
            classes={{
              root: "flex flex-col",
              label: "block text-[13px] font-medium mb-1.5 text-cl-text-chrome",
            }}
          />
          <Input
            name="email"
            label="Email"
            id="contact-email"
            type="email"
            placeholder="you@example.com"
            required
            classes={{
              root: "flex flex-col",
              label: "block text-[13px] font-medium mb-1.5 text-cl-text-chrome",
            }}
          />
        </div>
        <TextArea
          name="message"
          label="Message"
          placeholder="How can we help?"
          required
          rows={5}
          maxLength={500}
          showCount
          clearable
          value={feedback2}
          onChange={(e) => setFeedback2(e.target.value)}
          onClear={() => setFeedback2("")}
          classes={{
            control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
            input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
            label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
            description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
            message: "text-xs mt-1.5 flex items-center gap-1.5",
            count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
          }}
          className="flex flex-col"
        />
        <Button type="submit" fullWidth className="bg-cl-text text-cl-bg hover:opacity-90">
          Send Message
        </Button>
      </form>
      <div
        className="mt-3 rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary [overflow-wrap:anywhere]"
      >
        <span dir="ltr">
          {`onSubmit: ${contactSubmit}`}
        </span>
      </div>
    </div>
  );
}
