import { MultiSelectSearchableDropdown } from "@chumlab/ui/multi-select-searchable-dropdown";

export default function MultiSelectSearchableDropdownExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div>
        <p
          id="multi-select-searchable-dropdown-empty-default"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Default message
        </p>
        <div className="w-56">
          <MultiSelectSearchableDropdown
            options={[]}
            placeholder="No options..."
            classes={{
              root: "",
              trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
            }}
            aria-labelledby="multi-select-searchable-dropdown-empty-default"
          />
        </div>
      </div>
      <div>
        <p
          id="multi-select-searchable-dropdown-empty-custom"
          className="mb-2 text-xs font-medium text-cl-text-tertiary"
        >
          Custom message
        </p>
        <div className="w-56">
          <MultiSelectSearchableDropdown
            options={[]}
            emptyContent={
              <div className="flex flex-col items-center gap-1 py-2">
                <span className="text-lg">🍎</span>
                <span className="text-xs text-cl-text-secondary">
                  No fruits available right now
                </span>
              </div>
            }
            placeholder="No options..."
            classes={{
              root: "",
              trigger: "flex items-center justify-between gap-2 w-full px-3 py-2 text-start rounded-cl-md transition-colors min-h-[42px] border border-cl-border-input bg-cl-bg-panel text-cl-text data-[placeholder]:text-cl-text-tertiary hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:border-transparent data-[error]:border-cl-error has-[[data-error]]:border-cl-error data-[error]:focus-visible:ring-cl-error data-[valid]:border-cl-success has-[[data-valid]]:border-cl-success data-[valid]:focus-visible:ring-cl-success data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
              content: "rounded-cl-md shadow-lg overflow-hidden bg-cl-bg-panel border border-cl-border",
              searchIcon: "w-4 h-4 shrink-0 text-cl-text-tertiary",
              loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
              label: "block text-sm font-medium mb-1 text-cl-text-secondary",
              // Room for a name like "United States" before it truncates; the chip's
              // title shows the rest.
              chip: "inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-cl-md shrink-0 max-w-full sm:max-w-36 bg-cl-accent-surface text-cl-text",
              chipRemoveTrigger: "w-3 h-3 shrink-0 cursor-pointer hover:text-cl-accent",
            }}
            aria-labelledby="multi-select-searchable-dropdown-empty-custom"
          />
        </div>
      </div>
    </div>
  );
}
