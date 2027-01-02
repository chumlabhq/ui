import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useMenuNavigation } from "../../../utils/menu/useMenuNavigation.js";
import type { SearchableDropdownOption } from "./types.js";
import { useControllableState } from "../../../utils/useControllableState.js";
import { useIsomorphicLayoutEffect } from "../../../utils/useIsomorphicLayoutEffect.js";
import { normalizeSearchText } from "./helpers.js";

interface UseDropdownProps {
  options?: SearchableDropdownOption[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string | null, option: SearchableDropdownOption | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  clearable?: boolean;
  showSearch?: boolean;
  searchOptions?: (query: string) => Promise<SearchableDropdownOption[]>;
  searchDebounce?: number;
  initialOptions?: SearchableDropdownOption[];
  loadInitialOptions?: () => Promise<SearchableDropdownOption[]>;
  loadInitialOnOpen?: boolean;
  onLoadError?: (error: unknown) => void;
  typeaheadTimeout?: number;
  label?: React.ReactNode;
  "aria-label"?: string;
}

interface UseDropdownReturn {
  isOpen: boolean;
  searchQuery: string;
  focusedIndex: number;
  isSearching: boolean;
  isLoadingInitial: boolean;
  /** The last load for the current query rejected: the list is empty because nothing was searched. */
  loadFailed: boolean;
  displayOptions: SearchableDropdownOption[];
  selectedOption: SearchableDropdownOption | null;
  internalValue: string | null;
  shouldRestoreFocusRef: React.MutableRefObject<boolean>;
  setSearchQuery: (query: string) => void;
  setFocusedIndex: (index: number) => void;
  handleToggle: () => void;
  handleOpen: () => void;
  handleClose: () => void;
  handleClear: (event: React.SyntheticEvent) => void;
  handleOptionSelect: (option: SearchableDropdownOption) => void;
  handleKeyDown: (event: React.KeyboardEvent) => void;
  resetValue: () => void;
}

export function useDropdown({
  options = [],
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  clearable = false,
  showSearch = true,
  searchOptions,
  searchDebounce = 300,
  initialOptions = [],
  loadInitialOptions,
  loadInitialOnOpen = false,
  onLoadError,
  typeaheadTimeout = 1000,
}: UseDropdownProps): UseDropdownReturn {
  const displayOptionsRef = useRef<SearchableDropdownOption[]>([]);

  // Owned here rather than by `useMenuNavigation`: the callbacks below reset
  // it and are declared before the hook runs.
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const [currentValue, setCurrentValue, resetValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: (newValue) => {
      const option = displayOptionsRef.current.find((o) => o.value === newValue) || null;
      onValueChange?.(newValue, option);
    },
  });

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [asyncOptions, setAsyncOptions] = useState<SearchableDropdownOption[]>([]);
  const [loadedInitialOptions, setLoadedInitialOptions] = useState<SearchableDropdownOption[]>([]);
  const [hasLoadedInitial, setHasLoadedInitial] = useState(false);
  /**
   * The query whose load rejected ("" for `loadInitialOptions`). Kept as the
   * query rather than a flag, so typing again — the retry — clears it without
   * an effect, and a load that succeeds clears it outright.
   */
  const [failedQuery, setFailedQuery] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldRestoreFocusRef = useRef(false);
  const searchVersionRef = useRef(0);
  const loadInitialMountedRef = useRef(true);

  const isAsync = typeof searchOptions === "function";

  const allInitialOptions = useMemo(
    () => [...initialOptions, ...loadedInitialOptions],
    [initialOptions, loadedInitialOptions],
  );

  /**
   * The option last picked, kept for the async lists that do not outlive the
   * menu. Search results are dropped on every close, so an option picked from
   * them had nothing left to resolve the value against: the trigger went back
   * to its placeholder while `onValueChange` had already reported the choice.
   */
  const [pickedOption, setPickedOption] = useState<SearchableDropdownOption | null>(null);

  const selectedOption = useMemo(() => {
    if (!currentValue) return null;
    const allOptions = isAsync
      ? [...options, ...asyncOptions, ...allInitialOptions]
      : options;
    return (
      allOptions.find((option) => option.value === currentValue) ||
      (isAsync && pickedOption?.value === currentValue ? pickedOption : null)
    );
  }, [options, asyncOptions, allInitialOptions, currentValue, isAsync, pickedOption]);

  const filteredSyncOptions = useMemo(() => {
    if (isAsync || !showSearch || !searchQuery.trim()) return options;
    const query = normalizeSearchText(searchQuery);
    return options.filter(
      (option) =>
        normalizeSearchText(option.label).includes(query) ||
        !!option.keywords?.some((keyword) => normalizeSearchText(keyword).includes(query)),
    );
  }, [options, searchQuery, showSearch, isAsync]);

  const displayOptions = useMemo(() => {
    if (isAsync) {
      if (searchQuery.trim()) {
        return asyncOptions;
      }
      // Before a query the selection heads the list when no initial option
      // holds it, so reopening shows what is chosen rather than nothing.
      if (selectedOption && !allInitialOptions.some((o) => o.value === selectedOption.value)) {
        return [selectedOption, ...allInitialOptions];
      }
      return allInitialOptions;
    }
    return filteredSyncOptions;
  }, [isAsync, searchQuery, asyncOptions, allInitialOptions, filteredSyncOptions, selectedOption]);

  useIsomorphicLayoutEffect(() => {
    displayOptionsRef.current = displayOptions;
  });

  /** Where the current value sits in the list shown, or -1. */
  const selectedIndex = useMemo(
    () =>
      currentValue == null
        ? -1
        : displayOptions.findIndex((option) => option.value === currentValue && !option.disabled),
    [displayOptions, currentValue],
  );

  /**
   * Opening lands on the current value. It opened with nothing active and the
   * list at its top, so a value below the fold — Grape, seventh of ten — was
   * out of sight, and ArrowDown went to the first option instead of the one
   * after it. The keyboard paths below seed the same index themselves.
   */
  const [wasOpen, setWasOpen] = useState(false);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen && focusedIndex === -1 && selectedIndex !== -1 && !searchQuery) {
      setFocusedIndex(selectedIndex);
    }
  }

  /**
   * A new query moves the highlight to the first option it matches, so
   * "germ" then Enter picks Germany. The old index pointed into the list
   * before the filter: it marked an unrelated option — Enter picked it — or
   * one past the end. An async query has nothing to point at until its
   * results land, which seed the same way below.
   */
  const firstMatchIndex = (list: SearchableDropdownOption[]) =>
    searchQuery.trim() ? list.findIndex((option) => !option.disabled) : -1;
  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);
  const [prevAsyncOptions, setPrevAsyncOptions] = useState(asyncOptions);
  if (prevSearchQuery !== searchQuery) {
    setPrevSearchQuery(searchQuery);
    const first = isAsync ? -1 : firstMatchIndex(displayOptions);
    if (focusedIndex !== first) setFocusedIndex(first);
  } else if (prevAsyncOptions !== asyncOptions) {
    setPrevAsyncOptions(asyncOptions);
    if (isAsync) {
      const first = firstMatchIndex(asyncOptions);
      if (focusedIndex !== first) setFocusedIndex(first);
    }
  } else if (focusedIndex >= displayOptions.length) {
    // Options replaced under an open menu: an index past the end left
    // `aria-activedescendant` naming no element, and Enter selected nothing.
    setFocusedIndex(-1);
  }

  useEffect(() => {
    loadInitialMountedRef.current = true;
    return () => {
      loadInitialMountedRef.current = false;
    };
  }, []);

  const [prevLoadConfig, setPrevLoadConfig] = useState({ loadInitialOptions, loadInitialOnOpen });
  if (
    prevLoadConfig.loadInitialOptions !== loadInitialOptions ||
    prevLoadConfig.loadInitialOnOpen !== loadInitialOnOpen
  ) {
    setPrevLoadConfig({ loadInitialOptions, loadInitialOnOpen });
    if (hasLoadedInitial) {
      setHasLoadedInitial(false);
    }
  }

  const shouldLoadInitial = isOpen && loadInitialOnOpen && !!loadInitialOptions && !hasLoadedInitial;

  const [prevShouldLoad, setPrevShouldLoad] = useState(false);
  if (prevShouldLoad !== shouldLoadInitial) {
    setPrevShouldLoad(shouldLoadInitial);
    if (shouldLoadInitial) {
      setIsLoadingInitial(true);
    }
  }

  useEffect(() => {
    if (!shouldLoadInitial || !loadInitialOptions) return;

    let cancelled = false;
    loadInitialOptions()
      .then((results) => {
        if (cancelled) return;
        setLoadedInitialOptions(results);
        setHasLoadedInitial(true);
        setFailedQuery(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setFailedQuery("");
        onLoadError?.(error);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingInitial(false);
        }
      });
    return () => { cancelled = true; };
  }, [shouldLoadInitial, loadInitialOptions, onLoadError]);

  const hasActiveSearch = isAsync && !!searchOptions && !!searchQuery.trim();

  const [prevHasActiveSearch, setPrevHasActiveSearch] = useState(false);
  if (prevHasActiveSearch !== hasActiveSearch) {
    setPrevHasActiveSearch(hasActiveSearch);
    if (!hasActiveSearch) {
      if (asyncOptions.length > 0) setAsyncOptions([]);
      if (isSearching) setIsSearching(false);
    } else {
      if (!isSearching) setIsSearching(true);
    }
  }

  useEffect(() => {
    if (!hasActiveSearch || !searchOptions) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const currentVersion = ++searchVersionRef.current;

    debounceRef.current = setTimeout(() => {
      searchOptions(searchQuery)
        .then((results) => {
          if (searchVersionRef.current === currentVersion) {
            setAsyncOptions(results);
            setFailedQuery(null);
          }
        })
        .catch((error) => {
          if (searchVersionRef.current === currentVersion) {
            setAsyncOptions([]);
            setFailedQuery(searchQuery);
            onLoadError?.(error);
          }
        })
        .finally(() => {
          if (searchVersionRef.current === currentVersion) {
            setIsSearching(false);
          }
        });
    }, searchDebounce);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [hasActiveSearch, searchQuery, searchOptions, searchDebounce, isAsync, onLoadError]);

  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
  }, [disabled, setIsOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSearchQuery("");
    setFocusedIndex(-1);
    setAsyncOptions([]);
    shouldRestoreFocusRef.current = true;
  }, [setIsOpen]);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev: boolean) => {
      if (prev) {
        setSearchQuery("");
        setFocusedIndex(-1);
        setAsyncOptions([]);
        shouldRestoreFocusRef.current = true;
        return false;
      }
      return true;
    });
  }, [disabled, setIsOpen]);

  // SyntheticEvent so this can be invoked from both the trigger's onClick
  // (MouseEvent) and the keyboard Delete/Backspace path (KeyboardEvent)
  // without unsafe casts.
  const handleClear = useCallback(
    (event: React.SyntheticEvent) => {
      event.stopPropagation();
      setCurrentValue(null);
    },
    [setCurrentValue],
  );

  const handleOptionSelect = useCallback(
    (option: SearchableDropdownOption) => {
      if (!option || option.disabled) return;
      setPickedOption(option);
      setCurrentValue(option.value);
      handleClose();
    },
    [setCurrentValue, handleClose],
  );

  /**
   * The shared keyboard model. Two things stay here because they are this
   * component's own: Delete/Backspace clears only while the surface is closed,
   * and a Space typed into the search field is a character rather than a
   * commit — the trigger is a button, the search box is not.
   */
  const {
    onKeyDown: onMenuKeyDown,
    firstEnabledIndex,
  } = useMenuNavigation<SearchableDropdownOption>({
    items: displayOptions,
    isOpen,
    activeIndex: focusedIndex,
    onActiveIndexChange: setFocusedIndex,
    isDisabled: (option) => !!option.disabled,
    onSelect: handleOptionSelect,
    onOpen: handleOpen,
    onClose: (reason) => {
      handleClose();
      if (reason === "tab") shouldRestoreFocusRef.current = false;
    },
    typeahead: { getLabel: (option) => option.label, timeout: typeaheadTimeout },
  });

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;

      const inSearchField =
        (event.target as HTMLElement | null)?.tagName === "INPUT" && showSearch && isOpen;

      // The search box owns its own text. Space types, and a printable
      // character goes to the query rather than to type-ahead.
      if (inSearchField && (event.key === " " || event.key.length === 1)) return;

      // Opening with Enter or Space lands on the first option, so the next
      // Enter selects it. Dropdown opens with nothing active; this component
      // has always seeded, and that is not one of the differences this slice
      // is resolving.
      if (!isOpen && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        handleOpen();
        const seed = selectedIndex !== -1 ? selectedIndex : firstEnabledIndex;
        if (seed !== -1) setFocusedIndex(seed);
        return;
      }

      // The arrows open on the current value too, when there is one; without
      // one they keep the shared model's near end.
      if (!isOpen && selectedIndex !== -1 && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        handleOpen();
        setFocusedIndex(selectedIndex);
        return;
      }

      if (
        !isOpen &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        if (showSearch) {
          event.preventDefault();
          handleOpen();
          setSearchQuery(event.key);
        }
        return;
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        clearable &&
        currentValue &&
        (!isOpen || (inSearchField && !searchQuery))
      ) {
        event.preventDefault();
        handleClear(event);
        return;
      }

      onMenuKeyDown(event);
    },
    [
      disabled,
      isOpen,
      showSearch,
      searchQuery,
      clearable,
      currentValue,
      handleClear,
      handleOpen,
      setFocusedIndex,
      firstEnabledIndex,
      selectedIndex,
      onMenuKeyDown,
    ],
  );

  return {
    isOpen,
    searchQuery,
    focusedIndex,
    isSearching,
    isLoadingInitial,
    loadFailed: isOpen && failedQuery !== null && failedQuery === searchQuery,
    displayOptions,
    selectedOption,
    internalValue: currentValue,
    shouldRestoreFocusRef,
    setSearchQuery,
    setFocusedIndex,
    handleToggle,
    handleOpen,
    handleClose,
    handleClear,
    handleOptionSelect,
    handleKeyDown,
    resetValue,
  };
}
