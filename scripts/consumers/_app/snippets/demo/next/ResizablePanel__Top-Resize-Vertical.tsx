"use client";

import { useState } from "react";
import { ResizablePanel } from "@chumlab/ui/resizable-panel";

const simpleContent = (color: string, label: string, size: number) => {
  const cl = {
    blue: {
      text: "text-cl-accent",
      muted: "text-cl-accent",
    },
    green: {
      text: "text-cl-success",
      muted: "text-cl-success",
    },
    // Not text-cl-warning: the light theme's warning is a surface colour
    // and measured 3.02:1 as 12px text.
    amber: {
      text: "text-cl-accent",
      muted: "text-cl-accent",
    },
    indigo: {
      text: "text-cl-accent",
      muted: "text-cl-accent",
    },
    teal: {
      text: "text-cl-accent",
      muted: "text-cl-accent",
    },
    purple: {
      text: "text-cl-accent",
      muted: "text-cl-accent",
    },
  }[color] ?? {
    text: "text-cl-text-secondary",
    muted: "text-cl-text-tertiary",
  };
  return (
    <div className="h-full p-4 flex flex-col justify-between">
      <div
        className={`text-xs font-semibold uppercase tracking-wider ${cl.text}`}
      >
        {label}
      </div>
      <div className={`text-xs font-mono tabular-nums ${cl.muted}`}>
        {Math.round(size)}px
      </div>
    </div>
  );
};

const handleClass = (_color: string, vertical = false) => {
  void _color;
  return `${vertical ? "start-2 end-2 w-auto" : "inset-y-2 h-auto"} rounded-full bg-cl-border-input hover:bg-cl-border-input-hover data-[resizing]:bg-cl-accent transition-colors motion-reduce:transition-none`;
};

export default function ResizablePanelExample() {
  const [topHeight, setTopHeight] = useState(200);
  return (
    <div className="flex items-end w-full" style={{ minHeight: 420 }}>
      <ResizablePanel
        defaultValue={topHeight}
        minValue={100}
        maxValue={400}
        resizeDirection="top"
        onValueChange={setTopHeight}
        classes={{
          root: "w-full bg-cl-bg-elevated rounded-cl-md border border-cl-border",
          handle: handleClass("green", true),
        }}
      >
        {simpleContent("green", "Terminal", topHeight)}
      </ResizablePanel>
    </div>
  );
}
