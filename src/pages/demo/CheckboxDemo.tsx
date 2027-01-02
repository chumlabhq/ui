import {
  useEffect,
  useState,
  useRef } from "react";
import { Checkbox } from "../../components/Checkbox/index.js";
import { Button } from "../../components/Button/index.js";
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
import { useTheme } from "./ThemeContext.js";

const HeartIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);
const StarIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);
const BookmarkIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
  </svg>
);
const EmptyBookmarkIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinejoin="round"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
  </svg>
);

const INDETERMINATE_ITEMS = ["Invoices", "Receipts", "Statements"] as const;

// No `checkbox` entry: it was `{ root: "", label: <the library default> }`,
// which changed nothing and put a seven-line `classes={{…}}` into every
// snippet. The examples use the library defaults; Classes System shows the prop.
// The comment sits out here because the snippet builder inlines the object.
const getClasses = () => ({
  label: `text-xs font-medium text-cl-text-tertiary`,
  /** The one readout style for every example that shows a value it received. */
  readout: `text-xs font-mono text-cl-text-secondary`,
  /** Secondary look for the library Button, as SwitchDemo's. */
  button: `rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover`,
});

const CheckboxDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const checkboxRef = useRef<HTMLInputElement>(null);

  const [basic, setBasic] = useState(false);
  const [withLabel, setWithLabel] = useState(true);
  const [withDesc, setWithDesc] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>(["Invoices"]);
  const [agreed, setAgreed] = useState(false);
  const [refFocused, setRefFocused] = useState(false);
  const allSelected = selectedItems.length === INDETERMINATE_ITEMS.length;
  const someSelected = selectedItems.length > 0 && !allSelected;
  const [customHeart, setCustomHeart] = useState(false);
  const [customStar, setCustomStar] = useState(true);
  const [customBookmark, setCustomBookmark] = useState(false);
  const [errorDemo, setErrorDemo] = useState(false);
  const [successDemo, setSuccessDemo] = useState(true);
  const [onCheckedChangeDemo, setOnCheckedChangeDemo] = useState(false);
  const [controlled, setControlled] = useState(false);

  const [sizeXs, setSizeXs] = useState(true);
  const [sizeSm, setSizeSm] = useState(true);
  const [sizeMd, setSizeMd] = useState(true);
  const [sizeLg, setSizeLg] = useState(true);
  const [sizeXl, setSizeXl] = useState(true);
  const [size28, setSize28] = useState(true);

  const [shapeSquare, setShapeSquare] = useState(true);
  const [shapeRounded, setShapeRounded] = useState(true);
  const [shapeCircle, setShapeCircle] = useState(true);

  const [focusLog, setFocusLog] = useState<string[]>([]);
  const [sms, setSms] = useState(true);
  const [smsSaving, setSmsSaving] = useState(false);
  const smsTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(smsTimer.current), []);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Checkbox"
        description="A customizable checkbox component with support for labels, descriptions, custom icons, indeterminate state, sizes, shapes, error handling, and fully accessible via native input."
        code={`import { Checkbox } from "@chumlab/ui/checkbox";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Checkbox" />

      <Section
        title="Basic Usage"
        description="A simple checkbox with built-in styles. Works out-of-the-box with proper sizing, dark mode, and keyboard support (Space to toggle)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-col gap-3">
            <Checkbox
              label="Accept terms and conditions"
              checked={basic}
              onCheckedChange={setBasic}
            />
            <Checkbox
              label="Subscribe to newsletter"
              description="Get weekly updates about new features"
            />
            <Checkbox
              label="Remember me"
              defaultChecked
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="With Label"
        description="Use the label prop to add an accessible label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="Accept terms and conditions"
            checked={withLabel}
            onCheckedChange={setWithLabel}
            size="md"
            shape="rounded"
          />
        </DemoWrapper>
      </Section>

      <Section
        title="With Label and Description"
        description="Add context using the description prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="Email notifications"
            description="Receive email updates about your account activity"
            checked={withDesc}
            onCheckedChange={setWithDesc}
            size="md"
            shape="rounded"
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Required"
        description="Shows asterisk and sets aria-required."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="I agree to the privacy policy"
            required
            checked={agreed}
            onCheckedChange={setAgreed}
            size="md"
            shape="rounded"
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Indeterminate State"
        description='Use indeterminate for "select all" scenarios where some items are selected.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-col gap-3">
            {/* Mixed while some items are selected; clicking it selects all,
                clicking again clears all. The children drive it back. */}
            <Checkbox
              label="Select all documents"
              indeterminate={someSelected}
              checked={allSelected}
              onCheckedChange={() =>
                setSelectedItems(allSelected ? [] : [...INDETERMINATE_ITEMS])
              }
              size="md"
              shape="rounded"
            />
            <div className="flex flex-col gap-2 ps-7">
              {INDETERMINATE_ITEMS.map((item) => (
                <Checkbox
                  key={item}
                  label={item}
                  checked={selectedItems.includes(item)}
                  onCheckedChange={(on) =>
                    setSelectedItems((prev) =>
                      on ? [...prev, item] : prev.filter((x) => x !== item),
                    )
                  }
                  size="md"
                  shape="rounded"
                />
              ))}
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Sizes"
        description="Presets: xs, sm, md, lg, xl, or any custom number."
        isDarkMode={dark}
      >
        {/* The row is the example's own markup, not DemoWrapper's layout, so a
            pasted snippet keeps the boxes side by side on one baseline. The
            same holds for Shapes, Custom Icons, Disabled and Classes System. */}
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-end gap-4">
            {[
              { s: "xs" as const, val: sizeXs, set: setSizeXs },
              { s: "sm" as const, val: sizeSm, set: setSizeSm },
              { s: "md" as const, val: sizeMd, set: setSizeMd },
              { s: "lg" as const, val: sizeLg, set: setSizeLg },
              { s: "xl" as const, val: sizeXl, set: setSizeXl },
            ].map(({ s, val, set }) => (
              <div key={s} className="flex flex-col items-center">
                <Checkbox
                  id={`checkbox-size-${s}`}
                  aria-label={s}
                  checked={val}
                  onCheckedChange={set}
                  size={s}
                  shape="rounded"
                />
                <label htmlFor={`checkbox-size-${s}`} className={`mt-2 cursor-pointer ${c.label}`}>{s}</label>
              </div>
            ))}
            <div className="flex flex-col items-center">
              <Checkbox
                id="checkbox-size-28"
                aria-labelledby="checkbox-size-custom"
                checked={size28}
                onCheckedChange={setSize28}
                size={28}
                shape="rounded"
              />
              <label id="checkbox-size-custom" htmlFor="checkbox-size-28" className={`mt-2 cursor-pointer ${c.label}`}>28px</label>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Shapes ─────────────────────────────────────────────────────── */}
      <Section
        title="Shapes"
        description="Square, rounded (default), and circle."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-center gap-4">
            {[
              { sh: "square" as const, val: shapeSquare, set: setShapeSquare },
              { sh: "rounded" as const, val: shapeRounded, set: setShapeRounded },
              { sh: "circle" as const, val: shapeCircle, set: setShapeCircle },
            ].map(({ sh, val, set }) => (
              <div key={sh} className="flex flex-col items-center">
                <Checkbox
                  id={`checkbox-shape-${sh}`}
                  aria-label={sh}
                  checked={val}
                  onCheckedChange={set}
                  size="lg"
                  shape={sh}
                />
                <label htmlFor={`checkbox-shape-${sh}`} className={`mt-2 cursor-pointer ${c.label}`}>{sh}</label>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Icons ───────────────────────────────────────────────── */}
      <Section
        title="Custom Icons"
        description="Replace default checkmark with custom icons."
        isDarkMode={dark}
      >
        {/* RTL isolation for the labels lives on this wrapper, outside the
            DemoWrapper, so it stays out of the copyable snippet (which is built
            from the wrapper's contents and keeps JSX elements). In an RTL page
            the closing parenthesis of "Bookmark (outline when off)" would
            otherwise jump to the front. `plaintext` on the label text is what
            `<bdi>` does: isolate the run and take its direction from its first
            strong character, so a Hebrew or Arabic label still reads RTL. */}
        <div className="[&_label>span>span]:[unicode-bidi:plaintext]">
          <DemoWrapper isDarkMode={dark} layout="block">
            <div className="flex flex-wrap items-center gap-4">
              <Checkbox
                label="Add to favorites"
                checked={customHeart}
                onCheckedChange={setCustomHeart}
                checkedIcon={<HeartIcon className="w-3 h-3 text-cl-on-accent" />}
                size="md"
                shape="rounded"
              />
              <Checkbox
                label="Star this item"
                checked={customStar}
                onCheckedChange={setCustomStar}
                checkedIcon={<StarIcon className="w-3 h-3 text-cl-on-accent" />}
                size="md"
                shape="rounded"
              />
              {/* `uncheckedIcon` is the odd one out — an icon in the EMPTY box — so
                  it says so in its label. Unlabelled beside two that paint only
                  when checked, it reads as one of them being broken. */}
              <Checkbox
                label="Bookmark (outline when off)"
                checked={customBookmark}
                onCheckedChange={setCustomBookmark}
                checkedIcon={<BookmarkIcon className="w-3 h-3 text-cl-on-accent" />}
                uncheckedIcon={<EmptyBookmarkIcon className="w-3 h-3 text-cl-text-tertiary" />}
                size="md"
                shape="rounded"
              />
            </div>
          </DemoWrapper>
        </div>
      </Section>

      {/* ─── Disabled ───────────────────────────────────────────────────── */}
      <Section
        title="Disabled"
        description="Use disabled to prevent interaction."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox
              label="Email notifications"
              disabled
              size="md"
              shape="rounded"
            />
            <Checkbox
              label="SMS notifications"
              disabled
              checked
              size="md"
              shape="rounded"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Read-only ──────────────────────────────────────────────────── */}
      <Section
        title="Read-only"
        description="Use readOnly to show a value the user cannot change here. Unlike disabled, the box keeps full contrast and stays in the Tab order, is announced as read-only, and is drawn with a dashed border. Clicking it does nothing."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-start gap-4">
            <Checkbox
              label="Two-factor authentication"
              description="Required by your organization"
              readOnly
              checked
              size="md"
              shape="rounded"
            />
            <Checkbox
              label="Marketing emails"
              description="Managed in your account settings"
              readOnly
              size="md"
              shape="rounded"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Error ──────────────────────────────────────────────────────── */}
      <Section
        title="Error State"
        description="Show validation errors with error and errorMessage props."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="I accept the terms"
            checked={errorDemo}
            onCheckedChange={setErrorDemo}
            error={!errorDemo}
            errorMessage={
              !errorDemo ? "You must accept the terms to continue" : undefined
            }
            size="md"
            shape="rounded"
          />
        </DemoWrapper>
      </Section>

      {/* ─── Success State ──────────────────────────────────────────────── */}
      <Section
        title="Success State"
        description="Display a success message when validation passes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="I agree to the terms"
            checked={successDemo}
            onCheckedChange={setSuccessDemo}
            success={successDemo}
            successMessage="Terms accepted"
            size="md"
            shape="rounded"
          />
        </DemoWrapper>
      </Section>

      {/* ─── Loading State ───────────────────────────────────────────────── */}
      <Section
        title="Loading State"
        description="Display a loading state while processing. Toggle a box: it shows a spinner and ignores input until the (simulated) save finishes. It stays in the Tab order, with aria-busy."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-4">
            <Checkbox
              label="Email notifications"
              description="Always loading, for reference"
              loading
              checked
              size="md"
              shape="rounded"
            />
            <Checkbox
              label="SMS notifications"
              description={smsSaving ? "Saving…" : "Click to save a change"}
              loading={smsSaving}
              checked={sms}
              onCheckedChange={(next) => {
                setSms(next);
                setSmsSaving(true);
                window.clearTimeout(smsTimer.current);
                smsTimer.current = window.setTimeout(() => setSmsSaving(false), 1500);
              }}
              size="md"
              shape="rounded"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── onCheckedChange Callback ──────────────────────────────────────── */}
      <Section
        title="onCheckedChange Callback"
        description="Primary event handler for checked state changes."
        isDarkMode={dark}
      >
        {/* `data-demo-action` (demo-callbacks.contract: the readout is on the
            page) goes on this wrapper, outside the DemoWrapper, so the
            demo-only marker stays out of the copyable snippet. */}
        <div data-demo-action>
          <DemoWrapper isDarkMode={dark} layout="block">
            <div className="flex flex-col gap-2">
              <Checkbox
                label="Subscribe to newsletter"
                onCheckedChange={setOnCheckedChangeDemo}
                checked={onCheckedChangeDemo}
                size="md"
                shape="rounded"
              />
              {/* One template literal, not `Checked: {value}`: the snippet
                  formatter breaks that across two lines, and JSX drops a
                  whitespace run holding a newline, so pasted code read
                  "Checked:false". */}
              <p className={c.readout}>
                {`Checked: ${String(onCheckedChangeDemo)}`}
              </p>
            </div>
          </DemoWrapper>
        </div>
      </Section>

      {/* ─── Controlled ─────────────────────────────────────────────────── */}
      <Section
        title="Controlled Mode"
        description="External state control via checked + onCheckedChange."
        isDarkMode={dark}
      >
        {/* The readout and the external button are inside the DemoWrapper:
            they are what makes this "external state control", and the snippet
            is built from the wrapper's contents. */}
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-col gap-3">
            <Checkbox
              label="Remember me"
              checked={controlled}
              onCheckedChange={setControlled}
              size="md"
              shape="rounded"
            />
            <div className="flex flex-wrap items-center gap-3">
              <p className={c.readout}>{`State: ${String(controlled)}`}</p>
              <Button
                size="sm"
                className={c.button}
                onClick={() => setControlled((prev) => !prev)}
              >
                Toggle Externally
              </Button>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Keyboard Navigation ──────────────────────────────────────── */}
      <Section
        title="Try it: Keyboard Navigation"
        description="Tab to focus, Space to toggle. Native <input> provides full keyboard support out-of-the-box."
        isDarkMode={dark}
      >
        {/* The hint is an instruction to the reader, not part of the example,
            so it sits outside the DemoWrapper and out of the copyable snippet.
            `<bdi>` inside, not `dir="auto"` on the <p>: the English text needs
            its own direction so the full stop stays at its end in an RTL page,
            while the line still aligns to the page's start. */}
        <p className="text-xs text-cl-text-tertiary">
          <bdi>Try: Tab into the checkboxes below, then press Space to toggle them.</bdi>
        </p>
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-col gap-3">
            <Checkbox
              label="First option"
              defaultChecked
            />
            <Checkbox
              label="Second option"
            />
            <Checkbox
              label="Third option"
              disabled
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Ref ────────────────────────────────────────────────────────── */}
      <Section
        title="Ref Forwarding"
        description="Access the native input element via ref. A focus started from a mouse click does not draw the focus ring (it is for keyboard focus), so the readout below shows where focus went."
        isDarkMode={dark}
      >
        {/* The buttons are inside the DemoWrapper: they are the only code that
            uses the ref, and the snippet is built from the wrapper's contents.
            Their RTL fix is on this outer div for the same reason: it must stay
            out of the copyable code. In an RTL page the trailing "()" of
            "Toggle via ref.click()" would otherwise move to the front. The
            label sits in the Button's inline-flex span as an anonymous flex
            item, which `unicode-bidi` on the span does not reach, so the span
            takes `direction: ltr` — both labels are English code text. */}
        <div className="[&_button>span]:[direction:ltr]">
          <DemoWrapper isDarkMode={dark} layout="block">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className={c.button}
                  onClick={() => checkboxRef.current?.focus()}
                >
                  Focus Checkbox
                </Button>
                <Button
                  size="sm"
                  className={c.button}
                  onClick={() => checkboxRef.current?.click()}
                >
                  Toggle via ref.click()
                </Button>
              </div>
              <Checkbox
                ref={checkboxRef}
                label="Accept terms"
                size="md"
                shape="rounded"
                onFocus={() => setRefFocused(true)}
                onBlur={() => setRefFocused(false)}
              />
              <p className={c.readout} aria-live="polite">
                {`Focused: ${String(refFocused)}`}
              </p>
            </div>
          </DemoWrapper>
        </div>
      </Section>

      {/* ─── Focus/Blur ─────────────────────────────────────────────────── */}
      <Section
        title="Focus & Blur Events"
        description="onFocus and onBlur callbacks."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Checkbox
            label="Remember me"
            size="md"
            shape="rounded"
            onFocus={() =>
              setFocusLog((prev) => ["Focused", ...prev.slice(0, 4)])
            }
            onBlur={() =>
              setFocusLog((prev) => ["Blurred", ...prev.slice(0, 4)])
            }
          />
          {focusLog.length > 0 && (
            <div className={`mt-3 space-y-1 ${c.readout}`}>
              {focusLog.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          )}
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Override any internal element with the classes prop. 7 slots available: root, group, label, description, control, itemIndicator, message."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox
              label="Mark as done"
              checked
              classes={{
                control: `inline-flex items-center justify-center border-2 transition-colors cursor-pointer bg-cl-success border-cl-success text-cl-on-accent`,
                label: `text-sm font-medium text-cl-success`,
              }}
              size="md"
              shape="rounded"
            />
            <Checkbox
              label="Pin to top"
              checked
              classes={{
                control: `inline-flex items-center justify-center border-2 transition-colors cursor-pointer bg-cl-accent-bg border-cl-accent text-cl-accent`,
                label: `text-sm font-medium text-cl-accent`,
              }}
              size="md"
              shape="circle"
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── In a form ───────────────────────────────────────────────────── */}
      <Section
        title="In a form"
        description="A real form: the field with name and required, Submit and Reset, and the FormData the browser built, read back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <FormDemo onEmpty="Submit unchecked: a required checkbox must be checked, so the submit is blocked and the browser focuses it.">
            <Checkbox name="terms" label="Accept the terms" required />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label wraps beside the box, and the box keeps its 20 px size, here and on a 360 px screen."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-sm space-y-3">
            <Checkbox label="Email me when someone replies to a discussion I started or mentions me, at most once a day" />
            <Checkbox label="Share anonymous usage data, which helps us decide what to build next" />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      <ComponentDocs name="Checkbox" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `checked` with `onCheckedChange` for controlled mode, or `defaultChecked` for uncontrolled. The indeterminate state is set via the `indeterminate` prop and reflected on the native input."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Indeterminate is visual only for the mixed state—mirror your data model in the parent.",
          "Clicking the label should toggle the box; avoid duplicate handlers on both.",
          "Forms may need explicit `name` / `value` for serialization—test native submit.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Associate `label` or `aria-label` with every standalone checkbox.",
          "Use `description` for helper text that should not be the sole accessible name.",
          "Expose validation with `error` and `errorMessage` consistently with other fields.",
        ]}
        donts={[
          "Do not use checkboxes for mutually exclusive options—use radio or segmented control.",
          "Do not toggle controlled `checked` without updating the source of truth.",
          "Do not rely on color alone for error state.",
        ]}
      />

      <CopyPasteBlock name="Checkbox" />
    </div>
  );
};

export default CheckboxDemo;
