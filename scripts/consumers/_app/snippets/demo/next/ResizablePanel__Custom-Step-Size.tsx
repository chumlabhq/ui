"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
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
  const [customStepWidth, setCustomStepWidth] = useState(300);
  return (
    <div className="w-full space-y-4">
      <div
        className="p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent"
      >
        Tab to the handle, then use arrow keys. Each press moves <strong>25px</strong>{" "}
        (Shift+Arrow: 125px).
      </div>
      <ScrollRow className="w-max" hint="Scroll sideways to see the whole panel." bleedEnd>
        <ResizablePanel
          defaultValue={customStepWidth}
          minValue={100}
          maxValue={500}
          step={25}
          onValueChange={setCustomStepWidth}
          classes={{
            root: `${panelRootClass("amber")} max-w-none`,
            handle: handleClass("amber"),
          }}
        >
          {simpleContent("amber", "Step: 25px", customStepWidth)}
        </ResizablePanel>
      </ScrollRow>
    </div>
  );
}
