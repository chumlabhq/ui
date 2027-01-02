import {
  useState,
  useRef } from "react";
import { Input } from "../../components/Input/index.js";
import { Button } from "../../components/Button/index.js";
import { TextArea,
  TextAreaLabel } from "../../components/TextArea/index.js";
import type { TextAreaClasses } from "../../components/TextArea/index.js";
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
import { FormDemo } from "./components/FormDemo.js";

const MessageIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const SendIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);
const FileIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
  </svg>
);
const LockIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const CheckIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
const AlertIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

/*
 * Page styling. Every value here is copied verbatim into the "Show code"
 * panels, so comments about it live out here, above the object, and each
 * value is a plain string rather than one built from another.
 *
 * - `textarea.input` has no type size: the library's `size` paints 12/14/16px,
 *   and a `text-sm` in this slot beat it, so sm, md and lg all rendered at 14.
 * - `textarea.message` has no colour: the library paints this slot
 *   `data-[invalid]:text-cl-error data-[valid]:text-cl-success`, and a plain
 *   colour token drops both variants.
 * - `nativeField` is the one native textarea on the page (TextAreaLabel
 *   Standalone). It repeats the component's field tokens: the input border,
 *   not the hairline `border-cl-border`, which measured 1.1:1 against the
 *   surface and made both fields look borderless.
 * - The `input*` and `control*` variants are the base slot with one change
 *   each, written out whole.
 */
const getClasses = () => ({
  textarea: {
    control: `rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus`,
    input: `w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary`,
    label: `text-[13px] font-medium mb-1.5 block text-cl-text-secondary`,
    description: `text-xs mt-1 mb-1.5 text-cl-text-tertiary`,
    message: "text-xs mt-1.5 flex items-center gap-1.5",
    count: `text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary`,
  } satisfies TextAreaClasses,
  inputMinHeight: `w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary min-h-16`,
  inputFixed: `w-full bg-transparent outline-none resize-none text-cl-text placeholder:text-cl-text-tertiary`,
  inputResizeBoth: `w-44 min-w-32 max-w-full min-h-16 flex-none bg-transparent outline-none resize disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary`,
  inputCapped: `w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary max-h-60`,
  controlFit: `w-fit max-w-full rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus`,
  controlReadOnly: `cursor-default rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus`,
  themeUnderline: `px-0 gap-2.5 transition-all duration-150 rounded-none border-0 border-b-2 bg-transparent border-cl-border-input focus-within:ring-0 focus-within:border-cl-border-input-focus`,
  themeBlue: `rounded-cl-lg border gap-2.5 transition-all duration-150 border-cl-accent/80 bg-cl-accent/[0.06] shadow-sm focus-within:border-cl-accent focus-within:ring-2 focus-within:ring-cl-accent/40`,
  readout: `rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary`,
  readoutWrapped: `rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary whitespace-pre-wrap [overflow-wrap:anywhere]`,
  readoutSpaced: `mt-3 rounded-cl-md border border-cl-border bg-cl-bg-elevated px-3 py-2 text-xs font-mono text-cl-text-tertiary [overflow-wrap:anywhere]`,
  demoButton: `rounded-cl-md bg-cl-text/4 text-cl-text-tertiary hover:bg-cl-bg-hover ring-1 ring-inset ring-border-soft pointer-coarse:min-h-11`,

  labelBeside: `text-[13px] font-medium block text-cl-text-secondary shrink-0 sm:mt-2 sm:w-32`,
  nativeField: `w-full px-3.5 py-2.5 rounded-cl-lg border outline-none text-sm pointer-coarse:text-base/5 resize-y transition-all duration-150 bg-cl-bg-input border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary shadow-sm shadow-black/[0.04] focus:ring-2 focus:ring-cl-accent-halo focus:border-cl-border-input-focus`,
  input: {
    root: "flex flex-col",
    label: `block text-[13px] font-medium mb-1.5 text-cl-text-chrome`,
  },
  wrapperError: `rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-error shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-error/50`,
  wrapperSuccess: `rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-success shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-success/50`,
  wrapperDisabled: `rounded-cl-lg border gap-2.5 cursor-not-allowed border-cl-border-input bg-cl-bg-hover`,
  disabledTextarea: `w-full bg-transparent outline-none resize-none cursor-not-allowed text-cl-text-secondary placeholder:text-cl-text-tertiary`,

  container: "flex flex-col",
  icon: "text-cl-text-tertiary",
  iconHover: "text-cl-text-tertiary hover:text-cl-text-secondary",
  sectionLabel: `text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary`,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 cardDense: `rounded-cl-lg p-4 bg-cl-bg-elevated`,
  propName: `font-mono text-xs text-cl-accent`,
  propType: `font-mono text-[11px] text-cl-text-tertiary`,
  propDefault: `font-mono text-[11px] text-cl-text-tertiary`,
  propDesc: `text-xs text-cl-text-secondary`,
  code: `px-1.5 py-0.5 rounded-cl-md text-[11px] font-mono font-medium bg-cl-bg-elevated text-cl-text-secondary`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  tableHead: `text-start py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary`,
  tableCell: "py-2.5 px-4",
  divider: `border-t border-cl-border`,
});

const TextAreaDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const [message, setMessage] = useState("");
  // An alert() here blocks the page and every automated check with it.
  const [sendAction, setSendAction] = useState("");
  const [attachAction, setAttachAction] = useState("");
  const [refReadValue, setRefReadValue] = useState("not fired yet");
  const [contactSubmit, setContactSubmit] = useState("not fired yet");
  const [wrapSubmit, setWrapSubmit] = useState("not fired yet");
  const [bio, setBio] = useState("");
  const [bio2, setBio2] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedback2, setFeedback2] = useState("");
  const [notes, setNotes] = useState("");
  const [notes2, setNotes2] = useState("");

  const bioOk = bio.length >= 10;
  const bioBad = bio.length > 0 && bio.length < 10;
  // Live Validation checks its own field, not the Character Count one.
  const bio2Ok = bio2.length >= 10;
  const bio2Bad = bio2.length > 0 && bio2.length < 10;

  const wrapperFor = (err: boolean, ok: boolean) =>
    err ? c.wrapperError : ok ? c.wrapperSuccess : c.textarea.control;

  return (
    <div className="space-y-10">
      <DocsHero
        title="Text Area"
        description="A production-grade, multi-line text input. Supports icons, validation states, character counts, clearable, loading states, description text, and complete styling control through the classes prop."
        code={`import { TextArea, TextAreaLabel } from "@chumlab/ui/textarea";`}
      />

      <SetupNote />

      <ComponentAnatomy name="TextArea" />

      <div className="space-y-8">
        <Section
          title="Basic Usage"
          description="Works out-of-the-box with built-in styles, dark mode, and focus states. No custom classes needed."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark} layout="block">
            <div className="flex flex-col gap-4 w-full sm:max-w-md">
              {}
              <TextArea label="Message" placeholder="Write your message..." />
              <TextArea
                label="Bio"
                placeholder="Tell us about yourself..."
                description="Max 200 characters"
                maxLength={200}
                showCount
              />
            </div>
          </DemoWrapper>
        </Section>

        <Section
          title="Size Variants"
          description="Set size to sm, md or lg for a 12 / 14 / 16px type scale with matching padding (md is the default). On a touch screen all three use 16px type, because iOS zooms into a field with smaller text; the padding still steps. The container also carries data-size for CSS targeting."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              {(["sm", "md", "lg"] as const).map((s) => (
                <div key={s} className="space-y-1.5">
                  <span className={c.sectionLabel}>{s}</span>
                  <TextArea
                    aria-label={s}
                    placeholder={`Size ${s}...`}
                    size={s}
                    classes={c.textarea}
                  />
                </div>
              ))}
            </div>
          </DemoWrapper>
        </Section>

        {/* Label, Description, Required */}
        <Section
          title="Label, Description & Required"
          description="Semantic labels with helper text and required indicators."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <TextArea
                label="Message"
                description="Write your message here."
                placeholder="Type your message..."
                classes={c.textarea}
                className={c.container}
              />
              <TextArea
                label="Comment"
                placeholder="Leave a comment..."
                required
                classes={c.textarea}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Row Sizes */}
        <Section
          title="Row Sizes"
          description="Control the visible height with the rows prop."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              {(
                [
                  ["2 rows", 2],
                  ["4 rows (default)", 4],
                  ["8 rows", 8],
                ] as const
              ).map(([lbl, r]) => (
                <div key={String(lbl)} className="space-y-1.5">
                  <span className={c.sectionLabel}>{lbl}</span>
                  <TextArea
                    aria-label={String(lbl)}
                    placeholder="Resizable..."
                    rows={r as number}
                    classes={c.textarea}
                  />
                </div>
              ))}
            </div>
          </DemoWrapper>
        </Section>

        {/* Resize Behavior */}
        <Section
          title="Resize Behavior"
          description="Control resize via the input slot in classes. Pair it with a min-h so the field cannot be dragged smaller than a line, and let the control fit the textarea (w-fit) when it should resize sideways."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              <div className="space-y-1.5">
                <span id="textarea-resize-vertical" className={c.sectionLabel}>Vertical only (resize-y)</span>
                <TextArea
                  aria-labelledby="textarea-resize-vertical"
                  placeholder="Drag the bottom edge..."
                  rows={3}
                  classes={{ control: c.textarea.control, input: c.inputMinHeight }}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-resize-none" className={c.sectionLabel}>
                  Fixed height (resize-none)
                </span>
                <TextArea
                  aria-labelledby="textarea-resize-none"
                  placeholder="Cannot resize this..."
                  rows={3}
                  classes={{ control: c.textarea.control, input: c.inputFixed }}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-resize-both" className={c.sectionLabel}>Both axes (resize)</span>
                <TextArea
                  aria-labelledby="textarea-resize-both"
                  placeholder="Drag the corner..."
                  rows={3}
                  /* Horizontal resize needs the control to size to the
                     textarea (w-fit): with `w-full` / `flex-1` the inline
                     width the grip writes is overridden and only height
                     moves. */
                  classes={{ control: c.controlFit, input: c.inputResizeBoth }}
                />
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Auto Resize */}
        <Section
          title="Auto Resize"
          description="Set autoResize to automatically grow/shrink the textarea height to fit content. Cap it with a max-h on the input slot (max-h-60 on Message): past it the field scrolls inside instead of pushing the page down."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full max-w-md space-y-3">
              <TextArea
                label="Message"
                placeholder="Start typing — the textarea grows as you type..."
                autoResize
                rows={2}
                classes={{ ...c.textarea, input: c.inputCapped }}
              />
              <TextArea
                label="Summary"
                placeholder="Grows up to 200 characters..."
                autoResize
                rows={2}
                maxLength={200}
                showCount
                classes={c.textarea}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Icons */}
        <Section
          title="Icons"
          description="Start and end icons. Add a click handler to make them interactive buttons."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <div className="space-y-1.5">
                <span id="textarea-icon-start" className={c.sectionLabel}>Start icon</span>
                <TextArea
                  aria-labelledby="textarea-icon-start"
                  placeholder="Write a message..."
                  startIcon={<MessageIcon className={c.icon} />}
                  classes={c.textarea}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-icon-end" className={c.sectionLabel}>Clickable end icon</span>
                <TextArea
                  aria-labelledby="textarea-icon-end"
                  placeholder="Type and send..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  endIcon={<SendIcon className={c.iconHover} />}
                  onEndIconClick={() => {
                    if (!message.trim()) {
                      setSendAction("Nothing to send yet");
                      return;
                    }
                    setSendAction(`Sent: ${message}`);
                    setMessage("");
                  }}
                  endIconAriaLabel="Send message"
                  classes={c.textarea}
                />
                <p className="text-xs text-cl-text-tertiary break-words" data-demo-action>
                  {sendAction || "Type, then press the send icon."}
                </p>
              </div>
              <div className="space-y-1.5">
                <span id="textarea-icon-attach" className={c.sectionLabel}>Clickable start icon</span>
                <TextArea
                  aria-labelledby="textarea-icon-attach"
                  placeholder="Click the icon to attach..."
                  startIcon={<FileIcon className={c.iconHover} />}
                  onStartIconClick={() => setAttachAction("Attach file clicked")}
                  startIconAriaLabel="Attach file"
                  classes={c.textarea}
                />
                <p className="text-xs text-cl-text-tertiary" data-demo-action>
                  {attachAction || "Press the file icon."}
                </p>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Clearable */}
        <Section
          title="Clearable"
          description="Built-in clear button when the textarea has a value."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <TextArea
                label="Message"
                placeholder="Type something..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                clearable
                onClear={() => setNotes("")}
                classes={c.textarea}
                className={c.container}
              />
              <TextArea
                label="Note"
                placeholder="Type and clear..."
                clearable
                defaultValue=""
                classes={c.textarea}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Character Count */}
        <Section
          title="Character Count"
          description="Show a used / max character count with showCount + maxLength. At the limit the count turns bolder; it is not an error, because maxLength has already stopped the typing."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <TextArea
                label="Bio"
                placeholder="Tell us about yourself..."
                maxLength={200}
                showCount
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                success={bioOk}
                successMessage={
                  <>
                    <CheckIcon /> Looks great!
                  </>
                }
                error={bioBad}
                errorMessage="At least 10 characters required"
                classes={{ ...c.textarea, control: wrapperFor(bioBad, bioOk) }}
                className={c.container}
              />
              <TextArea
                label="Notes"
                placeholder="Quick notes..."
                maxLength={100}
                showCount
                clearable
                value={notes2}
                onChange={(e) => setNotes2(e.target.value)}
                onClear={() => setNotes2("")}
                classes={c.textarea}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Validation States */}
        <Section
          title="Validation States"
          description="Error and success feedback with proper ARIA attributes. These states are fixed by props; for feedback that follows typing, see Live Validation."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              <TextArea
                label="Description"
                placeholder="Normal state"
                classes={c.textarea}
                className={c.container}
              />
              <TextArea
                label="Description"
                defaultValue="Too short"
                error
                errorMessage={
                  <>
                    <AlertIcon /> Minimum 20 characters required
                  </>
                }
                classes={{ ...c.textarea, control: c.wrapperError }}
                className={c.container}
              />
              <TextArea
                label="Description"
                defaultValue="A hand-bound notebook with 120 dot-grid pages and a linen cover."
                success
                successMessage={
                  <>
                    <CheckIcon /> Content looks good
                  </>
                }
                classes={{ ...c.textarea, control: c.wrapperSuccess }}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Live Validation */}
        <Section
          title="Live Validation"
          description="Real-time feedback as you type. Try entering at least 10 characters."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full max-w-md">
              <TextArea
                label="Bio"
                placeholder="Tell us about yourself..."
                maxLength={200}
                showCount
                clearable
                value={bio2}
                onChange={(e) => setBio2(e.target.value)}
                onClear={() => setBio2("")}
                error={bio2Bad}
                errorMessage={
                  <>
                    <AlertIcon /> At least 10 characters required
                  </>
                }
                success={bio2Ok}
                successMessage={
                  <>
                    <CheckIcon /> Looks great!
                  </>
                }
                classes={{ ...c.textarea, control: wrapperFor(bio2Bad, bio2Ok) }}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* onValueChange */}
        <Section
          title="onValueChange Callback"
          description="Convenience callback that gives you the string value directly."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full max-w-md space-y-3">
              <TextArea
                label="Message"
                placeholder="Watch the value below..."
                value={feedback}
                onValueChange={setFeedback}
                clearable
                onClear={() => setFeedback("")}
                classes={c.textarea}
                className={c.container}
              />
              <div className={c.readout} data-demo-action>
                <span dir="ltr">{`value: ${JSON.stringify(feedback)}`}</span>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Loading */}
        <Section
          title="Loading State"
          description="Disables textarea and shows a spinner. Supports custom loaders."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <div className="space-y-1.5">
                <span id="textarea-loading-default" className={c.sectionLabel}>Default loader</span>
                <TextArea
                  aria-labelledby="textarea-loading-default"
                  placeholder="Loading..."
                  loading
                  classes={c.textarea}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-loading-custom" className={c.sectionLabel}>Custom loader</span>
                <TextArea
                  aria-labelledby="textarea-loading-custom"
                  placeholder="Write a note..."
                  loading
                  loader={
                    // Full-strength text and no pulse: the loader is the
                    // field's only busy cue, and animate-pulse faded it.
                    <span className="text-xs font-semibold text-cl-text">
                      Saving...
                    </span>
                  }
                  classes={c.textarea}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-loading-size" className={c.sectionLabel}>
                  Custom loader size (24px)
                </span>
                <TextArea
                  aria-labelledby="textarea-loading-size"
                  placeholder="Loading..."
                  loading
                  loaderSize={24}
                  classes={c.textarea}
                />
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Disabled & Read-Only */}
        <Section
          title="Disabled & Read-Only"
          description="Disabled prevents interaction. Read-only allows selection but not editing."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              <TextArea
                label="Description"
                value="Approved by the review board on 4 March."
                disabled
                startIcon={
                  <LockIcon
                    className={"text-cl-text-secondary"}
                  />
                }
                classes={{ ...c.textarea, input: c.disabledTextarea, control: c.wrapperDisabled }}
                className={c.container}
              />
              <TextArea
                label="Notes"
                placeholder="Add a note"
                disabled
                classes={{ ...c.textarea, input: c.disabledTextarea, control: c.wrapperDisabled }}
                className={c.container}
              />
              <TextArea
                label="Terms"
                value="Payment is due within 30 days of the invoice date."
                readOnly
                classes={{ ...c.textarea, control: c.controlReadOnly }}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Native HTML Attributes */}
        <Section
          title="Native HTML Attributes"
          description='All native textarea attributes (spellCheck, autoCapitalize, autoCorrect, wrap) pass through. wrap="hard" puts a line break into the submitted value wherever the text wraps on screen: submit the second field to see it.'
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              <TextArea
                label="Code snippet"
                placeholder="Code snippets, IDs..."
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                rows={3}
                classes={{ ...c.textarea, input: c.inputFixed }}
                className={c.container}
              />
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  setWrapSubmit(
                    JSON.stringify(new FormData(e.currentTarget).get("wrapped") ?? ""),
                  );
                }}
              >
                <TextArea
                  name="wrapped"
                  label='Message (wrap="hard")'
                  placeholder="Type a long line, then Submit..."
                  wrap="hard"
                  rows={3}
                  classes={{ ...c.textarea, input: c.inputFixed }}
                  className={c.container}
                />
                <Button
                  type="submit"
                  size="sm"
                  className={c.demoButton}
                >
                  Submit
                </Button>
                <div className={c.readoutWrapped} data-demo-action>
                  <span dir="ltr">{`submitted: ${wrapSubmit}`}</span>
                </div>
              </form>
            </div>
          </DemoWrapper>
        </Section>

        {/* Full Width */}
        <Section
          title="Full Width"
          description="Spans the full container width."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="w-full space-y-4">
              <TextArea
                label="Message"
                placeholder="Enter your message..."
                fullWidth
                clearable
                maxLength={500}
                showCount
                startIcon={<MessageIcon className={c.icon} />}
                classes={c.textarea}
                className={c.container}
              />
            </div>
          </DemoWrapper>
        </Section>

        {/* Ref Forwarding */}
        <Section
          title="Ref Forwarding"
          description="Access the native textarea for programmatic control."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="space-y-4 w-full max-w-md">
              <TextArea
                ref={textAreaRef}
                aria-label="Note"
                placeholder="Click buttons below"
                classes={c.textarea}
              />
              <div className="flex gap-2 flex-wrap">
                {(["Focus", "Select All", "Get Value"] as const).map((lbl) => (
                  <Button
                    key={lbl}
                    size="sm"
                    onClick={() => {
                      if (lbl === "Focus") textAreaRef.current?.focus();
                      else if (lbl === "Select All") {
                        textAreaRef.current?.focus();
                        textAreaRef.current?.select();
                      } else if (lbl === "Get Value")
                        setRefReadValue(JSON.stringify(textAreaRef.current?.value));
                    }}
                    className={c.demoButton}
                  >
                    {lbl}
                  </Button>
                ))}
              </div>
              <div className={c.readout} data-demo-action>
                <span dir="ltr">{`ref.current.value: ${refReadValue}`}</span>
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Standalone Label */}
        <Section
          title="TextAreaLabel Standalone"
          description="Use TextAreaLabel independently for custom field layouts."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="space-y-4 w-full max-w-xl">
              {/* Beside the field, not above it: `TextArea`'s own `label` prop
                  stacks, so a row is the arrangement that needs the label
                  standalone. Paired with a native textarea on purpose — with
                  `TextArea` you would pass `label` and never reach for this. */}
              <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3">
                <TextAreaLabel
                  label="Notes"
                  htmlFor="custom-ta"
                  className={c.labelBeside}
                />
                <textarea
                  id="custom-ta"
                  placeholder="Add a note"
                  rows={3}
                  className={c.nativeField}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3">
                <TextAreaLabel
                  label="Reason"
                  htmlFor="req-ta"
                  required
                  className={c.labelBeside}
                />
                <textarea
                  id="req-ta"
                  required
                  rows={3}
                  placeholder="The * comes from `required`"
                  className={c.nativeField}
                />
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Custom Themes */}
        <Section
          title="Custom Themes"
          description="Full visual control through the classes prop."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              <div className="space-y-1.5">
                <span id="textarea-theme-underline" className={c.sectionLabel}>Underline</span>
                <TextArea
                  aria-labelledby="textarea-theme-underline"
                  placeholder="Enter text..."
                  rows={3}
                  classes={{ control: c.themeUnderline, input: c.textarea.input }}
                />
              </div>
              <div className="space-y-1.5">
                <span id="textarea-theme-blue" className={c.sectionLabel}>Blue accent</span>
                <TextArea
                  aria-labelledby="textarea-theme-blue"
                  placeholder="Blue accent theme..."
                  rows={3}
                  /* Rest is an 80% accent border, over 3:1 against the
                     surface, so focus (the full accent border plus a ring)
                     reads as a change, not the same look. */
                  classes={{ control: c.themeBlue, input: c.textarea.input }}
                />
              </div>
            </div>
          </DemoWrapper>
        </Section>

        {/* Contact Form */}
        <Section
          title="Contact Form"
          description="Real-world composition with multiple features."
          isDarkMode={dark}
        >
          <DemoWrapper isDarkMode={dark} layout="block">
            <div className="mx-auto w-full max-w-md">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setContactSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
                }}
                className="w-full max-w-md space-y-4"
              >
                <div className="text-center space-y-1 mb-6">
                  <h3
                    className={`text-xl font-semibold tracking-tight text-cl-text`}
                  >
                    Get in touch
                  </h3>
                  <p
                    className={`text-sm text-cl-text-tertiary`}
                  >
                    We'd love to hear from you
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    name="name"
                    label="Name"
                    id="contact-name"
                    placeholder="John Doe"
                    required
                    classes={c.input}
                  />
                  <Input
                    name="email"
                    label="Email"
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    classes={c.input}
                  />
                </div>
                <TextArea
                  name="message"
                  label="Message"
                  placeholder="How can we help?"
                  required
                  rows={5}
                  maxLength={500}
                  showCount
                  clearable
                  value={feedback2}
                  onChange={(e) => setFeedback2(e.target.value)}
                  onClear={() => setFeedback2("")}
                  classes={c.textarea}
                  className={c.container}
                />
                <Button
                  type="submit"
                  fullWidth
                  className="bg-cl-text text-cl-bg hover:opacity-90"
                >
                  Send Message
                </Button>
              </form>
              <div className={c.readoutSpaced} data-demo-action>
                <span dir="ltr">{`onSubmit: ${contactSubmit}`}</span>
              </div>
            </div>
          </DemoWrapper>
        </Section>
      </div>

      {/* ─── In a form ───────────────────────────────────────────────────── */}
      <Section
        title="In a form"
        description="A real form: the field with name and required, Submit and Reset, and the FormData the browser built, read back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <FormDemo onEmpty="Submit empty: the browser blocks the submit and focuses the field.">
            <TextArea name="message" label="Message" required />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      <ComponentDocs name="TextArea" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Same as Input: controlled via `value` with `onChange` / `onValueChange`, or `defaultValue` for uncontrolled. Long content should stay in sync with parent form state."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Resize behaviour, rows and a max-h on the input slot all change the field's height: test it in flex and grid containers.",
          "Screen readers may announce length limits—keep `maxLength` aligned with product copy.",
          "Pasting large text can spike render cost—consider debounced validation.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide labels and error messages like other fields.",
          "Use `rows` and design tokens for comfortable reading width.",
          "Expose clear actions accessibly when `clearable` is on.",
        ]}
        donts={[
          "Do not nest scrollable regions without visible overflow cues.",
          "Do not strip newlines on paste unless the product requires it.",
          "Do not rely on placeholder for the accessible name.",
        ]}
      />

      <CopyPasteBlock name="TextArea" />
    </div>
  );
};

export default TextAreaDemo;
