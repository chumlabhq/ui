"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ResizablePanel } from "@chumlab/ui/resizable-panel";

const ScrollBox = ({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScrolls(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);
  const [focused, setFocused] = useState(false);
  return (
    <div
      ref={ref}
      tabIndex={scrolls || focused ? 0 : undefined}
      role="region"
      aria-label={label}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={className}
    >
      {children}
    </div>
  );
};

const editorContent = (height: number) => (
  <div className="h-full p-4 flex flex-col gap-2">
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary">
        Editor
      </span>
      <span className="text-xs font-mono text-cl-text-tertiary tabular-nums">
        {Math.round(height)}px
      </span>
    </div>
    {/* A tab stop only when the panel is short enough to hide a line. */}
    <ScrollBox
      label="Code"
      className="flex-1 min-h-0 overflow-auto rounded-cl-md px-3 py-2 font-mono text-xs leading-relaxed bg-cl-bg border border-cl-border text-cl-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent"
    >
      <div><span className="text-cl-text-tertiary">const</span> app = <span className="text-cl-text-tertiary">express</span>();</div>
      <div>app.<span className="text-cl-text-tertiary">get</span>(<span className="text-cl-accent">'/'</span>, handler);</div>
      <div>app.<span className="text-cl-text-tertiary">listen</span>(<span className="text-cl-accent">3000</span>);</div>
    </ScrollBox>
  </div>
);

const handleClass = (_color: string, vertical = false) => {
  void _color;
  return `${vertical ? "start-2 end-2 w-auto" : "inset-y-2 h-auto"} rounded-full bg-cl-border-input hover:bg-cl-border-input-hover data-[resizing]:bg-cl-accent transition-colors motion-reduce:transition-none`;
};

export default function ResizablePanelExample() {
  const [bottomHeight, setBottomHeight] = useState(200);
  return (
    <ResizablePanel
      defaultValue={bottomHeight}
      minValue={100}
      maxValue={400}
      resizeDirection="bottom"
      onValueChange={setBottomHeight}
      classes={{
        root: "w-full bg-cl-bg-elevated rounded-cl-md border border-cl-border",
        handle: handleClass("blue", true),
      }}
    >
      {editorContent(bottomHeight)}
    </ResizablePanel>
  );
}
