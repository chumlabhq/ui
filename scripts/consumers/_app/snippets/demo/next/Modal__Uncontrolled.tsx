"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Modal } from "@chumlab/ui/modal";

export default function ModalExample() {
  const [noticeMounts, setNoticeMounts] = useState(0);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:min-h-11 px-5 text-sm font-medium rounded-cl-md transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input hover:bg-cl-bg-elevated cursor-pointer"
        onClick={() => setNoticeMounts((n) => n + 1)}
      >
        Show it
      </Button>
      {
        noticeMounts > 0 && (
          <Modal
            key={noticeMounts}
            defaultOpen
            title="Scheduled maintenance"
            description="The dashboard is read-only on Sunday from 02:00 to 04:00 UTC."
          >
            <p className="text-sm text-cl-text-secondary">Edits made before then are kept.</p>
          </Modal>
        )
      }
    </>
  );
}
