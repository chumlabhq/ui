import type { ReactNode, CSSProperties, FocusEvent } from "react";

/**
 * One selectable option.
 */
export interface DropdownOption {
  /** Identifies the option; this is what the value carries, not the label. */
  value: string;
  /** The option's text, and its accessible name. */
  label: string;
  /** Replaces the label in the menu row when it needs more than text. */
  content?: ReactNode;
  /** Replaces the label in the TRIGGER once chosen, for when the row's form is too long to show there. */
  selectedContent?: ReactNode;
  /** Renders the row but refuses selection. */
  disabled?: boolean;
}

export interface DropdownClasses {
  /** Root container element */
  root?: string;
  /** The trigger box showing the current selection. */
  control?: string;
  /** Trigger button (combobox) */
  trigger?: string;
  /** The selected option's text inside the trigger, or the placeholder. */
  value?: string;
  /** Dropdown popup container (portal) */
  content?: string;
  /** The scrolling list inside the popup. */
  list?: string;
  /** One option row. */
  item?: string;
  /** The chevron on the trigger. */
  icon?: string;
  /** The check shown on the selected row. */
  itemIndicator?: string;
  /** The button clearing the selection. */
  clearTrigger?: string;
  /** The message shown when there are no options. */
  empty?: string;
  /** Label element */
  label?: string;
  /** The error or hint line under the control. */
  message?: string;
  /** The helper line under the label. */
  description?: string;
  /** The container holding the skeleton rows while options load. */
  loading?: string;
  /** One of those skeleton rows. */
  loadingItem?: string;
}

/**
 * What the default trigger puts on its own element, and only that: spread it
 * onto yours. The state you draw from arrives separately, as the second
 * argument, so nothing in here becomes a stray DOM attribute.
 */
export interface DropdownTriggerRenderProps {
  ref: React.RefCallback<HTMLElement>;
  type: "button";
  id: string;
  role: "combobox";
  "aria-expanded": boolean;
  "aria-haspopup": "listbox";
  "aria-controls": string | undefined;
  "aria-activedescendant": string | undefined;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
  "aria-required": boolean | undefined;
  "aria-labelledby"?: string;
  "aria-label"?: string;
  disabled: boolean;
  onClick: () => void;
  /**
   * Attach this to your trigger element. Safari does not focus a `<button>`
   * when it is clicked, which leaves `aria-activedescendant` pointing at an
   * option from an element the assistive technology is not tracking.
   */
  onMouseDown: (event: React.MouseEvent<HTMLElement>) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  /** Fires when the trigger takes focus, with the native focus event. */
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  /** Fires when the trigger loses focus, with the native focus event. */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  "data-disabled": true | undefined;
  "data-error": true | undefined;
  "data-valid": true | undefined;
  "data-open": true | undefined;
  "data-placeholder": true | undefined;
}

/** What a custom trigger draws from: the second argument to `renderTrigger`. */
export interface DropdownTriggerState {
  /** Whether the dropdown is currently open */
  isOpen: boolean;
  /** The currently selected option, or null */
  selectedOption: DropdownOption | null;
  /** The placeholder content */
  placeholder: ReactNode;
}

/**
 * Props for the Dropdown component.
 *
 * @example
 * ```tsx
 * <Dropdown options={[{ value: "a", label: "A" }]} value={val} onValueChange={setVal} />
 * ```
 */
export interface DropdownBaseProps {
  /** Array of `{ value: string, label: string }` objects. Not `items`. */
  options?: DropdownOption[];
  /** Selected option value string, or null. Not `selected`. */
  value?: string | null;
  defaultValue?: string;
  /** Fires with `(value, option)` when selection changes. Not `onChange` or `onSelect`. */
  onValueChange?: (value: string | null, option: DropdownOption | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  id?: string;
  name?: string;
  placeholder?: ReactNode;
  disabled?: boolean;
  /** Whether the dropdown is in an error state. Pair with `errorMessage`. */
  error?: boolean;
  /** Message shown below the dropdown when `error` is true. Not `helperText`. */
  errorMessage?: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  success?: boolean;
  successMessage?: ReactNode;
  required?: boolean;
  clearable?: boolean;
  emptyContent?: ReactNode;
  showChevron?: boolean;
  showSelectedIcon?: boolean;
  /** Replaces the selected option's check mark. Rendered as given; `classes.itemIndicator` styles the default one. */
  selectedIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  onLoadError?: (error: unknown) => void;
  shimmerCount?: number;
  unstyled?: boolean;
  classes?: DropdownClasses;
  className?: string;
  style?: CSSProperties;
  keepMounted?: boolean;
  portalContainer?: HTMLElement | null;
  /** When true, locks body scroll while the dropdown is open. Default: false. */
  lockScroll?: boolean;
  dropdownSide?: "top" | "bottom";
  forceDropdownSide?: boolean;
  dropdownZIndex?: number;
  dropdownOffset?: number;
  typeaheadTimeout?: number;
  "aria-label"?: string;
  /** Names the field by another element, and wins over `label` and `aria-label`. Lands on the trigger. */
  "aria-labelledby"?: string;
  /** Lands on the trigger, joined with the component's own error message. */
  "aria-describedby"?: string;
  /** Fires when the trigger loses focus, with the native focus event. */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  /** Fires when the trigger takes focus, with the native focus event. */
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
  renderTrigger?: (triggerProps: DropdownTriggerRenderProps, state: DropdownTriggerState) => ReactNode;
  /** Replaces the trigger's chevron. Rendered inside a box carrying `classes.icon`, which turns it over while the menu is open. */
  chevronIcon?: ReactNode;
  /** Replaces the clear button's glyph. Rendered as given. */
  clearIcon?: ReactNode;
  loadingContent?: ReactNode;
}

/**
 * The dropdown loads only when BOTH are set, so `loadOptions` on its own
 * fetched nothing and `loadOnOpen` on its own had nothing to fetch. Either half
 * alone typechecked and did exactly nothing.
 */
export type DropdownLoadSource =
  | { loadOptions?: never; loadOnOpen?: never }
  | {
      /** Loads the options each time the menu opens. Returns them; it is a loader, not an event. The trigger keeps naming the chosen option from the last results while closed. */
      loadOptions: () => Promise<DropdownOption[]>;
      loadOnOpen: true;
    };

export type DropdownProps = DropdownBaseProps & DropdownLoadSource;

