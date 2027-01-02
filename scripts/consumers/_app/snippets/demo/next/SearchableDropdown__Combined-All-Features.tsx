import { SearchableDropdown, type SearchableDropdownOption } from "@chumlab/ui/searchable-dropdown";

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

export default function SearchableDropdownExample() {
  return (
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
        classes={{
          trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent",
          content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
          searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
          label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        }}
      />
    </div>
  );
}
