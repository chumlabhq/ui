import {
  useState,
  useRef } from "react";
import {
  Drawer,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerCloseButton,
  } from "../../components/Drawer/index.js";
import { Button } from "../../components/Button/index.js";
import { Input } from "../../components/Input/index.js";
import { TextArea } from "../../components/TextArea/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";
import { useTheme } from "./ThemeContext.js";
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
import { PhoneFrame } from "./components/PhoneFrame.js";

const CloseIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const categoryOptions = [
  { value: "general", label: "General" },
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
];

type Side = "start" | "end" | "top" | "bottom";

/**
 * The border on the panel's inner edge, by side. It keeps the seam between
 * drawer and page legible: in dark mode the scrim barely changes a near-black
 * page. A module constant rather than a member of `getClasses()`, so a copied
 * snippet that picks the edge by a runtime side carries this map by name
 * instead of an inlined object literal read for one member.
 */
const PANEL_EDGE = {
  start: "border-e border-cl-border-input",
  end: "border-s border-cl-border-input",
  top: "border-b border-cl-border-input",
  bottom: "border-t border-cl-border-input",
} satisfies Record<Side, string>;

const getClasses = () => ({
  header: `flex items-center justify-between gap-3 px-6 py-4 border-b border-cl-border`,
  body: `flex-1 overflow-y-auto px-6 py-5`,
  footer: `flex items-center justify-end gap-3 px-6 py-4 border-t border-cl-border bg-cl-bg-elevated`,
  // min-w-0 + break-words: a long unbroken title wraps instead of pushing the
  // close button out of the panel; shrink-0 keeps the button its size.
  title: `min-w-0 break-words text-[17px] font-semibold text-cl-text leading-tight tracking-[-0.01em]`,
  closeBtn: `inline-flex shrink-0 items-center justify-center w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-cl-md transition-colors text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg`,
  // Button system follows the docs spec: primary = filled accent pill,
  // secondary = elevated surface with hairline border. Same h-10 px-5
  // sizing across the demos so every button reads at the same visual
  // weight.
  btn: `inline-flex items-center justify-center gap-2 h-10 pointer-coarse:h-11 px-5 text-sm font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg cursor-pointer`,
  btnPrimary: `inline-flex items-center justify-center gap-2 h-10 pointer-coarse:h-11 px-5 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg cursor-pointer`,
  card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
  kbd: `px-2 py-1 rounded-cl-sm text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
});

function useDrawerState(initial = false) {
  const [open, setOpen] = useState(initial);
  return {
    open,
    onOpen: () => setOpen(true),
    onOpenChange: (o: boolean) => setOpen(o),
    onClose: () => setOpen(false),
  };
}

const DrawerDemo = () => {
  const [announcementMounts, setAnnouncementMounts] = useState(0);
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();

  const basic = useDrawerState();
  const untrapped = useDrawerState();
  const directions = {
    start: useDrawerState(),
    end: useDrawerState(),
    top: useDrawerState(),
    bottom: useDrawerState(),
  };
  const sized = useDrawerState();
  const overlay = useDrawerState();
  const blurOverlay = useDrawerState();
  const noOverlayClose = useDrawerState();
  const noEscClose = useDrawerState();
  const keepMounted = useDrawerState();
  const nonModal = useDrawerState();
  const customDuration = useDrawerState();
  const swipeable = useDrawerState();
  const snapPoints = useDrawerState();
  const stacked1 = useDrawerState();
  const stacked2 = useDrawerState();
  const initialFocusRef = useRef<HTMLInputElement>(null);
  const initialFocus = useDrawerState();
  const transitionCb = useDrawerState();
  const [transitionLog, setTransitionLog] = useState<string[]>([]);
  const classesDemo = useDrawerState();
  const reduceMotionDemo = useDrawerState();
  const formDrawer = useDrawerState();
  const [snapIndex, setSnapIndex] = useState(1);
  const [itemName, setItemName] = useState("");
  const [itemNameError, setItemNameError] = useState(false);
  const itemNameRef = useRef<HTMLInputElement>(null);

  // The panel surface ("flex flex-col h-full bg-cl-bg text-cl-text") is
  // written out at each panel rather than read from getClasses(): the snippet
  // printer inlines a getClasses() member as a string literal, and one inside
  // a template literal printed as `${"flex ..."} ${PANEL_EDGE[side]}`.
  // bg-cl-bg is the page background, so the panel reads as an extension of the
  // page rather than an elevated card; its inner-edge border is PANEL_EDGE.
  const renderDrawerContent = (
    title: string,
    onClose: () => void,
    extra?: React.ReactNode,
    side: Side = "start",
  ) => (
    <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE[side]}`}>
      <DrawerHeader className={c.header}>
        <h2 className={c.title}>{title}</h2>
        <DrawerCloseButton className={c.closeBtn}>
          <CloseIcon />
        </DrawerCloseButton>
      </DrawerHeader>
      <DrawerBody className={c.body}>
        <p className="text-sm text-cl-text-secondary leading-relaxed">
          {extra ||
            "This is the drawer content. Click outside, press Escape, or click the X to close."}
        </p>
      </DrawerBody>
      <DrawerFooter className={c.footer}>
        <Button className={c.btn} onClick={onClose}>
          Cancel
        </Button>
        <Button className={c.btnPrimary} onClick={onClose}>
          Confirm
        </Button>
      </DrawerFooter>
    </div>
  );

  return (
    <div className="space-y-10">
      <DocsHero
        title="Drawer"
        description="A sliding panel overlay with focus trapping, scroll lock, swipe-to-close, snap points, stacked drawer support, and fully accessible keyboard navigation."
        code={`import { Drawer, DrawerHeader, DrawerBody, DrawerFooter, DrawerCloseButton } from "@chumlab/ui/drawer";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Drawer" />

      {/* ─── Basic ──────────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Drawer brings the overlay, the slide, focus trapping, scroll lock and Escape. The panel's surface and layout are yours: DrawerHeader, DrawerBody and DrawerFooter render no styles of their own, so the classes in this example are the docs' own, reused by the examples below."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          {/* Basic usage — open/close via controlled state */}
          <Button className={c.btnPrimary} onClick={basic.onOpen}>
            Open Drawer
          </Button>
        </DemoWrapper>
        <Drawer open={basic.open} onOpenChange={basic.onOpenChange}>
          {renderDrawerContent("Basic Drawer", basic.onClose)}
        </Drawer>
      </Section>

      {/* ─── Directions ─────────────────────────────────────────────────── */}
      <Section
        title="Directions"
        description="Slide in from the inline start or end, the top or the bottom. Start is the left in a left-to-right page and the right in a right-to-left one."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* Each Drawer beside its own button, inside the wrapper: the panel
              portals out, and the snippet carries the Drawer with its trigger. */}
          {(["start", "end", "top", "bottom"] as const).map((dir) => (
            <div key={dir}>
              <Button className={c.btn} onClick={directions[dir].onOpen}>
                {dir}
              </Button>
              <Drawer
                open={directions[dir].open}
                onOpenChange={directions[dir].onOpenChange}
                side={dir}
                size={dir === "top" || dir === "bottom" ? "250px" : "320px"}
              >
                {renderDrawerContent(
                  `${dir.charAt(0).toUpperCase() + dir.slice(1)} Drawer`,
                  directions[dir].onClose,
                  undefined,
                  dir,
                )}
              </Drawer>
            </div>
          ))}
        </DemoWrapper>
      </Section>

      {/* ─── Custom Size ────────────────────────────────────────────────── */}
      <Section
        title="Custom Size"
        description="Control width/height with the size prop (any CSS value)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={sized.onOpen}>
            Open 500px Drawer
          </Button>
        </DemoWrapper>
        <Drawer open={sized.open} onOpenChange={sized.onOpenChange} size="500px">
          {renderDrawerContent("500px Wide Drawer", sized.onClose)}
        </Drawer>
      </Section>

      {/* ─── Overlay ────────────────────────────────────────────────────── */}
      <Section
        title="Overlay Customization"
        description="Custom overlay color, opacity, and blur."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.btn} onClick={overlay.onOpen}>
            Custom Opacity (0.45)
          </Button>
          <Button className={c.btn} onClick={blurOverlay.onOpen}>
            Blur Overlay
          </Button>
        </DemoWrapper>
        <Drawer
          open={overlay.open}
          onOpenChange={overlay.onOpenChange}
          overlayOpacity={0.45}
        >
          {renderDrawerContent("Heavier Overlay", overlay.onClose)}
        </Drawer>
        <Drawer
          open={blurOverlay.open}
          onOpenChange={blurOverlay.onOpenChange}
          overlayBlur={8}
          overlayOpacity={0.3}
        >
          {renderDrawerContent("Blurred Overlay", blurOverlay.onClose)}
        </Drawer>
      </Section>

      {/* ─── Close Behavior ─────────────────────────────────────────────── */}
      <Section
        title="Prevent Closing on Overlay Click or Escape"
        description="Keep a drawer open with closeOnOverlayClick={false} or closeOnEscape={false}. Use that only when closing would lose work, such as unsaved changes, and keep a visible close control in the drawer, like the X here."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.btn} onClick={noOverlayClose.onOpen}>
            No Overlay Close
          </Button>
          <Button className={c.btn} onClick={noEscClose.onOpen}>
            No Escape Close
          </Button>
        </DemoWrapper>
        <Drawer
          open={noOverlayClose.open}
          onOpenChange={noOverlayClose.onOpenChange}
          closeOnOverlayClick={false}
        >
          {renderDrawerContent(
            "Click overlay won't close",
            noOverlayClose.onClose,
            "Clicking the overlay won't close this drawer. Press Escape or use the X.",
          )}
        </Drawer>
        <Drawer
          open={noEscClose.open}
          onOpenChange={noEscClose.onOpenChange}
          closeOnEscape={false}
        >
          {renderDrawerContent(
            "Escape key won't close",
            noEscClose.onClose,
            "Escape won't close this drawer. Use the X: with closeOnEscape={false}, a visible close control is required.",
          )}
        </Drawer>
      </Section>

      {/* ─── Keep Mounted ───────────────────────────────────────────────── */}
      <Section
        title="Keep Mounted"
        description="Keep the drawer in the DOM while it is closed, so what is typed in it survives closing. Type a note, close the drawer, and open it again: the text is still there. Without keepMounted the field would come back empty."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={keepMounted.onOpen}>
            Open (keepMounted)
          </Button>
        </DemoWrapper>
        <Drawer
          open={keepMounted.open}
          onOpenChange={keepMounted.onOpenChange}
          keepMounted
        >
          {/* The field is uncontrolled on purpose: nothing in React state
              holds its text, so the only thing keeping it across a close is
              the DOM that keepMounted leaves in place. */}
          <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.start}`}>
            <DrawerHeader className={c.header}>
              <h2 className={c.title}>Keep Mounted</h2>
              <DrawerCloseButton className={c.closeBtn}>
                <CloseIcon />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className={c.body}>
              <TextArea
                label="Draft note"
                rows={4}
                placeholder="Type something, then close and reopen"
              />
            </DrawerBody>
            <DrawerFooter className={c.footer}>
              <Button className={c.btnPrimary} onClick={keepMounted.onClose}>
                Close
              </Button>
            </DrawerFooter>
          </div>
        </Drawer>
      </Section>

      {/* ─── Non-Modal ──────────────────────────────────────────────────── */}
      <Section
        title="Non-Modal Drawer"
        description="No overlay, no scroll lock, no focus trap. Interacts with page behind."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={nonModal.onOpen}>
            Open Non-Modal
          </Button>
        </DemoWrapper>
        <Drawer
          open={nonModal.open}
          onOpenChange={nonModal.onOpenChange}
          modal={false}
          side="end"
          lockScroll={false}
        >
          {renderDrawerContent(
            "Non-Modal",
            nonModal.onClose,
            "You can interact with the page behind this drawer.",
            "end",
          )}
        </Drawer>
      </Section>

      {/* ─── Custom Duration ────────────────────────────────────────────── */}
      <Section
        title="Custom Animation Duration"
        description="Control slide animation speed with duration (ms)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={customDuration.onOpen}>
            Open (600ms)
          </Button>
        </DemoWrapper>
        <Drawer
          open={customDuration.open}
          onOpenChange={customDuration.onOpenChange}
          animationDuration={600}
        >
          {renderDrawerContent("Slow Animation", customDuration.onClose)}
        </Drawer>
      </Section>

      {/* ─── Swipeable ──────────────────────────────────────────────────── */}
      <Section
        title="Swipeable Drawer"
        description="Enable swipe-to-close. Drag the handle toward the edge the drawer came from; on touch, a bottom or top sheet also drags from its header, and its content scrolls instead."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={swipeable.onOpen}>
            Open Swipeable
          </Button>
        </DemoWrapper>
        <Drawer
          open={swipeable.open}
          onOpenChange={swipeable.onOpenChange}
          swipeable
          side="bottom"
          size="300px"
        >
          {renderDrawerContent(
            "Swipe down to close",
            swipeable.onClose,
            "Drag the handle down, or by touch the header, and let go. The body text scrolls rather than drags, so a swipe that starts here does nothing. Escape and the X still close it.",
            "bottom",
          )}
        </Drawer>
      </Section>

      {/* ─── Snap Points ────────────────────────────────────────────────── */}
      <Section
        title="Snap Points"
        description="Bottom-sheet style drawer with snap positions. Drag the handle to snap between heights."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Opens at the 60% default every time: a sheet flicked away from
                30% would otherwise come back as a thin sliver. */}
            <Button
              className={c.btnPrimary}
              onClick={() => {
                setSnapIndex(1);
                snapPoints.onOpen();
              }}
            >
              Open Bottom Sheet
            </Button>
            {/* One template string below, not text around an expression:
                the snippet printer puts each JSX child on its own line, and
                JSX drops whitespace that holds a newline, so the copied code
                rendered "snap:60%". The list rows are written the same way. */}
            <span
              className={`text-xs font-mono text-cl-text-secondary`}
            >
              {`snap: ${Math.round([0.3, 0.6, 1][snapIndex] * 100)}%`}
            </span>
          </div>
        </DemoWrapper>
        <Drawer
          open={snapPoints.open}
          onOpenChange={snapPoints.onOpenChange}
          swipeable
          side="bottom"
          size="85vh"
          snapPoints={[0.3, 0.6, 1]}
          snapPointIndex={snapIndex}
          onSnapPointIndexChange={setSnapIndex}
          defaultSnapPointIndex={1}
        >
          <div
            className={`flex flex-col h-full bg-cl-bg text-cl-text rounded-t-cl-lg ${PANEL_EDGE.bottom}`}
          >
            {/* One row for the title and the snap buttons: at 30% on a phone
                the sheet is about 170px tall, and a header stacked over a
                button row used all of it, leaving no room for a single item.
                pt-6: the drag handle lies over the top 20px of the sheet. The
                buttons sit beside the header, not in it, because on touch the
                header starts a drag. Under 360px the outer padding and the
                button gap shrink by 16px so the whole title still fits beside
                the three buttons on a 320px phone; the buttons keep their
                width, a touch target. */}
            <div className="flex items-stretch border-b border-cl-border">
              <DrawerHeader className="flex flex-1 min-w-0 flex-col justify-center ps-5 pe-2 pt-6 pb-2 max-[359px]:ps-4 max-[359px]:pe-1">
                <h2 className={`${c.title} truncate`}>Bottom Sheet</h2>
              </DrawerHeader>
              <div
                role="group"
                aria-label="Snap point"
                className="flex shrink-0 items-center gap-2 pe-5 pt-6 pb-2 max-[359px]:gap-1.5 max-[359px]:pe-4"
              >
                {[0, 1, 2].map((i) => (
                  <Button
                    key={i}
                    size="sm"
                    aria-pressed={snapIndex === i}
                    className={
                      snapIndex === i
                        ? "pointer-coarse:h-11 rounded-cl-md border border-transparent bg-cl-accent text-cl-on-accent hover:bg-cl-accent-hover"
                        : "pointer-coarse:h-11 rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
                    }
                    onClick={() => setSnapIndex(i)}
                  >
                    {Math.round([0.3, 0.6, 1][i] * 100)}%
                  </Button>
                ))}
              </div>
            </div>
            {/* Focusable so the keyboard can scroll the list: the focus trap
                only visits focusable elements, and the rows are plain text. */}
            <DrawerBody
              tabIndex={0}
              role="region"
              aria-label="Items"
              className={`flex-1 min-h-0 overflow-y-auto px-5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent`}
            >
              {Array.from({ length: 20 }).map((_, i) => (
                <p
                  key={i}
                  className={`text-sm py-2 border-b border-cl-border text-cl-text-tertiary`}
                >
                  {`Item ${i + 1} — scroll to see more content`}
                </p>
              ))}
            </DrawerBody>
          </div>
        </Drawer>
      </Section>

      {/* ─── Stacked ────────────────────────────────────────────────────── */}
      <Section
        title="Stacked Drawers"
        description="Multiple drawers can stack. Only the topmost responds to Escape."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={stacked1.onOpen}>
            Open First
          </Button>
        </DemoWrapper>
        {/* 360px under 280px: 80px of the first drawer stays in view, so the
            stack reads as two panels rather than one with a sliver. */}
        <Drawer open={stacked1.open} onOpenChange={stacked1.onOpenChange} size="360px">
          <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.start}`}>
            <DrawerHeader className={c.header}>
              <h2 className={c.title}>First Drawer</h2>
              <DrawerCloseButton className={c.closeBtn}>
                <CloseIcon />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className={c.body}>
              <p className="text-sm mb-4 text-cl-text-secondary leading-relaxed">
                This is the first drawer.
              </p>
              <Button className={c.btnPrimary} onClick={stacked2.onOpen}>
                Open Second
              </Button>
            </DrawerBody>
          </div>
        </Drawer>
        <Drawer open={stacked2.open} onOpenChange={stacked2.onOpenChange} size="280px">
          {renderDrawerContent(
            "Second Drawer",
            stacked2.onClose,
            "Same direction, stacked on top. Escape closes this one first.",
          )}
        </Drawer>
      </Section>

      {/* ─── Initial Focus ──────────────────────────────────────────────── */}
      <Section
        title="Initial Focus"
        description="Direct focus to a specific element when the drawer opens."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={initialFocus.onOpen}>
            Open (focus on input)
          </Button>
        </DemoWrapper>
        <Drawer
          open={initialFocus.open}
          onOpenChange={initialFocus.onOpenChange}
          initialFocus={initialFocusRef}
        >
          <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.start}`}>
            <DrawerHeader className={c.header}>
              <h2 className={c.title}>Initial Focus</h2>
              <DrawerCloseButton className={c.closeBtn}>
                <CloseIcon />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className={c.body}>
              <Input
                ref={initialFocusRef}
                label="Name"
                placeholder="This gets focus on open"
              />
            </DrawerBody>
          </div>
        </Drawer>
      </Section>

      {/* ─── Transition Callback ────────────────────────────────────────── */}
      <Section
        title="Transition Callback"
        description="onTransitionEnd fires after the open/close animation completes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={transitionCb.onOpen}>
            Open (check log)
          </Button>
          {transitionLog.length > 0 && (
            <div
              className={`mt-3 text-xs font-mono space-y-1 text-cl-text-secondary`}
            >
              {transitionLog.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          )}
        </DemoWrapper>
        <Drawer
          open={transitionCb.open}
          onOpenChange={transitionCb.onOpenChange}
          onTransitionEnd={(isOpen) =>
            setTransitionLog((prev) => [
              `onTransitionEnd: ${isOpen ? "opened" : "closed"}`,
              ...prev.slice(0, 4),
            ])
          }
        >
          {renderDrawerContent("Transition Callback", transitionCb.onClose)}
        </Drawer>
      </Section>

      <Section
        title="Classes System"
        description="Override the panel, and the root and overlay structure, with the classes prop; this example restyles only the panel, through classes.content. The overlay's tint is the overlayColor prop, not a class: it is an inline colour that a background class cannot override."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={classesDemo.onOpen}>
            Custom Styled Drawer
          </Button>
        </DemoWrapper>
        <Drawer
          open={classesDemo.open}
          onOpenChange={classesDemo.onOpenChange}
          side="end"
          size="360px"
          overlayColor="var(--cl-accent)"
          overlayOpacity={0.3}
          classes={{
            content: `fixed z-999999 shadow-2xl shadow-accent/20`,
          }}
        >
          <div
            className={`flex flex-col h-full bg-cl-bg border-s border-cl-border-input-focus`}
          >
            <DrawerHeader
              className={`flex items-center justify-between px-5 py-4 border-b border-cl-border-input-focus`}
            >
              <h2
                className={`text-lg font-semibold text-cl-accent`}
              >
                Custom Classes
              </h2>
              <DrawerCloseButton
                className="inline-flex shrink-0 items-center justify-center w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-cl-md text-cl-accent hover:bg-cl-accent/10"
              >
                <CloseIcon />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody
              className={`flex-1 px-5 py-4 text-cl-text-secondary`}
            >
              <p className="text-sm">
                Accent-tinted overlay via overlayColor, and the panel shadow via classes.content.
              </p>
            </DrawerBody>
          </div>
        </Drawer>
      </Section>

      {/* ─── Reduce Motion ──────────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description="Set reduceMotion={true} to disable slide animation."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={reduceMotionDemo.onOpen}>
            Open (no animation)
          </Button>
        </DemoWrapper>
        <Drawer
          open={reduceMotionDemo.open}
          onOpenChange={reduceMotionDemo.onOpenChange}
          reduceMotion={true}
        >
          {renderDrawerContent(
            "No Animation",
            reduceMotionDemo.onClose,
            "This drawer opens and closes instantly — no slide transition.",
          )}
        </Drawer>
      </Section>

      {/* ─── Form Drawer (Real-World) ───────────────────────────────────── */}
      <Section
        title="Form Drawer (Real-World)"
        description="Common SaaS pattern: a side panel form with input fields, validation, and actions. Create with an empty name shows the error and keeps the drawer open."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button
            className={c.btnPrimary}
            onClick={() => {
              setItemName("");
              setItemNameError(false);
              formDrawer.onOpen();
            }}
          >
            Create New Item
          </Button>
        </DemoWrapper>
        <Drawer
          open={formDrawer.open}
          onOpenChange={formDrawer.onOpenChange}
          side="end"
          size="400px"
        >
          <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.end}`}>
            <DrawerHeader className={c.header}>
              <h2 className={c.title}>Create Item</h2>
              <DrawerCloseButton className={c.closeBtn}>
                <CloseIcon />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className={c.body}>
              <form
                id="drawer-create-item"
                className="space-y-4"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!itemName.trim()) {
                    setItemNameError(true);
                    itemNameRef.current?.focus();
                    return;
                  }
                  formDrawer.onClose();
                }}
              >
                {/* `data-autofocus` reaches the native input through the
                    rest props, which is what Drawer's initial-focus scan
                    looks for. */}
                <Input
                  ref={itemNameRef}
                  data-autofocus
                  label="Name"
                  placeholder="Item name"
                  required
                  value={itemName}
                  onValueChange={(v) => {
                    setItemName(v);
                    if (v.trim()) setItemNameError(false);
                  }}
                  error={itemNameError}
                  errorMessage={itemNameError ? "Give the item a name." : undefined}
                />
                <TextArea
                  label="Description"
                  rows={3}
                  placeholder="Optional description"
                />
                <Dropdown
                  label="Category"
                  options={categoryOptions}
                  placeholder="Select a category..."
                />
              </form>
            </DrawerBody>
            <DrawerFooter className={c.footer}>
              <Button className={c.btn} onClick={formDrawer.onClose}>
                Cancel
              </Button>
              <Button className={c.btnPrimary} type="submit" form="drawer-create-item">
                Create
              </Button>
            </DrawerFooter>
          </div>
        </Drawer>
      </Section>

      {/* ─── The focus behaviours, and turning them off ───────────────────── */}
      <Section
        title="Focus trapping and restoration"
        description="A Drawer keeps Tab inside itself while it is open and returns focus to whatever opened it when it closes. Both are on by default and both can be turned off — for a non-modal panel that should not steal the keyboard, or one opened from a control that will no longer exist when it closes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Button className={c.btnPrimary} onClick={untrapped.onOpen}>
            Open without focus trap or restore
          </Button>
          <p className="mt-3 text-sm text-cl-text-secondary">
            Tab out of it — the focus ring walks into the page behind, which it
            cannot do in the drawer above. Close it and focus does not come back
            to this button.
          </p>
        </DemoWrapper>
        <Drawer
          open={untrapped.open}
          onOpenChange={untrapped.onOpenChange}
          trapFocus={false}
          restoreFocus={false}
        >
          {renderDrawerContent("No trap, no restore", untrapped.onClose)}
        </Drawer>
      </Section>

      {/* ─── Uncontrolled ────────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled"
        description="Uncontrolled: mount it open, and it closes itself (its close button, Escape, the overlay). Use this for a dialog that appears once, such as an announcement or a route's dialog; use open/onOpenChange when the page needs to open it again or know its state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.btn}
            onClick={() => setAnnouncementMounts((n) => n + 1)}
          >
            Show it
          </Button>
          {announcementMounts > 0 && (
            <Drawer key={announcementMounts} defaultOpen side="end" aria-label="What's new">
              <div className={`flex flex-col h-full bg-cl-bg text-cl-text ${PANEL_EDGE.end}`}>
                <DrawerHeader className={c.header}>
                  <h2 className={c.title}>What's new</h2>
                  <DrawerCloseButton className={c.closeBtn}>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </DrawerCloseButton>
                </DrawerHeader>
                <DrawerBody className="flex-1 overflow-y-auto px-6 py-5 text-sm text-cl-text-secondary">
                  Saved filters now sync across your devices.
                </DrawerBody>
              </div>
            </Drawer>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Drawer/phone"
          lookFor="The 300 px panel covers most of the screen and leaves a strip of the page beside it."
        />
      </Section>

      {/* ─── Long sheet ──────────────────────────────────────────────────── */}
      <Section
        title="Long sheet"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Drawer/long-sheet"
          lookFor="Its content scrolls by touch, and the sheet drags from its handle or its header."
        />
      </Section>

      <ComponentDocs name="Drawer" />

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use the `open` prop with `onOpenChange` for full control. For swipe and snap points, coordinate `snapPointIndex` with `onSnapPointIndexChange` when you own that state."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Stacked drawers: confirm z-order and which drawer receives Escape.",
          "Body scroll lock vs nested scroll areas—test on iOS Safari.",
          "Focus restoration when `restoreFocus` conflicts with route changes.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `aria-label` / `aria-labelledby` / `aria-describedby` on the panel.",
          "Trap focus when `modal` is true; test Tab order through header, body, footer.",
          "Use `initialFocus` for primary actions in complex layouts.",
        ]}
        donts={[
          "Do not nest modal dialogs that fight focus without a clear stack.",
          "Do not render essential page content only inside a closed drawer.",
          "Do not disable Escape handling without an obvious close affordance.",
        ]}
      />

      <CopyPasteBlock name="Drawer" />

    </div>
  );
};

export default DrawerDemo;
