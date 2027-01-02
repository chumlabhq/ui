import type { SwitchClasses } from "../../components/Switch/index.js";
import {
  useState,
  useRef } from "react";
import { Switch } from "../../components/Switch/index.js";
import { Button } from "../../components/Button/index.js";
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

const getClasses = () => ({
  switch: {
    label: `text-sm font-medium text-cl-text cursor-pointer data-[disabled]:cursor-not-allowed`,
    description: `text-xs text-cl-text-secondary`,
    thumb:
      "inline-flex items-center justify-center transform h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-200 motion-reduce:transition-none",
  } satisfies SwitchClasses,
 /* A stacked list of settings: the label at the start, every track at the
    end, so the tracks form a straight column instead of one that follows
    each label's length. */
  stack: "w-full max-w-xs space-y-4",
  stackRow: { row: "justify-between" } satisfies SwitchClasses,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90 cursor-pointer`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

/* The thumb is white in both themes, so each icon's colour is chosen against
   white, not against the page: the text and accent tokens are tuned for the
   page's surface and fall to 1.07:1 (dark's tertiary text) or 2.77:1 (dark's
   accent) on the thumb. `--cl-accent-fill` is the accent made for a white
   mark, 3.68:1 in dark and 5.17:1 in light; the grey and the amber are fixed
   colours at 4.8:1 and 5.0:1 in either theme. */
const CheckIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-cl-accent-fill"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={3}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const CrossIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-[#6b7280]"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={3}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const SunIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-[#b45309]"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
  </svg>
);

const MoonIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-cl-accent-fill"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      fillRule="evenodd"
      d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"
      clipRule="evenodd"
    />
  </svg>
);

const SwitchDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const switchRef = useRef<HTMLButtonElement>(null);

  const [basicSwitch, setBasicSwitch] = useState(false);
  const [labelSwitch, setLabelSwitch] = useState(true);
  const [descSwitch, setDescSwitch] = useState(false);
  const [iconSwitch, setIconSwitch] = useState(true);
  const [themeSwitch, setThemeSwitch] = useState(false);
  // Both start on: the example is about the checked track colour, so it shows it on load.
  // Auto-save's checked track is #15803d (light theme's --cl-success) in both
  // themes: dark's #22c55e under the white thumb is 2.28:1, #15803d is
  // 5.02:1, and one colour needs no dark: override.
  const [colorSwitch, setColorSwitch] = useState(true);
  const [colorSwitchDanger, setColorSwitchDanger] = useState(true);
  const [sizeSwitch, setSizeSwitch] = useState(false);
  const [sizeSwitchSmall, setSizeSwitchSmall] = useState(false);
  const [sizeSwitchLarge, setSizeSwitchLarge] = useState(false);
  const [cssVarSwitch, setCssVarSwitch] = useState(false);
  const [cssVarSwitchGreen, setCssVarSwitchGreen] = useState(true);
  const [animationSwitch, setAnimationSwitch] = useState(false);
  const [animationSwitchBouncy, setAnimationSwitchBouncy] = useState(false);
  const [renderPropsSwitch, setRenderPropsSwitch] = useState(false);
  const [focusBlurSwitch, setFocusBlurSwitch] = useState(false);
  const [focusLog, setFocusLog] = useState<string[]>([]);
  const [formSwitch, setFormSwitch] = useState(false);
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [requiredSwitch, setRequiredSwitch] = useState(false);
  const [refSwitch, setRefSwitch] = useState(false);
  const [refFocused, setRefFocused] = useState(false);
  const [successSwitch, setSuccessSwitch] = useState(true);
  /* The terms error follows the switch: turning it on clears the message, as
     a real form would. The notification error is a service state the switch
     cannot fix, so it stays. */
  const [termsSwitch, setTermsSwitch] = useState(false);
  const [notifySwitch, setNotifySwitch] = useState(true);
  const [callbackSwitch, setCallbackSwitch] = useState(false);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Switch"
        description="A toggle switch for binary on/off states. Fully accessible with WAI-ARIA support, keyboard navigation, form semantics, and customizable via the classes slot system."
        code={`import { Switch } from "@chumlab/ui/switch";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Switch" />

      <Section
        title="Basic Usage"
        description="Works out of the box with built-in styles and dark mode. The only class here is row: justify-between, which lines the tracks up in a column at the end of each row."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className={c.stack}>
            <Switch
              label="Email notifications"
              checked={basicSwitch}
              onCheckedChange={setBasicSwitch}
              classes={c.stackRow}
            />
            <Switch
              label="Autoplay videos"
              defaultChecked
              classes={c.stackRow}
            />
            <Switch
              label="Maintenance mode"
              disabled
              classes={c.stackRow}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Uncontrolled Switch"
        description="Use defaultChecked for uncontrolled mode — no state management needed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            label="Auto-save"
            defaultChecked
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="With Label"
        description="The label prop adds an accessible label linked via htmlFor."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            label="Enable notifications"
            checked={labelSwitch}
            onCheckedChange={setLabelSwitch}
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="With Label and Description"
        description="Add additional context using the description prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            label="Compact view"
            description="Show more rows with tighter spacing"
            checked={descSwitch}
            onCheckedChange={setDescSwitch}
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Required"
        description="The required prop adds aria-required and shows an asterisk after the label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            label="Accept terms of service"
            required
            checked={requiredSwitch}
            onCheckedChange={setRequiredSwitch}
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="With Icons"
        description="Add icons inside the thumb using checkedIcon and uncheckedIcon."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            <Switch
              label="Email notifications"
              checked={iconSwitch}
              onCheckedChange={setIconSwitch}
              checkedIcon={<CheckIcon />}
              uncheckedIcon={<CrossIcon />}
              classes={c.stackRow}
            />
            <Switch
              label="Reading view theme"
              description={
                // Scoped to a sample reading view, so it never contradicts
                // the docs page's own theme.
                themeSwitch
                  ? "Dark mode enabled for articles"
                  : "Light mode enabled for articles"
              }
              checked={themeSwitch}
              onCheckedChange={setThemeSwitch}
              checkedIcon={<MoonIcon />}
              uncheckedIcon={<SunIcon />}
              classes={c.stackRow}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Disabled States"
        description="Disable the switch with the disabled prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            <Switch
              label="Location sharing"
              checked={false}
              disabled
              classes={c.stackRow}
            />
            <Switch
              label="Two-factor authentication"
              checked={true}
              disabled
              classes={c.stackRow}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Error State"
        description="Use error and errorMessage props to display validation errors."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            {/* min-h-12 keeps the message's line while it is hidden, so
                accepting the terms does not pull everything below up 28px. */}
            <Switch
              label="Accept terms of service"
              checked={termsSwitch}
              onCheckedChange={setTermsSwitch}
              error={!termsSwitch}
              errorMessage="You must accept the terms to continue"
              className="min-h-12"
              classes={c.stackRow}
            />
            <Switch
              label="Enable notifications"
              checked={notifySwitch}
              onCheckedChange={setNotifySwitch}
              error
              errorMessage="Notification service is currently unavailable"
              classes={c.stackRow}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Success State"
        description="Display a success message when validation passes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            label="Email notifications"
            checked={successSwitch}
            onCheckedChange={setSuccessSwitch}
            success={successSwitch}
            successMessage="Notifications are enabled"
            // Keeps the message's line while it is hidden, so turning the
            // switch off does not pull the page up.
            className="min-h-12"
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Loading State"
        description="Display a loading indicator while an async action is pending."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            {/* The spinner renders after the track, so in a justify-between row
                it would push the track off the column. order-last keeps the
                track at the end; ms-auto parks the spinner just before it. */}
            <Switch
              label="Sync"
              loading
              checked
              classes={{ row: "justify-between", control: "order-last", loading: "ms-auto" }}
            />
            {/* The comparison: an idle switch toggles; the one above, loading, does not. */}
            <Switch label="Backups" defaultChecked classes={c.stackRow} />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="onCheckedChange Callback"
        description="Primary event handler for checked state changes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-2">
            <Switch label="Notifications" onCheckedChange={setCallbackSwitch} checked={callbackSwitch} classes={c.switch} />
            <p className={`text-sm text-cl-text-chrome-quiet`} data-demo-action>{`Value: ${String(callbackSwitch)}`}</p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Colors"
        description="Override the checked track colour with a data-[state=checked] class on the control slot."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            <Switch
              label="Auto-save"
              checked={colorSwitch}
              onCheckedChange={setColorSwitch}
              classes={{ row: "justify-between", control: "data-[state=checked]:bg-[#15803d]" }}
            />
            <Switch
              label="Delete drafts on exit"
              checked={colorSwitchDanger}
              onCheckedChange={setColorSwitchDanger}
              classes={{ row: "justify-between", control: "data-[state=checked]:bg-cl-error" }}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Sizes"
        description="Size the track and thumb with --switch-tracker-width, --switch-tracker-height and --switch-thumb-size. The thumb's travel is worked out from the same three, so it stops 2px from the end at any size. Keep the track 0.25rem taller than the thumb and the gap is an even 2px all round."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            <Switch
              label="Small"
              checked={sizeSwitchSmall}
              onCheckedChange={setSizeSwitchSmall}
              style={{
                ["--switch-tracker-width" as string]: "1.75rem",
                ["--switch-tracker-height" as string]: "1rem",
                ["--switch-thumb-size" as string]: "0.75rem",
              }}
              classes={{ ...c.stackRow, label: "text-xs" }}
            />
            <Switch
              label="Default"
              checked={sizeSwitch}
              onCheckedChange={setSizeSwitch}
              classes={c.stackRow}
            />
            <Switch
              label="Large"
              checked={sizeSwitchLarge}
              onCheckedChange={setSizeSwitchLarge}
              style={{
                ["--switch-tracker-width" as string]: "3rem",
                ["--switch-tracker-height" as string]: "1.75rem",
                ["--switch-thumb-size" as string]: "1.5rem",
              }}
              classes={{ ...c.stackRow, label: "text-base" }}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="CSS Custom Properties (Theming)"
        description="Use CSS custom properties to theme switches globally or per-instance."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            {/* Only the checked colour and the focus ring are themed: the off
                track keeps the library's neutral, which holds 3:1 on both
                themes' surfaces where a pale tint of the brand colour does not. */}
            <div
              style={{
                ["--switch-tracker-checked-bg" as string]: "#7c3aed",
                ["--switch-focus-ring" as string]: "#7c3aed",
              }}
            >
              <Switch
                label="Notifications"
                checked={cssVarSwitch}
                onCheckedChange={setCssVarSwitch}
                classes={c.stackRow}
              />
            </div>
            <div
              style={{
                ["--switch-tracker-checked-bg" as string]: "#047857",
                ["--switch-focus-ring" as string]: "#047857",
              }}
            >
              <Switch
                label="Auto-save"
                checked={cssVarSwitchGreen}
                onCheckedChange={setCssVarSwitchGreen}
                classes={c.stackRow}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Animation Timing"
        description="Use transitionDuration and transitionTimingFunction for custom animations."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.stack}>
            <Switch
              label="Notifications"
              checked={animationSwitch}
              onCheckedChange={setAnimationSwitch}
              animationDuration={500}
              transitionTimingFunction="ease-in-out"
              classes={c.stackRow}
            />
            <Switch
              label="Auto-save"
              checked={animationSwitchBouncy}
              onCheckedChange={setAnimationSwitchBouncy}
              animationDuration={300}
              transitionTimingFunction="cubic-bezier(0.68, -0.55, 0.265, 1.55)"
              classes={c.stackRow}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Render Props"
        description="Use renderLabel and renderDescription for dynamic content based on switch state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Switch
            checked={renderPropsSwitch}
            onCheckedChange={setRenderPropsSwitch}
            renderLabel={({ checked, switchId }) => (
              <label htmlFor={switchId} className="text-sm text-cl-text cursor-pointer">
                Feature:{" "}
                <span
                  className={`font-bold ${checked ? ("text-cl-success") : "text-cl-error"}`}
                >
                  {checked ? "Active" : "Inactive"}
                </span>
              </label>
            )}
            renderDescription={({ checked }) => (
              <span
                className={`text-xs italic text-cl-text-secondary`}
              >
                Status: {checked ? "Feature is enabled" : "Feature is disabled"}
              </span>
            )}
            classes={c.switch}
          />
        </DemoWrapper>
      </Section>

      {/* ── Focus and Blur Events ──────────────────────────────────────── */}
      <Section
        title="Focus and Blur Events"
        description="Native button events are forwarded via the spread operator."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="space-y-4">
            <Switch
              label="Notifications"
              checked={focusBlurSwitch}
              onCheckedChange={setFocusBlurSwitch}
              onFocus={() =>
                setFocusLog((prev) => [
                  ...prev.slice(-4),
                  `Focus: ${new Date().toLocaleTimeString()}`,
                ])
              }
              onBlur={() =>
                setFocusLog((prev) => [
                  ...prev.slice(-4),
                  `Blur: ${new Date().toLocaleTimeString()}`,
                ])
              }
              classes={c.switch}
            />
            <div
              className={`p-3 rounded-cl-md text-sm font-mono bg-cl-bg-recessed text-cl-text-chrome`}
            >
              <p
                className={`text-xs mb-2 text-cl-text-secondary`}
              >
                Event Log:
              </p>
              {/* Room for all five lines from the start, so the log growing
                  does not push the examples below it down the page. */}
              <div className="min-h-[6.25rem]">
                {focusLog.length === 0 ? (
                  <span className={"text-cl-text-tertiary"}>
                    Focus or blur the switch to see events...
                  </span>
                ) : (
                  focusLog.map((log, i) => <div key={i}>{log}</div>)
                )}
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ── Form Semantics ─────────────────────────────────────────────── */}
      <Section
        title="Form Semantics"
        description="Use name and value for HTML form integration: a hidden input is rendered for you, and a checked switch submits its value (“on” when value is left out)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
            }}
          >
            <Switch
              id="notifications-switch"
              name="notifications"
              value="yes"
              label="Enable notifications"
              checked={formSwitch}
              onCheckedChange={setFormSwitch}
              classes={c.switch}
            />
            <Button type="submit" className={c.btnPrimary}>
              Submit Form
            </Button>
            <div className="block whitespace-pre-wrap break-all rounded-cl-md border border-cl-border bg-cl-bg-elevated p-3 font-mono text-xs text-cl-text" data-demo-action>
              {`onSubmit: ${formSubmit}`}
            </div>
          </form>
        </DemoWrapper>
      </Section>

      {/* ── Ref Forwarding ─────────────────────────────────────────────── */}
      <Section
        title="Ref Forwarding"
        description="Access the underlying button element using React refs."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="space-y-4">
            <Switch
              ref={switchRef}
              label="Notifications"
              checked={refSwitch}
              onCheckedChange={setRefSwitch}
              onFocus={() => setRefFocused(true)}
              onBlur={() => setRefFocused(false)}
              classes={c.switch}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                // `focusVisible` asks for the ring a mouse click would
                // otherwise suppress; it is in the HTML spec, not yet lib.dom.
                onClick={() => switchRef.current?.focus({ focusVisible: true } as FocusOptions)}
                className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
              >
                Focus Switch
              </Button>
              <Button
                size="sm"
                onClick={() => switchRef.current?.click()}
                className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
              >
                Toggle Switch
              </Button>
            </div>
            <p className="text-sm text-cl-text-chrome-quiet">
              {`Switch focused: ${refFocused ? "yes" : "no"}`}
            </p>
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
          <FormDemo onEmpty="Submit with the switch off: a required switch must be on, like a required checkbox, so the submit is blocked and focus moves to the switch.">
            <Switch name="terms" label="Accept the terms" required />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label wraps beside the track, and the track keeps its 36 px width, here and on a 360 px screen."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-sm space-y-3">
            <Switch label="Pause all notifications outside working hours, including mentions and direct messages" />
          </div>
        </DemoWrapper>
      </Section>

      <ComponentDocs name="Switch" />

      {/* ── Accessibility ──────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `checked` with `onCheckedChange` for controlled mode, or `defaultChecked` for uncontrolled. Keep boolean state in the parent for forms and analytics."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Async saves should disable the switch or show loading to prevent conflicting toggles.",
          "Server truth may disagree with optimistic UI—reconcile on error.",
          "Screen readers announce role and state; test with real SR + label pairings.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Pair every switch with a visible label or `aria-label`.",
          "Use for binary settings; prefer explicit Save when changes are destructive.",
          "Reflect validation with `error` and `errorMessage` like other fields.",
        ]}
        donts={[
          "Do not use a switch for navigation or opening URLs.",
          "Do not nest multiple switches without clear grouping.",
          "Do not omit focus styles when customizing.",
        ]}
      />

      <CopyPasteBlock name="Switch" />
    </div>
  );
};

export default SwitchDemo;
