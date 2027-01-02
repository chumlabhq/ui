"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Drawer, DrawerBody, DrawerHeader } from "@chumlab/ui/drawer";

type Side = "start" | "end" | "top" | "bottom";

function useDrawerState(initial = false) {
  const [open, setOpen] = useState(initial);
  return {
    open,
    onOpen: () => setOpen(true),
    onOpenChange: (o: boolean) => setOpen(o),
    onClose: () => setOpen(false),
  };
}

const PANEL_EDGE = {
  start: "border-e border-cl-border-input",
  end: "border-s border-cl-border-input",
  top: "border-b border-cl-border-input",
  bottom: "border-t border-cl-border-input",
} satisfies Record<Side, string>;

export default function DrawerExample() {
  const snapPoints = useDrawerState();
  const [snapIndex, setSnapIndex] = useState(1);
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <Button
          className="inline-flex items-center justify-center gap-2 h-10 pointer-coarse:h-11 px-5 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg cursor-pointer"
          onClick={
            () => {
              setSnapIndex(1);
              snapPoints.onOpen();
            }
          }
        >
          Open Bottom Sheet
        </Button>
        <span className="text-xs font-mono text-cl-text-secondary">
          {`snap: ${Math.round([0.3, 0.6, 1][snapIndex] * 100)}%`}
        </span>
      </div>
      <Drawer
        open={snapPoints.open}
        onOpenChange={snapPoints.onOpenChange}
        swipeable
        side="bottom"
        size="85vh"
        snapPoints={[0.3, 0.6, 1]}
        snapPointIndex={snapIndex}
        onSnapPointIndexChange={setSnapIndex}
        defaultSnapPointIndex={1}
      >
        <div
          className={`flex flex-col h-full bg-cl-bg text-cl-text rounded-t-cl-lg ${PANEL_EDGE.bottom}`}
        >
          <div className="flex items-stretch border-b border-cl-border">
            <DrawerHeader
              className="flex flex-1 min-w-0 flex-col justify-center ps-5 pe-2 pt-6 pb-2 max-[359px]:ps-4 max-[359px]:pe-1"
            >
              <h2
                className="min-w-0 break-words text-[17px] font-semibold text-cl-text leading-tight tracking-[-0.01em] truncate"
              >
                Bottom Sheet
              </h2>
            </DrawerHeader>
            <div
              role="group"
              aria-label="Snap point"
              className="flex shrink-0 items-center gap-2 pe-5 pt-6 pb-2 max-[359px]:gap-1.5 max-[359px]:pe-4"
            >
              {
                [0, 1, 2].map((i) => (
                  <Button
                    key={i}
                    size="sm"
                    aria-pressed={snapIndex === i}
                    className={
                      snapIndex === i
                        ? "pointer-coarse:h-11 rounded-cl-md border border-transparent bg-cl-accent text-cl-on-accent hover:bg-cl-accent-hover"
                        : "pointer-coarse:h-11 rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
                    }
                    onClick={() => setSnapIndex(i)}
                  >
                    {Math.round([0.3, 0.6, 1][i] * 100)}%
                  </Button>
                ))
              }
            </div>
          </div>
          <DrawerBody
            tabIndex={0}
            role="region"
            aria-label="Items"
            className="flex-1 min-h-0 overflow-y-auto px-5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent"
          >
            {
              Array.from({ length: 20 }).map((_, i) => (
                <p
                  key={i}
                  className="text-sm py-2 border-b border-cl-border text-cl-text-tertiary"
                >
                  {`Item ${i + 1} — scroll to see more content`}
                </p>
              ))
            }
          </DrawerBody>
        </div>
      </Drawer>
    </>
  );
}
