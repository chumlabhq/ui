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
  value,
  defaultValue,
  disabled = false,
  showSearch = true,
  searchOptions,
  searchDebounce = 300,
  onValueChange,
  initialOptions = [],
  loadInitialOptions,
  loadInitialOnOpen = false,
  onLoadError,
  typeaheadTimeout = 500,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: UseMultiSelectDropdownProps): UseMultiSelectDropdownReturn {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [currentValues, setCurrentValues, resetValue] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [asyncOptions, setAsyncOptions] = useState<MultiSelectOption[]>([]);
  const [loadedInitialOptions, setLoadedInitialOptions] = useState<MultiSelectOption[]>([]);
  const [hasLoadedInitial, setHasLoadedInitial] = useState(false);
  /**
   * Options the user picked from a result list that has since gone. An async
   * search's results are cleared on close and on every new query, and the
   * selected values' labels went with them: the chips vanished and the trigger
   * read as empty while the value was still held.
   */
  const [pickedOptions, setPickedOptions] = useState<MultiSelectOption[]>([]);
  /** The last load rejected, and nothing has been asked for since. */
  const [loadFailed, setLoadFailed] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  const isAsync = typeof searchOptions === "function";

  const allInitialOptions = useMemo(
    () => [...initialOptions, ...loadedInitialOptions],
    [initialOptions, loadedInitialOptions]
  );

  const allOptions = useMemo(() => {
    if (isAsync) {
      return [...options, ...asyncOptions, ...allInitialOptions];
    }
    return options;
  }, [options, asyncOptions, allInitialOptions, isAsync]);

  /** Every option a selected value can take its label from. */
  const knownOptions = useMemo(() => {
    if (!isAsync || pickedOptions.length === 0) return allOptions;
    const seen = new Set(allOptions.map((option) => option.value));
    return [...allOptions, ...pickedOptions.filter((option) => !seen.has(option.value))];
  }, [allOptions, pickedOptions, isAsync]);

  const selectedOptions = useMemo(
    () => knownOptions.filter((option) => currentValues.includes(option.value)),
    [knownOptions, currentValues]
  );

  const filteredSyncOptions = useMemo(() => {
    if (isAsync || !showSearch || !searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter((option) =>
      option.label.toLowerCase().includes(query)
    );
  }, [options, searchQuery, showSearch, isAsync]);

  const displayOptions = useMemo(() => {
    if (isAsync) {
      if (searchQuery.trim()) {
        return asyncOptions;
      }
      return allInitialOptions;
    }
    return filteredSyncOptions;
  }, [isAsync, searchQuery, asyncOptions, allInitialOptions, filteredSyncOptions]);

  useEffect(() => {
    if (!isOpen || !loadInitialOnOpen || !loadInitialOptions || hasLoadedInitial) {
      return;
    }

    setIsLoadingInitial(true);
    setLoadFailed(false);
    loadInitialOptions()
      .then((results) => {
        setLoadedInitialOptions(results);
        setHasLoadedInitial(true);
      })
      .catch((error: unknown) => {
        setLoadFailed(true);
        onLoadError?.(error);
      })
      .finally(() => {
        setIsLoadingInitial(false);
      });
  }, [isOpen, loadInitialOnOpen, loadInitialOptions, hasLoadedInitial, onLoadError]);

  useEffect(() => {
    if (!isAsync || !searchOptions || !searchQuery.trim()) {
      setAsyncOptions([]);
      setIsSearching(false);
      return;
    }

    setLoadFailed(false);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    setIsSearching(true);

    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchOptions(searchQuery);
        setAsyncOptions(results);
      } catch (error: unknown) {
        setLoadFailed(true);
        onLoadError?.(error);
        setAsyncOptions([]);
      } finally {
        setIsSearching(false);
      }
    }, searchDebounce);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchQuery, searchOptions, searchDebounce, isAsync, onLoadError]);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    // The active index is not reset here: `useMenuNavigation` clears it when
    // the surface closes, so resetting again would be a second owner.
    setIsOpen((prev: boolean) => {
      setSearchQuery("");
      setAsyncOptions([]);
      return !prev;
    });
  }, [disabled, setIsOpen]);

  const handleClose = useCallback(() => {
    shouldRestoreFocusRef.current = true;
    setIsOpen(false);
    setSearchQuery("");
    setAsyncOptions([]);
  }, [setIsOpen]);

  const handleOptionToggle = useCallback(
    (option: MultiSelectOption) => {
      if (option.disabled) return;

      const isSelected = currentValues.includes(option.value);
      const newValues = isSelected
        ? currentValues.filter((v) => v !== option.value)
        : [...currentValues, option.value];

      setCurrentValues(newValues);
      if (isAsync && !isSelected) {
        // A search result is remembered so its chip outlives the result list.
        // A sync list's options are all in `options`, always.
        setPickedOptions((prev) => [...prev.filter((opt) => opt.value !== option.value), option]);
      }
      const newSelectedOptions = knownOptions.filter((opt) =>
        newValues.includes(opt.value)
      );
      onValueChange?.(newValues, newSelectedOptions);
    },
    [currentValues, knownOptions, isAsync, onValueChange, setCurrentValues]
  );

  const clearValue = useCallback(() => {
    setCurrentValues([]);
    onValueChange?.([], []);
  }, [onValueChange, setCurrentValues]);

  const handleRemoveOption = useCallback(
    (optionValue: string) => {
      const newValues = currentValues.filter((v) => v !== optionValue);
      setCurrentValues(newValues);
      const newSelectedOptions = knownOptions.filter((opt) =>
        newValues.includes(opt.value)
      );
      onValueChange?.(newValues, newSelectedOptions);
    },
    [currentValues, knownOptions, onValueChange, setCurrentValues]
  );

  /**
   * The shared keyboard model. Space is the one key this component decides for
   * itself: with the search box open it is a character, otherwise it commits.
   */
  // Owned here rather than by the navigation hook, so a new query can clear it.
  // A highlight left on index 7 after the filter shrank the list to one option
  // pointed `aria-activedescendant` at no element, and Enter committed
  // `undefined`, which threw.
  const [activeIndex, setActiveIndex] = useState(-1);
  const [indexQuery, setIndexQuery] = useState(searchQuery);
  if (indexQuery !== searchQuery) {
    setIndexQuery(searchQuery);
    setActiveIndex(-1);
  }
  // Results can also change without a new query (an async answer, new
  // `options`): an index past the end of the list is no highlight.
  const boundedIndex = activeIndex < displayOptions.length ? activeIndex : -1;

  const {
    activeIndex: focusedIndex,
    setActiveIndex: setFocusedIndex,
    onKeyDown: onMenuKeyDown,
  } = useMenuNavigation<MultiSelectOption>({
    items: displayOptions,
    isOpen,
    activeIndex: boundedIndex,
    onActiveIndexChange: setActiveIndex,
    isDisabled: (option) => !!option?.disabled,
    onSelect: handleOptionToggle,
    typeahead: { getLabel: (option) => option.label, timeout: typeaheadTimeout },
    onOpen: handleToggle,
    onClose: (reason) => {
      if (reason === "escape") handleClose();
    },
  });

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;

      // The search box owns typing only while it has focus. Keys arriving at
      // the trigger still commit on Space and still run type-ahead, which is
      // how SearchableDropdown has always split the two.
      const inSearchField =
        (event.target as HTMLElement | null)?.tagName === "INPUT" && showSearch && isOpen;
      if (
        inSearchField &&
        (event.key === " " ||
          (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey))
      ) {
        return;
      }

      if (
        !isOpen &&
        showSearch &&
        event.key !== " " &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setIsOpen(true);
        setSearchQuery(event.key);
        return;
      }

      onMenuKeyDown(event);
    },
    [disabled, isOpen, showSearch, onMenuKeyDown, setIsOpen],
  );

  return {
    isOpen,
    searchQuery,
    focusedIndex,
    isSearching,
    isLoadingInitial,
    loadFailed,
    displayOptions,
    selectedOptions,
    selectedValues: currentValues,
    shouldRestoreFocusRef,
    setSearchQuery,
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
