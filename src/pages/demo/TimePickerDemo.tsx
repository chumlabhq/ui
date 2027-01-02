import {
  useState } from "react";
import { TimePicker } from "../../components/TimePicker/index.js";
import type { TimePickerClasses } from "../../components/TimePicker/index.js";
import { Button } from "../../components/Button/index.js";
import { useTheme } from "./ThemeContext.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DemoLabel,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { FormDemo } from "./components/FormDemo.js";
import { PhoneFrame } from "./components/PhoneFrame.js";

const getClasses = () => ({
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary:
    "px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 cursor-pointer",
  text: "text-cl-text-secondary",
  card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  timepicker: {
    root: `inline-flex flex-col gap-1 text-cl-text`,
    label: `block text-sm font-medium mb-1 text-cl-text-secondary data-[disabled]:opacity-50`,
    control: "relative",
    trigger: `flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent data-[error]:focus-within:ring-cl-error data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[disabled]:cursor-not-allowed`,
    input: `flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text`,
    icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary`,
    clearTrigger: `shrink-0 w-6 h-6 p-1 -m-1 rounded-cl-sm cursor-pointer text-cl-text-tertiary hover:text-cl-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-cl-accent`,
    content: `border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border`,
    list: "max-h-60 overflow-y-auto",
    item: `flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover`,
    itemIndicator: `w-4 h-4 shrink-0 text-cl-accent`,
    empty: `px-3 py-4 text-sm text-center text-cl-text-tertiary`,
    message: `text-sm mt-1 text-cl-error data-[valid]:text-cl-success`,
    clockContent: `p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border`,
    clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
    clockHours: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover`,
    clockMinutes: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover`,
    clockSeparator: `text-xl sm:text-2xl font-semibold text-cl-text-tertiary`,
    clockFace: `relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-bg-hover`,
    clockHand: "absolute inset-0",
    clockHandLine: "stroke-cl-accent",
    clockHandDot: `w-7 h-7 rounded-full bg-cl-accent`,
    clockNumber: "absolute text-sm font-medium cursor-pointer select-none transition-colors text-cl-text-secondary hover:text-cl-text text-xs text-cl-text-tertiary data-[disabled]:cursor-not-allowed data-[selected]:text-cl-on-accent",
    clockCenter: "fill-cl-accent",
    footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
    cancelTrigger: `px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-hover`,
    confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 disabled:opacity-50 disabled:cursor-not-allowed",
    row: "flex flex-col gap-1 ms-3",
    periodTrigger: `px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-hover data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:hover:bg-cl-accent-bg-hover`,
  } satisfies TimePickerClasses,
});

const elevatedTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  label: "block text-sm font-medium mb-1 text-cl-text-secondary",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-border-input rounded-cl-md bg-cl-bg-elevated hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-accent focus-within:border-transparent cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-elevated border-cl-border",
  list: "max-h-60 overflow-y-auto",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  empty: "px-3 py-4 text-sm text-cl-text-tertiary text-center",
};

// The tint sits on the list over an opaque panel: on the panel itself it let
// the page show through. Text stays text-cl-text, which holds 4.5:1 on the
// tint in both themes; the accent colour carries the border, icon and check.
const warmTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text focus-within:ring-2 focus-within:ring-cl-warning cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-secondary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-warning",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-warning",
  list: "max-h-60 overflow-y-auto bg-cl-warning/15",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-warning",
  empty: "px-3 py-4 text-sm text-cl-text-secondary text-center bg-cl-warning/15",
};

const coolTheme: TimePickerClasses = {
  root: "inline-flex flex-col gap-1 text-cl-text",
  control: "relative",
  trigger: "flex items-center gap-2 w-56 max-w-full px-3 py-2 border border-cl-border-input-focus rounded-cl-md bg-cl-accent/10 text-cl-text focus-within:ring-2 focus-within:ring-cl-accent cursor-text",
  input: "flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-secondary text-cl-text",
  icon: "w-4 h-4 shrink-0 transition-transform duration-200 text-cl-accent",
  content: "border rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border-cl-border-input-focus",
  list: "max-h-60 overflow-y-auto bg-cl-accent/10",
  item: "flex items-center justify-between px-3 py-2 cursor-pointer text-sm text-cl-text hover:bg-cl-accent/20 data-[highlighted]:bg-cl-accent/20 transition-colors",
  itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
  empty: "px-3 py-4 text-sm text-cl-text-secondary text-center bg-cl-accent/10",
};

const getMinimalTheme = (): TimePickerClasses => ({
  root: `inline-flex flex-col gap-1 text-cl-text`,
  control: "relative",
  trigger: `flex items-center gap-2 w-56 max-w-full px-3 py-2 border-b bg-transparent cursor-text border border-cl-border-input text-cl-text hover:border-cl-border-input-hover focus-within:border-cl-text`,
  input: `flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text`,
  icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-text-tertiary`,
  content: `rounded shadow-sm overflow-hidden border bg-cl-bg-panel border-cl-border`,
  list: "max-h-60 overflow-y-auto",
  item: `flex items-center justify-between px-3 py-2 cursor-pointer text-sm transition-colors text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover`,
  itemIndicator: `w-4 h-4 shrink-0 text-cl-text-secondary`,
  empty: `px-3 py-4 text-sm text-center text-cl-text-tertiary`,
});

const getEmeraldClockTheme = (): TimePickerClasses => ({
  root: `inline-flex flex-col gap-1 text-cl-text`,
  control: "relative",
  trigger: `flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-success focus-within:border-transparent`,
  input: `flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text`,
  icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-success`,
  clockContent: `p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border`,
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text`,
  clockMinutes: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text`,
  clockSeparator: `text-xl sm:text-2xl font-semibold text-cl-text-tertiary`,
  clockFace: `relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-success-bg`,
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-success",
  clockHandDot: `w-7 h-7 rounded-full bg-cl-success`,
  // There is no on-success token: the panel colour is the one that reads on the
  // fill, white on the light theme's deep green, near-black on the dark theme's bright one.
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-bg-panel",
  clockCenter: "fill-cl-success",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: `px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated`,
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-success text-cl-bg-panel hover:bg-cl-success/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: `px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-success-bg data-[active]:text-cl-text`,
});

// Each theme takes one hue for the face, hand, selected number and OK, and keeps
// the field's border neutral: a red border would read as an error state.
const getRoseClockTheme = (): TimePickerClasses => ({
  root: `inline-flex flex-col gap-1 text-cl-text`,
  control: "relative",
  trigger: `flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-error focus-within:border-transparent`,
  input: `flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text`,
  icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-error`,
  clockContent: `p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border`,
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text`,
  clockMinutes: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text`,
  clockSeparator: `text-xl sm:text-2xl font-semibold text-cl-text-tertiary`,
  clockFace: `relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-error-bg`,
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-error",
  clockHandDot: `w-7 h-7 rounded-full bg-cl-error`,
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-on-error",
  clockCenter: "fill-cl-error",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: `px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated`,
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-error text-cl-on-error hover:bg-cl-error/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: `px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-error-bg data-[active]:text-cl-text`,
});

const getAmberClockTheme = (): TimePickerClasses => ({
  root: `inline-flex flex-col gap-1 text-cl-text`,
  control: "relative",
  trigger: `flex items-center gap-2 w-56 max-w-full px-3 py-2 rounded-cl-md transition-colors cursor-text border border-cl-border-input bg-cl-bg-panel hover:border-cl-border-input-hover focus-within:ring-2 focus-within:ring-cl-warning focus-within:border-transparent`,
  input: `flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-cl-text-tertiary text-cl-text`,
  icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-warning`,
  clockContent: `p-3 sm:p-4 rounded-cl-lg shadow-lg bg-cl-bg-panel border border-cl-border`,
  clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
  clockHours: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text`,
  clockMinutes: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text`,
  clockSeparator: `text-xl sm:text-2xl font-semibold text-cl-text-tertiary`,
  clockFace: `relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-warning/15`,
  clockHand: "absolute inset-0",
  clockHandLine: "stroke-cl-warning",
  clockHandDot: `w-7 h-7 rounded-full bg-cl-warning`,
  clockNumber: "absolute font-medium cursor-pointer select-none transition-colors hover:text-cl-text text-xs text-cl-text-secondary data-[selected]:text-cl-on-warning",
  clockCenter: "fill-cl-warning",
  footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
  cancelTrigger: `px-3 py-2 text-sm font-medium rounded-cl-md transition-colors text-cl-text-secondary hover:bg-cl-bg-elevated`,
  confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md transition-colors bg-cl-warning text-cl-on-warning hover:bg-cl-warning/90",
  row: "flex flex-col gap-1 ms-3",
  periodTrigger: `px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-elevated data-[active]:bg-cl-warning/20 data-[active]:text-cl-text`,
});

const ClockEndIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true" width={16} height={16}>
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
  </svg>
);

const StarCheckIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true" width={16} height={16}>
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const TimePickerDemo = () => {
  const [typedPickup, setTypedPickup] = useState<string | null>("10:00");
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();

  const [basic24, setBasic24] = useState<string | null>(null);
  const [twelve, setTwelve] = useState<string | null>(null);
  const [step5, setStep5] = useState<string | null>(null);
  const [step15, setStep15] = useState<string | null>(null);
  const [step30, setStep30] = useState<string | null>(null);
  const [step1, setStep1] = useState<string | null>(null);
  const [minMax, setMinMax] = useState<string | null>(null);
  const [clock24, setClock24] = useState<string | null>(null);
  const [clock12, setClock12] = useState<string | null>(null);
  const [labeled, setLabeled] = useState<string | null>(null);
  const [errored, setErrored] = useState<string | null>(null);
  const [disabledVal] = useState<string | null>("09:30");
  const [fullWidthVal, setFullWidthVal] = useState<string | null>(null);
  const [controlled, setControlled] = useState<string | null>(null);
  const [successTime, setSuccessTime] = useState<string | null>("14:00");
  const [controlledOpen, setControlledOpen] = useState(false);
  const [scrollLockDefault, setScrollLockDefault] = useState<string | null>(null);
  const [scrollLockEnabled, setScrollLockEnabled] = useState<string | null>(null);
  const [reduceMotionVal, setReduceMotionVal] = useState<string | null>(null);
  const [customRender, setCustomRender] = useState<string | null>(null);
  const [classesVal, setClassesVal] = useState<string | null>(null);
  const [smartParse, setSmartParse] = useState<string | null>(null);
  const [dropdownTopVal, setDropdownTopVal] = useState<string | null>(null);
  const [keepMountedVal, setKeepMountedVal] = useState<string | null>(null);
  const [zIndexVal, setZIndexVal] = useState<string | null>(null);
  const [formTime, setFormTime] = useState<string | null>("14:30");
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [clearableClearCount, setClearableClearCount] = useState(0);
  const [eventsTime, setEventsTime] = useState<string | null>(null);

  const [elevatedThemeVal, setElevatedThemeVal] = useState<string | null>(null);
  const [warmThemeVal, setWarmThemeVal] = useState<string | null>(null);
  const [coolThemeVal, setCoolThemeVal] = useState<string | null>(null);
  const [minimalThemeVal, setMinimalThemeVal] = useState<string | null>(null);

  const [customEndIconVal, setCustomEndIconVal] = useState<string | null>(null);
  const [noEndIconVal, setNoEndIconVal] = useState<string | null>(null);
  const [customCheckVal, setCustomCheckVal] = useState<string | null>(null);
  const [noCheckVal, setNoCheckVal] = useState<string | null>(null);

  const [gapLargeVal, setGapLargeVal] = useState<string | null>(null);

  const [forceBotVal, setForceBotVal] = useState<string | null>(null);
  const [forceTopVal, setForceTopVal] = useState<string | null>(null);
  const [forceLockVal, setForceLockVal] = useState<string | null>(null);

  const [blurFocusVal, setBlurFocusVal] = useState<string | null>(null);
  const [focusMessage, setFocusMessage] = useState("");

  const [styleVal, setStyleVal] = useState<string | null>(null);

  const [clearableVal, setClearableVal] = useState<string | null>("14:30");

  const [clockStep5, setClockStep5] = useState<string | null>(null);
  const [clockStep1, setClockStep1] = useState<string | null>(null);
  const [clockMinMax, setClockMinMax] = useState<string | null>(null);
  const [clockError, setClockError] = useState<string | null>(null);
  const [clockDisabled] = useState<string | null>("10:30");
  const [clockFullWidth, setClockFullWidth] = useState<string | null>(null);
  const [clockLabeled, setClockLabeled] = useState<string | null>(null);
  const [clockEmerald, setClockEmerald] = useState<string | null>(null);
  const [clockRose, setClockRose] = useState<string | null>(null);
  const [clockAmber, setClockAmber] = useState<string | null>(null);
  const [clockUnstyled, setClockUnstyled] = useState<string | null>(null);
  const [clockI18n, setClockI18n] = useState<string | null>(null);

  const log = (msg: string) => setEventLog((prev) => [msg, ...prev.slice(0, 4)]);

  return (
    <div className="space-y-10">
      <DocsHero
        title="TimePicker"
        description="A time input with dropdown or clock variant, smart time parsing, 12/24-hour formats, min/max constraints, clearable, keyboard navigation, and full accessibility."
      />

      <SetupNote />

      <ComponentAnatomy name="TimePicker" />

      <Section
        title="Basic Usage"
        description="Default dropdown variant with 24-hour format and 15-minute steps."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Start time"
              value={basic24}
              onValueChange={(v) => setBasic24(v)}
            />
            <span className={`text-sm ${c.text}`}>{`Selected: ${basic24 ?? "none"}`}</span>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="12-Hour Format"
        description="AM/PM time format with smart period detection."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Pickup time"
              value={twelve}
              onValueChange={(v) => setTwelve(v)}
              format="12h"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${twelve ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 3. Minute Steps ─────────────────────────────────────────────── */}
      <Section
        title="Minute Steps"
        description="Control the granularity of time options with minuteStep."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>Every minute</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={step1}
                onValueChange={(v) => setStep1(v)}
                minuteStep={1}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${step1 ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Every 5 minutes</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={step5}
                onValueChange={(v) => setStep5(v)}
                minuteStep={5}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${step5 ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Every 15 minutes</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={step15}
                onValueChange={(v) => setStep15(v)}
                minuteStep={15}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${step15 ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Every 30 minutes</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={step30}
                onValueChange={(v) => setStep30(v)}
                minuteStep={30}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${step30 ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 4. Min/Max Time ─────────────────────────────────────────────── */}
      <Section
        title="Min / Max Time"
        description="minTime and maxTime bound the times on offer (09:00 to 17:00): the list holds only the times inside them. A time typed outside them is not committed: the field keeps the text, shows its error state with aria-invalid and a message naming the range, and onValueChange is not called."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Appointment time"
              value={minMax}
              onValueChange={(v) => setMinMax(v)}
              minTime="09:00"
              maxTime="17:00"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${minMax ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 5. Clearable ────────────────────────────────────────────────── */}
      <Section
        title="Clearable"
        description="A clear button shows when a value is selected; clearable defaults to true, as on DatePicker. Pass clearable={false} to hide it, and use onClear for custom clear logic."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Alarm time"
              value={clearableVal}
              onValueChange={(v) => setClearableVal(v)}
              clearable
              onClear={() => setClearableClearCount((n) => n + 1)}
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clearableVal ?? "none"}`}
            </span>
          </div>
          <div
            className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            {`onClear: ${clearableClearCount ? `fired ${clearableClearCount}×` : "not fired yet"}`}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 6. Label, Required & Error ──────────────────────────────────── */}
      <Section
        title="Label, Required & Error States"
        description="Built-in label, required indicator, and error messaging."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>With label + required</DemoLabel>
              <TimePicker
                value={labeled}
                onValueChange={(v) => setLabeled(v)}
                label="Meeting Time"
                required
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${labeled ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Error state</DemoLabel>
              <TimePicker
                value={errored}
                onValueChange={(v) => setErrored(v)}
                label="Deadline"
                error
                errorMessage="Please select a valid time."
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${errored ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section title="With Description" description="Add helper text below the label." isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark}>
          <TimePicker
            label="Meeting Time"
            description="Select a time during business hours"
            placeholder="Pick a time"
            minTime="09:00"
            maxTime="17:00"
            classes={c.timepicker}
          />
        </DemoWrapper>
      </Section>

      <Section title="Success State" description="Display a success message when a valid time is selected." isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark}>
          <TimePicker
            label="Appointment Time"
            value={successTime}
            onValueChange={(t) => setSuccessTime(t)}
            success={!!successTime}
            successMessage="Time slot is available"
            classes={c.timepicker}
          />
        </DemoWrapper>
      </Section>

      <Section title="Loading State" description="Show a loading state while checking availability." isDarkMode={dark}>
        <DemoWrapper isDarkMode={dark}>
          <TimePicker label="Appointment time" loading placeholder="Pick a time" classes={c.timepicker} />
        </DemoWrapper>
      </Section>

      {/* ─── 7. Disabled ─────────────────────────────────────────────────── */}
      <Section
        title="Disabled"
        description="Prevents interaction and visually dims the component."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Check-in time"
              value={disabledVal}
              onValueChange={() => {}}
              disabled
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Value: ${disabledVal ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 8. Full Width ───────────────────────────────────────────────── */}
      <Section
        title="Full Width"
        description="Expands the picker to fill its container. The fullWidth prop applies to both root and trigger."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <TimePicker
            label="Departure time"
            value={fullWidthVal}
            onValueChange={(v) => setFullWidthVal(v)}
            fullWidth
            classes={c.timepicker}
          />
          <span className={`text-xs mt-2 block ${c.text}`}>{`Selected: ${fullWidthVal ?? "none"}`}</span>
        </DemoWrapper>
      </Section>

      {/* ─── 9. Uncontrolled (defaultValue) ──────────────────────────────── */}
      <Section
        title="Uncontrolled (defaultValue)"
        description="Use defaultValue for simple forms that do not need external state. The component manages its own value internally."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">defaultValue=&quot;09:30&quot;</code></DemoLabel>
              <TimePicker
                label="Wake-up time"
                defaultValue="09:30"
                classes={c.timepicker}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>No default (empty)</DemoLabel>
              <TimePicker
                label="Wake-up time"
                classes={c.timepicker}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 10. Controlled Open ─────────────────────────────────────────── */}
      <Section
        title="Controlled Open"
        description="Externally control the dropdown open state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <Button
              className={`${c.btnPrimary} mb-1`}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setControlledOpen((o) => !o)}
            >
              {controlledOpen ? "Close dropdown" : "Open dropdown"}
            </Button>
            <TimePicker
              label="Call time"
              value={controlled}
              onValueChange={(v) => setControlled(v)}
              open={controlledOpen}
              onOpenChange={setControlledOpen}
              classes={c.timepicker}
            />
            <span className={`text-sm mb-2 ${c.text}`}>
              {`Open: ${String(controlledOpen)} | Selected: ${controlled ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom End Icon & No End Icon ──────────────────────────── */}
      <Section
        title="Custom End Icon & No End Icon"
        description="Replace the default chevron icon or hide it entirely."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-8">
            <div>
              <DemoLabel isDarkMode={dark}>Custom icon (clock)</DemoLabel>
              <TimePicker
                label="Arrival time"
                value={customEndIconVal}
                onValueChange={(v) => setCustomEndIconVal(v)}
                endIcon={<ClockEndIcon className={`w-4 h-4 text-cl-accent`} />}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${customEndIconVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>No end icon</DemoLabel>
              <TimePicker
                label="Arrival time"
                value={noEndIconVal}
                onValueChange={(v) => setNoEndIconVal(v)}
                showEndIcon={false}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${noEndIconVal ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 13. Custom Check Icon & No Check Icon ──────────────────────── */}
      <Section
        title="Custom Check Icon & No Check Icon"
        description="Replace the default checkmark on selected options, or hide it entirely."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-8">
            <div>
              <DemoLabel isDarkMode={dark}>Star icon</DemoLabel>
              <TimePicker
                label="Lunch time"
                value={customCheckVal}
                onValueChange={(v) => setCustomCheckVal(v)}
                selectedIcon={<StarCheckIcon className={`w-4 h-4 shrink-0 text-cl-warning`} />}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${customCheckVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>No check icon</DemoLabel>
              <TimePicker
                label="Lunch time"
                value={noCheckVal}
                onValueChange={(v) => setNoCheckVal(v)}
                showSelectedIcon={false}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${noCheckVal ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 14. Dropdown Theme Examples ──────────────────────────────────── */}
      <Section
        title="Dropdown Theme Examples"
        description="Complete theme overrides for different visual styles."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel id="time-picker-theme-elevated" isDarkMode={dark}>Elevated</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-theme-elevated"
                value={elevatedThemeVal}
                onValueChange={(v) => setElevatedThemeVal(v)}
                placeholder="Select time..."
                classes={elevatedTheme}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${elevatedThemeVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel id="time-picker-theme-warm" isDarkMode={dark}>Warm</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-theme-warm"
                value={warmThemeVal}
                onValueChange={(v) => setWarmThemeVal(v)}
                placeholder="Select time..."
                classes={warmTheme}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${warmThemeVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel id="time-picker-theme-cool" isDarkMode={dark}>Cool</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-theme-cool"
                value={coolThemeVal}
                onValueChange={(v) => setCoolThemeVal(v)}
                placeholder="Select time..."
                classes={coolTheme}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${coolThemeVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel id="time-picker-theme-minimal" isDarkMode={dark}>Minimal</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-theme-minimal"
                value={minimalThemeVal}
                onValueChange={(v) => setMinimalThemeVal(v)}
                placeholder="Select time..."
                showSelectedIcon={false}
                classes={getMinimalTheme()}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${minimalThemeVal ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/* CLOCK VARIANT                                                     */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}

      {/* ─── 15. Clock 24h ──────────────────────────────────────────────── */}
      <Section
        title="Clock Variant (24h)"
        description="Analog clock face for visual time selection with 24-hour format and inner/outer rings."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Start time"
              value={clock24}
              onValueChange={(v) => setClock24(v)}
              mode="clock"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clock24 ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 16. Clock 12h ──────────────────────────────────────────────── */}
      <Section
        title="Clock Variant (12h)"
        description="Analog clock face with AM/PM toggle."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Pickup time"
              value={clock12}
              onValueChange={(v) => setClock12(v)}
              mode="clock"
              format="12h"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clock12 ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 17. Clock Minute Steps ──────────────────────────────────────── */}
      <Section
        title="Clock Minute Steps"
        description="Different minuteStep values change the snapping behavior and visible labels on the clock face."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>Every minute</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={clockStep1}
                onValueChange={(v) => setClockStep1(v)}
                mode="clock"
                minuteStep={1}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockStep1 ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Every 5 minutes</DemoLabel>
              <TimePicker
                label="Reminder time"
                value={clockStep5}
                onValueChange={(v) => setClockStep5(v)}
                mode="clock"
                minuteStep={5}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockStep5 ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 18. Clock Min/Max ───────────────────────────────────────────── */}
      <Section
        title="Clock Min / Max Time"
        description="The bounds apply to the clock variant too: numbers outside them are dimmed, and OK is disabled while the selection falls outside the range. A time typed into the field outside them is not committed: the field shows its error state with aria-invalid."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Appointment time"
              value={clockMinMax}
              onValueChange={(v) => setClockMinMax(v)}
              mode="clock"
              minTime="09:00"
              maxTime="17:00"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clockMinMax ?? "none"} (09:00 to 17:00)`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 19. Clock Label, Required & Error ───────────────────────────── */}
      <Section
        title="Clock Label, Required & Error"
        description="Label, required indicator, and error states on the clock variant."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>Label + required</DemoLabel>
              <TimePicker
                value={clockLabeled}
                onValueChange={(v) => setClockLabeled(v)}
                mode="clock"
                label="Alarm Time"
                required
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockLabeled ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Error state</DemoLabel>
              <TimePicker
                value={clockError}
                onValueChange={(v) => setClockError(v)}
                mode="clock"
                label="Check-in"
                error
                errorMessage="Time is outside business hours."
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockError ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 20. Clock Disabled ──────────────────────────────────────────── */}
      <Section
        title="Clock Disabled"
        description="Disabled state on the clock variant prevents all interaction."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Check-in time"
              value={clockDisabled}
              onValueChange={() => {}}
              mode="clock"
              disabled
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>{`Value: ${clockDisabled ?? "none"}`}</span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 21. Clock Full Width ────────────────────────────────────────── */}
      <Section
        title="Clock Full Width"
        description="Full width with clock variant."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <TimePicker
            label="Departure time"
            value={clockFullWidth}
            onValueChange={(v) => setClockFullWidth(v)}
            mode="clock"
            fullWidth
            classes={c.timepicker}
          />
          <span className={`text-xs mt-2 block ${c.text}`}>{`Selected: ${clockFullWidth ?? "none"}`}</span>
        </DemoWrapper>
      </Section>

      {/* ─── 22. Clock Color Themes ──────────────────────────────────────── */}
      <Section
        title="Clock Color Themes"
        description="Full clock face customization with different color schemes via the classes prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap gap-6">
            <div>
              <DemoLabel id="time-picker-clock-emerald" isDarkMode={dark}>Emerald</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-clock-emerald"
                value={clockEmerald}
                onValueChange={(v) => setClockEmerald(v)}
                mode="clock"
                format="12h"
                classes={getEmeraldClockTheme()}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockEmerald ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel id="time-picker-clock-rose" isDarkMode={dark}>Rose</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-clock-rose"
                value={clockRose}
                onValueChange={(v) => setClockRose(v)}
                mode="clock"
                format="12h"
                classes={getRoseClockTheme()}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockRose ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel id="time-picker-clock-amber" isDarkMode={dark}>Amber</DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-clock-amber"
                value={clockAmber}
                onValueChange={(v) => setClockAmber(v)}
                mode="clock"
                format="12h"
                classes={getAmberClockTheme()}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${clockAmber ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 23. Clock Unstyled ──────────────────────────────────────────── */}
      <Section
        title="Clock Unstyled"
        description="Strip all default layout helpers and apply your own styling to the clock variant."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              aria-label="Time"
              value={clockUnstyled}
              onValueChange={(v) => setClockUnstyled(v)}
              mode="clock"
              unstyled
              classes={{
                root: "inline-flex flex-col gap-1",
                trigger: `flex items-center gap-2 px-3 py-2 border-2 border-dashed rounded-cl-lg border-cl-border-input-focus bg-cl-accent-surface text-cl-text`,
                input: "bg-transparent outline-none text-sm flex-1 placeholder:text-cl-text-tertiary",
                icon: `w-4 h-4 text-cl-accent`,
                clockContent: `p-3 sm:p-4 border-2 border-dashed rounded-cl-lg border-cl-border-input-focus bg-cl-bg-panel`,
                clockDisplay: "flex items-center justify-center gap-1 mb-2 sm:mb-4",
                clockHours: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer text-cl-text-secondary`,
                clockMinutes: `px-3 py-2 text-xl sm:text-2xl font-semibold rounded-cl-md cursor-pointer text-cl-text-secondary`,
                clockSeparator: `text-xl sm:text-2xl font-semibold text-cl-text-tertiary`,
                clockFace: `relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-full bg-cl-accent-surface`,
                clockHand: "absolute inset-0",
                clockHandLine: "stroke-cl-accent",
                clockHandDot: "w-7 h-7 rounded-full bg-cl-accent",
                clockNumber: "absolute text-sm font-medium cursor-pointer select-none text-cl-text-secondary text-xs text-cl-text-tertiary data-[selected]:text-cl-on-accent",
                clockCenter: "fill-cl-accent",
                footer: "flex items-center justify-end gap-2 mt-2 sm:mt-4",
                cancelTrigger: `px-3 py-2 text-sm font-medium rounded-cl-md text-cl-text-secondary`,
                confirmTrigger: "px-3 py-2 text-sm font-medium rounded-cl-md bg-cl-accent text-cl-on-accent",
                row: "flex flex-col gap-1 ms-3",
                periodTrigger: `px-2 py-1 text-xs font-medium rounded-cl-md cursor-pointer text-cl-text-secondary`,
              }}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clockUnstyled ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 24. Clock i18n (Custom Button Text) ─────────────────────────── */}
      <Section
        title="Clock i18n (Custom Button Text)"
        description="Override Cancel/OK button text for localization using cancelText and confirmText props."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Start time"
              value={clockI18n}
              onValueChange={(v) => setClockI18n(v)}
              mode="clock"
              cancelText="Abbrechen"
              confirmText="Fertig"
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${clockI18n ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/* SHARED FEATURES                                                   */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}

      {/* ─── 25. Scroll Behavior ────────────────────────────────────────── */}
      <Section
        title="Scroll Behavior"
        description="By default the dropdown follows the trigger on scroll. Set lockScroll to lock body scroll while the dropdown is open."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col" className="overflow-visible">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel isDarkMode={dark}>Default — dropdown repositions on scroll</DemoLabel>
              <TimePicker
                label="Delivery time"
                value={scrollLockDefault}
                onValueChange={(v) => setScrollLockDefault(v)}
                placeholder="Scroll the page..."
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${scrollLockDefault ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">lockScroll</code>{" — body scroll disabled while open"}</DemoLabel>
              <TimePicker
                label="Delivery time"
                value={scrollLockEnabled}
                onValueChange={(v) => setScrollLockEnabled(v)}
                placeholder="Open, then scroll…"
                lockScroll
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${scrollLockEnabled ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 26. Dropdown Placement, Z-Index, Keep Mounted ──────────────── */}
      <Section
        title="Dropdown Position"
        description="Control whether the dropdown opens above or below the trigger. Auto-flips when there isn't enough space."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">dropdownSide=&quot;bottom&quot;</code>{" (default, auto-flips)"}</DemoLabel>
              <TimePicker
                label="Delivery time"
                value={dropdownTopVal}
                onValueChange={(v) => setDropdownTopVal(v)}
                dropdownSide="bottom"
                placeholder="Opens below..."
                classes={c.timepicker}
              />
            </DemoWrapper>
          </div>
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">dropdownSide=&quot;top&quot;</code>{" (auto-flips)"}</DemoLabel>
              <TimePicker
                label="Delivery time"
                dropdownSide="top"
                placeholder="Opens above..."
                classes={c.timepicker}
              />
            </DemoWrapper>
          </div>
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">forceDropdownSide</code>{" (forced bottom, no auto-flip)"}</DemoLabel>
              <TimePicker
                label="Delivery time"
                value={forceBotVal}
                onValueChange={(v) => setForceBotVal(v)}
                dropdownSide="bottom"
                forceDropdownSide
                placeholder="Always opens below..."
                classes={c.timepicker}
              />
            </DemoWrapper>
          </div>
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">forceDropdownSide</code>{" (forced top, no auto-flip)"}</DemoLabel>
              <TimePicker
                label="Delivery time"
                value={forceTopVal}
                onValueChange={(v) => setForceTopVal(v)}
                dropdownSide="top"
                forceDropdownSide
                placeholder="Always opens above..."
                classes={c.timepicker}
              />
            </DemoWrapper>
          </div>
          <p className={`text-xs ${c.text}`}>
            When <code className="font-mono">forceDropdownSide</code> is true, the dropdown will always open in the specified direction regardless of available viewport space.
          </p>
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">forceDropdownSide</code>{" + "}<code className="font-mono normal-case tracking-normal">lockScroll</code></DemoLabel>
              <TimePicker
                label="Delivery time"
                value={forceLockVal}
                onValueChange={(v) => setForceLockVal(v)}
                dropdownSide="bottom"
                forceDropdownSide
                lockScroll
                placeholder="Select a time"
                classes={c.timepicker}
              />
            </DemoWrapper>
          </div>
          <p className={`text-xs ${c.text}`}>
            Combining <code className="font-mono">forceDropdownSide</code> with <code className="font-mono">lockScroll</code> prevents the page from scrolling while the dropdown is open, ensuring the menu stays anchored in place.
          </p>
        </div>
      </Section>

      {/* ─── 26b. Z-Index & keepMounted ────────────────────────────────── */}
      <Section
        title="Z-Index & keepMounted"
        description="Control z-index and whether the list stays mounted when closed (dropdown variant only)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col" className="overflow-visible">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">{"dropdownZIndex={100}"}</code></DemoLabel>
              <TimePicker
                label="Booking time"
                value={zIndexVal}
                onValueChange={(v) => setZIndexVal(v)}
                dropdownZIndex={100}
                placeholder="Higher z-index"
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${zIndexVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">keepMounted</code>{" — list stays in DOM when closed"}</DemoLabel>
              <TimePicker
                label="Booking time"
                value={keepMountedVal}
                onValueChange={(v) => setKeepMountedVal(v)}
                keepMounted
                placeholder="Close and inspect DOM"
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${keepMountedVal ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 27. Custom Dropdown Gap ────────────────────────────────────── */}
      <Section
        title="Custom Dropdown Gap"
        description="Control the gap between the trigger and dropdown with the dropdownOffset prop (in pixels). Default is 4px."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col" className="overflow-visible">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel isDarkMode={dark}>No gap (0px)</DemoLabel>
              <TimePicker
                label="Booking time"
                defaultValue={null}
                dropdownOffset={0}
                placeholder="No gap..."
                classes={c.timepicker}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Large gap (16px)</DemoLabel>
              <TimePicker
                label="Booking time"
                value={gapLargeVal}
                onValueChange={(v) => setGapLargeVal(v)}
                dropdownOffset={16}
                placeholder="Large gap..."
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${gapLargeVal ?? "none"}`}</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 28. Native Form & Lifecycle Callbacks ──────────────────────── */}
      <Section
        title="Native Form Field & Lifecycle Callbacks"
        description="Use name for a hidden input in standard forms. onOpenChange, onConfirm, and onCancel fire at the appropriate lifecycle points."
        isDarkMode={dark}
      >
        <div className="space-y-6">
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}>Hidden input + form submit</DemoLabel>
              <form
                className="flex flex-col sm:flex-row sm:items-end gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  log(`submit: meetingTime=${String(fd.get("meetingTime") ?? "")}`);
                }}
              >
                <TimePicker
                  name="meetingTime"
                  id="demo-meeting-time"
                  label="Meeting time"
                  value={formTime}
                  onValueChange={(v) => setFormTime(v)}
                  classes={c.timepicker}
                />
                <Button type="submit" className={c.btnPrimary}>
                  Log to event list
                </Button>
              </form>
            </DemoWrapper>
          </div>
          <div>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <DemoLabel isDarkMode={dark}>Clock variant — onConfirm / onCancel / onOpenChange</DemoLabel>
              <div className="flex flex-wrap items-center gap-4">
                <TimePicker
                  label="Event time"
                  value={eventsTime}
                  onValueChange={(v) => setEventsTime(v)}
                  mode="clock"
                  onOpenChange={(open) => log(`onOpenChange: ${open}`)}
                  onConfirm={() => log("onConfirm")}
                  onCancel={() => log("onCancel")}
                  classes={c.timepicker}
                />
                <div className={`min-w-48 text-xs font-mono space-y-1 ${c.text}`}>
                  {eventLog.length === 0 ? (
                    <span className="opacity-70">Open the clock and use OK / Cancel.</span>
                  ) : (
                    eventLog.map((line, i) => (
                      <div key={`${i}-${line}`}>{line}</div>
                    ))
                  )}
                </div>
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── 29. Form Integration (onBlur) ──────────────────────────────── */}
      <Section
        title="Form Integration (onBlur)"
        description="Use onBlur for integration with form libraries like React Hook Form or Formik."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Reminder time"
              value={blurFocusVal}
              onValueChange={(v) => setBlurFocusVal(v)}
              placeholder="Focus, then blur me..."
              onBlur={(event) => setFocusMessage(`onBlur fired: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${blurFocusVal ?? "none"}`}
            </span>
          </div>
          {focusMessage && (
            <p className={`text-sm mt-2 text-cl-accent`} data-demo-action>
              {focusMessage}
            </p>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── 30. className, style & aria-label ──────────────────────────── */}
      <Section
        title="className, style & aria-label"
        description="Use className as a fallback for classes.root, style for inline styles, and aria-label when no visible label is provided. HTML attributes like data-testid pass through automatically."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col" className="overflow-visible">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel id="time-picker-classname" isDarkMode={dark}>
                <code className="font-mono normal-case tracking-normal">className</code>{" (accent rule on the root)"}
              </DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-classname"
                defaultValue={null}
                placeholder="Select a time..."
                className={`border-s-2 border-cl-accent ps-3`}
                classes={c.timepicker}
              />
            </div>
            <div>
              <DemoLabel id="time-picker-style" isDarkMode={dark}>
                <code className="font-mono normal-case tracking-normal">style</code>{" (padding and a dashed border on the root)"}
              </DemoLabel>
              <TimePicker
                aria-labelledby="time-picker-style"
                value={styleVal}
                onValueChange={(v) => setStyleVal(v)}
                placeholder="Select a time..."
                style={{ padding: "0.75rem", border: "1px dashed var(--cl-border-input)", borderRadius: "0.5rem" }}
                classes={c.timepicker}
              />
              <span className={`text-xs mt-1 block ${c.text}`}>{`Selected: ${styleVal ?? "none"}`}</span>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}><code className="font-mono normal-case tracking-normal">aria-label</code>{" + "}<code className="font-mono normal-case tracking-normal">data-testid</code></DemoLabel>
              <TimePicker
                defaultValue={null}
                placeholder="Select a time..."
                aria-label="Appointment time"
                data-testid="appointment-picker"
                classes={c.timepicker}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 31. Reduce Motion ──────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description='Disables animations for accessibility or preference. Set to true to force, or "auto" to respect OS setting.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Start time"
              value={reduceMotionVal}
              onValueChange={(v) => setReduceMotionVal(v)}
              reduceMotion
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${reduceMotionVal ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 32. Custom Option Rendering ────────────────────────────────── */}
      <Section
        title="Custom Option Rendering"
        description="Use renderOptionContent to customize how time options are displayed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              label="Appointment time"
              value={customRender}
              onValueChange={(v) => setCustomRender(v)}
              format="12h"
              minuteStep={60}
              renderOptionContent={(time, isSelected) => (
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${isSelected ? "bg-cl-accent" : "bg-cl-bg-hover"}`}
                  />
                  <span dir="ltr" className={isSelected ? "font-semibold" : ""}>{time}</span>
                  {(() => {
                    const [h, rest] = time.split(":");
                    const m = parseInt(rest, 10) || 0;
                    const isPM = time.includes("PM");
                    const h24 = isPM && +h !== 12 ? +h + 12 : !isPM && +h === 12 ? 0 : +h;
                    const mins = h24 * 60 + m;
                    const business = mins >= 9 * 60 && mins < 17 * 60;
                    return business ? (
                      <span className={`text-xs text-cl-text-tertiary`}>
                        business
                      </span>
                    ) : null;
                  })()}
                </span>
              )}
              classes={c.timepicker}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${customRender ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Override individual slots with the classes prop for targeted styling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TimePicker
              aria-label="Time"
              value={classesVal}
              onValueChange={(v) => setClassesVal(v)}
              classes={{
                trigger: "rounded-full bg-cl-bg-hover",
              }}
            />
            <span className={`text-sm ${c.text}`}>
              {`Selected: ${classesVal ?? "none"}`}
            </span>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── 35. Smart Parsing ───────────────────────────────────────────── */}
      <Section
        title="Smart Parsing"
        description='Type shorthand like "2p", "14", "930a", or "1:5" and the parser resolves it to a valid time.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <TimePicker
                label="Meeting time"
                value={smartParse}
                onValueChange={(v) => setSmartParse(v)}
                format="12h"
                classes={c.timepicker}
              />
              <span className={`text-sm ${c.text}`}>
                {`Selected: ${smartParse ?? "none"}`}
              </span>
            </div>
            <div className={`text-sm ${c.text}`}>
              <p className="mb-1 font-medium"><bdi>Try typing:</bdi></p>
              {/* Each mapping reads left to right in RTL too, as the field does:
                  unisolated, "14 → 02:00 PM" painted as "PM 02:00 → 14". */}
              <ul className="list-disc ps-5 space-y-0.5 text-xs">
                <li><bdi dir="ltr"><code className="font-mono">2p</code>{" → 02:00 PM"}</bdi></li>
                <li><bdi dir="ltr"><code className="font-mono">930a</code>{" → 09:30 AM"}</bdi></li>
                <li><bdi dir="ltr"><code className="font-mono">14</code>{" → 02:00 PM"}</bdi></li>
                <li><bdi dir="ltr"><code className="font-mono">1:5</code>{" → 01:05 AM"}</bdi></li>
              </ul>
            </div>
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
          <FormDemo onEmpty="Submit with no time: the browser blocks the submit and moves focus to the time input. It submits the time as the field holds it.">
            <TimePicker name="time" label="Time" required />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── Typed times outside the range ───────────────────────────────── */}
      <Section
        title="Typed times outside the range"
        description="Type 18:30 and press Enter: it is outside 09:00 to 17:00, so the field keeps the text and shows its error state with aria-invalid, and the committed time stays 10:00. A time inside the range but off the 15-minute step, such as 09:07, is committed: the step is what the list offers, not a rule. Escape drops typed text and puts the committed time back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full sm:max-w-xs space-y-2">
            <TimePicker
              label="Pickup time"
              description="Open 09:00 to 17:00"
              minTime="09:00"
              maxTime="17:00"
              minuteStep={15}
              defaultValue="10:00"
              onValueChange={(time) => setTypedPickup(time)}
            />
            <p className="text-sm text-cl-text-secondary" role="status" data-demo-action>
              {`Committed: ${typedPickup ?? "none"}`}
            </p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Starts open ─────────────────────────────────────────────────── */}
      <Section
        title="Starts open"
        description="defaultOpen opens it when it mounts; after that it opens and closes on its own, with no state in the page holding it. Open on load, it takes no focus and does not scroll the page: focus moves into it once you use it."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full sm:max-w-xs">
            <TimePicker label="Meeting time" defaultOpen forceDropdownSide />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label and the description wrap above the field, which keeps its width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-xs">
            <TimePicker
              label="Latest time the courier may ring the doorbell"
              description="After this, the parcel is left with a neighbour or taken back to the depot"
            />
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
          route="/preview/TimePicker/phone"
          lookFor="The list of times opens below the field, inside the screen."
        />
      </Section>

      <ComponentDocs name="TimePicker" />

      {/* ─── 39. Controlled Pattern ──────────────────────────────────────── */}
      <DocControlledPattern
        isDarkMode={dark}
        summary="Use value + onValueChange for controlled mode, or defaultValue for uncontrolled mode. For popover state, omit open so the component manages it, or pass open + onOpenChange for external control. Clock variant: OK commits the displayed time (including the default 'now' when value was empty); Cancel closes without changing value; onConfirm / onCancel fire after those actions. When minTime/maxTime are set on the clock variant, the OK button is disabled if the current selection falls outside the range."
      />

      {/* ─── 40. Edge Cases ──────────────────────────────────────────────── */}
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Typing a non-matching string filters the dropdown to zero results and shows 'No matching times'.",
          "Clock variant with minuteStep > 1 snaps to the nearest allowed minute; dial labels match the step.",
          "Clock variant with minTime/maxTime dims out-of-range numbers and disables OK when selection is outside bounds.",
          "Pasting a time string triggers the same smart parser as typing.",
          "Setting value to null clears the input; the clock preview still shows the current time until you change it, and OK commits that preview.",
          "Changing format (12h / 24h) re-formats the displayed string from the same controlled value when not mid-edit.",
          "minuteStep <= 0 or NaN is clamped to a safe interval (at least 1 minute).",
          "Dropdown portal uses aria-controls + id; clock portal uses role=dialog with a matching id.",
          "The dropdown closes on outside click, Escape, or Tab. Escape always closes it, as the APG combobox pattern requires, so there is no prop to turn that off. Blur uses a focus pass so clicks on portal content still count as inside.",
          "When both value and defaultValue are omitted the component starts empty and manages its own state.",
          "fullWidth applies width: 100% to both root and trigger automatically, even when classes specify a fixed width.",
          "clearable shows a clear button only when a value is present and the component is not disabled.",
          "HTML attributes like data-testid, aria-describedby, etc. pass through to the root element.",
        ]}
      />

      {/* ─── 41. Do / Don't ──────────────────────────────────────────────── */}
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Use onValueChange to capture both the formatted string and the TimeValue object.",
          "Set minTime/maxTime to prevent users from selecting invalid business-hour times.",
          "Use the classes prop for theming instead of wrapping with extra styled divs.",
          "Provide a label or aria-label for accessibility.",
          "Use format='12h' for consumer-facing UIs and '24h' for technical/admin UIs.",
          "Use defaultValue for simple uncontrolled forms that don't need external state.",
          "Use cancelText/confirmText for i18n instead of wrapping the component.",
          "Pass clearable={false} on time fields that must keep a value; the clear button is on by default.",
          "Use portalContainer to render the dropdown inside a specific container (e.g. a modal).",
        ]}
        donts={[
          "Don't pass a separate onChange prop — use onValueChange for time updates.",
          "Don't pass individual className props (e.g. triggerClassName) — use the classes object.",
          "Don't rely on clamping as validation — still validate on form submit.",
          "Don't mix controlled (value) and uncontrolled (defaultValue) in the same instance.",
          "Don't mix controlled open and uncontrolled open patterns in the same instance.",
          "Don't assume clock variant allows out-of-range times — minTime/maxTime are enforced on both variants.",
        ]}
      />

      <CopyPasteBlock name="TimePicker" />
    </div>
  );
};

export default TimePickerDemo;
