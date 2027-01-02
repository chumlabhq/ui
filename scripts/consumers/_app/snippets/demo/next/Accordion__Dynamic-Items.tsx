"use client";

import { useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@chumlab/ui/accordion";
import { Button } from "@chumlab/ui/button";

export default function AccordionExample() {
  const [dynamicItems, setDynamicItems] = useState([
    {
      id: "dyn-1",
      title: "First Dynamic Item",
      content: "Content for the first item.",
    },
    {
      id: "dyn-2",
      title: "Second Dynamic Item",
      content: "Content for the second item.",
    },
  ]);
  const [nextId, setNextId] = useState(3);
  const addItem = () => {
    setDynamicItems((prev) => [
      ...prev,
      {
        id: `dyn-${nextId}`,
        title: `Dynamic Item ${nextId}`,
        content: `Content for item ${nextId}.`,
      },
    ]);
    setNextId((prev) => prev + 1);
  };
  const rowTriggers = useRef(new Map<string, HTMLElement>());
  const addItemButton = useRef<HTMLButtonElement>(null);
  const removeItem = (id: string) => {
    const index = dynamicItems.findIndex((item) => item.id === id);
    const neighbour = dynamicItems[index + 1] ?? dynamicItems[index - 1];
    (neighbour ? rowTriggers.current.get(neighbour.id) : addItemButton.current)?.focus();
    setDynamicItems((prev) => prev.filter((item) => item.id !== id));
  };
  return (
    <>
      <div className="px-4 pb-3">
        <Button
          ref={addItemButton}
          className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 cursor-pointer"
          onClick={addItem}
        >
          Add Item
        </Button>
      </div>
      {
        dynamicItems.length === 0 ? (
          <p className="px-4 py-3 text-sm text-cl-text-tertiary">
            No items. Use Add Item to create one.
          </p>
        ) : (
          <Accordion
            selectionMode="multiple"
            classes={{
              root: "w-full",
              item: "border-b border-cl-border last:border-b-0",
              trigger: "flex w-full items-center justify-between px-4 py-4 text-start text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-cl-text hover:bg-cl-bg-hover focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg",
              icon: "h-4 w-4 shrink-0 transition-transform duration-200 text-cl-text-secondary",
            }}
          >
            {
              dynamicItems.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger
                    ref={
                      (el) => {
                        if (el) rowTriggers.current.set(item.id, el);
                        else rowTriggers.current.delete(item.id);
                      }
                    }
                  >
                    {item.title}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex items-center justify-between gap-3">
                      <p>
                        {item.content}
                      </p>
                      <Button
                        size="sm"
                        aria-label={`Remove ${item.title}`}
                        className="-me-2 shrink-0 px-2 pointer-coarse:min-h-11 rounded-cl-md text-cl-error hover:bg-cl-bg-hover"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))
            }
          </Accordion>
        )
      }
    </>
  );
}
