"use client";

import { useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Modal } from "@chumlab/ui/modal";
import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null);
  const dialogOtpRef = useRef<HTMLInputElement>(null);
  return (
    <div className="w-full space-y-4">
      <Button
        className="border border-cl-border bg-cl-bg-elevated text-cl-text pointer-coarse:min-h-11"
        onClick={
          () => {
            setVerifiedCode(null);
            setCodeDialogOpen(true);
          }
        }
      >
        Verify your phone
      </Button>
      <Modal
        initialFocus={dialogOtpRef}
        open={codeDialogOpen}
        onOpenChange={setCodeDialogOpen}
        title="Enter the code"
        description="We sent a six-digit code by text message."
      >
        <OtpInput
          ref={dialogOtpRef}
          label="Verification code"
          length={6}
          onComplete={
            (code) => {
              setVerifiedCode(code);
              setCodeDialogOpen(false);
            }
          }
        />
      </Modal>
      <p aria-live="polite" className="text-sm text-cl-text">
        <span dir="auto">
          {verifiedCode ? `Verified with code ${verifiedCode}.` : "Not verified yet."}
        </span>
      </p>
    </div>
  );
}
