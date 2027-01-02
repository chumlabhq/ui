"use client";

import { Drawer, DrawerHeader, DrawerBody, DrawerFooter, DrawerCloseButton } from "@chumlab/ui/drawer";
import { Button } from "@chumlab/ui/button";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Drawer</Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        classes={{ content: "flex flex-col bg-cl-bg text-cl-text border-e border-cl-border-input" }}
      >
        <DrawerHeader className="flex items-center justify-between gap-3 px-6 py-4 border-b border-cl-border">
          <h2>Settings</h2>
          <DrawerCloseButton className="inline-flex items-center justify-center w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-cl-md hover:bg-cl-bg-hover" />
        </DrawerHeader>
        <DrawerBody className="flex-1 px-6 py-5 text-sm text-cl-text-secondary">
          <p>Drawer content goes here.</p>
        </DrawerBody>
        <DrawerFooter className="flex justify-end gap-3 px-6 py-4 border-t border-cl-border">
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DrawerFooter>
      </Drawer>
    </>
  );
}
