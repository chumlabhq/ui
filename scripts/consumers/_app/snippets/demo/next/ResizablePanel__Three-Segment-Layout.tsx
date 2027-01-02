"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ResizablePanel } from "@chumlab/ui/resizable-panel";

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

const ScrollRow = ({
  children,
  className,
  hint,
  bleedEnd = false,
}: {
  children: ReactNode;
  className: string;
  hint: string;
  bleedEnd?: boolean;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      // scrollLeft is negative in a right-to-left row.
      const pos = Math.abs(el.scrollLeft);
      const rest = el.scrollWidth - el.clientWidth - pos;
      const next = { start: pos > 1, end: rest > 1 };
      setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    };
    const resized = () => {
      rowRef.current
        ?.querySelector<HTMLElement>('[role="separator"][data-resizing], [role="separator"]:focus')
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
      update();
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // The row keeps the card's width while its panels grow, so the panels are
    // what is watched.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resized);
    observer?.observe(el);
    for (const child of Array.from(rowRef.current?.children ?? [])) observer?.observe(child);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);
  const fade = "pointer-events-none absolute inset-y-0 w-10 from-cl-bg-elevated to-transparent transition-opacity motion-reduce:transition-none";
  return (
    <div className="w-full">
      <div className={bleedEnd ? "relative w-[calc(100%+1rem)] -me-4 sm:w-[calc(100%+1.25rem)] sm:-me-5" : "relative"}>
        <div ref={scrollRef} className="w-full overflow-x-auto scroll-px-10">
          <div ref={rowRef} className={className}>{children}</div>
        </div>
        <div aria-hidden="true" className={`${fade} start-0 bg-linear-to-r rtl:bg-linear-to-l ${edges.start ? "opacity-100" : "opacity-0"}`} />
        <div aria-hidden="true" className={`${fade} end-0 bg-linear-to-l rtl:bg-linear-to-r ${edges.end ? "opacity-100" : "opacity-0"}`} />
      </div>
      {(edges.start || edges.end) && (
        <p className="mt-2 text-xs text-cl-text-tertiary">{hint}</p>
      )}
    </div>
  );
};

export default function ResizablePanelExample() {
  const [leftPanelWidth, setLeftPanelWidth] = useState(250);
  const [rightPanelWidth, setRightPanelWidth] = useState(250);
  return (
    <ScrollRow className="flex h-80" hint="Scroll sideways to see every panel.">
      <ResizablePanel
        defaultValue={leftPanelWidth}
        minValue={150}
        maxValue={350}
        onValueChange={setLeftPanelWidth}
        aria-label="Resize start panel"
        classes={{
          root: `h-full shrink-0 ${panelRootClass("indigo")}`,
          handle: handleClass("indigo"),
        }}
      >
        <div className="p-4 h-full flex flex-col">
          <p className="font-medium text-cl-accent">Start Panel</p>
          <p className="text-sm mt-2 text-cl-text-tertiary">
            Width: {Math.round(leftPanelWidth)}px
          </p>
          <div className="mt-4 flex-1 space-y-2">
            {
              [
                "Navigation Item 1",
                "Navigation Item 2",
                "Navigation Item 3"
              ].map((item) => (
                <div
                  key={item}
                  className="px-3 py-2 rounded-cl-md text-sm text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                >
                  {item}
                </div>
              ))
            }
          </div>
        </div>
      </ResizablePanel>
      <div
        className="flex-1 min-w-40 p-4 flex flex-col border-y bg-cl-bg-hover border-cl-border"
      >
        <p className="font-medium text-cl-text">Center Panel</p>
        <p className="text-sm mt-2 text-cl-text-secondary">
          Flexible width &mdash; expands to fill available space
        </p>
        <div className="mt-4 flex-1 rounded border p-4 bg-cl-bg border-cl-border">
          <p className="text-sm text-cl-text-tertiary">Main content area</p>
        </div>
      </div>
      <ResizablePanel
        defaultValue={rightPanelWidth}
        minValue={150}
        maxValue={350}
        onValueChange={setRightPanelWidth}
        resizeDirection="start"
        aria-label="Resize end panel"
        classes={{
          root: `h-full shrink-0 ${panelRootClass("teal")}`,
          handle: handleClass("teal"),
        }}
      >
        <div className="p-4 h-full flex flex-col">
          <p className="font-medium text-cl-accent">End Panel</p>
          <p className="text-sm mt-2 text-cl-text-tertiary">
            Width: {Math.round(rightPanelWidth)}px
          </p>
          <div className="mt-4 flex-1 space-y-2">
            {
              ["Details Section", "Properties", "Actions"].map((item) => (
                <div
                  key={item}
                  className="px-3 py-2 rounded-cl-md text-sm text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                >
                  {item}
                </div>
              ))
            }
          </div>
        </div>
      </ResizablePanel>
    </ScrollRow>
  );
}
