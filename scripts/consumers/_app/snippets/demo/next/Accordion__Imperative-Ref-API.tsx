"use client";

import { useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, type AccordionRef, AccordionTrigger } from "@chumlab/ui/accordion";
import { Button } from "@chumlab/ui/button";

export default function AccordionExample() {
  const accordionRef = useRef<AccordionRef>(null);
  const [toggleLog, setToggleLog] = useState<string[]>([]);
  return (
    <>
      <div className="px-4 pb-3 flex flex-wrap gap-2">
        <Button
          className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 cursor-pointer"
          onClick={() => accordionRef.current?.expandAll()}
        >
          Expand All
        </Button>
        <Button
          className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={() => accordionRef.current?.collapseAll()}
        >
          Collapse All
        </Button>
        <Button
          className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={() => accordionRef.current?.toggle("ref-2")}
        >
          Toggle Item 2
        </Button>
        <Button
          className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
          onClick={
            () => {
              accordionRef.current?.focusItem("ref-1");
              // A mouse click does not show the focus ring, so say what happened.
              setToggleLog((prev) => ["focused: First Item", ...prev.slice(0, 4)]);
            }
          }
        >
          Focus Item 1
        </Button>
      </div>
      <Accordion
        selectionMode="multiple"
        ref={accordionRef}
        classes={{
          root: "w-full",
          item: "border-b border-cl-border last:border-b-0",
          trigger: "flex w-full items-center justify-between px-4 py-4 text-start text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-cl-text hover:bg-cl-bg-hover focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg",
          icon: "h-4 w-4 shrink-0 transition-transform duration-200 text-cl-text-secondary",
        }}
        onValueChange={
          (values: string[]) => {
            setToggleLog((prev) => [
              `expanded: ${values.join(", ") || "none"} (${values.length}/3)`,
              ...prev.slice(0, 4)
            ]);
          }
        }
      >
        <AccordionItem value="ref-1">
          <AccordionTrigger>First Item</AccordionTrigger>
          <AccordionContent>Controlled via ref.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="ref-2">
          <AccordionTrigger>Second Item</AccordionTrigger>
          <AccordionContent>Toggle me with the button above.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="ref-3">
          <AccordionTrigger>Third Item</AccordionTrigger>
          <AccordionContent>Expand all to see me.</AccordionContent>
        </AccordionItem>
      </Accordion>
      {
        toggleLog.length > 0 && (
          <div
            className="mt-3 rounded-cl-md px-4 py-2 text-xs font-mono space-y-1 bg-cl-bg-hover text-cl-text-tertiary"
          >
            {
              toggleLog.map((log, i) => (
                <div key={i}>
                  {log}
                </div>
              ))
            }
          </div>
        )
      }
    </>
  );
}
