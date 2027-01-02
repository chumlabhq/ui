import type { SearchableDropdownClasses } from "../../components/SearchableDropdown/index.js";
import {
  useState,
  useCallback } from "react";
import { SearchableDropdown } from "../../components/SearchableDropdown/index.js";
import { CountryFlag } from "../../components/CountryFlag/index.js";
import type { SearchableDropdownOption } from "../../components/SearchableDropdown/index.js";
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
const searchCountries = (query: string): Promise<Country[]> => {
  const q = query.trim().toLowerCase();
  return withLatency(q ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(q)) : []);
};

const fruitOptions: SearchableDropdownOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
  { value: "kiwi", label: "Kiwi" },
  { value: "lemon", label: "Lemon" },
];

/** The custom trigger's picture of each fruit, so it shows the one chosen. */
const FRUIT_EMOJI: Record<string, string> = {
  apple: "🍎",
  banana: "🍌",
  cherry: "🍒",
  date: "🌴",
  elderberry: "🫐",
  fig: "🟣",
  grape: "🍇",
  honeydew: "🍈",
  kiwi: "🥝",
  lemon: "🍋",
};

const countryOptions: SearchableDropdownOption[] = [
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

const statusOptions: SearchableDropdownOption[] = [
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

const disabledItemOptions: SearchableDropdownOption[] = [
  { value: "option1", label: "Available Option 1" },
  { value: "option2", label: "Disabled Option", disabled: true },
  { value: "option3", label: "Available Option 2" },
  { value: "option4", label: "Disabled Option 2", disabled: true },
  { value: "option5", label: "Available Option 3" },
];

const StarIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className={className}
    aria-hidden="true"
    width={16}
    height={16}
  >
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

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
    {/* A solid caret, pointing one way so the component's turn while open
        still reads as open and closed. */}
    <path d="M5.5 7.5h9a.5.5 0 01.38.82l-4.5 5.25a.5.5 0 01-.76 0l-4.5-5.25a.5.5 0 01.38-.82z" />
  </svg>
);

const getClasses = () => ({
  dropdown: {
    trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent`,
    content: `rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border`,
    searchIcon: `w-4 h-4 shrink-0 text-cl-text-tertiary`,
    label: `block text-sm font-medium mb-1 text-cl-text-secondary`,
  } satisfies SearchableDropdownClasses,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

const darkTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-[#2a2f3a] bg-[#0a0d12] text-white data-[placeholder]:text-white/60 hover:bg-[#11151c] focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  value: "flex-1 truncate",
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[#0a0d12] border border-[#2a2f3a]",
  searchControl: "border-b border-[#2a2f3a] bg-[#0a0d12]",
  searchInput: "text-white placeholder:text-white/50",
  searchIcon: "w-4 h-4 shrink-0 text-white/60",
  item:
    "text-white hover:bg-white/[0.08] data-[highlighted]:bg-white/[0.08] data-[selected]:bg-white/[0.12] data-[selected]:font-medium",
  icon: "text-white/60",
  itemIndicator: "text-cl-accent",
  empty: "text-white/60",
} satisfies SearchableDropdownClasses;

const warmTheme = {
  trigger:
    "flex items-center justify-between gap-2 w-full px-3 py-2 text-start border border-cl-warning rounded-cl-md bg-cl-warning/15 text-cl-text data-[placeholder]:text-cl-text-secondary hover:bg-cl-warning/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-warning",
  // The menu floats over page content, so its background has to be opaque -
  // a translucent tint lets the text underneath bleed through. color-mix keeps
  // the warm wash while compositing it onto the elevated surface.
  content:
    "rounded-cl-md shadow-lg overflow-hidden bg-[color-mix(in_oklab,var(--color-cl-warning)_15%,var(--color-cl-bg-elevated))] border border-cl-warning",
  searchControl: "border-b border-cl-warning bg-transparent focus-within:shadow-[inset_0_-2px_0_0_var(--color-cl-warning)]",
  searchInput: "text-cl-text placeholder:text-cl-text-secondary",
  searchIcon: "w-4 h-4 shrink-0 text-cl-warning",
  item:
    "text-cl-text hover:bg-cl-warning/25 data-[highlighted]:bg-cl-warning/25 data-[selected]:bg-cl-warning/30 data-[selected]:font-medium",
  icon: "text-cl-warning",
  itemIndicator: "text-cl-warning",
  empty: "text-cl-text-secondary",
} satisfies SearchableDropdownClasses;

/** What a good search of the cities returns; declared here so its identity holds across renders. */
const CITY_LIST = ["Amsterdam", "Barcelona", "Berlin", "Dublin", "Lisbon", "London", "Lyon", "Madrid", "Paris", "Prague", "Rome", "Vienna"];
const answerCities = (query: string) =>
  CITY_LIST.filter((city) => city.toLowerCase().includes(query.toLowerCase())).map((city) => ({ value: city.toLowerCase(), label: city }));

const SearchableDropdownDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const cities = useFakeLoader(answerCities, "Couldn't search the cities. Type again to retry.");
  const c = getClasses();

  const [basicValue, setBasicValue] = useState<string | null>(null);
  const [countryValue, setCountryValue] = useState<string | null>(null);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [statusValue, setStatusValue] = useState<string | null>(null);
  const [disabledItemValue, setDisabledItemValue] = useState<string | null>(
    null,
  );
  const [disabledValue] = useState<string | null>("apple");
  const [errorValue, setErrorValue] = useState<string | null>(null);
  const [labeledValue, setLabeledValue] = useState<string | null>(null);
  const [asyncCountryValue, setAsyncCountryValue] = useState<string | null>(
    null,
  );
  const [asyncStaticInitialValue, setAsyncStaticInitialValue] = useState<
    string | null
  >(null);
  const [asyncPrefetchValue, setAsyncPrefetchValue] = useState<string | null>(
    null,
  );
  const [asyncLoadError, setAsyncLoadError] = useState("no error");
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [customSelectedValue, setCustomSelectedValue] = useState<string | null>(
    null,
  );
  const [noIconValue, setNoIconValue] = useState<string | null>(null);
  const [darkThemeValue, setDarkThemeValue] = useState<string | null>(null);
  const [warmThemeValue, setWarmThemeValue] = useState<string | null>(null);
  const [clearableValue, setClearableValue] = useState<string | null>(null);
  const [noSearchValue, setNoSearchValue] = useState<string | null>(null);
  const [fullWidthValue, setFullWidthValue] = useState<string | null>(null);
  const [requiredValue, setRequiredValue] = useState<string | null>(null);
  const [keepMountedValue, setKeepMountedValue] = useState<string | null>(null);
  const [formIntegrationValue, setFormIntegrationValue] = useState<
    string | null
  >(null);
  const [renderTriggerValue, setRenderTriggerValue] = useState<string | null>(
    null,
  );
  const [posTopValue, setPosTopValue] = useState<string | null>(null);
  const [posBotValue, setPosBotValue] = useState<string | null>(null);
  const [forceBotValue, setForceBotValue] = useState<string | null>(null);
  const [forceTopValue, setForceTopValue] = useState<string | null>(null);
  const [forceLockValue, setForceLockValue] = useState<string | null>(null);
  const [focusBlurValue, setFocusBlurValue] = useState<string | null>(null);
  const [noChevronValue, setNoChevronValue] = useState<string | null>(null);
  const [customChevronValue, setCustomChevronValue] = useState<string | null>(
    null,
  );
  const [customGapValue, setCustomGapValue] = useState<string | null>(null);
  const [zIndexValue, setZIndexValue] = useState<string | null>(null);
  const [customClearIconValue, setCustomClearIconValue] = useState<
    string | null
  >("apple");
  const [customCheckIconValue, setCustomCheckIconValue] = useState<
    string | null
  >(null);
  const [customKeyDownValue, setCustomKeyDownValue] = useState<string | null>(
    null,
  );
  const [classNameStyleValue, setClassNameStyleValue] = useState<string | null>(
    null,
  );
  const [descriptionValue, setDescriptionValue] = useState<string | null>(null);
  const [successValue, setSuccessValue] = useState<string | null>(null);

  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlledValue, setControlledValue] = useState<string | null>(null);
  const [focusMessage, setFocusMessage] = useState<string>("");
  const [keyDownMessage, setKeyDownMessage] = useState<string>("");

  const mapCountryToOption = useCallback(
    (country: Country): SearchableDropdownOption => ({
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
              {country.capital || country.region}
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

  const handleAsyncSearch = useCallback(
    async (query: string): Promise<SearchableDropdownOption[]> => {
      const data = await searchCountries(query);
      return data.slice(0, 10).map(mapCountryToOption);
    },
    [mapCountryToOption],
  );

  const handleLoadInitialOptions = useCallback(async (): Promise<
    SearchableDropdownOption[]
  > => {
    const data = await fetchCountries();
    const codes = ["US", "GB", "DE", "FR", "JP", "CA", "AU", "IN", "BR", "IT"];
    return codes
      .map((code) => data.find((c) => c.code === code))
      .filter((c): c is Country => c !== undefined)
      .map(mapCountryToOption);
  }, [mapCountryToOption]);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Searchable Dropdown"
        description="A fully accessible searchable select component with real-time filtering. Supports synchronous static options and asynchronous search with debouncing. Built on the same architecture as Dropdown with portal rendering, keyboard navigation, and complete customization."
        code={`import { SearchableDropdown } from "@chumlab/ui/searchable-dropdown";`}
      />

      <SetupNote />

      <ComponentAnatomy name="SearchableDropdown" />

      {/* ─── Basic Usage ─────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="Standard searchable dropdown with string options."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            {/* Basic usage — works out-of-the-box with built-in styles */}
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={basicValue}
              onValueChange={(value) => setBasicValue(value)}
              placeholder="Search fruits..."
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
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Search fruits..."
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Selected</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="banana"
                placeholder="Search fruits..."
                classes={c.dropdown}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Disabled</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="cherry"
                disabled
                placeholder="Search fruits..."
                classes={{
                  ...c.dropdown,
                  trigger: `${c.dropdown.trigger} opacity-50 cursor-not-allowed`,
                }}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Error state</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                placeholder="Search fruits..."
                error
                errorMessage="This field is required"
                classes={{
                  ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-error focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error`,
                }}
              />
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>Loading state</DemoLabel>
              <SearchableDropdown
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
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                defaultValue="grape"
                clearable
                placeholder="Search fruits..."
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              defaultValue="cherry"
              placeholder="Search fruits..."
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
          {/* Wraps, and the field keeps its width: sized by its content, the
              row shrank the trigger to the value (72 px for "Fig") and at
              320 px ran the Open button off the card. */}
          <div className="w-full flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-64">
              <SearchableDropdown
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
            <Button
              size="sm"
              className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setControlledOpen(!controlledOpen)}
            >
              {controlledOpen ? "Close" : "Open"}
            </Button>
            {controlledValue && (
              <Button
                size="sm"
                className="rounded-cl-md bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover pointer-coarse:min-h-11"
                onClick={() => setControlledValue(null)}
              >
                Clear
              </Button>
            )}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Clearable ───────────────────────────────────────────────────── */}
      <Section
        title="Clearable"
        description="When clearable is true, a clear button appears after selection. Press Delete/Backspace on the trigger to clear."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={clearableValue}
              onValueChange={(v) => setClearableValue(v)}
              clearable
              placeholder="Search (clearable)..."
              classes={c.dropdown}
            />
          </div>
          {clearableValue && (
            <p
              className={`w-full text-sm mt-2 text-cl-accent`}
            >
              Selected: {clearableValue}
            </p>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── Custom Trigger ──────────────────────────────────────────────── */}
      <Section
        title="Custom Trigger (renderTrigger)"
        description="Use renderTrigger to fully customize the trigger element while retaining all keyboard and ARIA behavior."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-72">
            <SearchableDropdown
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
                  className={`flex items-center gap-3 w-full px-4 py-3 text-start rounded-cl-lg border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent ${isOpen ? ("border-cl-border-input-focus bg-cl-bg-input text-cl-text shadow-lg") : "border-cl-border-input bg-cl-bg-input text-cl-text hover:border-cl-border-input-hover"} cursor-pointer`}
                >
                  <span
                    aria-hidden="true"
                    className={`text-xl ${selectedOption ? "" : "opacity-50"}`}
                  >
                    {(selectedOption && FRUIT_EMOJI[selectedOption.value]) ?? "🔍"}
                  </span>
                  <span className="flex-1 truncate font-medium">
                    {selectedOption?.label ?? placeholder}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${isOpen ? ("bg-cl-accent/10 text-cl-text") : "bg-cl-bg-hover text-cl-text-secondary"}`}
                  >
                    {isOpen ? "Open" : "Closed"}
                  </span>
                </button>
              )}
            />
          </div>
        </DemoWrapper>
        <div className={c.note}>
          <p className="font-semibold mb-1">
            Important: renderTrigger must return a {"<button>"} element
          </p>
          <p>
            The first argument includes type=&quot;button&quot;, so spreading it
            prevents accidental form submission; the state you draw from is the
            second argument. Return a native {"<button>"} for listbox accessibility.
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
            <SearchableDropdown
              label="Country"
              options={countryOptions}
              value={countryValue}
              onValueChange={(v) => setCountryValue(v)}
              placeholder="Search countries..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Async Search ────────────────────────────────────────────────── */}
      <Section
        title="Async Search"
        description="Use searchOptions to fetch options asynchronously. Results are debounced and a shimmer skeleton displays while loading."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <SearchableDropdown
              label="Country"
              value={asyncCountryValue}
              onValueChange={(v) => setAsyncCountryValue(v)}
              placeholder="Search countries..."
              searchPlaceholder="Type a country name..."
              searchOptions={handleAsyncSearch}
              searchDebounce={300}
              emptyContent="No countries found"
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <p
          className={`text-sm mt-2 text-cl-text-secondary`}
        >
          Type to search the country list: the list stays empty until you do,
          with no &quot;No countries found&quot; before anything is searched.
          Results are debounced (300ms) and arrive after a simulated 400 ms
          delay.
        </p>
      </Section>

      {/* ─── Async with Static Initial Options ───────────────────────────── */}
      <Section
        title="Async with Static Initial Options"
        description="Combine searchOptions with initialOptions to show static options before the user starts typing."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <SearchableDropdown
              label="Country"
              value={asyncStaticInitialValue}
              onValueChange={(v) => setAsyncStaticInitialValue(v)}
              placeholder="Select or search countries..."
              searchOptions={handleAsyncSearch}
              initialOptions={countryOptions}
              searchDebounce={300}
              emptyContent="No countries found"
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <p
          className={`text-sm mt-2 text-cl-text-secondary`}
        >
          Shows static initial options, then switches to async search when user
          types.
        </p>
      </Section>

      {/* ─── Async with Dynamic Prefetch ─────────────────────────────────── */}
      <Section
        title="Async with Dynamic Prefetch"
        description="Use loadInitialOptions with loadInitialOnOpen to fetch options when the dropdown first opens."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <SearchableDropdown
              label="Country"
              value={asyncPrefetchValue}
              onValueChange={(v) => setAsyncPrefetchValue(v)}
              placeholder="Select or search countries..."
              searchOptions={handleAsyncSearch}
              loadInitialOptions={handleLoadInitialOptions}
              loadInitialOnOpen
              searchDebounce={300}
              emptyContent="No countries found"
              onLoadError={(err) => setAsyncLoadError(err instanceof Error ? err.message : String(err))}
              classes={c.dropdown}
            />
            <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
              onLoadError: {asyncLoadError}
            </div>
          </div>
        </DemoWrapper>
        <p
          className={`text-sm mt-2 text-cl-text-secondary`}
        >
          Fetches popular countries on first open. Shows shimmer while loading.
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
            <SearchableDropdown
              label="Status"
              options={statusOptions}
              value={statusValue}
              onValueChange={(v) => setStatusValue(v)}
              placeholder="Search status..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Selected State & Icon ────────────────────────────────── */}
      <Section
        title="Custom Selected State & Icon"
        description="Customize the selected indicator with selectedIcon, or hide it with showSelectedIcon={false}."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>Star icon</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                value={customSelectedValue}
                onValueChange={(v) => setCustomSelectedValue(v)}
                placeholder="Search with star..."
                selectedIcon={
                  <StarIcon
                    className={`w-4 h-4 shrink-0 text-cl-text`}
                  />
                }
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>No icon</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                value={noIconValue}
                onValueChange={(v) => setNoIconValue(v)}
                placeholder="No selected indicator..."
                showSelectedIcon={false}
                classes={{
                  ...c.dropdown,
                }}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Without Search Input ────────────────────────────────────────── */}
      <Section
        title="Without Search Input"
        description="Set showSearch to false to hide the search input. Behaves like Dropdown with keyboard type-ahead."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={noSearchValue}
              onValueChange={(v) => setNoSearchValue(v)}
              showSearch={false}
              placeholder="Select a fruit..."
              classes={c.dropdown}
            />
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
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>Dark Theme</DemoLabel>
              <SearchableDropdown
                aria-label="Fruit"
                options={fruitOptions}
                value={darkThemeValue}
                onValueChange={(v) => setDarkThemeValue(v)}
                placeholder="Search fruits..."
                classes={darkTheme}
              />
            </div>
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>Warm Theme</DemoLabel>
              <SearchableDropdown
                aria-label="Fruit"
                options={fruitOptions}
                value={warmThemeValue}
                onValueChange={(v) => setWarmThemeValue(v)}
                placeholder="Search fruits..."
                classes={warmTheme}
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
            <SearchableDropdown
              label="Option"
              options={disabledItemOptions}
              value={disabledItemValue}
              onValueChange={(v) => setDisabledItemValue(v)}
              placeholder="Search options..."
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
            <div className="w-full sm:w-64">
              <SearchableDropdown
                label="Favorite Fruit"
                options={fruitOptions}
                value={labeledValue}
                onValueChange={(v) => setLabeledValue(v)}
                placeholder="Search fruits..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-64">
              <SearchableDropdown
                label="Fruit"
                required
                options={fruitOptions}
                value={requiredValue}
                onValueChange={(v) => setRequiredValue(v)}
                placeholder="Search fruits..."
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
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmit(JSON.stringify([...new FormData(e.currentTarget).entries()]));
            }}
            className="w-full flex flex-wrap items-end gap-4"
          >
            <div className="w-full sm:w-64">
              <SearchableDropdown
                name="fruit"
                label="Fruit"
                options={fruitOptions}
                value={formIntegrationValue}
                onValueChange={(v) => setFormIntegrationValue(v)}
                placeholder="Search fruits..."
                classes={c.dropdown}
              />
            </div>
            <Button type="submit" className={`${c.btn} h-[42px]`}>
              Submit
            </Button>
          </form>
          <div className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
            onSubmit: {formSubmit}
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={disabledValue}
              disabled
              placeholder="Search fruits..."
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={errorValue}
              onValueChange={(v) => setErrorValue(v)}
              required
              error
              errorMessage="This field is required"
              placeholder="Search fruits..."
              classes={{
                ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-error bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-error`,
              }}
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
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Favorite Fruit"
              description="Pick the fruit you enjoy the most."
              options={fruitOptions}
              value={descriptionValue}
              onValueChange={(v) => setDescriptionValue(v)}
              placeholder="Search fruits..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Success State ─────────────────────────────────────────────────── */}
      <Section
        title="Success State"
        description="Use success and successMessage to display a success confirmation. The trigger receives data-valid for custom styling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Favorite Fruit"
              options={fruitOptions}
              value={successValue}
              onValueChange={(v) => setSuccessValue(v)}
              success={!!successValue}
              successMessage={successValue ? "Great choice!" : undefined}
              placeholder="Search fruits..."
              classes={{
                ...c.dropdown,
 trigger: `flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors ${successValue ? ("border-cl-success bg-cl-bg-input text-cl-text focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-success") : "border-cl-border-input bg-cl-bg-input text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent"}`,
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Chevron & No Chevron ──────────────────────────────────── */}
      <Section
        title="Custom Chevron & No Chevron"
        description="Replace the chevron icon or hide it entirely."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full flex flex-wrap gap-8">
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>Custom chevron</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                value={customChevronValue}
                onValueChange={(v) => setCustomChevronValue(v)}
                placeholder="Search fruits..."
                chevronIcon={<CustomChevronIcon className="w-4 h-4" />}
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-64">
              <DemoLabel isDarkMode={dark}>No chevron</DemoLabel>
              <SearchableDropdown
                label="Fruit"
                options={fruitOptions}
                value={noChevronValue}
                onValueChange={(v) => setNoChevronValue(v)}
                showChevron={false}
                placeholder="Search fruits..."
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={fullWidthValue}
              onValueChange={(v) => setFullWidthValue(v)}
              fullWidth
              placeholder="Search fruits..."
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
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>Default: page scrolls</DemoLabel>
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select a fruit"
              classes={c.dropdown}
            />
          </div>
          <div className="w-full sm:max-w-64">
            <DemoLabel isDarkMode={dark}>lockScroll: page stays put</DemoLabel>
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select a fruit"
              lockScroll
              classes={c.dropdown}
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
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>
                dropdownSide=&quot;bottom&quot; (default)
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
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
                <SearchableDropdown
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
        <div className={c.note}>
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
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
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
                <SearchableDropdown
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
        <div className={c.note}>
          When forceDropdownSide is true, the dropdown opens in the specified
          direction and does not flip as the page scrolls. The one exception is
          a side with no room for the search field and two options: then it
          opens on the side with more room.
        </div>
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>
                forceDropdownSide + lockScroll
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
                  label="Fruit"
                  options={fruitOptions}
                  value={forceLockValue}
                  onValueChange={(v) => setForceLockValue(v)}
                  dropdownSide="bottom"
                  forceDropdownSide
                  lockScroll
                  placeholder="Select a fruit"
                  classes={c.dropdown}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note}>
          Combining forceDropdownSide with lockScroll keeps the page from
          scrolling while the dropdown is open, so the menu stays anchored in
          place. When the forced side is short of room, the panel is capped to
          the space left and its list scrolls, so every option stays reachable;
          with too little room for two options it opens on the other side.
        </div>
      </Section>

      {/* ─── Custom Portal Container ─────────────────────────────────────── */}
      <Section
        title="Custom Portal Container"
        description="Use portalContainer to render the dropdown into a specific DOM element instead of document.body."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          {/* The box sits above the trigger: below it, the open panel covered
              the caption that describes it. */}
          <div className="flex flex-col gap-4">
            <div
              ref={setPortalEl}
              className={`relative min-h-[60px] rounded-cl-md border-2 border-dashed p-3 border-cl-border-input bg-cl-bg-hover has-[[data-dropdown-id]]:border-cl-accent`}
            >
              <p
                className={`text-xs text-cl-text-tertiary`}
              >
                Portal target container. The open panel is mounted in here in
                the DOM (this border turns accent while it is), but it is still
                drawn next to its trigger: it is positioned against the
                viewport, not inside this box.
              </p>
            </div>
            <div className="w-full sm:max-w-64">
              <SearchableDropdown
                options={fruitOptions}
                placeholder="Select a fruit"
                portalContainer={portalEl}
                classes={c.dropdown}
                aria-label="Fruit"
              />
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note}>
          Pass a specific HTMLElement to portalContainer or null for
          document.body (default).
        </div>
      </Section>

      {/* ─── Keep Mounted ────────────────────────────────────────────────── */}
      <Section
        title="Keep Mounted"
        description="Use keepMounted to keep the dropdown portal in the DOM when closed (hidden with display: none)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={keepMountedValue}
              onValueChange={(v) => setKeepMountedValue(v)}
              keepMounted
              placeholder="Search fruits..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Dropdown Gap ─────────────────────────────────────────── */}
      <Section
        title="Custom Dropdown Gap"
        description="Control the gap between the trigger and dropdown with the dropdownOffset prop (in pixels). Default is 4px."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-8">
            <div>
              <DemoLabel isDarkMode={dark}>No gap (0px)</DemoLabel>
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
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
                <SearchableDropdown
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={zIndexValue}
              onValueChange={(v) => setZIndexValue(v)}
              dropdownZIndex={9999}
              placeholder="Search (z-index: 9999)..."
              classes={c.dropdown}
            />
          </div>
        </DemoWrapper>
        <div className={c.note}>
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={customClearIconValue}
              onValueChange={(v) => setCustomClearIconValue(v)}
              clearable
              placeholder="Search fruits..."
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
        description="Replace the default check icon with a custom icon via the selectedIcon prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={customCheckIconValue}
              onValueChange={(v) => setCustomCheckIconValue(v)}
              placeholder="Search fruits..."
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
      </Section>

      {/* ─── Custom Search Icon ──────────────────────────────────────────── */}
      <Section
        title="Custom Search Icon"
        description="Replace the default search icon with a custom icon via the searchIcon prop. This is unique to SearchableDropdown."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              placeholder="Select a fruit"
              searchIcon={
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0 text-cl-text-tertiary"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z"
                    clipRule="evenodd"
                  />
                </svg>
              }
              classes={c.dropdown}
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
            <SearchableDropdown
              label="Fruit"
              options={fruitOptions}
              value={focusBlurValue}
              onValueChange={(v) => setFocusBlurValue(v)}
              placeholder="Focus or blur me..."
              onFocus={(event) => setFocusMessage(`Dropdown focused: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
              onBlur={(event) => setFocusMessage(`Dropdown blurred: ${event.type} on <${event.target.tagName.toLowerCase()}>`)}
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
        <div className={c.note}>
          These callbacks describe the whole field, not the trigger element:
          onFocus fires when focus enters the trigger or the open panel, and
          onBlur only when it leaves both. Opening the menu moves focus into its
          search field without firing onBlur, so a form library does not mark
          the field touched the moment it is opened.
        </div>
      </Section>

      {/* ─── Custom KeyDown Handler ──────────────────────────────────────── */}
      <Section
        title="Custom KeyDown Handler"
        description="Provide a custom onKeyDown handler to intercept or extend keyboard behavior. Call preventDefault() to override internal behavior."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-64">
            <SearchableDropdown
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
        description="Use className as a fallback for classes.root, style for inline styles, and aria-label to name the trigger (the combobox) when there is no visible label."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div className="w-full space-y-6">
            <div>
              <DemoLabel isDarkMode={dark}>
                className (fallback for classes.root)
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
                  aria-label="Fruit"
                  options={fruitOptions}
                  placeholder="Search fruits..."
                  className={`opacity-90`}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                style (inline styles on root)
              </DemoLabel>
              {/* Wider than the root's inline max-width, so the 300 px cap and
                  the auto margins that centre it both show. */}
              <div className="w-full sm:max-w-md rounded-cl-md border border-dashed border-cl-border-input p-2">
                <SearchableDropdown
                  aria-label="Fruit"
                  options={fruitOptions}
                  value={classNameStyleValue}
                  onValueChange={(v) => setClassNameStyleValue(v)}
                  placeholder="Search fruits..."
                  style={{ maxWidth: "300px", margin: "0 auto" }}
                  classes={c.dropdown}
                />
              </div>
            </div>
            <div>
              <DemoLabel isDarkMode={dark}>
                aria-label=&quot;Fruit search&quot;
              </DemoLabel>
              <div className="w-full sm:max-w-64">
                <SearchableDropdown
                  options={fruitOptions}
                  placeholder="Search fruits..."
                  aria-label="Fruit search"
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
            <div className="w-full sm:w-64">
              <DemoLabel id="searchable-dropdown-shimmer-3" isDarkMode={dark}>3 shimmer items</DemoLabel>
              <SearchableDropdown
                aria-labelledby="searchable-dropdown-shimmer-3"
                options={[]}
                placeholder="Loading..."
                loading={true}
                shimmerCount={3}
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-64">
              <DemoLabel id="searchable-dropdown-shimmer-8" isDarkMode={dark}>8 shimmer items</DemoLabel>
              <SearchableDropdown
                aria-labelledby="searchable-dropdown-shimmer-8"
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
            <div className="w-full sm:w-64">
              <DemoLabel id="searchable-dropdown-empty-default" isDarkMode={dark}>Default text</DemoLabel>
              <SearchableDropdown
                aria-labelledby="searchable-dropdown-empty-default"
                options={[]}
                placeholder="No options..."
                classes={c.dropdown}
              />
            </div>
            <div className="w-full sm:w-64">
              <DemoLabel id="searchable-dropdown-empty-custom" isDarkMode={dark}>Custom ReactNode</DemoLabel>
              <SearchableDropdown
                aria-labelledby="searchable-dropdown-empty-custom"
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
        description="A comprehensive example combining multiple features: label, required, clearable, custom icons, and search."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <div className="w-full sm:max-w-80">
            <SearchableDropdown
              label="Favorite Fruit"
              required
              options={fruitOptions}
              defaultValue="apple"
              clearable
              placeholder="Search fruits..."
              searchPlaceholder="Type to filter..."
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
        <div className={c.note}>
          This dropdown combines label, required indicator, clearable selection,
          custom chevron and check icons, and a custom search placeholder, all
          working together seamlessly.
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
            <SearchableDropdown name="fruit" label="Fruit" required options={[{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }, { value: "c", label: "Cherry" }]} />
          </FormDemo>
        </DemoWrapper>
      </Section>

      {/* ─── When loading fails ──────────────────────────────────────────── */}
      <Section
        title="When loading fails"
        description="A load that rejects reaches onLoadError, which sets error and errorMessage; the field announces the message. Typing again searches again. Make the next load fail, be slow (the shimmer shows, and screen readers hear loadingContent) or return nothing (emptyContent shows); each applies to one load."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full sm:max-w-sm space-y-4">
            <SearchableDropdown
              label="City"
              placeholder="Search cities"
              searchOptions={cities.load}
              onLoadError={cities.onLoadError}
              error={cities.error !== null}
              errorMessage={cities.error}
              loadingContent="Searching…"
              emptyContent="No cities match."
            />
            <NextLoadControl loader={cities} />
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
            <SearchableDropdown
              label="Language"
              options={[
                { value: "en", label: "English" },
                { value: "fr", label: "French" },
                { value: "de", label: "German" },
              ]}
              defaultOpen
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
          route="/preview/SearchableDropdown/phone"
          lookFor="The open list sits under the field, inside the screen."
        />
      </Section>

      <ComponentDocs name="SearchableDropdown" />

      {/* ─── Accessibility ───────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Combine `value` / `onValueChange` with async `searchOptions` or static `options`. Control `open` when coordinating with other overlays. Debounce network search in the parent."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Empty search results need a clear empty state and SR message.",
          "Race conditions: ignore stale responses when queries overlap.",
          "Highlighting active options must stay in sync with `aria-activedescendant`.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `label` or `aria-label` on the trigger.",
          "Return a `<button>` from `renderTrigger`.",
          "Debounce and cancel in-flight fetches for remote search.",
        ]}
        donts={[
          "Do not fetch on every keystroke without debouncing.",
          "Do not hide focus outlines on the trigger or listbox.",
          "Do not use duplicate option values.",
        ]}
      />

      <CopyPasteBlock name="SearchableDropdown" />
    </div>
  );
};

export default SearchableDropdownDemo;
