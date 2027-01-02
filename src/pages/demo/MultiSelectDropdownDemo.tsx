import type { MultiSelectDropdownClasses } from "../../components/MultiSelectDropdown/index.js";
import {
  useState,
  useCallback } from "react";
import { MultiSelectDropdown } from "../../components/MultiSelectDropdown/index.js";
import { CountryFlag } from "../../components/CountryFlag/index.js";
import type { MultiSelectOption } from "../../components/MultiSelectDropdown/index.js";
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

const staticOptions: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
];

const vegetableOptions: MultiSelectOption[] = [
  { value: "carrot", label: "Carrot" },
  { value: "broccoli", label: "Broccoli" },
  { value: "spinach", label: "Spinach" },
  { value: "pepper", label: "Pepper" },
  { value: "onion", label: "Onion" },
  { value: "potato", label: "Potato" },
  { value: "tomato", label: "Tomato" },
  { value: "zucchini", label: "Zucchini" },
];

const countryOptions: MultiSelectOption[] = [
  {
    value: "us",
    label: "United States",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="US" size="md" className="rounded-cl-sm" />
        United States
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="US" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">United States</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="GB" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">United Kingdom</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="CA" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Canada</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="AU" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Australia</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="DE" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Germany</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="FR" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">France</span>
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
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="JP" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">Japan</span>
      </span>
    ),
  },
  {
    value: "in",
    label: "India",
    content: (
      <span className="flex items-center gap-2">
        <CountryFlag code="IN" size="md" className="rounded-cl-sm" />
        India
      </span>
    ),
    selectedContent: (
      <span className="flex items-center gap-1 min-w-0">
        <CountryFlag code="IN" size="sm" className="shrink-0 rounded-cl-sm" />
        <span className="truncate" dir="auto">India</span>
      </span>
    ),
  },
];

const statusOptions: MultiSelectOption[] = [
  {
    value: "active",
    label: "Active",
    content: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-success" />
        <span>Active</span>
      </div>
    ),
    selectedContent: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-success" />
        <span>Active</span>
      </div>
    ),
  },
  {
    value: "pending",
    label: "Pending",
    content: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-warning" />
        <span>Pending</span>
      </div>
    ),
    selectedContent: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-warning" />
        <span>Pending</span>
      </div>
    ),
  },
  {
    value: "inactive",
    label: "Inactive",
    content: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-text-tertiary" />
        <span>Inactive</span>
      </div>
    ),
    selectedContent: (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cl-text-tertiary" />
        <span>Inactive</span>
      </div>
    ),
  },
];

const disabledItemOptions: MultiSelectOption[] = [
  // Short, distinct labels: the 100px chips cut "Available Option 1" and
  // "Available Option 2" to the same "Available …".
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS (unavailable)", disabled: true },
  { value: "push", label: "Push" },
  { value: "fax", label: "Fax (retired)", disabled: true },
  { value: "in-app", label: "In-app" },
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
    trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[placeholder]:text-cl-text-tertiary data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success`,
    content: `rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border`,
    label: `block text-sm font-medium mb-1 text-cl-text-secondary`,
    description: `text-xs mb-1 text-cl-text-secondary`,
    chip: `inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent-surface text-cl-text`,
    chipRemoveTrigger: `w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent`,
  } satisfies MultiSelectDropdownClasses,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

/** What a good load of the toppings returns; declared here so its identity holds across renders. */
const answerToppings = () => [
  { value: "basil", label: "Basil" },
  { value: "mushroom", label: "Mushroom" },
  { value: "olive", label: "Olive" },
  { value: "pepper", label: "Pepper" },
];

const MultiSelectDropdownDemo = () => {
  const toppings = useFakeLoader(answerToppings, "Couldn't load the toppings. Open the list again to retry.");
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();

  const [basicValue, setBasicValue] = useState<string[]>([]);
  const [countryValue, setCountryValue] = useState<string[]>([]);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [statusValue, setStatusValue] = useState<string[]>([]);
  const [disabledItemValue, setDisabledItemValue] = useState<string[]>([]);
  const [asyncValue, setAsyncValue] = useState<string[]>([]);
  const [labelValue, setLabelValue] = useState<string[]>([]);
  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlledValue, setControlledValue] = useState<string[]>([]);
  // State Variations section — independent state per card so each card is
  // interactive on its own without bleeding into the dedicated state demos
  // further down the page.
  const [stateDefaultValue, setStateDefaultValue] = useState<string[]>([]);
  const [stateSelectedValue, setStateSelectedValue] = useState<string[]>([
    "apple",
    "banana",
  ]);
  const [stateErrorValue, setStateErrorValue] = useState<string[]>([]);
  const [stateNoChipsValue, setStateNoChipsValue] = useState<string[]>([
    "apple",
    "banana",
    "cherry",
  ]);
  const [noChipsValue, setNoChipsValue] = useState<string[]>([]);
  const [disabledValue, setDisabledValue] = useState<string[]>([
    "apple",
    "banana",
  ]);
  const [errorValue, setErrorValue] = useState<string[]>([]);
  const [descriptionValue, setDescriptionValue] = useState<string[]>([]);
  const [successValue, setSuccessValue] = useState<string[]>([]);
  const [formIntegrationValue, setFormIntegrationValue] = useState<string[]>(
    [],
  );
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [noChevronValue, setNoChevronValue] = useState<string[]>([]);
  const [fullWidthValue, setFullWidthValue] = useState<string[]>([]);
  const [posTopValue, setPosTopValue] = useState<string[]>([]);
  const [posBotValue, setPosBotValue] = useState<string[]>([]);
  const [forceBotValue, setForceBotValue] = useState<string[]>([]);
  const [forceTopValue, setForceTopValue] = useState<string[]>([]);
  const [forceLockValue, setForceLockValue] = useState<string[]>([]);
  // Bumped by "Mount again": a fresh key renders the Uncontrolled pair anew, so
  // defaultOpen can be watched where it sits instead of only on page load.
  const [uncontrolledRun, setUncontrolledRun] = useState(0);
  const [keepMountedValue, setKeepMountedValue] = useState<string[]>([]);
  const [customGapValue, setCustomGapValue] = useState<string[]>([]);
  const [zIndexValue, setZIndexValue] = useState<string[]>([]);
  const [portalValue, setPortalValue] = useState<string[]>([]);
  const [portalOpen, setPortalOpen] = useState(false);
  const [noGapValue, setNoGapValue] = useState<string[]>([]);
  const [focusDemoValue, setFocusDemoValue] = useState<string[]>([]);
  const [combinedValue, setCombinedValue] = useState<string[]>([]);
  const [focusMessage, setFocusMessage] = useState("");
  const [customKeyDownValue, setCustomKeyDownValue] = useState<string[]>([]);
  const [keyDownMessage, setKeyDownMessage] = useState("");
  const [classNameDemoValue, setClassNameDemoValue] = useState<string[]>([]);
  const [classNameStyleValue, setClassNameStyleValue] = useState<string[]>([]);
  const [ariaLabelDemoValue, setAriaLabelDemoValue] = useState<string[]>([]);
  const [darkThemeValue, setDarkThemeValue] = useState<string[]>([]);
  const [purpleThemeValue, setPurpleThemeValue] = useState<string[]>([]);
  const [greenCheckboxValue, setGreenCheckboxValue] = useState<string[]>([]);
  const [orangeCheckboxValue, setOrangeCheckboxValue] = useState<string[]>([]);
  const [customIconValue, setCustomIconValue] = useState<string[]>([]);
  const [keyboardDemoValue, setKeyboardDemoValue] = useState<string[]>([]);
  const [scrollLockValue, setScrollLockValue] = useState<string[]>([]);
  const [scrollUnlockedValue, setScrollUnlockedValue] = useState<string[]>([]);
  const [variantDefaultValue, setVariantDefaultValue] = useState<string[]>([]);
  const [variantBorderlessValue, setVariantBorderlessValue] = useState<
    string[]
  >([]);
  const [variantBottomValue, setVariantBottomValue] = useState<string[]>([]);
  const [variantGhostValue, setVariantGhostValue] = useState<string[]>([]);
  const [variantPillValue, setVariantPillValue] = useState<string[]>([]);

  const mapCountryToOption = useCallback(
    (country: Country): MultiSelectOption => ({
      value: country.code,
      label: country.name,
      content: (
        <div className="flex items-center gap-2">
          <CountryFlag
            code={country.code}
            size="md"
            alt={`${country.name} flag`}
            className="rounded-cl-sm"
          />
          <div className="flex flex-col">
            <span className="text-sm">{country.name}</span>
            <span
              className={`text-xs text-cl-text-secondary`}
            >
              {country.capital || country.region}
            </span>
          </div>
        </div>
      ),
      // The flag and the two-letter code: "United States" and "United
      // Kingdom" both cut to "United …" in a chip. The remove button is still
      // named from `label` ("Remove United States").
      selectedContent: (
        <span className="flex items-center gap-1">
          <CountryFlag code={country.code} size="sm" alt="" className="shrink-0 rounded-cl-sm" />
          <span dir="ltr">{country.code}</span>
        </span>
      ),
    }),
    [],
  );

  const handleLoadOptions = useCallback(async (): Promise<
    MultiSelectOption[]
  > => {
    const data = await fetchCountries();
    const codes = ["US", "GB", "DE", "FR", "JP", "CA", "AU", "IN", "BR", "IT"];
    return codes
      .map((code) => data.find((r) => r.code === code))
      .filter((r): r is Country => r !== undefined)
      .map(mapCountryToOption);
  }, [mapCountryToOption]);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Multi Select Dropdown"
        description="A multi-select dropdown component without search. Supports keyboard navigation, async option loading, chips or count display, and full customization via the classes prop."
        code={`import { MultiSelectDropdown } from "@chumlab/ui/multi-select-dropdown";`}
      />

      <SetupNote />

      <ComponentAnatomy name="MultiSelectDropdown" />

      {/* ─── Basic Usage ─────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Standard multi-select with chips."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            {/* Basic usage — works out-of-the-box with built-in styles */}
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={basicValue}
              onValueChange={(values) => setBasicValue(values)}
              placeholder="Select fruits..."
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── State Variations ────────────────────────────────────────────── */}
      <Section
        title="State Variations"
        description="Overview of different states: default, selected, disabled, error, and loading."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <DemoLabel isDarkMode={dark}>Default (empty)</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={stateDefaultValue}
                onValueChange={setStateDefaultValue}
                placeholder="Select fruits..."
                maxVisible={2}
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Selected (with chips)</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={stateSelectedValue}
                onValueChange={setStateSelectedValue}
                placeholder="Select fruits..."
                maxVisible={2}
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Disabled</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={["apple", "banana"]}
                onValueChange={() => {}}
                disabled
                placeholder="Select fruits..."
                maxVisible={2}
                classes={{
                  ...c.dropdown,
                  trigger: `${c.dropdown.trigger} opacity-50 cursor-not-allowed`,
                }}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Error state</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={stateErrorValue}
                onValueChange={setStateErrorValue}
                error={stateErrorValue.length === 0}
                errorMessage="Please select at least one"
                placeholder="Select fruits..."
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Loading state</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={[]}
                value={[]}
                onValueChange={() => {}}
                placeholder="Loading..."
                loading
                shimmerCount={4}
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Count only (no chips)</DemoLabel>
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={stateNoChipsValue}
                onValueChange={setStateNoChipsValue}
                placeholder="Select fruits..."
                showSelectedChips={false}
                classes={c.dropdown}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Custom Content ─────────────────────────────────────────── */}
      {/* Wider than its siblings so two full country names and "+N" stay on one row from sm up. Below sm a chip may take the whole row: no cap short of that tells "United States" from "United Kingdom" (the 100px one cut both to "Unite…"), so on a phone the second name wraps onto its own row rather than being cut. */}
      <Section
        title="With Custom Content"
        description="Use the content prop on options for rich rendering."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-96">
            <MultiSelectDropdown
              label="Countries"
              options={countryOptions}
              value={countryValue}
              onValueChange={(values) => setCountryValue(values)}
              placeholder="Select countries..."
              maxVisible={2}
              classes={{ ...c.dropdown, chip: `${c.dropdown.chip} max-w-full sm:max-w-40` }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Status Indicators ──────────────────────────────────────── */}
      <Section
        title="With Status Indicators"
        description="Options with color-coded status indicators."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Statuses"
              options={statusOptions}
              value={statusValue}
              onValueChange={(values) => setStatusValue(values)}
              placeholder="Select statuses..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Async Data Fetching ─────────────────────────────────────────── */}
      <Section
        title="Async Data Fetching with Shimmer"
        description="Options loaded when dropdown opens."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <MultiSelectDropdown
              label="Countries"
              value={asyncValue}
              onValueChange={(values) => setAsyncValue(values)}
              placeholder="Select countries..."
              loadOptions={handleLoadOptions}
              loadOnOpen
              shimmerCount={5}
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div dir="auto" className={c.note}>
          Options come from a static country list, resolved after a simulated
          400 ms delay when the dropdown opens.
        </div>
      </Section>

      {/* ─── With Disabled Options ───────────────────────────────────────── */}
      <Section
        title="With Disabled Options"
        description="Individual options can be disabled."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Options"
              options={disabledItemOptions}
              value={disabledItemValue}
              onValueChange={(values) => setDisabledItemValue(values)}
              placeholder="Select options..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Label ──────────────────────────────────────────────────── */}
      <Section
        title="With Label"
        description="Use the label and required props."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Favorite Fruits"
              required
              options={staticOptions}
              value={labelValue}
              onValueChange={(values) => setLabelValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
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
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-72">
              <MultiSelectDropdown
                label="Fruits"
                options={staticOptions}
                value={controlledValue}
                onValueChange={setControlledValue}
                open={controlledOpen}
                onOpenChange={setControlledOpen}
                placeholder="Controlled dropdown..."
                maxVisible={2}
                classes={c.dropdown}
              />
            </div>
            <Button
              type="button"
              className={`${c.btn} min-h-[42px]`}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setControlledOpen((o) => !o)}
            >
              {controlledOpen ? "Close" : "Open"}
            </Button>
            {controlledValue.length > 0 && (
              <Button
                type="button"
                className={`${c.btn} min-h-[42px]`}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => setControlledValue([])}
              >
                Clear
              </Button>
            )}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Without Chips (Count Only) ──────────────────────────────────── */}
      <Section
        title="Without Chips (Count Only)"
        description='Shows "X selected" instead of chips.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={noChipsValue}
              onValueChange={(values) => setNoChipsValue(values)}
              placeholder="Select fruits..."
              showSelectedChips={false}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled State ──────────────────────────────────────────────── */}
      <Section
        title="Disabled State"
        description="Use disabled to prevent interaction."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={disabledValue}
              onValueChange={(values) => setDisabledValue(values)}
              disabled
              placeholder="Select fruits..."
              maxVisible={2}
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
        description="Show validation errors with error and errorMessage props. Here error follows the value: select a fruit and the message clears."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={errorValue}
              onValueChange={(values) => setErrorValue(values)}
              required
              error={errorValue.length === 0}
              errorMessage="Please select at least one option"
              placeholder="Select fruits..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── With Description ────────────────────────────────────────────── */}
      <Section
        title="With Description"
        description="Use the description prop to show helper text below the label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Favorite Fruits"
              description="Pick one or more fruits you enjoy."
              options={staticOptions}
              value={descriptionValue}
              onValueChange={(values) => setDescriptionValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Success State ─────────────────────────────────────────────────── */}
      <Section
        title="Success State"
        description="Use success and successMessage props to indicate valid selections."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Favorite Fruits"
              options={staticOptions}
              value={successValue}
              onValueChange={(values) => setSuccessValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              success={successValue.length > 0}
              successMessage={`${successValue.length} fruit${successValue.length === 1 ? "" : "s"} selected`}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Native Form Participation ───────────────────────────────────── */}
      <Section
        title="Native Form Participation"
        description="When name is set, a hidden input is rendered so the value participates in native form submissions and FormData."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
            }}
            className="flex flex-wrap items-end gap-4"
          >
            <div className="w-full sm:w-72">
              <MultiSelectDropdown
                name="fruits"
                label="Fruits"
                options={staticOptions}
                value={formIntegrationValue}
                onValueChange={setFormIntegrationValue}
                placeholder="Select fruits..."
                maxVisible={2}
                classes={c.dropdown}
              />
            </div>
            <Button type="submit" className={`${c.btn} min-h-[42px]`}>
              Submit
            </Button>
          </form>
          <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
            onSubmit: {formSubmit}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Without Chevron ─────────────────────────────────────────────── */}
      <Section
        title="Without Chevron"
        description="Hide the dropdown chevron icon."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={noChevronValue}
              onValueChange={(values) => setNoChevronValue(values)}
              showChevron={false}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Full Width ──────────────────────────────────────────────────── */}
      <Section
        title="Full Width"
        description="Use fullWidth to stretch to the container."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={fullWidthValue}
              onValueChange={(values) => setFullWidthValue(values)}
              fullWidth
              placeholder="Select fruits..."
              maxVisible={3}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Scroll Lock ─────────────────────────────────────────────────── */}
      <Section
        title="Scroll Lock"
        description="By default, the page remains scrollable when the dropdown is open. Set lockScroll to lock body scroll while open."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <DemoLabel isDarkMode={dark}>Default: the page still scrolls</DemoLabel>
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={scrollUnlockedValue}
              onValueChange={setScrollUnlockedValue}
              placeholder="Select fruits"
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
          <div className="w-full sm:max-w-72">
            <DemoLabel isDarkMode={dark}>lockScroll: the page stays put</DemoLabel>
            <MultiSelectDropdown
              label="Vegetables"
              options={vegetableOptions}
              value={scrollLockValue}
              onValueChange={setScrollLockValue}
              placeholder="Select vegetables"
              lockScroll
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Style Variants ──────────────────────────────────────────────── */}
      <Section
        title="Style Variants"
        description="Different visual treatments using the classes prop — borderless, bottom-border-only, ghost, and pill styles."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div>
            <p id="multi-select-dropdown-style-default" className={`mb-2 ${c.label}`}>Default (bordered)</p>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-style-default"
                options={staticOptions}
                value={variantDefaultValue}
                onValueChange={setVariantDefaultValue}
                placeholder="Select..."
                maxVisible={2}
                classes={c.dropdown}
              />
            </div>
          </div>
          <div>
            <p id="multi-select-dropdown-style-borderless" className={`mb-2 ${c.label}`}>Borderless</p>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-style-borderless"
                options={staticOptions}
                value={variantBorderlessValue}
                onValueChange={setVariantBorderlessValue}
                placeholder="Select..."
                maxVisible={2}
                classes={{
                  ...c.dropdown,
                  trigger: `flex items-center gap-2 w-full px-3 py-2 rounded-cl-md border-0 transition-colors cursor-pointer min-h-[42px] bg-cl-bg-hover text-cl-text hover:bg-cl-bg-hover data-[placeholder]:text-cl-text-tertiary`,
                  value:
                    "flex-1 flex items-center gap-1 min-w-0 overflow-hidden",
                }}
              />
            </div>
          </div>
          <div>
            <p id="multi-select-dropdown-style-bottom-border" className={`mb-2 ${c.label}`}>Bottom border only</p>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-style-bottom-border"
                options={staticOptions}
                value={variantBottomValue}
                onValueChange={setVariantBottomValue}
                placeholder="Select..."
                maxVisible={2}
                classes={{
                  ...c.dropdown,
                  trigger: `flex items-center gap-2 w-full px-1 py-2 border-0 border-b-2 rounded-none transition-colors cursor-pointer min-h-[42px] border-cl-border-input text-cl-text hover:border-cl-border-input-hover focus-visible:ring-0 focus-visible:border-cl-accent data-[placeholder]:text-cl-text-tertiary`,
                  value:
                    "flex-1 flex items-center gap-1 min-w-0 overflow-hidden",
                }}
              />
            </div>
          </div>
          <div>
            <p id="multi-select-dropdown-style-ghost" className={`mb-2 ${c.label}`}>Ghost</p>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-style-ghost"
                options={staticOptions}
                value={variantGhostValue}
                onValueChange={setVariantGhostValue}
                placeholder="Select..."
                maxVisible={2}
                classes={{
                  ...c.dropdown,
                  trigger: `flex items-center gap-2 w-full px-3 py-2 rounded-cl-md border-0 bg-transparent transition-colors cursor-pointer min-h-[42px] text-cl-text-secondary hover:bg-cl-bg-hover data-[placeholder]:text-cl-text-tertiary`,
                  value:
                    "flex-1 flex items-center gap-1 min-w-0 overflow-hidden",
                }}
              />
            </div>
          </div>
          <div>
            <p id="multi-select-dropdown-style-pill" className={`mb-2 ${c.label}`}>Pill</p>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-style-pill"
                options={staticOptions}
                value={variantPillValue}
                onValueChange={setVariantPillValue}
                placeholder="Select..."
                maxVisible={2}
                classes={{
                  ...c.dropdown,
 trigger: `flex items-center gap-2 px-4 py-2 rounded-full transition-colors cursor-pointer min-h-[42px] border border-cl-border bg-cl-bg-panel text-cl-text hover:border-cl-border-input-hover shadow-sm data-[placeholder]:text-cl-text-tertiary`,
                  value:
                    "flex-1 flex items-center gap-1 min-w-0 overflow-hidden",
                }}
              />
            </div>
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
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>
                <span dir="ltr">dropdownSide=&quot;bottom&quot; (default)</span>
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={posBotValue}
                  onValueChange={setPosBotValue}
                  dropdownSide="bottom"
                  placeholder="Opens below..."
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                <span dir="ltr">dropdownSide=&quot;top&quot;</span>
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={posTopValue}
                  onValueChange={setPosTopValue}
                  dropdownSide="top"
                  placeholder="Opens above..."
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div dir="auto" className={c.note}>
          The dropdown renders via a React Portal into document.body (or a
          custom container via portalContainer), so it is never clipped by
          overflow: hidden ancestors. Position updates react to window resize,
          scroll, container resize (via ResizeObserver), and iOS Safari virtual
          keyboard changes (via visualViewport).
        </div>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide (forced bottom)
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={forceBotValue}
                  onValueChange={setForceBotValue}
                  dropdownSide="bottom"
                  forceDropdownSide
                  placeholder="Always opens below..."
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide (forced top)
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={forceTopValue}
                  onValueChange={setForceTopValue}
                  dropdownSide="top"
                  forceDropdownSide
                  placeholder="Always opens above..."
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div dir="auto" className={c.note}>
          When forceDropdownSide is true, the dropdown will always open in
          the specified direction regardless of available viewport space.
        </div>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide + lockScroll
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={forceLockValue}
                  onValueChange={setForceLockValue}
                  dropdownSide="bottom"
                  forceDropdownSide
                  lockScroll
                  placeholder="Select fruits"
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div dir="auto" className={c.note}>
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
            <div
              ref={setPortalEl}
              className={`relative min-h-[60px] rounded-cl-md border-2 border-dashed p-3 border-cl-border-input bg-cl-bg-hover`}
            >
              <p
                dir="auto"
                className={`text-xs text-cl-text-tertiary`}
              >
                {portalOpen
                  ? "Portal target: the open list's element is now a child of this box in the DOM. It is still positioned against the trigger below, so it paints there, not here."
                  : "Portal target: open the list below and its element is mounted inside this box in the DOM, while it stays positioned against the trigger."}
              </p>
            </div>
            <div className="w-full sm:max-w-72">
              <MultiSelectDropdown
                options={staticOptions}
                value={portalValue}
                onValueChange={setPortalValue}
                open={portalOpen}
                onOpenChange={setPortalOpen}
                placeholder="Select fruits"
                maxVisible={2}
                portalContainer={portalEl}
                classes={c.dropdown}
                aria-label="Fruits"
              />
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
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={keepMountedValue}
              onValueChange={setKeepMountedValue}
              keepMounted
              placeholder="Select fruits..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Dropdown Gap ─────────────────────────────────────────── */}
      <Section
        title="Custom Dropdown Gap"
        description="Control the gap between the trigger and dropdown with dropdownOffset (pixels). Default is 4."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>No gap (0px)</DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={noGapValue}
                  onValueChange={setNoGapValue}
                  dropdownOffset={0}
                  maxVisible={2}
                  placeholder="No gap..."
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Large gap (16px)</DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  label="Fruits"
                  options={staticOptions}
                  value={customGapValue}
                  onValueChange={setCustomGapValue}
                  dropdownOffset={16}
                  placeholder="Large gap..."
                  maxVisible={2}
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
        description="Control the z-index of the dropdown portal with dropdownZIndex. Default is 50. Raise it when the open list must paint above your own layers at 50 or more, such as a sticky header or a modal; this one opens at 9999."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={zIndexValue}
              onValueChange={setZIndexValue}
              dropdownZIndex={9999}
              placeholder="Select (z-index: 9999)..."
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Form Integration (onBlur / onFocus) ─────────────────────────── */}
      <Section
        title="Form Integration (onBlur / onFocus)"
        description="Use onBlur and onFocus for integration with form libraries like React Hook Form or Formik."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={focusDemoValue}
              onValueChange={setFocusDemoValue}
              placeholder="Focus or blur me..."
              onFocus={(event) => setFocusMessage(`Dropdown focused: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              onBlur={(event) => setFocusMessage(`Dropdown blurred: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              maxVisible={2}
              classes={c.dropdown}
            />
          </div>
          {focusMessage && (
            <p
              className={`w-full text-sm mt-2 text-cl-accent`}
              data-demo-action
            >
              {focusMessage}
            </p>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── Custom KeyDown Handler ──────────────────────────────────────── */}
      <Section
        title="Custom KeyDown Handler"
        description="Provide onKeyDown to intercept or extend keyboard behavior. Call preventDefault() to override internal behavior."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={customKeyDownValue}
              onValueChange={setCustomKeyDownValue}
              placeholder="Try pressing 'x'..."
              maxVisible={2}
              onKeyDown={(e) => {
                if (e.key === "x" || e.key === "X") {
                  e.preventDefault();
                  setKeyDownMessage("You pressed 'x' - custom handler!");
                  setTimeout(() => setKeyDownMessage(""), 2000);
                }
              }}
              classes={c.dropdown}
            />
          </div>
          {keyDownMessage && (
            <p
              className={`w-full text-sm mt-2 text-cl-success`}
            >
              {keyDownMessage}
            </p>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── className, style & aria-label ───────────────────────────────── */}
      <Section
        title="className, style & aria-label"
        description="Use className for root, style for inline styles, and aria-label to customize the listbox accessible label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel isDarkMode={dark}>className (root): a dashed frame around the field</DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  aria-label="Fruits"
                  options={staticOptions}
                  value={classNameDemoValue}
                  onValueChange={setClassNameDemoValue}
                  placeholder="Select fruits..."
                  className="rounded-cl-lg border border-dashed border-cl-accent p-2"
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                style (inline on root): maxWidth 288px, centred
              </DemoLabel>
              <div className="w-full">
                <MultiSelectDropdown
                  aria-label="Fruits"
                  options={staticOptions}
                  value={classNameStyleValue}
                  onValueChange={setClassNameStyleValue}
                  placeholder="Select fruits..."
                  style={{ maxWidth: "288px", margin: "0 auto" }}
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                <span dir="ltr">aria-label=&quot;Fruit options&quot;</span>
              </DemoLabel>
              <div className="w-full sm:max-w-72">
                <MultiSelectDropdown
                  options={staticOptions}
                  value={ariaLabelDemoValue}
                  onValueChange={setAriaLabelDemoValue}
                  placeholder="Select fruits..."
                  aria-label="Fruit options"
                  maxVisible={2}
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Dark Theme ──────────────────────────────────────────────────── */}
      <Section
        title="Dark Theme"
        description="A fixed dark palette set through classes. It stays dark whatever the site theme is, so it stands out in the light theme; in the dark theme it sits close to the default."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              aria-label="Fruits"
              options={staticOptions}
              value={darkThemeValue}
              onValueChange={(values) => setDarkThemeValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={{
                ...c.dropdown,
                trigger:
                  "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent min-h-[42px] data-[placeholder]:text-white/60",
                content:
                  "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
                item:
                  "flex items-center gap-2 px-3 py-2 cursor-pointer text-white hover:bg-white/[0.08] transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
                icon:
                  "w-4 h-4 shrink-0 transition-transform duration-200 text-white/60",
                itemControl:
                  "w-4 h-4 shrink-0 border border-white/30 rounded flex items-center justify-center",
                chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-white/[0.10] text-white rounded-cl-md shrink-0 max-w-[100px]",
                chipRemoveTrigger:
                  "w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed text-white/70 hover:text-white",
                count:
                  "inline-flex items-center px-2 py-0.5 text-xs bg-white/[0.10] text-white/80 rounded-cl-md shrink-0",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Blue Theme ──────────────────────────────────────────────────── */}
      <Section
        title="Blue Theme"
        description="Custom color scheme example using the brand accent."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              aria-label="Fruits"
              options={staticOptions}
              value={purpleThemeValue}
              onValueChange={(values) => setPurpleThemeValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={{
                ...c.dropdown,
                trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start border rounded-cl-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent min-h-[42px] border-cl-border-input-focus bg-cl-accent/10 text-cl-text hover:border-cl-border-input-focus data-[placeholder]:text-cl-text-tertiary`,
                value:
                  "flex-1 flex items-center gap-1.5 flex-wrap min-w-0",
                content: `rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-accent)_10%,var(--color-cl-bg-elevated))] border border-cl-border-input-focus`,
                item: `flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed text-cl-accent-hover hover:bg-cl-accent/10`,
                icon: `w-4 h-4 shrink-0 transition-transform duration-200 text-cl-accent`,
                itemControl: `w-4 h-4 shrink-0 border rounded flex items-center justify-center border-cl-border-input-focus`,
                chip: `inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-[100px] bg-cl-accent/10 text-cl-text`,
                chipRemoveTrigger: `w-3 h-3 shrink-0 cursor-pointer disabled:cursor-not-allowed hover:text-cl-accent`,
                count: `inline-flex items-center px-2 py-0.5 text-xs rounded-cl-md shrink-0 bg-cl-accent/10 text-cl-text`,
                label: `block text-sm font-medium mb-1 text-cl-accent`,
                message: `text-sm mt-1 text-cl-accent`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Checkbox - Green Rounded ─────────────────────────────── */}
      <Section
        title="Custom Checkbox - Green Rounded"
        description="Override checkbox classes for custom styling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              aria-label="Fruits"
              options={staticOptions}
              value={greenCheckboxValue}
              onValueChange={(values) => setGreenCheckboxValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={{
                ...c.dropdown,
                itemControl: `w-4 h-4 shrink-0 border rounded-full flex items-center justify-center border-cl-success text-cl-success data-[checked]:bg-cl-success data-[checked]:text-cl-bg-panel`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Checkbox - Orange Square ─────────────────────────────── */}
      <Section
        title="Custom Checkbox - Orange Square"
        description="Another checkbox style variant."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              aria-label="Fruits"
              options={staticOptions}
              value={orangeCheckboxValue}
              onValueChange={(values) => setOrangeCheckboxValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              classes={{
                ...c.dropdown,
                itemControl:
                  "w-5 h-5 shrink-0 border-2 border-cl-warning rounded-cl-sm flex items-center justify-center",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Checkbox Icon ────────────────────────────────────────── */}
      <Section
        title="Custom Checkbox Icon"
        description="Replace the default check icon with a star."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              aria-label="Fruits"
              options={staticOptions}
              value={customIconValue}
              onValueChange={(values) => setCustomIconValue(values)}
              placeholder="Select fruits..."
              maxVisible={2}
              checkboxIcon={
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              }
              classes={{
                ...c.dropdown,
                itemControl:
                  "w-4 h-4 shrink-0 border border-cl-warning rounded flex items-center justify-center",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Shimmer Count Variations ────────────────────────────────────── */}
      <Section
        title="Shimmer Count Variations"
        description="Control the number of shimmer items during loading with shimmerCount."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex w-full flex-wrap gap-8">
            <div className="w-full sm:w-72">
              <DemoLabel id="multi-select-dropdown-shimmer-3" isDarkMode={dark}>3 shimmer items</DemoLabel>
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-shimmer-3"
                options={[]}
                value={[]}
                onValueChange={() => {}}
                placeholder="Loading..."
                loading
                shimmerCount={3}
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-72">
              <DemoLabel id="multi-select-dropdown-shimmer-8" isDarkMode={dark}>8 shimmer items</DemoLabel>
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-shimmer-8"
                options={[]}
                value={[]}
                onValueChange={() => {}}
                placeholder="Loading..."
                loading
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
        description="When no options are available, emptyContent is shown."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="flex flex-wrap gap-8">
            <div className="w-full sm:max-w-72">
              <DemoLabel id="multi-select-dropdown-empty-default" isDarkMode={dark}>Default emptyContent</DemoLabel>
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-empty-default"
                options={[]}
                value={[]}
                onValueChange={() => {}}
                placeholder="No options..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:max-w-72">
              <DemoLabel id="multi-select-dropdown-empty-custom" isDarkMode={dark}>Custom emptyContent</DemoLabel>
              <MultiSelectDropdown
                aria-labelledby="multi-select-dropdown-empty-custom"
                options={[]}
                value={[]}
                onValueChange={() => {}}
                placeholder="Select an item"
                emptyContent={
                  <span className="flex flex-col items-center gap-1 py-2">
                    <span
                      className={`text-lg text-cl-text-tertiary`}
                    >
                      📭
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
        description="Label, required, custom chevron, chips, and classes together."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <MultiSelectDropdown
              label="Favorite Fruits"
              required
              options={staticOptions}
              value={combinedValue}
              onValueChange={setCombinedValue}
              placeholder="Select fruits..."
              maxVisible={3}
              chevronIcon={<CustomChevronIcon className="w-4 h-4" />}
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div dir="auto" className={c.note}>
          This dropdown combines a label, the required indicator, a custom
          chevron icon and chips: select a few fruits to see them.
        </div>
      </Section>

      {/* ─── Keyboard Navigation ─────────────────────────────────────────── */}
      <Section
        title="Try it: Keyboard Navigation"
        description="Full keyboard support for accessible interaction."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <MultiSelectDropdown
              label="Fruits"
              options={staticOptions}
              value={keyboardDemoValue}
              onValueChange={setKeyboardDemoValue}
              placeholder="Try keyboard navigation..."
              classes={c.dropdown}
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
          <FormDemo onEmpty="Submit with nothing selected: a required field needs one value, so the submit is blocked and focus moves to the trigger. It submits one entry per selected value, as a native multiple select does.">
            <MultiSelectDropdown name="fruits" label="Fruits" required options={[{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }, { value: "c", label: "Cherry" }]} />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── When loading fails ──────────────────────────────────────────── */}
      <Section
        title="When loading fails"
        description="A load that rejects reaches onLoadError, which sets error and errorMessage; the field announces the message. Opening the list again loads again. Make the next load fail, be slow (the loading rows show, and loadingContent is announced) or return nothing (emptyContent shows); each applies to one load."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full space-y-4">
            <div className="w-full sm:max-w-sm">
              <MultiSelectDropdown
                label="Toppings"
                placeholder="Choose toppings"
                loadOptions={toppings.load}
                loadOnOpen
                onLoadError={toppings.onLoadError}
                error={toppings.error !== null}
                errorMessage={toppings.error}
                loadingContent="Loading toppings…"
                emptyContent="No toppings to show."
              />
            </div>
            <NextLoadControl loader={toppings} />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Uncontrolled ────────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled"
        description="defaultValue sets the first selection and defaultOpen opens the list on first render; after that each keeps its own state, with none in the page. Mount again renders both afresh, so you can watch Sauces open on its own."
        isDarkMode={dark}
      >
        {/* The Sauces list opens when the page loads, far above this section,
            and the first click anywhere closes it, so a reader would never see
            defaultOpen at work. A new key on the wrapper mounts both again. A
            plain <button>, not the library's, so it stays out of the snippet.
            The wrapper's bottom padding holds the three-option list it opens
            with, which would otherwise lie over Show code and the next
            heading (as Dropdown's Starts open does with min-h-56). */}
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setUncontrolledRun((n) => n + 1)}
            className={c.btn}
          >
            Mount again
          </button>
        </div>
        <DemoWrapper key={uncontrolledRun} isDarkMode={dark} layout="block" className="pb-28">
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <div className="w-full sm:max-w-xs">
              <MultiSelectDropdown
                label="Toppings"
                options={[
                  { value: "basil", label: "Basil" },
                  { value: "olive", label: "Olive" },
                  { value: "pepper", label: "Pepper" },
                ]}
                defaultValue={["olive", "basil"]}
              />
            </div>
            <div className="w-full sm:max-w-xs">
              <MultiSelectDropdown
                label="Sauces"
                options={[
                  { value: "pesto", label: "Pesto" },
                  { value: "tomato", label: "Tomato" },
                  { value: "white", label: "White" },
                ]}
                defaultOpen
              />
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
          route="/preview/MultiSelectDropdown/phone"
          lookFor="The chips fit the field, and the open list fits the screen's width."
        />
      </Section>

      <ComponentDocs name="MultiSelectDropdown" />

      {/* ─── Accessibility ───────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Use `value` (array) with `onValueChange` for controlled multi-select. Chips and overflow are presentation—keep canonical values in parent state."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Select-all vs partial selection—align with your data model and SR semantics.",
          "Large lists may require virtualization or search (see Searchable variant).",
          "With `name`, a native form post gets one entry per selected value, as a multiple select does; send JSON yourself if your API wants an array.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `label` or `aria-label` on the trigger.",
          "Announce selection counts where helpful for screen readers.",
          "Limit max selections in product logic when required.",
        ]}
        donts={[
          "Do not allow duplicate selections in the value array.",
          "Do not omit keyboard access to chip removal.",
          "Do not overload chips with primary navigation actions.",
        ]}
      />

      <CopyPasteBlock name="MultiSelectDropdown" />
    </div>
  );
};

export default MultiSelectDropdownDemo;
