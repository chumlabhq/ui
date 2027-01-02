import type { DropdownClasses } from "../../components/Dropdown/index.js";
import {
  useState,
  useCallback } from "react";
import { Dropdown } from "../../components/Dropdown/index.js";
import { CountryFlag } from "../../components/CountryFlag/index.js";
import type { DropdownOption } from "../../components/Dropdown/index.js";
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
import { COUNTRIES, type Country } from "./lib/countryCatalog.js";
import { PhoneFrame } from "./components/PhoneFrame.js";
import { NextLoadControl } from "./components/FakeLoader.js";
import { useFakeLoader } from "./components/useFakeLoader.js";

/**
 * The async examples' data source: a static country list, filtered here and
 * resolved after LATENCY_MS so the loading state shows. It replaced calls to
 * this site's own API, which no copied example could reach.
 */
const LATENCY_MS = 400;
const withLatency = (value: Country[]): Promise<Country[]> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
const fetchCountries = (): Promise<Country[]> => withLatency(COUNTRIES);

const fruitOptions: DropdownOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
];

const countryOptions: DropdownOption[] = [
  {
    value: "us",
    label: "United States",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="US" size="md" className="rounded-cl-sm" />
        United States
      </span>
    ),
  },
  {
    value: "gb",
    label: "United Kingdom",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="GB" size="md" className="rounded-cl-sm" />
        United Kingdom
      </span>
    ),
  },
  {
    value: "ca",
    label: "Canada",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="CA" size="md" className="rounded-cl-sm" />
        Canada
      </span>
    ),
  },
  {
    value: "au",
    label: "Australia",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="AU" size="md" className="rounded-cl-sm" />
        Australia
      </span>
    ),
  },
  {
    value: "de",
    label: "Germany",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="DE" size="md" className="rounded-cl-sm" />
        Germany
      </span>
    ),
  },
  {
    value: "fr",
    label: "France",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="FR" size="md" className="rounded-cl-sm" />
        France
      </span>
    ),
  },
  {
    value: "jp",
    label: "Japan",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="JP" size="md" className="rounded-cl-sm" />
        Japan
      </span>
    ),
  },
];

const statusOptions: DropdownOption[] = [
  {
    value: "active",
    label: "Active",
    content: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-success" />
        <span>Active</span>
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-success" />
        <span>Active</span>
      </span>
    ),
  },
  {
    value: "pending",
    label: "Pending",
    content: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-warning" />
        <span>Pending</span>
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-warning" />
        <span>Pending</span>
      </span>
    ),
  },
  {
    value: "inactive",
    label: "Inactive",
    content: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-text-tertiary" />
        <span>Inactive</span>
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-text-tertiary" />
        <span>Inactive</span>
      </span>
    ),
  },
];

const disabledItemOptions: DropdownOption[] = [
  { value: "option1", label: "Available Option 1" },
  { value: "option2", label: "Disabled Option", disabled: true },
  { value: "option3", label: "Available Option 2" },
  { value: "option4", label: "Disabled Option 2", disabled: true },
  { value: "option5", label: "Available Option 3" },
];

const CustomChevronIcon = ({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className={className}
    style={style}
    aria-hidden="true"
    width={16}
    height={16}
  >
    <path
      fillRule="evenodd"
      d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

const getClasses = () => ({
  dropdown: {
    root: "w-full",
    trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success`,
    content: `rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border`,
    label: `block text-sm font-medium mb-1 text-cl-text-secondary`,
  } satisfies DropdownClasses,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90`,
  // Notes take dir="auto": they are English prose, and in a right-to-left
  // demo their closing full stop was drawn at the line's start.
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

const darkTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white data-[placeholder]:text-white/60 hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  value: "flex-1 truncate",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
  item:
    "px-3 py-2.5 text-white hover:bg-white/[0.08] data-[highlighted]:bg-white/[0.08] data-[selected]:bg-white/[0.12] data-[selected]:font-medium",
  icon: "text-white/60",
  itemIndicator: "text-cl-accent",
  empty: "text-white/60",
} satisfies DropdownClasses;

const warmTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-warning/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-warning",
  // The menu floats over page content, so its background has to be opaque -
  // a translucent tint lets the text underneath bleed through. color-mix keeps
  // the warm wash while compositing it onto the elevated surface.
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-warning)_15%,var(--color-cl-bg-elevated))] border border-cl-warning",
  item:
    "px-3 py-2.5 text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 data-[selected]:bg-cl-warning/30 data-[selected]:font-medium",
  icon: "text-cl-warning",
  itemIndicator: "text-cl-warning",
} satisfies DropdownClasses;

const coolTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start border border-cl-border-input-focus rounded-cl-md bg-cl-accent/10 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-accent)_10%,var(--color-cl-bg-elevated))] border border-cl-border-input-focus",
  item:
    "px-3 py-2.5 text-cl-text hover:bg-cl-accent/20 data-[highlighted]:bg-cl-accent/20 data-[selected]:bg-cl-accent/25 data-[selected]:font-medium",
  icon: "text-cl-accent",
  itemIndicator: "text-cl-accent",
} satisfies DropdownClasses;

const getMinimalTheme = (): DropdownClasses => ({
  trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start bg-transparent focus:outline-none border border-cl-border-input text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus-visible:border-cl-text`,
  content: `rounded shadow-sm overflow-hidden border bg-cl-bg-panel border-cl-border`,
  // No check mark in this theme (showSelectedIcon={false}), so the selected
  // row says so itself.
  item: `px-3 py-2.5 text-cl-text hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover data-[selected]:font-semibold`,
  icon: `text-cl-text-secondary`,
});

/** What a good load of the warehouses returns; declared here so its identity holds across renders. */
const answerWarehouses = () => [
  { value: "ams", label: "Amsterdam" },
  { value: "bcn", label: "Barcelona" },
  { value: "dub", label: "Dublin" },
  { value: "lyo", label: "Lyon" },
];

const DropdownDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const warehouses = useFakeLoader(answerWarehouses, "Couldn't load the warehouses. Open the list again to retry.");
  const c = getClasses();
  const minimalTheme = getMinimalTheme();

  const [basicValue, setBasicValue] = useState<string | null>(null);
  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlledValue, setControlledValue] = useState<string | null>(null);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [clearableValue, setClearableValue] = useState<string | null>(null);
  const [renderTriggerValue, setRenderTriggerValue] = useState<string | null>(
    null,
  );
  const [countryValue, setCountryValue] = useState<string | null>(null);
  const [asyncCountryValue, setAsyncCountryValue] = useState<string | null>(
    null,
  );
  const [asyncLoadError, setAsyncLoadError] = useState("no error");
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [statusValue, setStatusValue] = useState<string | null>(null);
  const [customSelectedValue, setCustomSelectedValue] = useState<string | null>(
    null,
  );
  const [customIconValue, setCustomIconValue] = useState<string | null>(null);
  const [noIconValue, setNoIconValue] = useState<string | null>(null);
  const [purpleFocusValue, setPurpleFocusValue] = useState<string | null>(null);
  const [greenFocusValue, setGreenFocusValue] = useState<string | null>(null);
  const [darkThemeValue, setDarkThemeValue] = useState<string | null>(null);
  const [warmThemeValue, setWarmThemeValue] = useState<string | null>(null);
  const [coolThemeValue, setCoolThemeValue] = useState<string | null>(null);
  const [minimalThemeValue, setMinimalThemeValue] = useState<string | null>(
    null,
  );
  const [disabledItemValue, setDisabledItemValue] = useState<string | null>(
    null,
  );
  const [labeledValue, setLabeledValue] = useState<string | null>(null);
  const [requiredValue, setRequiredValue] = useState<string | null>(null);
  const [disabledValue] = useState<string | null>("apple");
  const [errorValue, setErrorValue] = useState<string | null>(null);

  const [successValue, setSuccessValue] = useState<string | null>(null);
  const [customChevronValue, setCustomChevronValue] = useState<string | null>(
    null,
  );
  const [noChevronValue, setNoChevronValue] = useState<string | null>(null);
  const [fullWidthValue, setFullWidthValue] = useState<string | null>(null);
  const [posTopValue, setPosTopValue] = useState<string | null>(null);
  const [posBotValue, setPosBotValue] = useState<string | null>(null);
  const [forceBotValue, setForceBotValue] = useState<string | null>(null);
  const [forceTopValue, setForceTopValue] = useState<string | null>(null);
  const [forceLockValue, setForceLockValue] = useState<string | null>(null);
  const [keepMountedValue, setKeepMountedValue] = useState<string | null>(null);
  const [customGapValue, setCustomGapValue] = useState<string | null>(null);
  const [customTimeoutValue, setCustomTimeoutValue] = useState<string | null>(
    null,
  );
  const [zIndexValue, setZIndexValue] = useState<string | null>(null);
  const [customClearIconValue, setCustomClearIconValue] = useState<
    string | null
  >("apple");
  const [customCheckIconValue, setCustomCheckIconValue] = useState<
    string | null
  >(null);
  const [formIntegrationValue, setFormIntegrationValue] = useState<
    string | null
  >(null);
  const [focusMessage, setFocusMessage] = useState<string>("");
  const [customKeyDownValue, setCustomKeyDownValue] = useState<string | null>(
    null,
  );
  const [keyDownMessage, setKeyDownMessage] = useState<string>("");
  const [classNameStyleValue, setClassNameStyleValue] = useState<string | null>(
    null,
  );

  const mapCountryToOption = useCallback(
    (country: Country): DropdownOption => ({
      value: country.code,
      label: country.name,
      content: (
        <span className="flex items-center gap-2">
          <CountryFlag
            code={country.code}
            size="md"
            alt={`${country.name} flag`}
            className="rounded-cl-sm"
          />
          <span className="flex flex-col">
            <span className="text-sm">{country.name}</span>
            <span
              className={`text-xs text-cl-text-secondary`}
            >
              {/* bdi: "Washington, D.C." keeps its full stop at the end in a right-to-left page. */}
              <bdi>{country.capital || country.region}</bdi>
            </span>
          </span>
        </span>
      ),
      selectedContent: (
        <span className="flex items-center gap-2">
          <CountryFlag
            code={country.code}
            size="md"
            alt={`${country.name} flag`}
            className="rounded-cl-sm"
          />
          <span>{country.name}</span>
        </span>
      ),
    }),
    [],
  );

  const handleLoadCountries = useCallback(async (): Promise<
    DropdownOption[]
  > => {
    const data = await fetchCountries();
    const codes = ["US", "GB", "DE", "FR", "JP", "CA", "AU", "IN", "BR", "IT"];
    return codes
      .map((code) => data.find((ct) => ct.code === code))
      .filter((ct): ct is Country => ct !== undefined)
      .map(mapCountryToOption);
  }, [mapCountryToOption]);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Dropdown"
        description="A fully accessible select dropdown component for choosing from a list of options. Supports controlled and uncontrolled modes, portal rendering, keyboard navigation with type-ahead search, async option loading, clearable selection, custom trigger rendering, and complete style customization via a classes object."
        code={`import { Dropdown } from "@chumlab/ui/dropdown";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Dropdown" />

      {/* ─── Basic Usage ─────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Standard dropdown with string options."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            {/* Basic usage — works out-of-the-box with built-in styles */}
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={basicValue}
              onValueChange={(v) => setBasicValue(v)}
              placeholder="Select a fruit..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── State Variations ────────────────────────────────────────────── */}
      <Section
        title="State Variations"
        description="Overview of different dropdown states: default, selected, disabled, error, and loading."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>Default (empty)</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Selected</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="banana"
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Disabled</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="cherry"
                disabled
                placeholder="Select a fruit..."
                classes={{
                  ...c.dropdown,
                  trigger: `${c.dropdown.trigger} opacity-50 cursor-not-allowed`,
                }}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Error state</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                error
                errorMessage="This field is required"
                classes={{
                  ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-error focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error`,
                }}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Loading state</DemoLabel>
              <Dropdown
                label="Fruit"
                options={[]}
                placeholder="Loading..."
                loading={true}
                shimmerCount={4}
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Clearable (selected)</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="grape"
                clearable
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Uncontrolled ────────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled (defaultValue)"
        description="Use defaultValue for uncontrolled mode. No value or onValueChange needed for basic usage."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              defaultValue="cherry"
              placeholder="Select a fruit..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Controlled Open State ───────────────────────────────────────── */}
      <Section
        title="Controlled Open State"
        description="Use open and onOpenChange to control the dropdown programmatically."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={controlledValue}
                onValueChange={(v) => setControlledValue(v)}
                open={controlledOpen}
                onOpenChange={setControlledOpen}
                placeholder="Controlled dropdown..."
                classes={c.dropdown}
              />
            </div>
            {/* As tall as the trigger (py-2.5, a 24px line, a 1px border),
                so the buttons centre on it rather than sit on its baseline. */}
            <div className="flex items-center gap-2 sm:min-h-[2.875rem]">
              <Button
                size="sm"
                className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11 pointer-coarse:min-w-11"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => setControlledOpen(!controlledOpen)}
              >
                {controlledOpen ? "Close" : "Open"}
              </Button>
              {controlledValue && (
                <Button
                  size="sm"
                  className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11 pointer-coarse:min-w-11"
                  onClick={() => setControlledValue(null)}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Clearable ───────────────────────────────────────────────────── */}
      <Section
        title="Clearable"
        description="When clearable is true, a clear button appears after selection. Clicking the already-selected option also deselects it."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={clearableValue}
              onValueChange={(v) => setClearableValue(v)}
              clearable
              placeholder="Select (clearable)..."
              classes={c.dropdown}
            />
            <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              {/* One expression, not text then an expression: split over two
                  lines in the copied code, JSX would drop the space. */}
              {`Selected: ${fruitOptions.find((o) => o.value === clearableValue)?.label ?? "none"}`}
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Trigger (renderTrigger) ──────────────────────────────── */}
      <Section
        title="Custom Trigger (renderTrigger)"
        description="Use renderTrigger to fully customize the trigger element while retaining all keyboard and ARIA behavior."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <Dropdown
              aria-label="Fruit"
              options={fruitOptions}
              value={renderTriggerValue}
              onValueChange={(v) => setRenderTriggerValue(v)}
              placeholder="Pick a fruit..."
              classes={c.dropdown}
              renderTrigger={(
                { ref, ...triggerProps },
                { isOpen, selectedOption, placeholder },
              ) => (
                <button
                  ref={ref as React.RefCallback<HTMLButtonElement>}
                  {...triggerProps}
                  type="button"
                  className={`flex items-center gap-3 w-full px-4 py-3 text-start rounded-cl-lg border-2 transition-all ${
                    isOpen
                      ? "border-cl-border-input-focus bg-cl-bg-input text-cl-text shadow-lg shadow-accent/20"
                      : "border-cl-border-input bg-cl-bg-input text-cl-text hover:border-cl-border-input"
                  } cursor-pointer`}
                >
                  {selectedOption ? (
                    <span
                      aria-hidden="true"
                      className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full text-sm font-semibold bg-cl-accent/15 text-cl-text"
                    >
                      {selectedOption.label.charAt(0)}
                    </span>
                  ) : (
                    <span aria-hidden="true" className="text-xl opacity-50">
                      🔍
                    </span>
                  )}
                  <span className="flex-1 truncate font-medium">
                    {/* <bdi> keeps a Latin label's trailing "..." at its end
                        in a right-to-left page. */}
                    <bdi>{selectedOption?.label ?? placeholder}</bdi>
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isOpen
                        ? "bg-cl-accent/10 text-cl-text"
                        : "bg-cl-bg-hover text-cl-text-secondary"
                    }`}
                  >
                    {isOpen ? "Open" : "Closed"}
                  </span>
                </button>
              )}
            />
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          <p className="font-semibold mb-1">
            Important: renderTrigger must return a {"<button>"} element
          </p>
          <p>
            For proper accessibility, the custom trigger MUST be a native button
            element with type=&quot;button&quot;. Using div or span elements
            will break keyboard navigation and screen reader support.
          </p>
        </div>
      </Section>

      {/* ─── With Custom Content ─────────────────────────────────────────── */}
      <Section
        title="With Custom Content"
        description="Options can render custom ReactNode via the content and selectedContent properties."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Country"
              options={countryOptions}
              value={countryValue}
              onValueChange={(v) => setCountryValue(v)}
              placeholder="Select a country..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Async Data Fetching with Shimmer ────────────────────────────── */}
      <Section
        title="Async Data Fetching with Shimmer"
        description="Use loadOptions and loadOnOpen to fetch options asynchronously. A shimmer skeleton displays while loading."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <Dropdown
              label="Country"
              value={asyncCountryValue}
              onValueChange={(v) => setAsyncCountryValue(v)}
              placeholder="Select a country..."
              loadOptions={handleLoadCountries}
              loadOnOpen
              shimmerCount={5}
              onLoadError={(err) => setAsyncLoadError(err instanceof Error ? err.message : String(err))}
              classes={c.dropdown}
            />
            <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              {`onLoadError: ${asyncLoadError}`}
            </div>
          </div>
        </DemoWrapper>
        <p
          dir="auto"
          className={`text-sm mt-2 text-cl-text-secondary rtl:text-right`}
        >
          Options come from a static country list, resolved after a simulated
          400 ms delay when the dropdown opens.
        </p>
      </Section>

      {/* ─── With Status Indicators ──────────────────────────────────────── */}
      <Section
        title="With Status Indicators"
        description="Use content and selectedContent for rich option rendering."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Status"
              options={statusOptions}
              value={statusValue}
              onValueChange={(v) => setStatusValue(v)}
              placeholder="Select status..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Selected State & Icon ────────────────────────────────── */}
      <Section
        title="Custom Selected State & Icon"
        description="Restyle the selected check with the itemIndicator slot, replace it with selectedIcon, or hide it with showSelectedIcon={false}."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div>
            <DemoLabel isDarkMode={dark}>
              Green accent + left border on selected
            </DemoLabel>
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={customSelectedValue}
                onValueChange={(v) => setCustomSelectedValue(v)}
                placeholder="Select a fruit..."
                classes={{
                  ...c.dropdown,
                  // ps-2.5 with the 2px border keeps the label where px-3 put it.
                  item: "data-[selected]:border-s-2 data-[selected]:border-cl-success data-[selected]:ps-2.5",
                  itemIndicator: "text-cl-success",
                }}
              />
            </div>
          </div>
          <div>
            <DemoLabel isDarkMode={dark}>
              Star icon instead of checkmark
            </DemoLabel>
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={customIconValue}
                onValueChange={(v) => setCustomIconValue(v)}
                placeholder="Select a fruit..."
                selectedIcon={
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`w-4 h-4 shrink-0 text-cl-text`}
                    aria-hidden="true"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                }
                classes={c.dropdown}
              />
            </div>
          </div>
          <div>
            <DemoLabel isDarkMode={dark}>Circle dot icon</DemoLabel>
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                selectedIcon={
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 bg-cl-accent`}
                  />
                }
                classes={c.dropdown}
              />
            </div>
          </div>
          <div>
            <DemoLabel isDarkMode={dark}>
              No icon (showSelectedIcon=false)
            </DemoLabel>
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={noIconValue}
                onValueChange={(v) => setNoIconValue(v)}
                placeholder="Select a fruit..."
                showSelectedIcon={false}
                classes={{
                  ...c.dropdown,
                  // With the check mark off, the selected row marks itself.
                  item: "data-[selected]:font-semibold data-[selected]:text-cl-accent",
                }}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Focus State Styling ──────────────────────────────────── */}
      <Section
        title="Custom Focus State Styling"
        description="Colour the highlighted option with data-[highlighted]: on the item slot, and the trigger's keyboard focus ring with focus-visible:ring-* on the trigger slot."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Purple focus</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={purpleFocusValue}
                onValueChange={(v) => setPurpleFocusValue(v)}
                placeholder="Select a fruit..."
                classes={{
                  ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:border-transparent`,
                  item: `hover:bg-violet-500/10 data-[highlighted]:bg-violet-500/10`,
                  itemIndicator: `w-4 h-4 shrink-0 text-violet-500`,
                }}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Green focus</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={greenFocusValue}
                onValueChange={(v) => setGreenFocusValue(v)}
                placeholder="Select a fruit..."
                classes={{
                  ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-success focus-visible:border-transparent`,
                  item: `hover:bg-cl-success/10 data-[highlighted]:bg-cl-success/10`,
                  itemIndicator: `w-4 h-4 shrink-0 text-cl-success`,
                }}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Theme Examples ───────────────────────────────────────── */}
      <Section
        title="Custom Theme Examples"
        description="Fully customizable themes via the classes prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Dark Theme</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={darkThemeValue}
                onValueChange={(v) => setDarkThemeValue(v)}
                placeholder="Select a fruit..."
                classes={darkTheme}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Warm Theme</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={warmThemeValue}
                onValueChange={(v) => setWarmThemeValue(v)}
                placeholder="Select a fruit..."
                classes={warmTheme}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Cool Theme</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={coolThemeValue}
                onValueChange={(v) => setCoolThemeValue(v)}
                placeholder="Select a fruit..."
                classes={coolTheme}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Minimal Theme</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={minimalThemeValue}
                onValueChange={(v) => setMinimalThemeValue(v)}
                placeholder="Select a fruit..."
                showSelectedIcon={false}
                classes={minimalTheme}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Disabled Options ───────────────────────────────────────── */}
      <Section
        title="With Disabled Options"
        description="Individual options can be disabled. Disabled items are skipped during keyboard navigation."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Option"
              options={disabledItemOptions}
              value={disabledItemValue}
              onValueChange={(v) => setDisabledItemValue(v)}
              placeholder="Select an option..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Label & Required ───────────────────────────────────────── */}
      <Section
        title="With Label & Required"
        description="Renders an associated label element linked to the trigger via htmlFor/id."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Favorite Fruit"
                options={fruitOptions}
                value={labeledValue}
                onValueChange={(v) => setLabeledValue(v)}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <Dropdown
                label="Fruit"
                required
                options={fruitOptions}
                value={requiredValue}
                onValueChange={(v) => setRequiredValue(v)}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Native Form Participation ───────────────────────────────────── */}
      <Section
        title="Native Form Participation"
        description="When name is set, a hidden input is rendered so the value participates in native form submissions and FormData."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
            }}
            className="w-full flex flex-col sm:flex-row sm:items-end gap-4"
          >
            <div className="w-full sm:max-w-64">
              <Dropdown
                name="fruit"
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
            <div className="flex items-center sm:min-h-[2.875rem]">
              <Button type="submit" className={`${c.btn} pointer-coarse:min-h-11`}>
                Submit
              </Button>
            </div>
          </form>
          <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
            {`onSubmit: ${formSubmit}`}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled State ──────────────────────────────────────────────── */}
      <Section
        title="Disabled State"
        description="The entire dropdown can be disabled."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={disabledValue}
              disabled
              placeholder="Select a fruit..."
              classes={{
                ...c.dropdown,
                trigger: `${c.dropdown.trigger} opacity-50 cursor-not-allowed`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Error State ─────────────────────────────────────────────────── */}
      <Section
        title="Error State"
        description="Use error and errorMessage to display validation errors. The trigger receives data-error for custom styling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={errorValue}
              onValueChange={(v) => setErrorValue(v)}
              required
              error
              errorMessage="This field is required"
              placeholder="Select a fruit..."
              classes={{
                ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2.5 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Description ──────────────────────────────────────────── */}
      <Section
        title="With Description"
        description="Add helper text below the label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Country"
              description="Select your country of residence"
              options={countryOptions}
              placeholder="Choose a country"
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Success State ────────────────────────────────────────────────── */}
      <Section
        title="Success State"
        description="Display a success message when a valid selection is made."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select a fruit..."
              value={successValue}
              onValueChange={(v) => setSuccessValue(v)}
              success={!!successValue}
              successMessage="Great choice!"
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Chevron & No Chevron ─────────────────────────────────── */}
      <Section
        title="Custom Chevron & No Chevron"
        description="Replace the chevron icon or hide it entirely."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Custom chevron</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={customChevronValue}
                onValueChange={(v) => setCustomChevronValue(v)}
                placeholder="Select a fruit..."
                chevronIcon={<CustomChevronIcon className="w-4 h-4" />}
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>No chevron</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                value={noChevronValue}
                onValueChange={(v) => setNoChevronValue(v)}
                showChevron={false}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Full Width ──────────────────────────────────────────────────── */}
      <Section
        title="Full Width"
        description="The fullWidth prop stretches the dropdown to fill its container."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={fullWidthValue}
              onValueChange={(v) => setFullWidthValue(v)}
              fullWidth
              placeholder="Select a fruit..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Scroll Lock ──────────────────────────────────────────────── */}
      <Section
        title="Scroll Lock"
        description="By default, the page remains scrollable when the dropdown is open. Set lockScroll to lock body scroll while open."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>Default: the page scrolls</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel isDarkMode={dark}>lockScroll: the page stays put</DemoLabel>
              <Dropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Select a fruit..."
                lockScroll
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Style Variants ────────────────────────────────────────────── */}
      <Section
        title="Style Variants"
        description="Different visual treatments using the classes prop — borderless, bottom-border-only, ghost, and pill styles."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Default (bordered)</DemoLabel>
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select..."
              classes={c.dropdown}
            />
          </div>
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Borderless</DemoLabel>
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select..."
              classes={{
                ...c.dropdown,
                trigger: `flex items-center gap-2 w-full px-3 py-2.5 min-h-11 rounded-cl-md border border-transparent transition-colors cursor-pointer bg-cl-bg-hover text-cl-text data-[placeholder]:text-cl-text-tertiary hover:bg-cl-bg-hover`,
                value: "flex-1 text-start truncate",
              }}
            />
          </div>
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Bottom border only</DemoLabel>
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select..."
              classes={{
                ...c.dropdown,
                trigger: `flex items-center gap-2 w-full px-1 py-2.5 min-h-11 border-0 border-b-2 rounded-none transition-colors cursor-pointer border-cl-border text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-focus focus-within:border-cl-border-input-focus`,
                value: "flex-1 text-start truncate",
              }}
            />
          </div>
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Ghost</DemoLabel>
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select..."
              classes={{
                ...c.dropdown,
                trigger: `flex items-center gap-2 w-full px-3 py-2.5 min-h-11 rounded-cl-md border border-transparent bg-transparent transition-colors cursor-pointer text-cl-text-secondary data-[placeholder]:text-cl-text-tertiary hover:bg-cl-bg-hover`,
                value: "flex-1 text-start truncate",
              }}
            />
          </div>
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Pill</DemoLabel>
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select..."
              fullWidth
              classes={{
                ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-4 py-2.5 min-h-11 rounded-full transition-colors cursor-pointer border border-cl-border bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover shadow-sm`,
                value: "flex-1 text-start truncate",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Dropdown Position ───────────────────────────────────────────── */}
      <Section
        title="Dropdown Position"
        description="Control whether the popup opens above or below the trigger. Auto-flips when there isn't enough space."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div>
              <DemoLabel isDarkMode={dark}>
                dropdownSide=&quot;bottom&quot; (default)
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={posBotValue}
                  onValueChange={(v) => setPosBotValue(v)}
                  dropdownSide="bottom"
                  placeholder="Opens below..."
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                dropdownSide=&quot;top&quot;
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={posTopValue}
                  onValueChange={(v) => setPosTopValue(v)}
                  dropdownSide="top"
                  placeholder="Opens above..."
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          The dropdown renders via a React Portal into document.body (or a
          custom container via portalContainer), so it is never clipped by
          overflow: hidden ancestors. Position updates react to window resize,
          scroll, container resize (via ResizeObserver), and iOS Safari virtual
          keyboard changes (via visualViewport).
        </div>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide (forced bottom)
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={forceBotValue}
                  onValueChange={(v) => setForceBotValue(v)}
                  dropdownSide="bottom"
                  forceDropdownSide
                  placeholder="Opens below..."
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide (forced top)
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={forceTopValue}
                  onValueChange={(v) => setForceTopValue(v)}
                  dropdownSide="top"
                  forceDropdownSide
                  placeholder="Opens above..."
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          When forceDropdownSide is true, the dropdown opens in the specified
          direction without auto-flipping, and scrolls inside when that side is
          short. Only when that side cannot show even two options does it open
          on the other side, so the options are never out of reach.
        </div>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide + lockScroll
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={forceLockValue}
                  onValueChange={(v) => setForceLockValue(v)}
                  dropdownSide="bottom"
                  forceDropdownSide
                  lockScroll
                  placeholder="Select a fruit..."
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          Combining forceDropdownSide with lockScroll prevents the page from
          scrolling while the dropdown is open, ensuring the menu stays anchored
          in place.
        </div>
      </Section>

      {/* ─── Custom Portal Container ─────────────────────────────────────── */}
      <Section
        title="Custom Portal Container"
        description="Use portalContainer to render the dropdown into a specific DOM element instead of document.body."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex flex-col gap-4">
            <div className="w-full sm:max-w-64">
              <Dropdown
                options={fruitOptions}
                placeholder="Select a fruit..."
                portalContainer={portalEl}
                classes={c.dropdown}
                aria-label="Fruit"
              />
            </div>
            <div
              ref={setPortalEl}
              className={`relative min-h-[60px] rounded-cl-md border-2 border-dashed p-3 border-cl-border-input bg-cl-bg-hover`}
            >
              <p
                dir="auto"
                className={`text-xs text-cl-text-tertiary rtl:text-right`}
              >
                Portal target container — the menu&apos;s DOM mounts in here,
                while on screen it still opens under the field
              </p>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          Pass a specific HTMLElement to portalContainer or null for
          document.body (default). This is useful when working with modals,
          iframes, or when you need precise control over the portal mount point.
        </div>
      </Section>

      <Section
        title="Type-ahead Navigation"
        description="Type while the dropdown is focused to jump to the first matching option, exactly like a native select. Multi-character input is buffered for 500ms."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Type 'g' to jump to Grape..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          This is keyboard navigation, not a search field — there is no text
          input and the typed characters are not displayed, matching native
          select behaviour. Focus moves to the match instead. For a dropdown
          with a visible search box, see Searchable Dropdown.
        </div>
      </Section>

      <Section
        title="Custom Typeahead Timeout"
        description="Adjust the typeaheadTimeout (in milliseconds) to control how long the component waits before resetting the search buffer."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div>
              <DemoLabel isDarkMode={dark}>Fast timeout (200ms)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={customTimeoutValue}
                  onValueChange={(v) => setCustomTimeoutValue(v)}
                  typeaheadTimeout={200}
                  placeholder="Type quickly..."
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Slow timeout (1500ms)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  placeholder="More time to type..."
                  typeaheadTimeout={1500}
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Keep Mounted ────────────────────────────────────────────────── */}
      <Section
        title="Keep Mounted"
        description="Use keepMounted to keep the dropdown portal in the DOM when closed (hidden with display: none)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={keepMountedValue}
              onValueChange={(v) => setKeepMountedValue(v)}
              keepMounted
              placeholder="Select a fruit..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          The dropdown portal remains in the DOM when closed, just hidden with
          display: none.
        </div>
      </Section>

      {/* ─── Custom Dropdown Gap ─────────────────────────────────────────── */}
      <Section
        title="Custom Dropdown Gap"
        description="Control the gap between the trigger and dropdown with the dropdownOffset prop (in pixels). Default is 4px."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div>
              <DemoLabel isDarkMode={dark}>No gap (0px)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  dropdownOffset={0}
                  placeholder="No gap..."
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Large gap (16px)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={customGapValue}
                  onValueChange={(v) => setCustomGapValue(v)}
                  dropdownOffset={16}
                  placeholder="Large gap..."
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Z-Index ──────────────────────────────────────────────── */}
      <Section
        title="Custom Z-Index"
        description="Control the z-index of the dropdown portal. Useful when working with modals, overlays, or complex layered UIs."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={zIndexValue}
              onValueChange={(v) => setZIndexValue(v)}
              dropdownZIndex={9999}
              placeholder="Select (z-index: 9999)..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          Default z-index is 50. Increase it when the dropdown needs to appear
          above other positioned elements like modals or tooltips.
        </div>
      </Section>

      {/* ─── Custom Clear Icon ───────────────────────────────────────────── */}
      <Section
        title="Custom Clear Icon"
        description="Replace the default clear icon with a custom icon via the clearIcon prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={customClearIconValue}
              onValueChange={(v) => setCustomClearIconValue(v)}
              clearable
              placeholder="Select a fruit..."
              clearIcon={
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              }
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Check Icon ───────────────────────────────────────────── */}
      <Section
        title="Custom Check Icon"
        description="Replace the default check icon with a custom icon via the selectedIcon prop. Here a star replaces the checkmark."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={customCheckIconValue}
              onValueChange={(v) => setCustomCheckIconValue(v)}
              placeholder="Select a fruit..."
              selectedIcon={
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0 text-cl-warning"
                  aria-hidden="true"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              }
              classes={{
                ...c.dropdown,
                itemIndicator: `w-4 h-4 shrink-0 text-cl-warning`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Form Integration (onBlur / onFocus) ─────────────────────────── */}
      <Section
        title="Form Integration (onBlur / onFocus)"
        description="Use onBlur and onFocus callbacks for integration with form libraries like React Hook Form or Formik."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={formIntegrationValue}
              onValueChange={(v) => setFormIntegrationValue(v)}
              placeholder="Focus or blur me..."
              onFocus={(event) => setFocusMessage(`Dropdown focused: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              onBlur={(event) => setFocusMessage(`Dropdown blurred: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        {focusMessage && (
          <p
            dir="auto"
            className={`text-sm mt-2 text-cl-accent rtl:text-right`}
            data-demo-action
          >
            {focusMessage}
          </p>
        )}
        <div className={c.note} dir="auto">
          These callbacks fire on the trigger button's focus/blur events.
          Perfect for form validation libraries that track field touch state.
        </div>
      </Section>

      {/* ─── Custom KeyDown Handler ──────────────────────────────────────── */}
      <Section
        title="Custom KeyDown Handler"
        description="Provide a custom onKeyDown handler to intercept or extend keyboard behavior."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <Dropdown
              label="Fruit"
              options={fruitOptions}
              value={customKeyDownValue}
              onValueChange={(v) => setCustomKeyDownValue(v)}
              placeholder="Try pressing 'x'..."
              onKeyDown={(event) => {
                if (event.key === "x" || event.key === "X") {
                  event.preventDefault();
                  setKeyDownMessage(
                    "You pressed 'x' - custom handler intercepted!",
                  );
                  setTimeout(() => setKeyDownMessage(""), 2000);
                }
              }}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        {keyDownMessage && (
          <p
            dir="auto"
            className={`text-sm mt-2 text-cl-success rtl:text-right`}
          >
            {keyDownMessage}
          </p>
        )}
      </Section>

      {/* ─── className, style & aria-label ───────────────────────────────── */}
      <Section
        title="className, style & aria-label"
        description="Use className as a fallback for classes.root, style for inline styles, and aria-label to customize the listbox's accessible label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full flex flex-col gap-4">
            <div className="w-full">
              <DemoLabel isDarkMode={dark}>className (fallback for classes.root)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  placeholder="Select a fruit..."
                  className={`opacity-90`}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div className="w-full">
              <DemoLabel isDarkMode={dark}>style (inline styles on root)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={classNameStyleValue}
                  onValueChange={(v) => setClassNameStyleValue(v)}
                  placeholder="Select a fruit..."
                  style={{ border: "2px dashed gray", padding: "2px" }}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div className="w-full">
              <DemoLabel isDarkMode={dark}>aria-label="Fruit selection"</DemoLabel>
              <div className="w-full sm:max-w-64">
                <Dropdown
                  options={fruitOptions}
                  placeholder="Select a fruit..."
                  aria-label="Fruit selection"
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Shimmer Count Variations ────────────────────────────────────── */}
      <Section
        title="Shimmer Count Variations"
        description="Control the number of shimmer skeleton items displayed during loading with the shimmerCount prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel id="dropdown-shimmer-3" isDarkMode={dark}>3 shimmer items</DemoLabel>
              <Dropdown
                aria-labelledby="dropdown-shimmer-3"
                options={[]}
                placeholder="Loading..."
                loading={true}
                shimmerCount={3}
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel id="dropdown-shimmer-8" isDarkMode={dark}>8 shimmer items</DemoLabel>
              <Dropdown
                aria-labelledby="dropdown-shimmer-8"
                options={[]}
                placeholder="Loading..."
                loading={true}
                shimmerCount={8}
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Empty Options ───────────────────────────────────────────────── */}
      <Section
        title="Empty Options"
        description="When no options are available, a configurable empty state is displayed."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:max-w-64">
              <DemoLabel id="dropdown-empty-default" isDarkMode={dark}>Default text</DemoLabel>
              <Dropdown
                aria-labelledby="dropdown-empty-default"
                options={[]}
                placeholder="No options..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-64">
              <DemoLabel id="dropdown-empty-custom" isDarkMode={dark}>Custom ReactNode</DemoLabel>
              <Dropdown
                aria-labelledby="dropdown-empty-custom"
                options={[]}
                placeholder="Select an item"
                emptyContent={
                  <span className="flex flex-col items-center gap-1 py-2">
                    <span
                      className={`text-lg text-cl-text-tertiary`}
                    >
                      🔍
                    </span>
                    <span
                      className={`text-sm text-cl-text-secondary`}
                    >
                      Nothing here yet
                    </span>
                  </span>
                }
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Combined: All Features ──────────────────────────────────────── */}
      <Section
        title="Combined: All Features"
        description="A comprehensive example combining multiple features: label, required, clearable, custom icons, error handling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <Dropdown
              label="Favorite Fruit"
              required
              options={fruitOptions}
              defaultValue="apple"
              clearable
              placeholder="Select a fruit..."
              chevronIcon={<CustomChevronIcon className="w-4 h-4" />}
              selectedIcon={
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0 text-cl-accent"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              }
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div className={c.note} dir="auto">
          This dropdown combines label, required indicator, clearable selection,
          custom chevron and check icons, all working together seamlessly.
        </div>
      </Section>

      {/* ─── In a form ───────────────────────────────────────────────────── */}
      <Section
        title="In a form"
        description="A real form: the field with name and required, Submit and Reset, and the FormData the browser built, read back."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <FormDemo onEmpty="Submit with nothing selected: the browser blocks the submit and moves focus to the trigger. It submits the selected value.">
            <Dropdown name="fruit" label="Fruit" required options={[{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }, { value: "c", label: "Cherry" }]} />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── When loading fails ──────────────────────────────────────────── */}
      <Section
        title="When loading fails"
        description="A load that rejects reaches onLoadError, which sets error and errorMessage; the field announces the message. Opening the list again loads again. Make the next load fail (the open list says so too), be slow (skeleton rows show, and loadingContent is announced) or return nothing (emptyContent shows); each applies to one load."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          {/* The field keeps its column; the control under it gets the card's
              width, so its three buttons sit on one line at desktop. */}
          <div className="w-full space-y-4">
            <div className="w-full sm:max-w-sm">
              <Dropdown
                label="Warehouse"
                placeholder="Choose a warehouse"
                loadOptions={warehouses.load}
                loadOnOpen
                onLoadError={warehouses.onLoadError}
                error={warehouses.error !== null}
                errorMessage={warehouses.error}
                loadingContent="Loading warehouses…"
                // After a failed load the list is empty because of the error,
                // not because there is nothing: say that where the reader is
                // looking, since the open list covers the message under the field.
                emptyContent={warehouses.error ?? "No warehouses to show."}
              />
            </div>
            <NextLoadControl loader={warehouses} />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Starts open ─────────────────────────────────────────────────── */}
      <Section
        title="Starts open"
        description="defaultOpen opens it when it mounts; after that it opens and closes on its own, with no state in the page holding it. Open on load, it takes no focus and does not scroll the page: focus moves into it once you use it. forceDropdownSide keeps its list below the field, clear of the text above, while there is room there for two options; with the field nearer the bottom of the screen than that, the list opens above it."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          {/* The field sits at the top of the frame, like every other demo
              on the page, and its list is kept below it, in the room the
              frame leaves under the field. Open from load, the list stays
              open while the page scrolls; left free to flip, it opened above
              the field while the section was still low in the viewport and
              lay over this section's heading and description. Centring the
              field in a taller frame avoided that, but left an empty band
              above the field whenever the list opened below. The forced side
              still gives way when it cannot hold two rows (Dropdown's
              FORCED_SIDE_MIN_HEIGHT), so while the field passes the bottom
              edge of the screen the list opens above it; the description
              says so rather than promising "below" outright. */}
          <div className="w-full sm:max-w-xs min-h-56">
            <Dropdown
              label="Size"
              options={[
                { value: "s", label: "Small" },
                { value: "m", label: "Medium" },
                { value: "l", label: "Large" },
              ]}
              forceDropdownSide
              defaultOpen
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        description="The country field from above in a page as wide as a phone, with its list open."
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Dropdown/phone"
          // Tall enough for the field and its open list (240 px at most)
          // below it, with no long empty frame under them.
          height={380}
          lookFor="The open list sits under the field and fits the screen's width."
        />
      </Section>

      <ComponentDocs name="Dropdown" />

      {/* ─── Accessibility ───────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` and `onValueChange` for the selection, and `open` / `onOpenChange` when you control visibility. Async options should update the `options` array from the parent."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Empty or loading option lists need clear UI and SR feedback.",
          "Virtualized or very long lists may need search—use SearchableDropdown when appropriate.",
          "Form submission: ensure `name` and hidden inputs match your backend contract.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `label` or `aria-label` on the trigger.",
          "Return a real `<button>` from `renderTrigger` for accessibility.",
          "Restore focus to the trigger after close.",
        ]}
        donts={[
          "Do not put essential navigation only inside the closed listbox.",
          "Do not block keyboard type-ahead without an alternative.",
          "Do not use duplicate `value` keys in `options`.",
        ]}
      />

      <CopyPasteBlock name="Dropdown" />
    </div>
  );
};

export default DropdownDemo;
