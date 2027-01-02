import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useMenuNavigation } from "../../../utils/menu/useMenuNavigation.js";
import type { DropdownOption } from "./types.js";
import { useControllableState } from "../../../utils/useControllableState.js";
import { useIsomorphicLayoutEffect } from "../../../utils/useIsomorphicLayoutEffect.js";

interface UseDropdownProps {
  options: DropdownOption[];
  value?: string | null;
  defaultValue?: string;
  disabled: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  clearable?: boolean;
  onValueChange?: (value: string | null, option: DropdownOption | null) => void;
  onOpenChange?: (open: boolean) => void;
  loadOptions?: () => Promise<DropdownOption[]>;
  loadOnOpen?: boolean;
  onLoadError?: (error: unknown) => void;
  dropdownId: string;
  typeaheadTimeout?: number;
  label?: React.ReactNode;
  "aria-label"?: string;
  loadingContent?: React.ReactNode;
}

/** Index of the first or last enabled option, or -1 when none is enabled. */
const findEdgeIndex = (list: DropdownOption[], edge: "first" | "last"): number => {
  if (edge === "first") return list.findIndex((o) => !o.disabled);
  for (let i = list.length - 1; i >= 0; i--) {
    if (!list[i].disabled) return i;
  }
  return -1;
};

export const useDropdown = ({
  options,
  value: valueProp,
  defaultValue,
  disabled,
  open: openProp,
  defaultOpen,
  clearable = false,
  onValueChange,
  onOpenChange,
  loadOptions,
  loadOnOpen = false,
  onLoadError,
  dropdownId,
  typeaheadTimeout = 500,
  loadingContent = "Loading...",
}: UseDropdownProps) => {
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
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  // Owned here rather than by `useMenuNavigation`: the callbacks below reset
  // it and are declared before the hook runs.
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const [loadedOptions, setLoadedOptions] = useState<DropdownOption[]>([]);
  const [statusMessage, setStatusMessage] = useState("");
  // `hasLoaded`: this opening's load has come back. It resets on every close,
  // so each open loads again, as `loadOnOpen` promises. `hasResults`: some
  // load has come back since `loadOptions` last changed; the trigger keeps
  // naming the chosen option from those results while the list is closed or
  // loading again.
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasResults, setHasResults] = useState(false);

  const hasLoadedRef = useRef(false);
  const mountedRef = useRef(true);
  const isLoadingRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  // Home/End pressed on a closed list whose options are still loading: the
  // edge to highlight once they arrive. Nothing to index into at keypress.
  const pendingEdgeRef = useRef<"first" | "last" | null>(null);

  const displayOptionsRef = useRef<DropdownOption[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const prevLoadOptionsRef = useRef(loadOptions);
  useIsomorphicLayoutEffect(() => {
    if (prevLoadOptionsRef.current !== loadOptions) {
      prevLoadOptionsRef.current = loadOptions;
      hasLoadedRef.current = false;
      setHasLoaded(false);
      setHasResults(false);
      setLoadedOptions([]);
    }
  });

  // A closed list has no load of its own: the next open starts a fresh one.
  // Adjusted during render, like the loading state below.
  if (!isOpen && hasLoaded) {
    setHasLoaded(false);
  }

  useIsomorphicLayoutEffect(() => {
    hasLoadedRef.current = hasLoaded;
  });

  const currentValueRef = useRef(currentValue);
  useIsomorphicLayoutEffect(() => {
    currentValueRef.current = currentValue;
  });

  const loadsOnOpen = loadOnOpen && !!loadOptions;

  /** What the open list shows and the keyboard moves through: this opening's results once they arrive. */
  const displayOptions = useMemo(() => {
    if (loadsOnOpen && hasLoaded) {
      return loadedOptions;
    }
    return options;
  }, [options, loadedOptions, loadsOnOpen, hasLoaded]);

  /** Where the chosen option is looked up: the latest results, kept between openings. */
  const knownOptions = useMemo(() => {
    if (loadsOnOpen && hasResults) {
      return loadedOptions;
    }
    return options;
  }, [options, loadedOptions, loadsOnOpen, hasResults]);

  useEffect(() => {
    displayOptionsRef.current = knownOptions;
  }, [knownOptions]);

  const selectedOption = useMemo(
    () => knownOptions.find((option) => option.value === currentValue) || null,
    [knownOptions, currentValue],
  );

  /**
   * Whether the menu should be fetching right now.
   *
   * Derived from `isOpen` rather than called from `handleOpen`/`handleToggle`.
   * `defaultOpen` and a controlled `open` both reach the open state without
   * either handler running, so the handler-driven version left those consumers
   * with a menu that never populated and never retried. This is the shape the
   * two searchable dropdowns already used; the four now agree.
   */
  const shouldLoad = isOpen && loadOnOpen && !!loadOptions && !hasLoaded;

  // Loading state is adjusted during render, not from the effect below.
  // Setting it inside the effect is a cascading render — the effect would
  // schedule a second pass before the first had painted — and the searchable
  // dropdowns derive it exactly this way.
  const [prevShouldLoad, setPrevShouldLoad] = useState(false);
  if (prevShouldLoad !== shouldLoad) {
    setPrevShouldLoad(shouldLoad);
    if (shouldLoad) {
      setIsLoadingOptions(true);
      setStatusMessage(typeof loadingContent === "string" ? loadingContent : "Loading...");
    }
  }

  useEffect(() => {
    if (!shouldLoad || !loadOptions) return;

    let cancelled = false;
    isLoadingRef.current = true;
    loadOptions()
      .then((results) => {
        if (cancelled) return;
        setLoadedOptions(results);
        const edge = pendingEdgeRef.current;
        pendingEdgeRef.current = null;
        // With no edge pending, the chosen option is highlighted, as it is
        // when a list with static options opens.
        setFocusedIndex(
          edge
            ? findEdgeIndex(results, edge)
            : results.findIndex((o) => o.value === currentValueRef.current && !o.disabled),
        );
        hasLoadedRef.current = true;
        setHasLoaded(true);
        setHasResults(true);
        setStatusMessage(
          results.length === 0
            ? "No options available"
            : `${results.length} option${results.length === 1 ? "" : "s"} available`,
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        pendingEdgeRef.current = null;
        onLoadError?.(error);
        setStatusMessage("Failed to load options");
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
  }, [shouldLoad, loadOptions, onLoadError]);

  const getInitialFocusIndex = useCallback(() => {
    if (currentValue) {
      const selectedIdx = displayOptions.findIndex(
        (o) => o.value === currentValue && !o.disabled,
      );
      if (selectedIdx !== -1) return selectedIdx;
    }
    return -1;
  }, [currentValue, displayOptions]);

  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setFocusedIndex(getInitialFocusIndex());

    if (!loadOnOpen || !loadOptions) {
      const count = displayOptions.length;
      setStatusMessage(
        count === 0
          ? "No options available"
          : `${count} option${count === 1 ? "" : "s"} available`,
      );
    }
  }, [disabled, setIsOpen, getInitialFocusIndex, loadOnOpen, loadOptions, displayOptions.length]);

  const handleClose = useCallback(() => {
    pendingEdgeRef.current = null;
    setIsOpen(false);
    setFocusedIndex(-1);
    setStatusMessage("");
  }, [setIsOpen]);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev: boolean) => {
      if (prev) {
        pendingEdgeRef.current = null;
        setFocusedIndex(-1);
        setStatusMessage("");
        return false;
      }
      setFocusedIndex(getInitialFocusIndex());
      if (!loadOnOpen || !loadOptions) {
        const count = displayOptions.length;
        setStatusMessage(
          count === 0
            ? "No options available"
            : `${count} option${count === 1 ? "" : "s"} available`,
        );
      }
      return true;
    });
  }, [disabled, setIsOpen, getInitialFocusIndex, loadOnOpen, loadOptions, displayOptions.length]);

  const handleOptionSelect = useCallback(
    (option: DropdownOption) => {
      if (option.disabled) return;

      if (clearable && option.value === currentValue) {
        setCurrentValue(null);
        setIsOpen(false);
        setFocusedIndex(-1);
        shouldRestoreFocusRef.current = true;
        return;
      }

      setCurrentValue(option.value);
      setIsOpen(false);
      setFocusedIndex(-1);
      shouldRestoreFocusRef.current = true;
    },
    [setCurrentValue, setIsOpen, clearable, currentValue],
  );

  const handleClear = useCallback(() => {
    setCurrentValue(null);
  }, [setCurrentValue]);

  /**
   * The shared keyboard model, plus the two behaviours that belong to this
   * component rather than to menus in general: clearing with Delete/Backspace,
   * and opening on the first typed character.
   */
  const {
    onKeyDown: onMenuKeyDown,
  } = useMenuNavigation<DropdownOption>({
    items: displayOptions,
    isOpen,
    activeIndex: focusedIndex,
    onActiveIndexChange: setFocusedIndex,
    isDisabled: (option) => !!option.disabled,
    onSelect: handleOptionSelect,
    onOpen: handleOpen,
    onClose: (reason) => {
      if (reason === "escape") {
        handleClose();
        shouldRestoreFocusRef.current = true;
      } else {
        handleClose();
      }
    },
    typeahead: { getLabel: (option) => option.label, timeout: typeaheadTimeout },
  });

  const activeDescendantId = useMemo(() => {
    if (isOpen && focusedIndex >= 0 && focusedIndex < displayOptions.length) {
      return `${dropdownId}-option-${focusedIndex}`;
    }
    return undefined;
  }, [isOpen, focusedIndex, displayOptions.length, dropdownId]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        clearable &&
        currentValue
      ) {
        event.preventDefault();
        handleClear();
        return;
      }

      // Alt+ArrowUp on an open list commits the highlighted option and closes,
      // as the APG select-only combobox specifies; the shared model only
      // moved the highlight. The option already chosen is kept rather than
      // toggled off, which a click on it would do when clearable.
      if (isOpen && event.altKey && event.key === "ArrowUp") {
        event.preventDefault();
        const option = displayOptions[focusedIndex];
        if (option && !option.disabled && option.value !== currentValue) {
          handleOptionSelect(option);
        } else {
          handleClose();
          shouldRestoreFocusRef.current = true;
        }
        return;
      }

      // ArrowDown/ArrowUp (Alt or not) on a closed list with a value opens it
      // on that value, as Enter and Space do and the APG select-only combobox
      // specifies. The shared model highlights the list's first or last
      // option, so one ArrowDown then Enter silently replaced the value.
      // With no value the shared model's first/last highlight stands.
      if (
        !isOpen &&
        (event.key === "ArrowDown" || event.key === "ArrowUp") &&
        getInitialFocusIndex() !== -1
      ) {
        event.preventDefault();
        handleOpen();
        return;
      }

      // Home/End on a closed list open it on the first or last enabled
      // option, as the APG select-only combobox specifies. The shared model
      // handles them only while open, so they did nothing from the trigger.
      // A list that loads on open has nothing to index yet, so the edge is
      // remembered and applied when the options arrive.
      if (!isOpen && (event.key === "Home" || event.key === "End")) {
        event.preventDefault();
        const edge = event.key === "Home" ? "first" : "last";
        handleOpen();
        if (loadOnOpen && loadOptions && !hasLoadedRef.current) {
          pendingEdgeRef.current = edge;
          setFocusedIndex(-1);
        } else {
          setFocusedIndex(findEdgeIndex(displayOptions, edge));
        }
        return;
      }

      // Home/End pressed again before the options arrive change the edge.
      if (pendingEdgeRef.current && (event.key === "Home" || event.key === "End")) {
        event.preventDefault();
        pendingEdgeRef.current = event.key === "Home" ? "first" : "last";
        return;
      }

      // Typing opens a closed dropdown before the character is searched for,
      // which the shared model does not do: a menu whose trigger is not a text
      // field has no reason to open on an arbitrary key.
      if (
        !isOpen &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        handleOpen();
      }

      onMenuKeyDown(event);
    },
    [disabled, isOpen, clearable, currentValue, handleClear, handleOpen, onMenuKeyDown, displayOptions, focusedIndex, handleOptionSelect, handleClose, getInitialFocusIndex, loadOnOpen, loadOptions],
  );

  return {
    isOpen,
    focusedIndex,
    isLoadingOptions,
    displayOptions,
    selectedOption,
    currentValue,
    activeDescendantId,
    shouldRestoreFocusRef,
    statusMessage,
    setFocusedIndex,
    handleToggle,
    handleClose,
    handleOptionSelect,
    handleClear,
    handleKeyDown,
    resetValue,
  };
};
