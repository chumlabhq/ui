import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useMenuNavigation } from "../../../utils/menu/useMenuNavigation.js";
import type {
  MultiSelectOption,
  UseMultiSelectDropdownProps,
  UseMultiSelectDropdownReturn,
} from "./types.js";
import { useControllableState } from "../../../utils/useControllableState.js";


export function useMultiSelectDropdown({
  options = [],
  value: valueProp,
  defaultValue: defaultValueProp,
  disabled = false,
  onValueChange,
  loadOptions,
  loadOnOpen = false,
  onLoadError,
  typeaheadTimeout = 500,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: UseMultiSelectDropdownProps): UseMultiSelectDropdownReturn {
  const [value, setValue, resetValue] = useControllableState<string[]>({
    value: valueProp,
    defaultValue: defaultValueProp ?? [],
  });

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [loadedOptions, setLoadedOptions] = useState<MultiSelectOption[]>([]);
  // State, not a ref: `shouldLoad` is computed during render and a ref cannot
  // be read there. Dropdown already tracked this as state.
  // `hasLoaded`: this opening's load has come back. It resets on every close,
  // so each open loads again, as `loadOnOpen` promises (Dropdown's shape).
  // `hasResults`: some load has come back since the loader last changed; the
  // list shows those results, even an empty set, rather than `options`.
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  // Every option a load has returned, by value, so a chip keeps its label
  // when a later load leaves its option out (or returns nothing at all).
  const [knownLoaded, setKnownLoaded] = useState<ReadonlyMap<string, MultiSelectOption>>(
    () => new Map(),
  );
  const isLoadingRef = useRef(false);
  const mountedRef = useRef(true);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset when the loader config changes, adjusted during render rather than
  // from an effect. Same shape as SearchableDropdown's `prevLoadConfig`.
  const [prevLoadConfig, setPrevLoadConfig] = useState({ loadOptions, loadOnOpen });
  if (
    prevLoadConfig.loadOptions !== loadOptions ||
    prevLoadConfig.loadOnOpen !== loadOnOpen
  ) {
    setPrevLoadConfig({ loadOptions, loadOnOpen });
    if (hasLoaded) setHasLoaded(false);
    if (hasResults) setHasResults(false);
  }

  // A closed list has no load of its own: the next open starts a fresh one.
  // Adjusted during render, like the loading state below.
  if (!isOpen && hasLoaded) {
    setHasLoaded(false);
  }

  const displayOptions = useMemo(() => {
    if (loadOptions && hasResults) {
      return loadedOptions;
    }
    return options;
  }, [options, loadedOptions, loadOptions, hasResults]);

  /**
   * The option objects for `values`, in list order. A value the latest load
   * left out keeps the option an earlier load gave it, so its chip keeps its
   * label (and `onValueChange` still hands it back) while the list reloads.
   */
  const resolveOptions = useCallback(
    (values: readonly string[]) => {
      const shown = displayOptions.filter((option) => values.includes(option.value));
      if (!loadOptions || shown.length === values.length) return shown;
      const shownValues = new Set(shown.map((option) => option.value));
      const kept = values.flatMap((v) => {
        if (shownValues.has(v)) return [];
        const known = knownLoaded.get(v) ?? options.find((option) => option.value === v);
        return known ? [known] : [];
      });
      return kept.length === 0 ? shown : [...shown, ...kept];
    },
    [displayOptions, loadOptions, knownLoaded, options],
  );

  const selectedOptions = useMemo(() => resolveOptions(value), [resolveOptions, value]);

  /**
   * Whether the menu should be fetching right now.
   *
   * Derived from `isOpen` rather than called from the open handlers, so
   * `defaultOpen` and a controlled `open` fetch too. Matches Dropdown and the
   * two searchable dropdowns; all four resolve this the same way now.
   */
  const shouldLoad = isOpen && loadOnOpen && !!loadOptions && !hasLoaded;

  // Adjusted during render rather than from the effect, which would be a
  // cascading render.
  const [prevShouldLoad, setPrevShouldLoad] = useState(false);
  if (prevShouldLoad !== shouldLoad) {
    setPrevShouldLoad(shouldLoad);
    if (shouldLoad) setIsLoadingOptions(true);
  }

  useEffect(() => {
    if (!shouldLoad || !loadOptions) return;

    let cancelled = false;
    isLoadingRef.current = true;
    loadOptions()
      .then((results) => {
        if (cancelled) return;
        setLoadedOptions(results);
        setKnownLoaded((prev) => {
          const next = new Map(prev);
          for (const option of results) next.set(option.value, option);
          return next;
        });
        setHasLoaded(true);
        setHasResults(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        onLoadError?.(err);
        // Close rather than leave the list open on `emptyContent`: "no options"
        // says something different from "the load failed", and the open list
        // sits over the field's error message. Opening it again is the retry.
        setIsOpen(false);
      })
      .finally(() => {
        isLoadingRef.current = false;
        // Unconditional. A successful load sets `hasLoaded`, which flips
        // `shouldLoad` and re-runs this effect — cancelling the very fetch
        // whose completion it is. Guarding this on `cancelled` left the
        // spinner up forever on the happy path. A newer fetch turns it back
        // on during render, so clearing it here cannot mask one.
        setIsLoadingOptions(false);
      });

    return () => {
      cancelled = true;
    };
  }, [shouldLoad, loadOptions, onLoadError, setIsOpen]);

  // The active index is not reset here: `useMenuNavigation` clears it whenever
  // the surface closes, so doing it again from the toggle would be a second
  // owner of the same state.
  const handleToggle = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev: boolean) => !prev);
  }, [disabled, setIsOpen]);

  const handleClose = useCallback(() => {
    shouldRestoreFocusRef.current = true;
    setIsOpen(false);
  }, [setIsOpen]);

  const handleOptionToggle = useCallback(
    (option: MultiSelectOption) => {
      if (option.disabled) return;

      const isSelected = value.includes(option.value);
      const newValues = isSelected
        ? value.filter((v) => v !== option.value)
        : [...value, option.value];

      setValue(newValues);
      const newSelectedOptions = resolveOptions(newValues);
      onValueChange?.(newValues, newSelectedOptions);
    },
    [value, resolveOptions, onValueChange, setValue],
  );

  const clearValue = useCallback(() => {
    setValue([]);
    onValueChange?.([], []);
  }, [onValueChange, setValue]);

  const handleRemoveOption = useCallback(
    (optionValue: string) => {
      const newValues = value.filter((v) => v !== optionValue);
      setValue(newValues);
      const newSelectedOptions = resolveOptions(newValues);
      onValueChange?.(newValues, newSelectedOptions);
    },
    [value, resolveOptions, onValueChange, setValue],
  );

  /**
   * The shared keyboard model. This component's list is exactly the shape the
   * primitive describes — wrap at the ends, skip disabled, Enter and Space
   * commit, Home and End to the enabled extremes — so there is nothing left
   * here but the two things that are its own: refusing keys while disabled, and
   * what "commit" means for a multi-select.
   */
  const {
    activeIndex: focusedIndex,
    setActiveIndex: setFocusedIndex,
    onKeyDown: onMenuKeyDown,
  } = useMenuNavigation<MultiSelectOption>({
    items: displayOptions,
    isOpen,
    isDisabled: (option) => !!option.disabled,
    onSelect: handleOptionToggle,
    typeahead: { getLabel: (option) => option.label, timeout: typeaheadTimeout },
    onOpen: handleToggle,
    onClose: (reason) => {
      // Tab is already closing the surface through blur; calling handleClose
      // would additionally set the restore-focus flag and pull focus back to
      // the trigger the user is tabbing away from.
      if (reason === "escape") handleClose();
    },
  });

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;
      onMenuKeyDown(event);
    },
    [disabled, onMenuKeyDown],
  );

  return {
    isOpen,
    currentValue: value,
    focusedIndex,
    isLoadingOptions,
    displayOptions,
    selectedOptions,
    shouldRestoreFocusRef,
    setFocusedIndex,
    handleToggle,
    handleClose,
    handleOptionToggle,
    handleRemoveOption,
    clearValue,
    handleKeyDown,
    resetValue,
  };
}
