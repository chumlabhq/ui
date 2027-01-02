import {
  useState,
  useRef } from "react";
import { Stepper } from "../../components/Stepper/index.js";
import type {
  Step,
  StepStatus,
  StepTooltipConfig,
  } from "../../components/Stepper/index.js";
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
import { PhoneFrame } from "./components/PhoneFrame.js";
import { Input } from "../../components/Input/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";

const UserIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
      clipRule="evenodd"
    />
  </svg>
);

const CreditCardIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
    <path
      fillRule="evenodd"
      d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
      clipRule="evenodd"
    />
  </svg>
);

const TruckIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
    <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
  </svg>
);

const ClipboardIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M8 2a1 1 0 000 2h4a1 1 0 100-2H8z" />
    <path
      fillRule="evenodd"
      d="M3 5a2 2 0 012-2 3 3 0 003 3h4a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm3 5a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h4a1 1 0 100-2H7z"
      clipRule="evenodd"
    />
  </svg>
);

const StarIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const WarningIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
      clipRule="evenodd"
    />
  </svg>
);

const ThumbsUpIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
  </svg>
);

const WIZARD_IDS = ["details", "plan", "review"] as const;

/** The phone preview is one stepper with descriptions, not a screen. */
const PHONE_FRAME_HEIGHT = 80;

/** Step 3 of "Disabled Steps" is skipped, not done: it stays pending once passed. */
const skipDisabledGetStatus = (
  stepId: string | number,
  index: number,
  activeIndex: number,
): StepStatus => {
  if (stepId === 3 && index < activeIndex) return "pending";
  if (index < activeIndex) return "completed";
  if (index === activeIndex) return "active";
  return "pending";
};

const basicSteps: Step[] = [
  { id: 1, label: "Step 1" },
  { id: 2, label: "Step 2" },
  { id: 3, label: "Step 3" },
  { id: 4, label: "Step 4" },
];

const checkoutSteps: Step[] = [
  {
    id: "account",
    label: "Account",
    description: "Create your account",
    icon: <UserIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "payment",
    label: "Payment",
    description: "Add payment method",
    icon: <CreditCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "shipping",
    label: "Shipping",
    description: "Set delivery address",
    icon: <TruckIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "confirm",
    label: "Confirm",
    description: "Review your order",
    // Not a check: beside the real completed check, a pending step drawn as
    // one read as done.
    icon: <ClipboardIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

const tooltipSteps: Step[] = [
  { id: 1, label: "Step 1", tooltip: "This is the first step" },
  { id: 2, label: "Step 2", tooltip: "Complete the second step here" },
  { id: 3, label: "Step 3", tooltip: "Almost done!" },
  { id: 4, label: "Step 4", tooltip: "Final step - you're done!" },
];

const tooltipConfigSteps: Step[] = [
  {
    id: 1,
    label: "Info",
    tooltip: {
      content: "Hover for more details about this step",
      side: "bottom",
      showArrow: true,
    } as StepTooltipConfig,
  },
  {
    id: 2,
    label: "Settings",
    tooltip: {
      content: (
        <div className="space-y-1">
          <div className="font-semibold">Configure Settings</div>
          <div className="text-cl-text-tertiary text-xs">
            Customize your preferences here
          </div>
        </div>
      ),
      maxWidth: 200,
    } as StepTooltipConfig,
  },
  {
    id: 3,
    label: "Review",
    tooltip: {
      content: "Review all your changes before proceeding",
      side: "top",
      shadow: "xl",
    } as StepTooltipConfig,
  },
];

const perStepIconSteps: Step[] = [
  { id: 1, label: "Upload", completedIcon: <ThumbsUpIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
  { id: 2, label: "Validate", errorIcon: <WarningIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
  { id: 3, label: "Publish" },
];

const getClasses = () => ({
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90`,
});

const StepperDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardName, setWizardName] = useState("");
  const [wizardPlan, setWizardPlan] = useState<string | null>(null);
  const [wizardDone, setWizardDone] = useState(false);
  const c = getClasses();

  const [basicStep, setBasicStep] = useState<number>(2);
  const [checkoutStep, setCheckoutStep] = useState<string>("payment");
  const [verticalStep, setVerticalStep] = useState<number>(2);
  const [dotStep, setDotStep] = useState<number>(3);
  const [errorStep, setErrorStep] = useState<number>(2);
  const [customStep, setCustomStep] = useState<number>(2);
  const [tooltipStep, setTooltipStep] = useState<number>(2);
  const [tooltipConfigStep, setTooltipConfigStep] = useState<number>(2);
  const [customIconStep, setCustomIconStep] = useState<number>(2);
  const [uncontrolledStepChange, setUncontrolledStepChange] = useState("not fired yet");
  const [perStepIconStep, setPerStepIconStep] = useState<number>(2);
  const [loopStep, setLoopStep] = useState<number>(2);
  const [autoStep, setAutoStep] = useState<number>(2);
  const [preventStep, setPreventStep] = useState<number>(1);
  /* Sections that used to pass `value={2}` with a no-op handler. Their steps
     render as real buttons — the library only makes completed and active steps
     interactive — so they invited a click and then did nothing. Each drives
     its own state now, whatever else the section is demonstrating. */
  const [connectorStep, setConnectorStep] = useState<number>(2);
  const [disabledStepsStep, setDisabledStepsStep] = useState<number>(2);
  const [nonLinearStep, setNonLinearStep] = useState<number>(2);
  const [fullWidthStep, setFullWidthStep] = useState<number>(2);
  const [customIdStep, setCustomIdStep] = useState<number>(2);
  const [refStep, setRefStep] = useState<number>(2);
  const [ariaLabelStep, setAriaLabelStep] = useState<number>(2);
  const [renderStepStep, setRenderStepStep] = useState<number>(2);
  const [longLabelStep, setLongLabelStep] = useState<string>("details");
  const [preventMessage, setPreventMessage] = useState("");
  const stepperRef = useRef<HTMLDivElement>(null);
  const wizardFieldsRef = useRef<HTMLDivElement>(null);

  /**
   * Step 2 errors until you move past it, then completes like any other.
   *
   * `if (index === 1) return "error"` came first and had no exit, so the step
   * was pinned to error for every value the stepper could hold: it could not
   * reach `completed`, which is the state the icon-override sections exist to
   * show. Advancing now resolves it, and stepping back re-raises it.
   */
  const errorGetStatus = (
    _stepId: string | number,
    index: number,
    activeIndex: number,
  ): StepStatus => {
    if (index === 1 && index >= activeIndex) return "error";
    if (index < activeIndex) return "completed";
    if (index === activeIndex) return "active";
    return "pending";
  };

  return (
    <div className="space-y-10">
      <DocsHero
        title="Stepper"
        description='A navigation component that displays progress through a sequence of steps. Uses semantic <ol>/<li> markup with aria-current on the active step, real <button> elements only for the steps that can be navigated to (the rest are role="group"), and a focus-visible ring for keyboard accessibility.'
        code={`import { Stepper } from "@chumlab/ui/stepper";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Stepper" />

      <Section
        title="Basic Usage"
        description="Works out-of-the-box with built-in styles and dark mode. Click a step to go to it. From the keyboard, the arrow keys move focus between steps and Enter or Space goes to the focused one. No custom classes needed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full">
            {}
            <Stepper
              steps={basicSteps}
              value={basicStep}
              onValueChange={(id) => setBasicStep(id as number)}
              isStepClickable={() => true}
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Uncontrolled Usage"
        description="Use defaultValue instead of value for uncontrolled mode. The component manages its own active step state internally."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            defaultValue={2}
            onValueChange={(id) => setUncontrolledStepChange(JSON.stringify(id))}
            isStepClickable={() => true}
          />
          <div
            className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            {`onValueChange: ${uncontrolledStepChange}`}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Icon Variant with Descriptions"
        description="Use variant='icon' with showDescriptions and labelPosition='bottom' for a rich checkout-style stepper with horizontal connectors."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={checkoutSteps}
            value={checkoutStep}
            onValueChange={(id) => setCheckoutStep(id as string)}
            variant="icon"
            showDescriptions
            showConnectors
            labelPosition="bottom"
            fullWidth
            isStepClickable={() => true}
            classes={{
              itemText: "text-sm font-medium leading-tight mt-1 transition-colors",
              // Below `sm` each step is 64 px and its description wraps, so
              // the four steps fit a phone's card instead of scrolling.
              item: "max-sm:w-16",
            }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Vertical Stepper"
        description="Set orientation='vertical' for a top-to-bottom step layout."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            value={verticalStep}
            onValueChange={(id) => setVerticalStep(id as number)}
            orientation="vertical"
            isStepClickable={() => true}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Dot Variant"
        description="Minimal dot indicators — ideal for carousels or wizards. Labels are hidden, aria-label is auto-generated for each step."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            value={dotStep}
            onValueChange={(id) => setDotStep(id as number)}
            variant="dot"
            showLabels={false}
            fullWidth
            isStepClickable={() => true}
            classes={{ list: "justify-center", trigger: "rounded-full" }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Hidden Connectors"
        description="Set showConnectors={false} to remove the connecting lines between steps."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            value={connectorStep}
            onValueChange={(id) => setConnectorStep(id as number)}
            isStepClickable={() => true}
            showConnectors={false}
            classes={{ list: "flex items-center gap-3 sm:gap-4" }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Error State"
        description="Use getStepStatus to override the default linear status calculation — here step 2 reports 'error' until you move past it, then completes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={[
              { id: 1, label: "Account" },
              { id: 2, label: "Verification" },
              { id: 3, label: "Complete" },
            ]}
            value={errorStep}
            onValueChange={(id) => setErrorStep(id as number)}
            getStepStatus={errorGetStatus}
            isStepClickable={() => true}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Disabled Steps"
        description="Individual steps can be disabled via the step object's disabled property. Disabled steps are not interactive even when isStepClickable returns true, and getStepStatus keeps a skipped one pending rather than completed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={[
              { id: 1, label: "Step 1" },
              { id: 2, label: "Step 2" },
              { id: 3, label: "Step 3", disabled: true },
              { id: 4, label: "Step 4" },
            ]}
            value={disabledStepsStep}
            onValueChange={(id) => setDisabledStepsStep(id as number)}
            getStepStatus={skipDisabledGetStatus}
            isStepClickable={() => true}
            // A connector takes its colour from the step before it, so the
            // one after the skipped step drew as pending, into the current
            // step. Whatever leads into the current step has been passed.
            classes={{ separator: "data-[next-status=active]:bg-cl-accent" }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Globally Disabled"
        description="Set disabled on the root component to disable all steps regardless of their individual disabled state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-2">
            <Stepper
              steps={basicSteps}
              value={2}
              disabled
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              All steps are non-interactive when the stepper is globally
              disabled
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Non-linear Navigation"
        description="Set isStepClickable={() => true} to allow clicking any step regardless of its status."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-2">
            <Stepper
              steps={basicSteps}
              value={nonLinearStep}
              onValueChange={(id) => setNonLinearStep(id as number)}
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              All steps are clickable regardless of status
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Step Change Prevention"
        description="Use beforeStepChange to validate or prevent step transitions. Return false to block the change. Here, steps can only advance one at a time."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-3">
            <Stepper
              steps={basicSteps}
              value={preventStep}
              onValueChange={(id) => {
                setPreventStep(id as number);
                setPreventMessage("");
              }}
              beforeStepChange={(nextId) => {
                const nextIndex = basicSteps.findIndex((s) => s.id === nextId);
                const currentIndex = basicSteps.findIndex(
                  (s) => s.id === preventStep,
                );
                const allowed = nextIndex <= currentIndex + 1;
                setPreventMessage(
                  allowed
                    ? ""
                    : `Step ${nextIndex + 1} is blocked: you can move ahead one step at a time, to Step ${currentIndex + 2}.`,
                );
                return allowed;
              }}
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              Click any step &mdash; cannot skip ahead more than one step at a
              time
            </p>
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-cl-error min-h-5"
              data-demo-action
            >
              {preventMessage}
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Try it: Keyboard Navigation with Loop"
        description="Arrow keys move focus between interactive steps. Home/End jump to first/last. Set loop to wrap around at boundaries."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-3">
            <Stepper
              steps={basicSteps}
              value={loopStep}
              onValueChange={(id) => setLoopStep(id as number)}
              loop
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              {/* Each space is a string of its own: the snippet printer puts
                  text and elements on separate lines, and JSX drops
                  whitespace that holds a line break. */}
              {"Use "}
              <kbd className={c.kbd}>{"\u2190"}</kbd>
              {" "}
              <kbd className={c.kbd}>{"\u2192"}</kbd>
              {" to move focus, "}
              <kbd className={c.kbd}>Enter</kbd>
              {" / "}
              <kbd className={c.kbd}>Space</kbd>
              {" to activate. Focus loops from last to first and first to last."}
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Automatic Activation Mode"
        description="Set activationMode='automatic' so arrow keys activate steps immediately as focus moves, matching TabPanel's automatic mode."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-3">
            <Stepper
              steps={basicSteps}
              value={autoStep}
              onValueChange={(id) => setAutoStep(id as number)}
              activationMode="automatic"
              loop
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              Arrow keys move focus and activate the step in one action
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Completed & Error Icons"
        description="Override the default CheckIcon and ErrorIcon globally via completedIcon and errorIcon props."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={[
              { id: 1, label: "Upload" },
              { id: 2, label: "Validate" },
              { id: 3, label: "Publish" },
            ]}
            value={customIconStep}
            onValueChange={(id) => setCustomIconStep(id as number)}
            completedIcon={<StarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            errorIcon={<WarningIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            getStepStatus={errorGetStatus}
            isStepClickable={() => true}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Per-Step Icon Overrides"
        description="Each step can override the global completedIcon and errorIcon via step.completedIcon and step.errorIcon."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={perStepIconSteps}
            value={perStepIconStep}
            onValueChange={(id) => setPerStepIconStep(id as number)}
            getStepStatus={errorGetStatus}
            isStepClickable={() => true}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Styling"
        description="Full visual customization via the classes prop. Each slot merges with the library default, and a plain utility in a slot overrides the default state variants for that property, so restate the data-[state] variants you want to keep."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={[
              { id: 1, label: "Design" },
              { id: 2, label: "Develop" },
              { id: 3, label: "Deploy" },
            ]}
            value={customStep}
            onValueChange={(id) => setCustomStep(id as number)}
            isStepClickable={() => true}
            classes={{
              trigger: "flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-cl-lg border-2 border-transparent transition-all hover:border-cl-border-input-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent",
              // Each data-[state] token replaces the default one for that state;
              // a plain bg- or text- utility here would override every state at once.
              itemIndicator: "shrink-0 rounded-cl-lg flex items-center justify-center data-[state=active]:bg-cl-accent data-[state=active]:text-cl-on-accent data-[state=active]:ring-2 data-[state=active]:ring-cl-accent/30 data-[state=completed]:bg-cl-accent data-[state=completed]:text-cl-on-accent data-[state=inactive]:bg-cl-bg-hover data-[state=inactive]:text-cl-text-secondary",
              itemIcon: "w-5 h-5",
              itemText: "text-xs sm:text-sm font-semibold data-[state=active]:text-cl-accent data-[state=completed]:text-cl-text data-[state=inactive]:text-cl-text-tertiary",
            }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Full Width"
        description="Set fullWidth to make the stepper expand to fill its container."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            value={fullWidthStep}
            onValueChange={(id) => setFullWidthStep(id as number)}
            isStepClickable={() => true}
            fullWidth
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Custom ID"
        description="Use the id prop for deterministic IDs useful for SSR and testing. Auto-generated via useId() if not provided."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-2">
            <Stepper
              id="checkout-stepper"
              steps={basicSteps}
              value={customIdStep}
              onValueChange={(id) => setCustomIdStep(id as number)}
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              Root element has{" "}
              <code
                className="px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary"
              >
                id=&quot;checkout-stepper&quot;
              </code>
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Ref Forwarding"
        description="Use ref to access the root DOM element for programmatic scroll, measurement, or focus management."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-4">
            <Stepper
              ref={stepperRef}
              steps={basicSteps}
              value={refStep}
              onValueChange={(id) => setRefStep(id as number)}
              isStepClickable={() => true}
            />
            <Button
              size="sm"
              onClick={() =>
                stepperRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
            >
              Scroll to Stepper
            </Button>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Aria Label"
        description="Use aria-label to provide a meaningful accessible name for the navigation landmark."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-2">
            <Stepper
              steps={basicSteps}
              value={ariaLabelStep}
              onValueChange={(id) => setAriaLabelStep(id as number)}
              isStepClickable={() => true}
              aria-label="Checkout Progress"
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              The navigation landmark has{" "}
              <code
                className="px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary"
              >
                aria-label=&quot;Checkout Progress&quot;
              </code>
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="With Tooltips (Simple)"
        description="Enable showTooltips and add a tooltip string to each step for tooltips that open on hover, keyboard focus or tap."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-3">
            <Stepper
              steps={tooltipSteps}
              value={tooltipStep}
              onValueChange={(id) => setTooltipStep(id as number)}
              showTooltips
              tooltipDefaults={{ side: "top", delayDuration: 100 }}
              isStepClickable={() => true}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              Hover over or focus a step (tap it on touch) to see the tooltip
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="With Tooltips (Custom Config)"
        description="Each step can have a StepTooltipConfig object for per-step tooltip customization including position, JSX content, max width, and shadow."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full space-y-3">
            <Stepper
              steps={tooltipConfigSteps}
              value={tooltipConfigStep}
              onValueChange={(id) => setTooltipConfigStep(id as number)}
              showTooltips
              isStepClickable={() => true}
              classes={{
                itemIndicator: "shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 border-transparent transition-colors data-[status=active]:bg-cl-accent data-[status=active]:text-cl-on-accent data-[status=active]:border-cl-border-input-focus data-[status=completed]:bg-cl-accent data-[status=completed]:text-cl-on-accent data-[status=completed]:border-cl-accent data-[status=pending]:bg-cl-bg-hover data-[status=pending]:text-cl-text-secondary data-[status=pending]:border-cl-border-strong",
                itemIcon: "w-5 h-5",
              }}
            />
            <p
              className="text-sm text-cl-text-secondary"
            >
              Uses{" "}
              <code
                className="px-1 rounded text-xs font-mono bg-cl-bg-elevated text-cl-text-secondary"
              >
                data-[status]
              </code>{" "}
              selectors for per-status styling
            </p>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Step Rendering"
        description="Use renderStep for fully custom step rendering. You receive the render props and the default element."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Stepper
            steps={basicSteps}
            value={renderStepStep}
            onValueChange={(id) => setRenderStepStep(id as number)}
            isStepClickable={() => true}
            renderStep={(props, defaultElement) => {
              if (props.status === "active") {
                return (
                  <li
                    key={props.step.id}
                    // From sm up the negative margin is the default step's
                    // overhang, so this step takes no more room than the one
                    // it replaces. Below sm that overhang would run the narrow
                    // phone connectors (px-0.5 ps-1) into the bordered box, so
                    // it shrinks to the 2 px the end-side connector's ps-1 can
                    // spare, and the box's padding and gap are trimmed to pay
                    // back the rest. Both lines then stop 2 px short of the box.
                    // The box keeps an even 4 px inset on all four sides below
                    // sm (p-1): with the circle at 28 px the four-step row still
                    // fits a 390 px phone, with each line at its 6 px minimum.
                    className="shrink-0 -me-0.5 sm:-mx-1.5"
                    data-status={props.status}
                    aria-current="step"
                  >
                    <div
                      className="flex items-center gap-0.5 sm:gap-2 p-1 sm:px-3 sm:py-2 rounded-cl-lg bg-cl-accent-surface border border-cl-border-input-focus"
                    >
                      <div
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold bg-cl-accent text-cl-on-accent"
                      >
                        {props.index + 1}
                      </div>
                      <span
                        className="text-sm font-semibold max-sm:text-xs text-cl-accent"
                      >
                        {typeof props.step.label === "string"
                          ? props.step.label
                          : `Step ${props.index + 1}`}
                      </span>
                    </div>
                  </li>
                );
              }
              return defaultElement;
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="Each label stays on one line, and the steps scroll sideways inside their row (the list's overflow-x-auto); the page itself does not. A faded edge shows there is more, and while the row overflows it takes keyboard focus, so the arrow keys scroll it."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-lg">
            <Stepper
              steps={[
                { id: "details", label: "Your contact details", description: "Name, email and phone number" },
                { id: "address", label: "Delivery address and time slot", description: "Where and when it should arrive" },
                { id: "payment", label: "Payment and billing address", description: "Card, invoice or bank transfer" },
                { id: "review", label: "Review everything and place the order", description: "Nothing is charged until this step" },
              ]}
              value={longLabelStep}
              onValueChange={(id) => setLongLabelStep(id as string)}
              showDescriptions
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── A wizard with fields ───────────────────────────────────────── */}
      <Section
        title="A wizard with fields"
        description="A Stepper driving three steps that hold real fields. Next stays disabled until the step is valid, and Back returns with what was entered, because the values live above the steps."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div data-demo-recipe="wizard" className="w-full space-y-6">
            <Stepper
              steps={[
                { id: "details", label: "Details" },
                { id: "plan", label: "Plan" },
                { id: "review", label: "Review" },
              ]}
              value={WIZARD_IDS[wizardStep]}
              // Once finished, every step shows as done, Review included.
              getStepStatus={wizardDone ? () => "completed" : undefined}
              // Completed steps are buttons by default; clicking one goes back
              // to it, as Back does.
              onValueChange={(id) => {
                setWizardDone(false);
                setWizardStep(WIZARD_IDS.indexOf(id as (typeof WIZARD_IDS)[number]));
              }}
            />
            <div className="w-full sm:max-w-sm space-y-4">
              {/* Back and Next move focus here, to the new step's field: the
                  button pressed is often disabled by the move (Next on an
                  unpicked plan, Back on the first step), and a disabled
                  button drops focus to the page. */}
              <div ref={wizardFieldsRef}>
              {wizardStep === 0 && (
                <Input label="Full name" value={wizardName} onValueChange={setWizardName} description="At least two characters." />
              )}
              {wizardStep === 1 && (
                <Dropdown
                  label="Plan"
                  options={[
                    { value: "starter", label: "Starter" },
                    { value: "team", label: "Team" },
                    { value: "business", label: "Business" },
                  ]}
                  value={wizardPlan}
                  onValueChange={(plan) => setWizardPlan(plan)}
                />
              )}
              {wizardStep === 2 && (
                <p data-demo-wizard-review="" tabIndex={-1} aria-live="polite" className="text-sm text-cl-text focus:outline-none">
                  {wizardDone ? `Done: ${wizardName} on the ${wizardPlan} plan.` : `${wizardName}, ${wizardPlan} plan. Finish to confirm.`}
                </p>
              )}
              </div>
              <div className="flex gap-2">
                <Button
                  className="border border-cl-border bg-cl-bg-elevated text-cl-text"
                  disabled={wizardStep === 0}
                  onClick={() => {
                    setWizardDone(false);
                    setWizardStep((step) => step - 1);
                    requestAnimationFrame(() =>
                      wizardFieldsRef.current?.querySelector<HTMLElement>("input, button, [tabindex]")?.focus(),
                    );
                  }}
                >
                  Back
                </Button>
                {wizardStep < 2 ? (
                  <Button
                    className="bg-cl-text text-cl-bg hover:opacity-90"
                    disabled={wizardStep === 0 ? wizardName.trim().length < 2 : wizardPlan === null}
                    onClick={() => {
                      setWizardStep((step) => step + 1);
                      requestAnimationFrame(() =>
                        wizardFieldsRef.current?.querySelector<HTMLElement>("input, button, [tabindex]")?.focus(),
                      );
                    }}
                  >
                    Next
                  </Button>
                ) : wizardDone ? (
                  <Button
                    className="bg-cl-text text-cl-bg hover:opacity-90"
                    onClick={() => {
                      setWizardDone(false);
                      setWizardName("");
                      setWizardPlan(null);
                      setWizardStep(0);
                      requestAnimationFrame(() =>
                        wizardFieldsRef.current?.querySelector<HTMLElement>("input, button, [tabindex]")?.focus(),
                      );
                    }}
                  >
                    Start over
                  </Button>
                ) : (
                  <Button className="bg-cl-text text-cl-bg hover:opacity-90" onClick={() => setWizardDone(true)}>
                    Finish
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Stepper/phone"
          // One stepper, not a screen: 640 px left most of the frame empty.
          height={PHONE_FRAME_HEIGHT}
          lookFor="The four steps scroll sideways inside their row; the page itself does not."
        />
      </Section>

      <ComponentDocs name="Stepper" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` with `onValueChange` for controlled flow; step ids must match with strict equality. Align optional steps with your backend workflow state."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Skipping steps may invalidate validation—coordinate with `beforeStepChange`.",
          "Async step content should not steal focus unexpectedly.",
          "Mobile horizontal scroll vs vertical layouts—test both.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Give each step a stable string or number id.",
          "Expose current step to assistive tech via labels and announcements.",
          "Disable steps that are not yet available.",
        ]}
        donts={[
          "Do not change step ids after mount.",
          "Do not use the stepper as the only progress indicator for long-running jobs.",
          "Do not hide errors that block progression without messaging.",
        ]}
      />

      <CopyPasteBlock name="Stepper" />
    </div>
  );
};

export default StepperDemo;
