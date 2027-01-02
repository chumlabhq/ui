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

const panelRootClass = (color: string) => {
  // max-w-full: a maxValue wider than a phone's demo card stops at the card.
  const base = "max-w-full bg-cl-bg-elevated border border-cl-border";
  const map: Record<string, string> = {
    blue: `h-40 ${base} rounded-cl-md`,
    green: `h-40 ${base} rounded-cl-md`,
    purple: `${base} rounded-s-lg`,
    indigo: `${base} rounded-s-lg`,
    teal: `${base} rounded-e-lg`,
    amber: `h-40 ${base} rounded-cl-md`,
  };
  return map[color] ?? map.blue;
};

export default function ResizablePanelExample() {
  const [constrainedWidth, setConstrainedWidth] = useState(250);
  return (
    <ResizablePanel
      defaultValue={constrainedWidth}
      minValue={180}
      maxValue={400}
      onValueChange={setConstrainedWidth}
      classes={{
        root: panelRootClass("amber"),
        handle: handleClass("amber"),
      }}
    >
      {simpleContent("amber", "Constrained", constrainedWidth)}
    </ResizablePanel>
  );
}
