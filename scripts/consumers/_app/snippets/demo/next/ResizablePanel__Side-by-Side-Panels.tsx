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
  const [sidebarWidth, setSidebarWidth] = useState(180);
  return (
    <ScrollRow className="flex h-64" hint="Scroll sideways to see both panes.">
      <ResizablePanel
        defaultValue={sidebarWidth}
        minValue={150}
        maxValue={400}
        onValueChange={setSidebarWidth}
        aria-label="Resize sidebar"
        classes={{
          root: `h-full shrink-0 ${panelRootClass("purple")}`,
          handle: handleClass("purple"),
        }}
      >
        <div className="p-4">
          <p className="font-medium text-cl-text">Sidebar</p>
          <p className="text-sm mt-2 text-cl-text-tertiary">
            Width: {Math.round(sidebarWidth)}px
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            {
              ["Navigation 1", "Navigation 2", "Navigation 3"].map((item) => (
                <li
                  key={item}
                  className="px-2 py-1.5 rounded-cl-md text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                >
                  {item}
                </li>
              ))
            }
          </ul>
        </div>
      </ResizablePanel>
      <div
        className="flex-1 min-w-32 p-4 rounded-e-lg border border-s-0 bg-cl-bg-hover border-cl-border"
      >
        <p className="font-medium text-cl-text">Main Content</p>
        <p className="text-sm mt-2 text-cl-text-secondary">
          This area expands as the sidebar shrinks.
        </p>
      </div>
    </ScrollRow>
  );
}
