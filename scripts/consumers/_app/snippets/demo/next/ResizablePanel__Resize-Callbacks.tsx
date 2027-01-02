"use client";

import { useRef, useState } from "react";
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
  const [callbackWidth, setCallbackWidth] = useState(300);
  const [callbackLog, setCallbackLog] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const addLog = (msg: string) => {
    setCallbackLog((prev) => [...prev.slice(-4), msg]);
    requestAnimationFrame(() => {
      logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    });
  };
  return (
    <div className="w-full space-y-4">
      <ResizablePanel
        defaultValue={callbackWidth}
        minValue={200}
        maxValue={500}
        onValueChange={setCallbackWidth}
        onResizeStart={
          (w) =>
          addLog(
            `[${new Date().toLocaleTimeString()}] onResizeStart \u2192 ${Math.round(w)}px`,
          )
        }
        onResizeEnd={
          (w) =>
          addLog(
            `[${new Date().toLocaleTimeString()}] onResizeEnd \u2192 ${Math.round(w)}px`,
          )
        }
        classes={{
          root: panelRootClass("blue"),
          handle: handleClass("blue"),
        }}
      >
        {simpleContent("blue", "Resize me", callbackWidth)}
      </ResizablePanel>
      <div
        ref={logRef}
        className="h-28 overflow-y-auto rounded-cl-md border p-3 font-mono text-xs bg-cl-bg-recessed border-cl-border text-cl-text-secondary"
      >
        {
          callbackLog.length === 0 ? (
            <span className="text-cl-text-tertiary">
              Drag the handle to see resize events...
            </span>
          ) : (
            callbackLog.map((msg, i) => (
              <div key={i}>
                {msg}
              </div>
            ))
          )
        }
      </div>
    </div>
  );
}
