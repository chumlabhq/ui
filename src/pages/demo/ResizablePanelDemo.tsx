import {
  useState,
  useRef,
  useEffect,
  type ReactNode } from "react";
import { ResizablePanel } from "../../components/ResizablePanel/index.js";
import { Slider } from "../../components/Slider/index.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { Button } from "../../components/Button/index.js";
import { Switch } from "../../components/Switch/index.js";
import { useTheme } from "./ThemeContext.js";
import { PhoneFrame } from "./components/PhoneFrame.js";

const getClasses = () => ({
  panel: {
    root: "",
    handle: "",
  },
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
 note: `p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer`,
});

// A box that is a tab stop only while it has something to scroll, so a
// keyboard can reach the lines a short panel hides without a stop that does
// nothing at sizes where everything fits. It stays a stop while focused, so
// growing the panel from inside it does not drop focus to the body.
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

// A row that scrolls sideways once its panels outgrow the card, with a fade on
// each edge that still hides content. iOS draws no scrollbar, so a column cut
// off mid-word read as a clipping bug and the end panel's handle as missing.
// A handle being dragged or focused is scrolled back into view as its panel
// grows, so End on a phone does not push it off the card. bleedEnd lets a
// single panel use the card's end padding before it starts to scroll.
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

const ResizablePanelDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();

  const [rightWidth, setRightWidth] = useState(300);
  const [leftWidth, setLeftWidth] = useState(300);
  const [bottomHeight, setBottomHeight] = useState(200);
  const [topHeight, setTopHeight] = useState(200);
  const [constrainedWidth, setConstrainedWidth] = useState(250);
  const [controlledWidth, setControlledWidth] = useState(320);
  const [callbackWidth, setCallbackWidth] = useState(300);
  const [callbackLog, setCallbackLog] = useState<string[]>([]);
  const [sidebarWidth, setSidebarWidth] = useState(180);
  const [leftPanelWidth, setLeftPanelWidth] = useState(250);
  const [rightPanelWidth, setRightPanelWidth] = useState(250);
  const [styledWidth, setStyledWidth] = useState(300);
  const [customStepWidth, setCustomStepWidth] = useState(300);
  const [disabledToggle, setDisabledToggle] = useState(true);
  const logRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setCallbackLog((prev) => [...prev.slice(-4), msg]);
    requestAnimationFrame(() => {
      logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    });
  };

  const sidebarContent = (width: number) => (
    <div className="h-full p-4 flex flex-col gap-3">
      <div
        className={`text-xs font-semibold uppercase tracking-wider text-cl-accent`}
      >
        Sidebar
      </div>
      <div className="space-y-2">
        {["Dashboard", "Projects", "Team", "Settings"].map((item) => (
          <div
            key={item}
            className={`px-3 py-1.5 rounded-cl-md text-sm text-cl-text-secondary hover:bg-cl-text/4 cursor-pointer transition-colors`}
          >
            {item}
          </div>
        ))}
      </div>
      <div className="mt-auto text-xs font-mono text-cl-text-tertiary tabular-nums">
        {Math.round(width)}px
      </div>
    </div>
  );

  // Fits the panel at every height down to minValue (100px): the readout
  // shares the eyebrow's row, and the code box shrinks (min-h-0) and scrolls
  // what it cannot show, instead of spilling under the handle and past the
  // panel's bottom border with the readout pushed out of sight.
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

  const previewContent = (width: number) => (
    <div className="h-full p-4 flex flex-col gap-2">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary">
        Preview
      </div>
      <div className="flex-1 rounded-cl-md flex items-center justify-center bg-cl-bg border border-cl-border">
        <div className="text-center">
          <div className="text-sm font-medium text-cl-text">Preview</div>
          <div className="text-[11px] mt-1 text-cl-text-tertiary">Live output here</div>
        </div>
      </div>
      <div className="text-xs font-mono text-cl-text-tertiary tabular-nums">
        {Math.round(width)}px
      </div>
    </div>
  );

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

  // Input-border grey at rest (3:1 on the demo surface, where bg-cl-border
  // was 1.2:1), stronger on hover, accent while dragging. The resizing token
  // has to be passed here: a plain bg- replaces every library bg- on the
  // slot, data-[resizing] included. Inset from the ends and rounded, so the
  // bar stays inside the panel's rounded corners.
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

  return (
    <div className="space-y-10">
      <DocsHero
        title="Resizable Panel"
        description="A panel component with a draggable separator handle for resizing. Supports horizontal and vertical orientations, keyboard navigation, pointer events for mouse and touch, controlled and uncontrolled modes, custom constraints, resize callbacks, Escape to cancel, handle content slots, CSS custom properties, and full accessibility via WAI-ARIA separator semantics."
        code={`import { ResizablePanel } from "@chumlab/ui/resizable-panel";`}
      />

      <SetupNote />

      <ComponentAnatomy name="ResizablePanel" />

      {/* ─── Basic Usage ────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Works out-of-the-box with built-in styles and dark mode. Drag the panel's end edge to resize. No custom classes needed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* Basic usage — drag the edge to resize */}
          <ResizablePanel defaultValue={300} minValue={150} maxValue={500} className="max-w-full">
            <div className="h-full p-4">
              <div
                className={`text-sm text-cl-text-secondary`}
              >
                Drag the edge to resize.
              </div>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Right Resize (Default) ───────────────────────────────────── */}
      <Section
        title="End Resize (Default)"
        description="Drag the panel's inline-end edge to resize: the right in a left-to-right page, the left in a right-to-left one. A classic sidebar layout pattern — the default resizeDirection is 'end'."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* Scrolls, not capped, so End shows the 500 it reports. */}
          <ScrollRow className="w-max" hint="Scroll sideways to see the whole panel." bleedEnd>
          <ResizablePanel
            defaultValue={rightWidth}
            minValue={200}
            maxValue={500}
            onValueChange={setRightWidth}
            classes={{
              // Override h-40 from panelRootClass — the sidebar content
              // (eyebrow + 4 nav items + px readout) needs ~230px.
              root: `${panelRootClass("blue").replace("h-40", "h-60")} max-w-none`,
              handle: handleClass("blue"),
            }}
          >
            {sidebarContent(rightWidth)}
          </ResizablePanel>
          </ScrollRow>
        </DemoWrapper>
      </Section>

      {/* ─── Left Resize ──────────────────────────────────────────────── */}
      <Section
        title="Start Resize"
        description="Set resizeDirection='start' to place the drag handle on the panel's inline-start edge."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex justify-end w-full">
            <ResizablePanel
              defaultValue={leftWidth}
              minValue={200}
              maxValue={600}
              onValueChange={setLeftWidth}
              resizeDirection="start"
              classes={{
                root: panelRootClass("green"),
                handle: handleClass("green"),
              }}
            >
              {previewContent(leftWidth)}
            </ResizablePanel>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Bottom Resize (Vertical) ─────────────────────────────────── */}
      <Section
        title="Bottom Resize (Vertical)"
        description="Set resizeDirection='bottom' for vertical resizing. The handle appears on the bottom edge and the component manages height instead of width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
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
        </DemoWrapper>
      </Section>

      {/* ─── Top Resize (Vertical) ────────────────────────────────────── */}
      <Section
        title="Top Resize (Vertical)"
        description="Set resizeDirection='top' to place the handle on the top edge. Dragging up increases height."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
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
        </DemoWrapper>
      </Section>

      {/* ─── Uncontrolled ─────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled (defaultValue)"
        description="Use defaultValue for uncontrolled behavior — no external state management needed. The component manages its own size internally."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={280}
            minValue={150}
            maxValue={450}
            classes={{
              root: panelRootClass("blue"),
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Uncontrolled Panel
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                Started at 280px (no external state)
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Controlled State ─────────────────────────────────────────── */}
      <Section
        title="Controlled State"
        description="Use value and onValueChange for full controlled behavior. The external slider and the drag handle both drive the panel width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-4">
            <div className="flex items-center gap-4">
              <label
                className={`text-sm font-medium whitespace-nowrap text-cl-text-secondary`}
              >
                Width: {Math.round(controlledWidth)}px
              </label>
              <Slider
                min={150}
                max={500}
                value={Math.round(controlledWidth)}
                onValueChange={(v) => setControlledWidth(v as number)}
                className="flex-1"
                aria-label="Panel width"
              />
              <Button
                size="sm"
                onClick={() => setControlledWidth(320)}
                className="rounded-cl-md bg-cl-text text-cl-bg hover:opacity-90"
              >
                Reset
              </Button>
            </div>
            {/* Scrolls, not capped: the slider names any width up to 500, and
                a panel held at the card's width would show less than it says. */}
            <ScrollRow className="w-max" hint="Scroll sideways to see the whole panel." bleedEnd>
            <ResizablePanel
              value={controlledWidth}
              onValueChange={setControlledWidth}
              minValue={150}
              maxValue={500}
              classes={{
                root: `${panelRootClass("blue")} max-w-none`,
                handle: handleClass("blue"),
              }}
            >
              {simpleContent("blue", "Controlled", controlledWidth)}
            </ResizablePanel>
            </ScrollRow>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Constraints ───────────────────────────────────────── */}
      <Section
        title="Custom Constraints"
        description="Use minValue and maxValue to constrain the panel size. The handle stops at the boundaries. Values outside the range are clamped."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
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
        </DemoWrapper>
      </Section>

      {/* ─── Custom Step Size ─────────────────────────────────────────── */}
      <Section
        title="Custom Step Size"
        description="The step prop controls how many pixels each arrow key press moves. Shift+Arrow multiplies by 5x."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-4">
            <div className={c.note}>
              Tab to the handle, then use arrow keys. Each press moves{" "}
              <strong>25px</strong> (Shift+Arrow: 125px).
            </div>
            {/* Scrolls, not capped, so each 125px Shift+Arrow shows in full. */}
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
        </DemoWrapper>
      </Section>

      {/* ─── Disabled ─────────────────────────────────────────────────── */}
      <Section
        title="Disabled"
        description="Set disabled to prevent all resize interactions. The handle is removed from tab order, pointer and keyboard events are ignored, and data-disabled is applied for CSS targeting."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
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
                <p className={`font-medium ${disabledToggle ? "text-cl-text-tertiary" : "text-cl-text"}`}>
                  {disabledToggle ? "Disabled Panel" : "Enabled Panel"}
                </p>
                <p className="text-sm mt-2 text-cl-text-tertiary">
                  {disabledToggle ? "Cannot be resized" : "Drag to resize"}
                </p>
              </div>
            </ResizablePanel>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Keyboard Navigation ──────────────────────────────────────── */}
      <Section
        title="Try it: Keyboard Navigation"
        description="Focus the resize handle (Tab to it) and use arrow keys to resize. Shift+Arrow moves by 5x the step. Home and End jump to min/max. Press Escape during a drag to cancel and restore the original size."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={300}
            minValue={150}
            maxValue={500}
            step={10}
            classes={{
              root: panelRootClass("blue"),
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              {/* Short enough to fit the 160px panel at its 150px minValue:
                  the longer copy wrapped past the bottom border there. */}
              <p
                className="font-medium text-cl-text"
              >
                Tab to the handle
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                Step 10px, Shift 50px, Home/End min/max
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Escape to Cancel Drag ────────────────────────────────────── */}
      <Section
        title="Escape to Cancel Drag"
        description="During an active pointer drag, pressing Escape cancels the resize and restores the size to its value before the drag started."
        isDarkMode={dark}
      >
        <div className={c.note}>
          <strong>Note:</strong> Escape only works during an active pointer
          drag. For keyboard resizing (arrow keys), each key press is an
          individual resize action with its own onResizeStart/onResizeEnd
          lifecycle.
        </div>
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={300}
            minValue={150}
            maxValue={500}
            classes={{
              root: panelRootClass("blue"),
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Drag, then press Escape
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                The size snaps back to where the drag began
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Resize Callbacks ─────────────────────────────────────────── */}
      <Section
        title="Resize Callbacks"
        description="Use onResizeStart and onResizeEnd to respond to the start and end of a resize gesture. Both receive the current size value. onValueChange fires continuously during resize."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-4">
            <ResizablePanel
              defaultValue={callbackWidth}
              minValue={200}
              maxValue={500}
              onValueChange={setCallbackWidth}
              onResizeStart={(w) =>
                addLog(
                  `[${new Date().toLocaleTimeString()}] onResizeStart \u2192 ${Math.round(w)}px`,
                )
              }
              onResizeEnd={(w) =>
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
              className={`h-28 overflow-y-auto rounded-cl-md border p-3 font-mono text-xs bg-cl-bg-recessed border-cl-border text-cl-text-secondary`}
            >
              {callbackLog.length === 0 ? (
                <span className={"text-cl-text-tertiary"}>
                  Drag the handle to see resize events...
                </span>
              ) : (
                callbackLog.map((msg, i) => <div key={i}>{msg}</div>)
              )}
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Styling (classes) ─────────────────────────────────── */}
      <Section
        title="Custom Styling (classes)"
        description="Use the classes prop to style the root container and the drag handle independently. Both keys accept Tailwind classes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={styledWidth}
            minValue={200}
            maxValue={500}
            onValueChange={setStyledWidth}
            classes={{
              // Accent tint fading to the card's surface at the handle's
              // edge, so the focus ring's offset (the card colour) reads as
              // a gap around the bar and not a hole cut in the panel.
              root: `h-32 max-w-full rounded-cl-md border bg-linear-to-r rtl:bg-linear-to-l from-cl-accent-surface to-cl-bg-elevated border-cl-border-input-focus`,
              // The focus ring is text-coloured and offset: an accent ring on
              // an accent bar only looked 2px wider. The bar runs accent to
              // accent-hover, which differ in both themes (accent-fill is the
              // accent itself in light, so it painted a flat bar there), and
              // the stops swap on hover and drag.
              handle: `inset-y-2 h-auto rounded-full bg-linear-to-b from-cl-accent to-cl-accent-hover hover:from-cl-accent-hover hover:to-cl-accent data-[resizing]:from-cl-accent-hover data-[resizing]:to-cl-accent transition-colors focus-visible:ring-cl-text focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg-elevated`,
            }}
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Gradient Styling
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                Custom handle and root styles via classes
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Handle Content ───────────────────────────────────────────── */}
      <Section
        title="Handle Content"
        description="Use the handleContent prop to render custom content (grip icons, dots, etc.) inside the separator handle."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={300}
            minValue={200}
            maxValue={500}
            classes={{
              root: panelRootClass("blue"),
              handle: `${handleClass("blue")} flex items-center justify-center`,
            }}
            handleContent={
              <svg
                width="4"
                height="16"
                viewBox="0 0 4 16"
                fill="currentColor"
                // The page colour, not the accent: accent dots on the grey
                // resting bar measured 1.07:1 (light) and 1.74:1 (dark).
                className={"text-cl-bg"}
                aria-hidden="true"
              >
                <circle cx="2" cy="2" r="1.5" />
                <circle cx="2" cy="8" r="1.5" />
                <circle cx="2" cy="14" r="1.5" />
              </svg>
            }
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Panel with Grip Handle
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                Three-dot grip icon rendered inside the handle
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── className + classes.root Merging ─────────────────────────── */}
      <Section
        title="className + classes.root Merging"
        description="When both className and classes.root are provided, they are merged via tailwind-merge. className is a shorthand for classes.root."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={280}
            minValue={150}
            maxValue={450}
            // A fixed height: with min-h-32 the panel grew and shrank with
            // the text's wrap, moving every section below mid-drag.
            className="h-40 max-w-full rounded-cl-md"
            classes={{
              root: "bg-cl-bg-elevated border border-cl-border",
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              <p className="font-medium text-cl-text">
                Merged classes
              </p>
              <p className="text-xs mt-2 font-mono break-all text-cl-text-tertiary">
                <bdi>className=&quot;h-40 max-w-full rounded-cl-md&quot; + classes.root</bdi>
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Side-by-Side Panels ──────────────────────────────────────── */}
      <Section
        title="Side-by-Side Panels"
        description="Two resizable panels side by side, simulating a split view layout."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* A row at every width, scrolling sideways when the panel outgrows
              a phone: stacked, the side handles pointed the wrong way. */}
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
                <p
                  className="font-medium text-cl-text"
                >
                  Sidebar
                </p>
                <p
                  className="text-sm mt-2 text-cl-text-tertiary"
                >
                  Width: {Math.round(sidebarWidth)}px
                </p>
                <ul className="mt-4 space-y-1 text-sm">
                  {["Navigation 1", "Navigation 2", "Navigation 3"].map(
                    (item) => (
                      <li
                        key={item}
                        className="px-2 py-1.5 rounded-cl-md text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                      >
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </ResizablePanel>
            <div
              className="flex-1 min-w-32 p-4 rounded-e-lg border border-s-0 bg-cl-bg-hover border-cl-border"
            >
              <p
                className={`font-medium text-cl-text`}
              >
                Main Content
              </p>
              <p
                className={`text-sm mt-2 text-cl-text-secondary`}
              >
                This area expands as the sidebar shrinks.
              </p>
            </div>
          </ScrollRow>
        </DemoWrapper>
      </Section>

      {/* ─── Three-Segment Layout ─────────────────────────────────────── */}
      <Section
        title="Three-Segment Layout"
        description="Start and end panels are resizable, center expands to fill remaining space."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* A row at every width: shrink-0 keeps each panel at the width it
              reports, and the row scrolls sideways when they outgrow the card. */}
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
                <p
                  className={`font-medium text-cl-accent`}
                >
                  Start Panel
                </p>
                <p
                  className="text-sm mt-2 text-cl-text-tertiary"
                >
                  Width: {Math.round(leftPanelWidth)}px
                </p>
                <div className="mt-4 flex-1 space-y-2">
                  {[
                    "Navigation Item 1",
                    "Navigation Item 2",
                    "Navigation Item 3",
                  ].map((item) => (
                    <div
                      key={item}
                      className="px-3 py-2 rounded-cl-md text-sm text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </ResizablePanel>

            <div
              className="flex-1 min-w-40 p-4 flex flex-col border-y bg-cl-bg-hover border-cl-border"
            >
              <p
                className={`font-medium text-cl-text`}
              >
                Center Panel
              </p>
              <p
                className={`text-sm mt-2 text-cl-text-secondary`}
              >
                Flexible width &mdash; expands to fill available space
              </p>
              <div
                className={`mt-4 flex-1 rounded border p-4 bg-cl-bg border-cl-border`}
              >
                <p
                  className={`text-sm text-cl-text-tertiary`}
                >
                  Main content area
                </p>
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
                <p
                  className={`font-medium text-cl-accent`}
                >
                  End Panel
                </p>
                <p
                  className="text-sm mt-2 text-cl-text-tertiary"
                >
                  Width: {Math.round(rightPanelWidth)}px
                </p>
                <div className="mt-4 flex-1 space-y-2">
                  {["Details Section", "Properties", "Actions"].map((item) => (
                    <div
                      key={item}
                      className="px-3 py-2 rounded-cl-md text-sm text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text transition-colors cursor-pointer"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </ResizablePanel>
          </ScrollRow>
        </DemoWrapper>
      </Section>

      {/* ─── Custom ID ────────────────────────────────────────────────── */}
      <Section
        title="Custom ID"
        description="The id prop names the resize handle, the control a test or a label reaches, so it is deterministic for SSR and testing. The panel keeps an auto-generated ID, which the handle points at with aria-controls."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            id="my-resizable"
            defaultValue={280}
            minValue={150}
            maxValue={450}
            classes={{
              root: panelRootClass("blue"),
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Custom ID Panel
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                {/* <bdi>: in a right-to-left page the trailing quote would
                    otherwise move to the start of the line. */}
                <bdi>id=&quot;my-resizable&quot;</bdi>
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Aria Label ────────────────────────────────────────── */}
      <Section
        title="Custom Aria Label"
        description='Use aria-label to provide a meaningful accessible name for the resize handle. Defaults to "Resize panel".'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <ResizablePanel
            defaultValue={280}
            minValue={150}
            maxValue={450}
            aria-label="Resize sidebar navigation"
            classes={{
              root: panelRootClass("blue"),
              handle: handleClass("blue"),
            }}
          >
            <div className="p-4">
              <p
                className="font-medium text-cl-text"
              >
                Custom Aria Label
              </p>
              <p
                className="text-sm mt-2 text-cl-text-tertiary"
              >
                <bdi>aria-label=&quot;Resize sidebar navigation&quot;</bdi>
              </p>
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The text wraps to the panel's width as you drag the edge, and scrolls inside the panel once it is taller than it (overflow-y-auto on the content)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <ResizablePanel
            defaultValue={260}
            minValue={160}
            maxValue={480}
            classes={{ root: "h-48 max-w-full rounded-cl-md border border-cl-border bg-cl-bg-elevated" }}
          >
            {/* Focusable, so a keyboard can scroll what the panel cuts off. */}
            <div
              tabIndex={0}
              role="region"
              aria-label="Release notes"
              className="h-full overflow-y-auto rounded-cl-md p-4 text-sm text-cl-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent"
            >
              Release notes for version 4.2: saved filters now sync across devices, exports include hidden columns when you ask for them, and the activity feed groups repeated edits by the same person into a single entry.
            </div>
          </ResizablePanel>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/ResizablePanel/phone"
          lookFor="Drag the edge: the panel stops at its maxValue of 320 px, inside the screen."
        />
      </Section>

      <ComponentDocs name="ResizablePanel" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` with `onValueChange` for controlled size, or `defaultValue` for uncontrolled. Values are clamped to `minValue` and `maxValue`—keep parent state in range when possible."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Window resize can invalidate stored sizes—consider persisting ratios, not pixels.",
          "Touch drag vs keyboard step may need different UX affordances.",
          "Nested scroll areas can steal pointer events—test drag handles carefully.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `aria-label` or `aria-labelledby` for the separator/handle.",
          "Expose resize via keyboard per implementation (step, home/end).",
          "Honor `prefers-reduced-motion` when animating layout changes.",
        ]}
        donts={[
          "Do not set `minValue` greater than `maxValue`.",
          "Do not use a zero-width handle without a visible focus ring.",
          "Do not block critical content behind a zero-size panel.",
        ]}
      />

      <CopyPasteBlock name="ResizablePanel" />
    </div>
  );
};

export default ResizablePanelDemo;
