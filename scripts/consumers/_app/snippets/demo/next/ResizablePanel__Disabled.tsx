"use client";

import { useState } from "react";
import { ResizablePanel } from "@chumlab/ui/resizable-panel";
import { Switch } from "@chumlab/ui/switch";

const handleClass = (_color: string, vertical = false) => {
  void _color;
  return `${vertical ? "start-2 end-2 w-auto" : "inset-y-2 h-auto"} rounded-full bg-cl-border-input hover:bg-cl-border-input-hover data-[resizing]:bg-cl-accent transition-colors motion-reduce:transition-none`;
};

export default function ResizablePanelExample() {
  const [disabledToggle, setDisabledToggle] = useState(true);
  return (
    <div className="w-full space-y-4">
      <Switch
        label="Lock resizing"
        checked={disabledToggle}
        onCheckedChange={setDisabledToggle}
      />
      <ResizablePanel
        defaultValue={280}
        minValue={150}
        maxValue={450}
        disabled={disabledToggle}
        classes={{
          root: "h-40 max-w-full rounded-cl-md bg-cl-bg-elevated border border-cl-border",
          handle: disabledToggle ? "" : handleClass("blue"),
        }}
      >
        <div className="p-4">
          <p
            className={`font-medium ${disabledToggle ? "text-cl-text-tertiary" : "text-cl-text"}`}
          >
            {disabledToggle ? "Disabled Panel" : "Enabled Panel"}
          </p>
          <p className="text-sm mt-2 text-cl-text-tertiary">
            {disabledToggle ? "Cannot be resized" : "Drag to resize"}
          </p>
        </div>
      </ResizablePanel>
    </div>
  );
}
