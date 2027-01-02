"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Drawer, DrawerBody, DrawerCloseButton, DrawerHeader } from "@chumlab/ui/drawer";

type Side = "start" | "end" | "top" | "bottom";

const PANEL_EDGE = {
  start: "border-e border-cl-border-input",
  end: "border-s border-cl-border-input",
  top: "border-b border-cl-border-input",
  bottom: "border-t border-cl-border-input",
} satisfies Record<Side, string>;

export default function DrawerExample() {
  const [announcementMounts, setAnnouncementMounts] = useState(0);
  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:h-11 px-5 text-sm font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg cursor-pointer"
        onClick={() => setAnnouncementMounts((n) => n + 1)}
      >
        Show it
      </Button>
      {
        announcementMounts > 0 && (
          <Drawer key={announcementMounts} defaultOpen side="end" aria-label="What's new">
            <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.end}`}>
              <DrawerHeader
                className="flex items-center justify-between gap-3 px-6 py-4 border-b border-cl-border"
              >
                <h2
                  className="min-w-0 break-words text-[17px] font-semibold text-cl-text leading-tight tracking-[-0.01em]"
                >
                  What's new
                </h2>
                <DrawerCloseButton
                  className="inline-flex shrink-0 items-center justify-center w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-cl-md transition-colors text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </DrawerCloseButton>
              </DrawerHeader>
              <DrawerBody
                className="flex-1 overflow-y-auto px-6 py-5 text-sm text-cl-text-secondary"
              >
                Saved filters now sync across your devices.
              </DrawerBody>
            </div>
          </Drawer>
        )
      }
    </>
  );
}
