import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore } from "react";
import { ToastProvider,
  useToast } from "../../components/Toast/index.js";
import type { ToastPosition } from "../../components/Toast/index.js";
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
import { useTheme } from "./ThemeContext.js";
import { PhoneFrame } from "./components/PhoneFrame.js";
import { Input } from "../../components/Input/index.js";

const getClasses = () => ({
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  /* Outlined, not filled. This was `bg-cl-bg-elevated` — the same token as
     the card it sits on — so 29 of the page's 58 triggers measured 1.00:1
     against their own surface and read as unclickable text. The border is
     what separates it now; the fill stays the surface so the painted
     variants beside it keep their emphasis. In dark, panel and elevated are
     both #0a0d12 and `--cl-border` reaches 1.18:1, so the outline there is
     `--cl-text-tertiary` (5.09:1). */
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-text text-cl-bg hover:opacity-90`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
  btnSuccess: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-success text-cl-bg hover:bg-cl-success`,
  btnWarning: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-warning text-cl-bg hover:bg-cl-warning`,
  /* `text-cl-bg`, not `text-white`: white on the light-mode error fill
     measures 3.41:1, under AA for a 12px label. The dark foreground on
     the same fill clears it, and matches btnSuccess and btnWarning. */
  btnError: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-error text-cl-bg hover:bg-cl-error/90`,
  btnInfo: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors cursor-pointer bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90`,
});

/* The positions `ToastProvider` takes, for the Position section's buttons. The
   section types its state off this array, so its snippet needs no type
   import. */
const TOAST_POSITIONS = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
] as const;

/* The docs shell keeps navigation on both edges: a fixed 65px header along
   the top, and a floating "Menu" pill at the bottom start below `lg`. A stack
   starts clear of whichever is on its edge, so a persistent toast does not
   cover the page's navigation. An app with a fixed header does the same. */
const clearAppNav = (position: string) =>
  position.startsWith("bottom") ? "max-lg:bottom-20" : "top-20";
const CLEAR_APP_HEADER = "top-20";

/**
 * Shows an info toast through the nearest `ToastProvider`: the one it is
 * rendered inside. The sections that teach a provider prop mount a provider of
 * their own, and this is the button inside it.
 */
const ToastButton = ({
  className,
  message,
  description,
  duration,
  children,
}: {
  className?: string;
  message: string;
  description?: string;
  duration?: number;
  children: React.ReactNode;
}) => {
  const toast = useToast();
  return (
    <Button className={className} onClick={() => toast.info(message, { description, duration })}>
      {children}
    </Button>
  );
};

/**
 * One of the Position section's corner buttons. Picking a corner moves the
 * whole stack there, so it clears the stack first: a toast that reads "Toast
 * at top-start" must not ride along to bottom-center.
 */
const PositionButton = ({
  position,
  selected,
  onSelect,
}: {
  position: (typeof TOAST_POSITIONS)[number];
  selected: boolean;
  onSelect: (position: (typeof TOAST_POSITIONS)[number]) => void;
}) => {
  const toast = useToast();
  return (
    <Button
      size="sm"
      className={
        selected
          ? "rounded-cl-md bg-cl-text text-cl-bg hover:opacity-90"
          : "rounded-cl-md bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
      }
      aria-pressed={selected}
      onClick={() => {
        if (selected) return;
        toast.dismissAll();
        onSelect(position);
      }}
    >
      {position}
    </Button>
  );
};

/* ─── Page plumbing: outside every DemoWrapper, so no snippet carries it ───
   The Position, Escape, Animation and Container sections each mount their own
   `ToastProvider`, and two providers at one corner draw their stacks on top of
   each other. Each of those sections sits in a `LocalStack`. Using one clears
   the others (by remounting them, which unmounts their providers and so their
   toasts), and clears the page's own stack when it shares the page's corner. A
   toast from the page's provider clears a local stack on its corner in turn. */
const PAGE_CORNER: ToastPosition = "bottom-end";
/** Marks the page provider's region, so the page can see its toasts arrive. */
const PAGE_STACK_MARKER = "demo-page-stack";

type LocalStacksValue = {
  active: string | null;
  activate: (id: string, corner: ToastPosition) => void;
};
const LocalStacks = createContext<LocalStacksValue | null>(null);

const LocalStack = ({
  id,
  corner,
  children,
}: {
  id: string;
  corner: ToastPosition;
  children: React.ReactNode;
}) => {
  const stacks = useContext(LocalStacks);
  const active = stacks?.active === id;
  // Remounted when it stops being the active stack: a fresh provider shows no
  // toast. Adjusted during render, so the stale stack never paints.
  const [tracked, setTracked] = useState({ active, generation: 0 });
  if (tracked.active !== active) {
    setTracked({
      active,
      generation: tracked.active && !active ? tracked.generation + 1 : tracked.generation,
    });
  }
  return (
    <div onClickCapture={() => stacks?.activate(id, corner)}>
      <Fragment key={tracked.generation}>{children}</Fragment>
    </div>
  );
};

const ToastDemoContent = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const toast = useToast();
  const pageMaxToasts = usePageMaxToasts();
  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  const updateToastId = useRef<string | null>(null);
  const [infoDismissCount, setInfoDismissCount] = useState(0);
  const [successDismissCount, setSuccessDismissCount] = useState(0);
  const [toastPosition, setToastPosition] = useState<(typeof TOAST_POSITIONS)[number]>("bottom-end");
  const [animationDuration, setAnimationDuration] = useState(500);

  // Which local stack was used last, and where it draws. See `LocalStack`.
  const [activeStack, setActiveStack] = useState<string | null>(null);
  const activeCorner = useRef<ToastPosition | null>(null);
  // `dismissAll` keeps its identity; the object `useToast()` returns does not.
  const { dismissAll: dismissPageToasts } = toast;
  const activate = useCallback(
    (id: string, corner: ToastPosition) => {
      setActiveStack(id);
      activeCorner.current = corner;
      if (corner === PAGE_CORNER) dismissPageToasts();
    },
    [dismissPageToasts],
  );
  const localStacks = useMemo(() => ({ active: activeStack, activate }), [activeStack, activate]);
  // The Position stack moving onto the page's corner clears the page's stack.
  useEffect(() => {
    if (activeStack !== "position") return;
    activeCorner.current = toastPosition;
    if (toastPosition === PAGE_CORNER) dismissPageToasts();
  }, [toastPosition, activeStack, dismissPageToasts]);
  // A toast from the page's provider clears a local stack on the same corner.
  useEffect(() => {
    let observer: MutationObserver | undefined;
    let frame = 0;
    const attach = () => {
      const region = document.querySelector(`.${PAGE_STACK_MARKER}`);
      if (!region) {
        frame = requestAnimationFrame(attach);
        return;
      }
      observer = new MutationObserver((records) => {
        if (activeCorner.current !== PAGE_CORNER) return;
        if (!records.some((record) => record.addedNodes.length > 0)) return;
        activeCorner.current = null;
        setActiveStack(null);
      });
      observer.observe(region, { childList: true });
    };
    attach();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  return (
    <LocalStacks.Provider value={localStacks}>
    <div className="space-y-10">
      <DocsHero
        title="Toast"
        description="A flexible, accessible notification system for displaying brief messages to users. Supports multiple variants, customizable durations, progress indicators, custom content, and extensive styling options."
        code={`import { ToastProvider, useToast } from "@chumlab/ui/toast";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Toast" />

      <Section
        title="Basic Usage"
        description="Four toast types for different notification contexts: success, warning, error, and info."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* Basic usage — call toast methods to show notifications */}
          <Button
            className={c.btnSuccess}
            onClick={() => toast.success("Operation completed successfully!")}
          >
            Success
          </Button>
          <Button
            className={c.btnWarning}
            onClick={() => toast.warning("Please review before proceeding.")}
          >
            Warning
          </Button>
          <Button
            className={c.btnError}
            onClick={() =>
              toast.error("Something went wrong. Please try again.")
            }
          >
            Error
          </Button>
          <Button
            className={c.btnInfo}
            onClick={() => toast.info("Here's some useful information.")}
          >
            Info
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="With Description"
        description="Add secondary text using the description prop for more context."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnSuccess}
            onClick={() =>
              toast.success("File uploaded", {
                description:
                  "Your file has been successfully uploaded to the server.",
              })
            }
          >
            Success with Description
          </Button>
          <Button
            className={c.btnError}
            onClick={() =>
              toast.error("Upload failed", {
                description:
                  "The file size exceeds the maximum limit of 10MB.",
              })
            }
          >
            Error with Description
          </Button>
          <Button
            className={c.btnWarning}
            onClick={() =>
              toast.warning("Session expiring", {
                description:
                  "Your session will expire in 5 minutes. Please save your work.",
              })
            }
          >
            Warning with Description
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Duration"
        description="Control how long toasts stay visible with the duration prop (in milliseconds). Use Infinity for persistent toasts."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Quick notification", {
                duration: 2000,
                description: "Disappears in 2 seconds",
              })
            }
          >
            2 Seconds
          </Button>
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Standard notification", {
                duration: 5000,
                description: "Disappears in 5 seconds (default)",
              })
            }
          >
            5 Seconds (default)
          </Button>
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Long notification", {
                duration: 10000,
                description: "Disappears in 10 seconds",
              })
            }
          >
            10 Seconds
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.info("Persistent notification", {
                duration: Infinity,
                description: "Stays until manually closed",
              })
            }
          >
            Persistent (Infinity)
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Progress Bar"
        description="Toggle the progress indicator with showProgress. The bar shows remaining time before auto-dismiss."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("With progress bar", {
                showProgress: true,
                description: "Progress bar shows remaining time",
              })
            }
          >
            With Progress (default)
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.info("No progress indicator", {
                showProgress: false,
                description: "Clean toast without progress bar",
              })
            }
          >
            Without Progress
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Progress Color"
        description="Customize the progress bar with progressColor (inline style) or classes.range (Tailwind classes)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Custom progress color",
                description: "Using progressColor prop (inline style)",
                progressColor: "#a855f7",
              })
            }
          >
            Purple (progressColor)
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Gradient progress",
                description: "Using classes.range prop",
                classes: {
                  range:
                    "bg-linear-to-r from-cl-accent via-cl-warning to-cl-error",
                },
              })
            }
          >
            Gradient (classes.range)
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Themed progress",
                description: "Green progress bar",
                progressColor: "#22c55e",
              })
            }
          >
            Green Progress
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Close Button"
        description="Toggle the close button visibility with showCloseButton prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("With close button", {
                showCloseButton: true,
                description: "Click X to dismiss (default)",
              })
            }
          >
            With Close Button (default)
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.info("Auto-dismiss only", {
                showCloseButton: false,
                duration: 3000,
                description: "Cannot be manually closed",
              })
            }
          >
            Without Close Button
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Pause on Hover"
        description="Control whether the auto-dismiss timer pauses when hovering over the toast."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Hover to pause", {
                duration: 5000,
                description: "Timer pauses when hovered (default)",
                pauseOnHover: true,
              })
            }
          >
            Pause on Hover (default)
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.info("No pause on hover", {
                duration: 5000,
                description: "Timer continues when hovered",
                pauseOnHover: false,
              })
            }
          >
            No Pause
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Escape Key Dismissal"
        description="Escape dismisses the newest toast, one per press. Turn it off with closeOnEscape={false} on ToastProvider."
        isDarkMode={dark}
      >
        <LocalStack id="escape" corner="top-end">
          <DemoWrapper isDarkMode={dark} layout="inline">
            <Button
              className={c.btnInfo}
              onClick={() =>
                toast.info("Press Escape to dismiss", {
                  duration: Infinity,
                  description:
                    "This toast can be dismissed with the Escape key",
                })
              }
            >
              With Escape Dismissal
            </Button>
            <ToastProvider
              closeOnEscape={false}
              position="top-end"
              containerClassName={CLEAR_APP_HEADER}
              containerAriaLabel="Escape disabled example"
            >
              <ToastButton
                className={c.btn}
                message="Escape leaves this one; use its close button"
                duration={Infinity}
              >
                Without Escape Dismissal
              </ToastButton>
            </ToastProvider>
          </DemoWrapper>
        </LocalStack>
        <div className={c.note}>
          <strong>Tip:</strong> An open Modal, Drawer or menu takes Escape
          first, and the toast behind it stays.{" "}
          <code className="font-mono">closeOnEscape</code> is a provider prop,
          so the second button sits inside a second{" "}
          <code className="font-mono">ToastProvider</code> with it off. That
          provider draws at <code className="font-mono whitespace-nowrap">top-end</code>, so its
          stack and the first one&apos;s never overlap. Turn it off only for
          toasts the user has to act on, and keep their close button.
        </div>
      </Section>

      <Section
        title="Custom Icon"
        description="Replace the default type icon with a custom icon using the icon prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Custom icon",
                description: "Using emoji as icon",
                icon: <span className="text-xl">🚀</span>,
              })
            }
          >
            Rocket Icon
          </Button>
          <Button
            className={c.btnSuccess}
            onClick={() =>
              toast.success("Celebration!", {
                icon: <span className="text-xl">🎉</span>,
              })
            }
          >
            Party Icon
          </Button>
          <Button
            className={c.btnWarning}
            onClick={() =>
              toast.warning("Heads up!", {
                icon: <span className="text-xl">👀</span>,
              })
            }
          >
            Eyes Icon
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "SVG Icon",
                description: "Custom SVG icon",
                icon: (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ),
              })
            }
          >
            Star Icon
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Icon Styling"
        description="Customize the icon wrapper with classes.icon slot."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Styled icon",
                description: "Icon with custom background",
                icon: <span className="text-lg">✨</span>,
                classes: { icon: "bg-white/20 p-1.5 rounded-full" },
              })
            }
          >
            Rounded Icon Background
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Large icon",
                description: "The default icon is an SVG, so classes.icon sizes it with [&_svg]:size-7",
                classes: { icon: "[&_svg]:size-7" },
              })
            }
          >
            Large Default Icon
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Content (content prop)"
        description="Replace message/description with fully custom content using the content prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-wrap gap-4">
              <Button
                className={c.btnInfo}
                onClick={() => {
                  updateToastId.current = toast.toast({
                    variant: "info",
                    content: (
                      <div className="flex flex-col gap-2">
                        <p className="font-bold text-base">
                          New Update Available
                        </p>
                        <p className="text-sm opacity-80">
                          Version 2.0 is now available.
                        </p>
                        <div className="flex gap-2 mt-1">
                          <Button
                            className="px-3 py-1 bg-white text-[#213f70] text-xs font-medium rounded hover:bg-white/90 cursor-pointer"
                            onClick={() => {
                              if (updateToastId.current) toast.dismiss(updateToastId.current);
                              toast.success("Updated to version 2.0 (demo)");
                            }}
                          >
                            Update Now
                          </Button>
                          <Button
                            className="px-3 py-1 bg-white/20 text-white text-xs rounded hover:bg-white/30 cursor-pointer"
                            onClick={() => {
                              if (updateToastId.current) toast.dismiss(updateToastId.current);
                            }}
                          >
                            Later
                          </Button>
                        </div>
                      </div>
                    ),
                    duration: 10000,
                  });
                }}
              >
                With Action Buttons
              </Button>
              <Button
                className={c.btnSuccess}
                onClick={() =>
                  toast.toast({
                    variant: "success",
                    // The trophy is this layout's icon; null drops the default one.
                    icon: null,
                    content: (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                          <span className="text-lg">🏆</span>
                        </div>
                        <div>
                          <p className="font-bold">Achievement Unlocked!</p>
                          <p className="text-sm opacity-80">
                            You've completed 100 tasks
                          </p>
                        </div>
                      </div>
                    ),
                    showProgress: false,
                  })
                }
              >
                Custom Layout
              </Button>
              <Button
                className={c.btn}
                onClick={() =>
                  toast.toast({
                    variant: "info",
                    icon: null,
                    content: (
                      <div>
                        <p className="font-medium">Download Progress</p>
                        <div className="mt-2 h-2 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-white w-3/4 animate-pulse" />
                        </div>
                        <p className="text-xs mt-1 opacity-70">
                          75% complete
                        </p>
                      </div>
                    ),
                    duration: 8000,
                    showProgress: false,
                  })
                }
              >
                Progress Content
              </Button>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note}>
          <strong>Note:</strong>{" "}When using{" "}
          <code className="font-mono">content</code>, the{" "}
          <code className="font-mono">message</code>{" "}and{" "}
          <code className="font-mono">description</code>{" "}props are ignored.
          The variant&apos;s icon still shows; pass{" "}
          <code className="font-mono">icon: null</code>{" "}when the layout
          brings its own, as the last two do.
        </div>
      </Section>

      <Section
        title="Custom Styling"
        description="Customize toast appearance using the classes prop with slot overrides."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Light themed toast",
                description: "Using classes.root to override styles",
                classes: {
                  // bg is hardcoded white, so the text needs to be
                  // hardcoded dark too — text-cl-text would invert to
                  // near-white in dark mode and disappear on the white
                  // surface. Using the light-mode --cl-text hex value.
                  root: "bg-white border border-[#c9ccd1] text-[#0f1218] shadow-xl",
                  // opacity-100 lifts the slot's default opacity-80, which
                  // would fade this grey to 4.4:1. Alone it is 7.6:1.
                  description: "opacity-100 text-[#4b5563]",
                  // Fixed, like the surface: the theme's accent turns light
                  // in dark mode (2.8:1 on white). This blue is 5.2:1.
                  icon: "text-[#2563eb]",
                  closeTrigger: "text-[#0f1218]/60 hover:text-[#0f1218] hover:bg-black/5",
                },
              })
            }
          >
            Light Theme
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Custom border radius",
                description: "Rounded-full style",
                classes: {
                  root: "rounded-full bg-[#195030]",
                },
              })
            }
          >
            Rounded Full
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Custom message style",
                description: "Description with custom styling",
                // Fixed light tints, not theme tokens: the info fill is the
                // same navy in both themes, and text-cl-accent is a navy blue
                // in light mode (1.76:1 on it).
                classes: {
                  title: "text-lg font-bold text-[#fcd34d]",
                  description: "text-xs italic text-[#bae6fd]",
                },
              })
            }
          >
            Custom Text Styles
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Custom content wrapper",
                description: "Using classes.body for padding",
                classes: {
                  body: "p-6 gap-4",
                },
              })
            }
          >
            Custom Content Wrapper
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="Inline Styles"
        description="Use the style prop for inline CSS customization."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "info",
                message: "Custom shadow",
                description: "Using style prop for box-shadow",
                style: {
                  boxShadow: "0 10px 40px rgba(59, 130, 246, 0.5)",
                },
              })
            }
          >
            Custom Shadow
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Custom width",
                description: "This toast is 36rem wide, or the screen's width where that is less",
                style: {
                  width: "36rem",
                  maxWidth: "100%",
                },
              })
            }
          >
            Custom Width
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "warning",
                message: "Gradient background",
                description: "Using style for gradient",
                // Deep ambers, so the white text keeps a 4.5:1 contrast
                // across the whole gradient.
                style: {
                  background:
                    "linear-gradient(135deg, #92400e 0%, #78350f 100%)",
                  border: "none",
                },
                progressColor: "#fde68a",
              })
            }
          >
            Gradient Background
          </Button>
        </DemoWrapper>
      </Section>

      <Section
        title="CSS Variables (Theming)"
        description="Toast colors can be customized globally using CSS custom properties for design system integration."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnSuccess}
            onClick={() =>
              toast.success("Themed success", {
                description: "--toast-success-bg set to teal on this toast",
                style: {
                  "--toast-success-bg": "#0f766e",
                  "--toast-success-border": "#0f766e",
                } as React.CSSProperties,
              })
            }
          >
            Success (Themed)
          </Button>
          <Button
            className={c.btnError}
            onClick={() =>
              toast.error("Themed error", {
                description: "--toast-error-bg set to rose on this toast",
                style: {
                  "--toast-error-bg": "#9f1239",
                  "--toast-error-border": "#9f1239",
                } as React.CSSProperties,
              })
            }
          >
            Error (Themed)
          </Button>
        </DemoWrapper>
        <div className={c.note}>
          <strong>Tip:</strong> These set the variables on one toast through{" "}
          <code className="font-mono">style</code>. To theme every toast, set
          them once in your CSS, e.g.{" "}
          <code className="font-mono">{":root { --toast-success-bg: #0f766e; }"}</code>.
          Each variant reads{" "}
          <code className="font-mono whitespace-nowrap">-bg</code>,{" "}
          <code className="font-mono whitespace-nowrap">-border</code> and{" "}
          <code className="font-mono whitespace-nowrap">-text</code>.
        </div>
      </Section>

      <Section
        title="Callbacks"
        description="Use onDismiss callback to execute code when a toast is dismissed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Toast with callback", {
                description: "The readout below counts this dismissal",
                onDismiss: () => setInfoDismissCount((n) => n + 1),
              })
            }
          >
            With onDismiss Callback
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.success("Action completed", {
                description: "The readout below counts this dismissal",
                onDismiss: () => setSuccessDismissCount((n) => n + 1),
              })
            }
          >
            Success with onDismiss
          </Button>
          <div
            className="w-full rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            <div>info onDismiss:{" "}{infoDismissCount ? `fired ${infoDismissCount}×` : "not fired yet"}</div>
            <div>success onDismiss:{" "}{successDismissCount ? `fired ${successDismissCount}×` : "not fired yet"}</div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Programmatic Dismiss"
        description="Use dismiss(id) to remove a specific toast, or dismissAll() to clear all toasts."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-wrap gap-3">
              <Button
                className={c.btnInfo}
                onClick={() => {
                  const id = toast.info("Persistent toast", {
                    duration: Infinity,
                    description: "Use the dismiss button to remove this",
                    onDismiss: (gone) => setTrackedIds((ids) => ids.filter((x) => x !== gone)),
                  });
                  setTrackedIds((ids) => [...ids, id]);
                }}
              >
                Create Tracked Toast
              </Button>
              <Button
                className={c.btn}
                onClick={() => {
                  const newest = trackedIds.at(-1);
                  if (!newest) return;
                  toast.dismiss(newest);
                  setTrackedIds((ids) => ids.filter((x) => x !== newest));
                }}
              >
                Dismiss by ID
              </Button>
              <Button
                className={c.btnError}
                onClick={() => {
                  toast.dismissAll();
                  setTrackedIds([]);
                }}
              >
                Dismiss All
              </Button>
            </div>
            <p className="text-xs font-mono text-cl-text-secondary" aria-live="polite">
              {trackedIds.length
                ? `Tracked toasts on screen: ${trackedIds.length} (Dismiss by ID removes the newest)`
                : "No tracked toast on screen"}
            </p>
          </div>
        </DemoWrapper>
        <div className={c.note}>
          <strong>Tip:</strong>{" "}The{" "}
          <code className="font-mono">toast()</code>{" "}methods return a
          unique ID that can be used with{" "}
          <code className="font-mono">dismiss(id)</code>.
        </div>
      </Section>

      <Section
        title="Multiple Toasts & Max Limit"
        description="Toasts stack automatically. When maxToasts is exceeded, oldest toasts are dismissed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() => {
              toast.success("First toast");
              setTimeout(() => toast.warning("Second toast"), 200);
              setTimeout(() => toast.error("Third toast"), 400);
              setTimeout(() => toast.info("Fourth toast"), 600);
            }}
          >
            Trigger 4 Toasts
          </Button>
          <Button
            className={c.btn}
            onClick={() => {
              for (let i = 1; i <= 10; i++) {
                setTimeout(() => {
                  toast.info(`Toast #${i}`, {
                    description: `This is toast number ${i}`,
                  });
                }, i * 100);
              }
            }}
          >
            Trigger 10 Toasts
          </Button>
        </DemoWrapper>
        <div className={c.note}>
          <strong>Tip:</strong> Configure{" "}
          <code className="font-mono">maxToasts</code> on ToastProvider to
          control the maximum visible toasts (default: 5). This page lowers
          it on short screens so the stack never covers the header
          {pageMaxToasts < PAGE_MAX_TOASTS
            ? `; on this screen it keeps ${pageMaxToasts}.`
            : "."}
        </div>
      </Section>

      {/* ─── Position ─────────────────────────────────────────────────── */}
      <Section
        title="Position"
        description="Control toast position using the position prop on ToastProvider."
        isDarkMode={dark}
      >
        <LocalStack id="position" corner={toastPosition}>
          <DemoWrapper isDarkMode={dark}>
            <ToastProvider
              position={toastPosition}
              containerClassName={clearAppNav(toastPosition)}
              containerAriaLabel="Position example"
            >
              <div className="flex flex-col gap-4 w-full">
                <div className="flex flex-wrap gap-2">
                  {TOAST_POSITIONS.map((pos) => (
                    <PositionButton
                      key={pos}
                      position={pos}
                      selected={toastPosition === pos}
                      onSelect={setToastPosition}
                    />
                  ))}
                </div>
                <p className="text-xs text-cl-text-secondary">
                  Current position:{" "}
                  <strong className="text-cl-text">{toastPosition}</strong>
                </p>
                <ToastButton
                  className={`${c.btnInfo} self-start`}
                  message={`Toast at ${toastPosition}`}
                  description="See the position in action!"
                >
                  Show Toast at Current Position
                </ToastButton>
              </div>
            </ToastProvider>
          </DemoWrapper>
        </LocalStack>
      </Section>

      {/* ─── Generic toast() ──────────────────────────────────────────── */}
      <Section
        title="Generic toast() Method"
        description="Use toast.toast() for full configuration control, or pass a simple string for quick notifications."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() => toast.toast("Simple string message")}
          >
            String Shorthand
          </Button>
          <Button
            className={c.btn}
            onClick={() =>
              toast.toast({
                variant: "success",
                message: "Full config",
                description: "Using toast() with object config",
                duration: 4000,
                showProgress: true,
              })
            }
          >
            Object Config
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Close Button Label ────────────────────────────────── */}
      <Section
        title="Custom Close Button Label"
        description="Use closeAriaLabel to provide a localized or context-specific accessible label for the close button."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Localized close label", {
                description: "The close button has a custom aria-label",
                closeAriaLabel: "Dismiss this notification",
              })
            }
          >
            Custom closeAriaLabel
          </Button>
          <Button
            className={c.btnInfo}
            onClick={() =>
              toast.info("Spanish label", {
                description:
                  "El boton de cierre tiene una etiqueta personalizada",
                closeAriaLabel: "Cerrar notificacion",
              })
            }
          >
            i18n Example (Spanish)
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Animation Duration ───────────────────────────────────────── */}
      <Section
        title="Animation Duration"
        description="Control the speed of toast enter and exit animations with animationDuration on the ToastProvider, in milliseconds. The default is 500."
        isDarkMode={dark}
      >
        <LocalStack id="animation" corner="top-end">
          <DemoWrapper isDarkMode={dark}>
            <ToastProvider
              animationDuration={animationDuration}
              position="top-end"
              containerClassName={CLEAR_APP_HEADER}
              containerAriaLabel="Animation example"
            >
              <div className="flex flex-col gap-4 w-full">
                <div className="flex flex-wrap gap-2">
                  {[
                    { ms: 1600, label: "Slow (1600ms)" },
                    { ms: 500, label: "Default (500ms)" },
                    { ms: 60, label: "Fast (60ms)" },
                  ].map(({ ms, label }) => (
                    <Button
                      key={ms}
                      size="sm"
                      className={
                        animationDuration === ms
                          ? "rounded-cl-md bg-cl-text text-cl-bg hover:opacity-90"
                          : "rounded-cl-md bg-cl-bg-panel border border-cl-border-input text-cl-text hover:bg-cl-bg-hover"
                      }
                      aria-pressed={animationDuration === ms}
                      onClick={() => setAnimationDuration(ms)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <ToastButton
                  className={`${c.btnInfo} self-start`}
                  message={`Slid in over ${animationDuration}ms`}
                >
                  Show Toast
                </ToastButton>
              </div>
            </ToastProvider>
          </DemoWrapper>
        </LocalStack>
      </Section>

      {/* ─── Container Aria Label ─────────────────────────────────────── */}
      <Section
        title="Container Aria Label"
        description='Customize the accessible label for the toast container region via containerAriaLabel on the ToastProvider. Defaults to "Notifications".'
        isDarkMode={dark}
      >
        <LocalStack id="container" corner="top-end">
          <DemoWrapper isDarkMode={dark} layout="inline">
            <ToastProvider
              containerAriaLabel="Order updates"
              position="top-end"
              containerClassName={CLEAR_APP_HEADER}
            >
              <ToastButton className={c.btn} message="This one lands in a region named Order updates">
                {'containerAriaLabel="Order updates"'}
              </ToastButton>
            </ToastProvider>
            <Button
              className={c.btnInfo}
              onClick={() => toast.info("This one lands in the default region")}
            >
              {'Default ("Notifications")'}
            </Button>
          </DemoWrapper>
        </LocalStack>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="Press the button: the message and the description wrap inside the toast, which stays within the screen's width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className="border border-cl-border bg-cl-bg-elevated text-cl-text"
            onClick={() =>
              toast.info("Your export of 12,480 rows is ready, and the download link is valid for the next seven days", {
                description: "We also emailed the link to the address on your account, in case you close this page before it finishes.",
                duration: Infinity,
              })
            }
          >
            Show a long toast
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── A toast after submit ─────────────────────────────────────────── */}
      <Section
        title="A toast after submit"
        description="A form whose submit shows a Toast with the value it sent. The toast reads FormData, as a server would, rather than the field's state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <form
            data-demo-recipe="toast-after-submit"
            className="w-full sm:max-w-sm space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const email = String(new FormData(event.currentTarget).get("email") ?? "");
              toast.success(`Subscribed ${email}`, { description: "The first issue arrives on Monday." });
            }}
          >
            <Input name="email" type="email" label="Email" required placeholder="you@example.com" />
            <Button type="submit" className="bg-cl-text text-cl-bg hover:opacity-90">
              Subscribe
            </Button>
          </form>
        </DemoWrapper>
      </Section>

      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Toast/phone"
          lookFor="The toast sits in the bottom end corner, inside the screen."
        />
      </Section>

      <ComponentDocs name="Toast" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Toasts are pushed via `useToast()` from a `ToastProvider`. The provider owns position and queue; consumers only supply messages and options per call."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Rapid duplicate errors may need deduplication in the caller.",
          "Long-running sessions should cap `maxToasts` to avoid DOM growth.",
          "Screen readers: avoid stacking many simultaneous alerts.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Use for transient feedback; critical flows may still need inline errors.",
          "Customize dismiss labels and durations per severity.",
          "Keep messages concise and actionable.",
        ]}
        donts={[
          "Do not use toasts for required form validation that blocks submit.",
          "Do not spam toast on every keystroke.",
          "Do not put essential-only content exclusively in a dismissed toast.",
        ]}
      />

      <CopyPasteBlock name="Toast" />

    </div>
    </LocalStacks.Provider>
  );
};

/* How many toasts the page's own stack keeps: as many as fit, up to five.
   The stack has no height cap, so five toasts with descriptions outgrew a
   phone's screen: the newest drew over the header, and the older ones could
   not be reached without dismissing it. The space is the viewport less the
   header (65px) and the stack's offset from the bottom (the "Menu" pill below
   `lg`), at a slot per 130px, which holds a toast with a two-line description
   and its gap. A 390x664 phone keeps three, a landscape phone one. */
const PAGE_MAX_TOASTS = 5;
const PAGE_TOAST_SLOT = 130;
const subscribeToResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};
const pageMaxToasts = () => {
  const reserved = window.matchMedia("(min-width: 1024px)").matches ? 97 : 161;
  const slots = Math.floor((window.innerHeight - reserved) / PAGE_TOAST_SLOT);
  return Math.min(PAGE_MAX_TOASTS, Math.max(1, slots));
};
const usePageMaxToasts = () =>
  useSyncExternalStore(subscribeToResize, pageMaxToasts, () => PAGE_MAX_TOASTS);

const ToastDemo = () => (
  <ToastProvider
    position={PAGE_CORNER}
    maxToasts={usePageMaxToasts()}
    containerClassName={`${clearAppNav(PAGE_CORNER)} ${PAGE_STACK_MARKER}`}
  >
    <ToastDemoContent />
  </ToastProvider>
);

export default ToastDemo;
