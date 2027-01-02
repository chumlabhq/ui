import { useRef, useEffect, useId, forwardRef, memo, useCallback, useState, useMemo } from "react";
import { useLayer } from "../../utils/layers.js";
import type { CSSProperties, FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { CHIP_LAYER_STYLE, CHIP_REMOVE_STYLE, isBrowser, pointerMoved, TEXT_DIRECTION_FROM_CONTENT, TRIGGER_STACK, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { mergeRefs, setRef } from "../../utils/mergeRefs.js";
import { useAnchoredPosition } from "../../utils/useAnchoredPosition.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import type { MultiSelectOption, MultiSelectSearchableDropdownProps, MultiSelectSearchableDropdownClasses } from "./utils/types.js";
import { useMultiSelectDropdown } from "./utils/useMultiSelectDropdown.js";
import { ChevronDownIcon, CheckIcon, SearchIcon, XIcon, ClearIcon as ClearIconDefault } from "./utils/icons.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { comboboxNameProps } from "../../utils/comboboxName.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { focusTriggerOnMouseDown } from "../../utils/menu/focusTriggerOnMouseDown.js";
import {
  DEFAULT_MULTISELECTSEARCHABLEDROPDOWN_CLASSES,
  UNSTYLED_MULTISELECTSEARCHABLEDROPDOWN_CLASSES,
  FORCED_SIDE_MIN_ROOM,
  MSSD_CLEARABLE_VALUE_SPACE,
  MSSD_CLEAR_TRIGGER_CENTER,
  MSSD_PLAINTEXT_BIDI,
  MSSD_MESSAGE_DIRECTION,
  MSSD_TEXT_ALIGN_PREFIXED,
} from "./utils/constants.js";

interface DropdownContentProps {
  triggerElement: HTMLElement | null;
  isOpen: boolean;
  keepMounted: boolean;
  position: "top" | "bottom";
  forcePosition: boolean;
  zIndex: number;
  gap: number;
  portalContainer?: HTMLElement | null;
  classes: Required<MultiSelectSearchableDropdownClasses>;
  dropdownId: string;
  listboxAriaLabel: string;
  contentRef?: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

/**
 * Whether `el` scrolls vertically and has room left in the direction of
 * `deltaY` (any room at all when it is 0, as for a touchmove).
 */
const canScrollY = (el: Element, deltaY: number): boolean => {
  if (el.scrollHeight <= el.clientHeight) return false;
  if (!/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) return false;
  if (deltaY < 0) return el.scrollTop > 0;
  if (deltaY > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
  return true;
};

function DropdownContent({
  triggerElement,
  isOpen,
  keepMounted,
  position: preferredPosition,
  forcePosition,
  zIndex,
  gap,
  portalContainer,
  classes,
  dropdownId,
  listboxAriaLabel,
  contentRef,
  children,
}: DropdownContentProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const coords = useAnchoredPosition(triggerElement, dropdownRef, isOpen, {
    side: preferredPosition,
    gap,
    forceSide: forcePosition,
    // Same fit as the surface's own fitAvailableHeight, so data-position
    // names the side the surface is actually on.
    fit: true,
  });

  return (
    <MenuSurface
      ref={mergeRefs(dropdownRef, contentRef)}
      trigger={triggerElement}
      isOpen={isOpen}
      side={preferredPosition}
      forceSide={forcePosition}
      // Capped to the room on the side it opens on, and its list scrolls
      // inside. A forced side is kept even when it is short; an unforced one
      // that fits on neither side takes the roomier one. Capped only when
      // forced, a trigger mid-way down a 390 x 664 phone opened a 283 px menu
      // below with its last 12 px off-screen, out of reach under lockScroll.
      fitAvailableHeight
      gap={gap}
      zIndex={zIndex}
      portalContainer={portalContainer}
      keepMounted={keepMounted}
      // Announced even though it is no longer the listbox — the search field
      // inside it is portalled content with no other context
      // (portal-semantics.contract).
      role="group"
      aria-label={listboxAriaLabel}
      className={classes.content || undefined}
      data-state={isOpen ? "open" : "closed"}
      data-position={coords?.side ?? preferredPosition}
      data-dropdown-id={dropdownId}
    >
      {children}
    </MenuSurface>
  );
}

const OptionItem = memo(function OptionItem({
  option,
  isSelected,
  isFocused,
  dropdownId,
  index,
  classes,
  checkboxIcon,
  onToggle,
  onHover,
}: {
  option: MultiSelectOption;
  isSelected: boolean;
  isFocused: boolean;
  dropdownId: string;
  index: number;
  classes: Required<MultiSelectSearchableDropdownClasses>;
  checkboxIcon?: ReactNode;
  onToggle: (option: MultiSelectOption) => void;
  onHover: (index: number) => void;
}) {
  const combinedOptionClassName =
    cn(
      classes.item,
    ) || undefined;

  const combinedCheckboxClassName =
    cn(
      classes.itemControl,
    ) || undefined;
  const checkboxState = isSelected ? "checked" : "unchecked";

  return (
    <div
      id={`${dropdownId}-option-${index}`}
      role="option"
      aria-selected={isSelected}
      aria-disabled={option.disabled}
      className={combinedOptionClassName}
      data-selected={isSelected || undefined}
      data-highlighted={isFocused || undefined}
      data-disabled={option.disabled || undefined}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onToggle(option)}
      onMouseMove={option.disabled ? undefined : () => { if (pointerMoved()) onHover(index); }}
    >
      <span className={combinedCheckboxClassName} data-checked={isSelected || undefined} data-state={checkboxState}>
        {isSelected && (checkboxIcon || <CheckIcon className={classes.itemIndicator || undefined} />)}
      </span>
      <span className="flex-1 truncate">
        {option.content || option.label}
      </span>
    </div>
  );
});

const SelectedChip = memo(function SelectedChip({
  option,
  classes,
  onRemove,
  disabled,
}: {
  option: MultiSelectOption;
  classes: Required<MultiSelectSearchableDropdownClasses>;
  onRemove: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <span className={classes.chip || undefined}>
      {/* The full name on hover: a long label truncates at the chip's width. */}
      <span className="truncate" aria-hidden="true" title={option.label}>
        {option.selectedContent || option.content || option.label}
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onRemove(option.value)}
        className={classes.chipRemoveTrigger || undefined}
        style={CHIP_REMOVE_STYLE}
        aria-label={`Remove ${option.label}`}
      >
        <XIcon className="w-3 h-3" />
      </button>
    </span>
  );
});

/**
 * Component: MultiSelectSearchableDropdown
 *
 * Purpose:
 * Searchable multi-select dropdown with chip display, async search/prefetch,
 * checkbox options, and portal-based positioning.
 *
 * AI Usage Guidelines:
 * - Use for selecting multiple values with search/filter capability
 * - Minimum: `<MultiSelectSearchableDropdown options={[...]} onValueChange={handler} />`
 * - Use `searchOptions` for async search, `loadInitialOptions` for prefetch
 * - Pair `value` with `onValueChange` for controlled mode
 *
 * Behavior:
 * - Built-in search input with local filtering or async search
 * - Portal-rendered popup (never clipped by overflow ancestors)
 * - Auto-flips position (disable with `forceDropdownSide`)
 * - Full keyboard navigation
 *
 * Reference:
 * - MULTISELECTSEARCHABLEDROPDOWN.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/MultiSelectSearchableDropdownDemo.tsx — live demo
 */
const MultiSelectSearchableDropdown = forwardRef<
  HTMLButtonElement,
  MultiSelectSearchableDropdownProps
>(
  (
    {
      options = [],
      value,
      defaultValue,
      onValueChange,
      id,
      name,
      placeholder = "Select options...",
      disabled = false,
      error = false,
      errorMessage,
      label,
      description,
      success = false,
      successMessage,
      required = false,
      showSearch = true,
      searchPlaceholder = "Search...",
      emptyContent = "No options found",
      loadingContent = "Loading...",
      shimmerCount = 5,
      clearable = false,
      showChevron = true,
      fullWidth = false,
      loading: externalLoading = false,
      searchOptions,
      searchDebounce = 300,
      initialOptions = [],
      loadInitialOptions,
      loadInitialOnOpen = false,
      onLoadError,
      maxVisible = 3,
      showSelectedChips = true,
      checkboxIcon,
      unstyled = false,
      lockScroll = false,
      classes: classesProp,
      className,
      style,
      open,
      defaultOpen,
      onOpenChange,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      portalContainer,
      dropdownSide = "bottom",
      forceDropdownSide = false,
      dropdownZIndex: dropdownZIndexProp,
      dropdownOffset = 4,
      typeaheadTimeout = 500,
      keepMounted = false,
      onBlur: onBlurProp,
      onFocus: onFocusProp,
      onKeyDown: onKeyDownProp,
      clearIcon,
      renderTrigger,
      searchInputAriaLabel = "Search options",
    },
    ref
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);

    const prefersReducedMotion = useReducedMotion();
    const baseClassesRaw = unstyled
      ? UNSTYLED_MULTISELECTSEARCHABLEDROPDOWN_CLASSES
      : DEFAULT_MULTISELECTSEARCHABLEDROPDOWN_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    const mergedClasses: Required<MultiSelectSearchableDropdownClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
        value: mergeSlot(baseClasses.value, classesProp?.value),
        content: mergeSlot(baseClasses.content, classesProp?.content),
        list: mergeSlot(baseClasses.list, classesProp?.list),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        icon: mergeSlot(baseClasses.icon, classesProp?.icon),
        itemControl: mergeSlot(baseClasses.itemControl, classesProp?.itemControl),
        itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
        chip: mergeSlot(baseClasses.chip, classesProp?.chip),
        chipRemoveTrigger: mergeSlot(baseClasses.chipRemoveTrigger, classesProp?.chipRemoveTrigger),
        empty: mergeSlot(baseClasses.empty, classesProp?.empty),
        clearTrigger: mergeSlot(`${baseClasses.clearTrigger} ${MSSD_CLEAR_TRIGGER_CENTER}`, classesProp?.clearTrigger),
        loading: mergeSlot(baseClasses.loading, classesProp?.loading),
        loadingItem: mergeSlot(baseClasses.loadingItem, classesProp?.loadingItem),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        message: mergeSlot(baseClasses.message, classesProp?.message),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        searchControl: mergeSlot(baseClasses.searchControl, classesProp?.searchControl),
        searchInput: mergeSlot(baseClasses.searchInput, classesProp?.searchInput),
        searchIcon: mergeSlot(baseClasses.searchIcon, classesProp?.searchIcon),
        count: mergeSlot(baseClasses.count, classesProp?.count),
      }),
      [classesProp, baseClasses],
    );

    const generatedId = useId();
    const dropdownId = id || name || generatedId;
    const listboxId = `${dropdownId}-listbox`;
    const triggerId = id ?? `${dropdownId}-trigger`;
    const labelId = `${dropdownId}-label`;
    const valueId = `${dropdownId}-value`;

  useAccessibleNameWarning("MultiSelectSearchableDropdown", { label, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy });
    const errorId = `${dropdownId}-error`;
    const successId = `${dropdownId}-success`;
    const descriptionId = `${dropdownId}-description`;
    const messageClassName = unstyled
      ? mergedClasses.message || undefined
      : `${MSSD_TEXT_ALIGN_PREFIXED} ${cn(MSSD_MESSAGE_DIRECTION, mergedClasses.message)}`;

    const triggerRef = useRef<HTMLButtonElement>(null);
    const chipLayerRef = useRef<HTMLDivElement>(null);
    const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const prevIsOpenRef = useRef(false);

    const {
      isOpen,
      searchQuery,
      focusedIndex,
      isSearching,
      isLoadingInitial,
      loadFailed,
      displayOptions,
      selectedOptions,
      selectedValues,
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
    } = useMultiSelectDropdown({
      options,
      value,
      defaultValue,
      disabled,
      showSearch,
      searchOptions,
      searchDebounce,
      onValueChange,
      initialOptions,
      loadInitialOptions,
      loadInitialOnOpen,
      onLoadError,
      typeaheadTimeout,
      open,
      defaultOpen,
      onOpenChange,
      label,
      "aria-label": ariaLabel,
    });

    const chipsShown = showSelectedChips && selectedOptions.length > 0;

    // An async field with nothing typed and no initial options has not
    // searched yet: "no results" there is not true. The search field's
    // placeholder is the prompt.
    const awaitingQuery =
      typeof searchOptions === "function" && showSearch && !searchQuery.trim() && displayOptions.length === 0;

    const loading = externalLoading || isSearching || isLoadingInitial;

    const statusMessage = loading
      ? "Loading options"
      : isOpen
        ? `${displayOptions.length} option${displayOptions.length === 1 ? "" : "s"} available`
        : "";

    const activeDescendantId =
      isOpen && focusedIndex >= 0
        ? `${dropdownId}-option-${focusedIndex}`
        : undefined;

    // No timer: the effect runs after the portal has committed, so the input
    // exists by the time this reads the ref. A delay guessed in milliseconds
    // loses the focus on any frame slower than the guess.
    const openSinceMount = useRef(isOpen);
    useEffect(() => {
      if (!isOpen) openSinceMount.current = false;
      else if (showSearch && !openSinceMount.current && searchInputRef.current) {
        searchInputRef.current.focus({ preventScroll: true });
      }
    }, [isOpen, showSearch]);

    useEffect(() => {
      if (!isOpen && prevIsOpenRef.current) {
        if (shouldRestoreFocusRef.current) {
          triggerRef.current?.focus({ preventScroll: true });
          shouldRestoreFocusRef.current = false;
        }
      }
      prevIsOpenRef.current = isOpen;
    }, [isOpen, shouldRestoreFocusRef]);

    useEffect(() => {
      if (!isOpen || focusedIndex < 0 || !isBrowser) return;
      const optionEl = document.getElementById(`${dropdownId}-option-${focusedIndex}`);
      if (optionEl) {
        try {
          optionEl.scrollIntoView({ block: "nearest" });
        } catch {
          optionEl.scrollIntoView(false);
        }
      }
    }, [isOpen, focusedIndex, dropdownId]);

    // A forced side is kept however little room it has, and the popup is
    // capped to that room: a trigger 8px from the viewport's bottom opened a
    // 2px popup with its search field off-screen. Opening scrolls the page
    // just enough for the search row and a few options first (before paint,
    // and before `lockScroll` takes over the wheel).
    useIsomorphicLayoutEffect(() => {
      if (!isOpen || !forceDropdownSide || !triggerNode || !isBrowser) return;
      const rect = triggerNode.getBoundingClientRect();
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      // The page's scroll-padding marks what a fixed header or footer covers:
      // room measured from the viewport edge put the popup under that header.
      const rootStyle = getComputedStyle(document.documentElement);
      const inset = parseFloat(dropdownSide === "top" ? rootStyle.scrollPaddingTop : rootStyle.scrollPaddingBottom) || 0;
      const room = (dropdownSide === "top"
        ? rect.top - dropdownOffset
        : viewportHeight - rect.bottom - dropdownOffset) - inset;
      const shortBy = Math.ceil(FORCED_SIDE_MIN_ROOM - room);
      if (shortBy <= 0) return;
      window.scrollBy({ top: dropdownSide === "top" ? -shortBy : shortBy, behavior: "instant" });
    }, [isOpen, forceDropdownSide, triggerNode, dropdownSide, dropdownOffset]);

    const dropdownContentRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
      if (!lockScroll || !isOpen || !isBrowser) return;

      // Inside the popup only a wheel that something there can still take
      // gets through: at the list's end the browser chained it to the page.
      const preventScroll = (e: Event) => {
        const content = dropdownContentRef.current;
        if (content?.contains(e.target as Node)) {
          const deltaY = e.type === "wheel" ? (e as WheelEvent).deltaY : 0;
          for (let el = e.target as Element | null; el && el !== content.parentElement; el = el.parentElement) {
            if (canScrollY(el, deltaY)) return;
          }
        }
        e.preventDefault();
      };

      window.addEventListener("wheel", preventScroll, { capture: true, passive: false });
      window.addEventListener("touchmove", preventScroll, { capture: true, passive: false });

      return () => {
        window.removeEventListener("wheel", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("touchmove", preventScroll, { capture: true } as EventListenerOptions);
      };
    }, [lockScroll, isOpen]);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;

      const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        const target = event.target as Node;
        if (triggerNode?.contains(target) || chipLayerRef.current?.contains(target)) return;
        const portalEl = (target as HTMLElement).closest?.(`[data-dropdown-id="${dropdownId}"]`);
        if (portalEl) return;
        handleClose();
        returnFocusAfterOutsidePress(triggerNode, event);
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isOpen, handleClose, triggerNode, dropdownId]);

    // State rather than a ref: the handlers built on it reach `renderTrigger`,
    // which is called during render.
    const [controlNode, setControlNode] = useState<HTMLDivElement | null>(null);
    /** Whether a node is part of this field: its control row or its popup. */
    const ownsNode = useCallback(
      (node: EventTarget | null) =>
        node instanceof Element &&
        (!!controlNode?.contains(node) || !!node.closest(`[data-dropdown-id="${dropdownId}"]`)),
      [controlNode, dropdownId],
    );

    /** Escape or Tab, wherever it was pressed, closes the open menu. */
    const dismissOnKey = useCallback(
      (event: Pick<KeyboardEvent, "key" | "target" | "preventDefault">) => {
        // A key pressed elsewhere still dismisses the menu, but it is not this
        // field's to take focus from. A `defaultOpen` instance far down the
        // page pulled the first Tab on the page to its trigger and scrolled
        // 10,674 px there; Escape moved focus there unseen.
        const inside = ownsNode(event.target);
        if (event.key === "Tab" && inside) triggerNode?.focus({ preventScroll: true });
        handleClose();
        if (event.key === "Escape" && inside) {
          event.preventDefault();
        } else {
          shouldRestoreFocusRef.current = false;
        }
      },
      [handleClose, shouldRestoreFocusRef, triggerNode, ownsNode],
    );

    useEffect(() => {
      if (!isOpen || !isBrowser) return;
      const handleDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
        if (event.key !== "Escape" && event.key !== "Tab") return;
        // The search field's own handler dismisses for it, after `onKeyDown`
        // has seen the key. Closed from here, in the capture phase, the field
        // unmounted before React dispatched the key to it, so `onKeyDown`
        // never heard Escape or Tab unless the popup was `keepMounted`.
        if (event.target === searchInputRef.current) return;
        dismissOnKey(event);
      };
      document.addEventListener("keydown", handleDocumentKeyDown, true);
      return () => {
        document.removeEventListener("keydown", handleDocumentKeyDown, true);
      };
    }, [isOpen, dismissOnKey]);

    /**
     * Focus and blur for the field as a whole. Opening moves focus from the
     * trigger to the portalled search field, and a chip's remove button or the
     * clear button take it too: forwarded raw, `onBlur` fired the moment the
     * menu opened, so validate-on-blur ran while the user was still choosing.
     */
    //
    // State, not a ref, for the same reason as `controlNode`. It also covers
    // the search field leaving the DOM on close, which fires no blur: focus
    // returning to the trigger then is not a second onFocus.
    const [focusWithin, setFocusWithin] = useState(false);
    const handleFocusWithin = useCallback(
      (event: ReactFocusEvent<HTMLElement>) => {
        if (focusWithin) return;
        setFocusWithin(true);
        onFocusProp?.(event);
      },
      [focusWithin, onFocusProp],
    );
    const handleBlurWithin = useCallback(
      (event: ReactFocusEvent<HTMLElement>) => {
        if (ownsNode(event.relatedTarget)) return;
        const leave = () => {
          setFocusWithin(false);
          onBlurProp?.(event);
        };
        if (event.relatedTarget !== null || !isBrowser) {
          leave();
          return;
        }
        // Focus went nowhere: a press outside on nothing focusable, which
        // `returnFocusAfterOutsidePress` answers by putting focus back on the
        // trigger in a task queued before this one. Decided after it, so the
        // field does not report blur and focus for a press that left it
        // focused. A window losing focus still blurs, as a native field does.
        const doc = event.currentTarget.ownerDocument;
        setTimeout(() => {
          if (doc.hasFocus() && ownsNode(doc.activeElement)) return;
          leave();
        });
      },
      [onBlurProp, ownsNode],
    );

    const mergedTriggerRef = useMemo(
      () =>
        mergeRefs(triggerRef, ref, (node: HTMLButtonElement | null) => {
          setTriggerNode(node);
        }),
      [setTriggerNode, ref],
    );

    const handleClear = clearValue;

    const renderTriggerRefCallback = useCallback(
      (node: HTMLElement | null) => {
        setTriggerNode(node);
        setRef(ref, node as HTMLButtonElement | null);
      },
      [setTriggerNode, ref],
    );

    const handleRemoveOptionAndFocus = useCallback(
      (optionValue: string) => {
        handleRemoveOption(optionValue);
        triggerRef.current?.focus({ preventScroll: true });
      },
      [handleRemoveOption],
    );

    const listboxAriaLabel =
      ariaLabel ??
      (typeof label === "string" ? label : undefined) ??
      "Options";

    const handleKeyDownWithPassthrough = useCallback(
      (event: ReactKeyboardEvent) => {
        onKeyDownProp?.(event);
        if (!event.defaultPrevented) {
          handleKeyDown(event);
        }
      },
      [onKeyDownProp, handleKeyDown],
    );

    // Escape and Tab in the search field: the document listener leaves them to
    // this handler (see there), and they dismiss as they do from anywhere
    // else, whatever `onKeyDown` did with them.
    const handleSearchKeyDown = useCallback(
      (event: ReactKeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Escape" && event.key !== "Tab") {
          handleKeyDownWithPassthrough(event);
          return;
        }
        onKeyDownProp?.(event);
        dismissOnKey(event);
      },
      [handleKeyDownWithPassthrough, onKeyDownProp, dismissOnKey],
    );

    const rootClassName =
      cn(
        // layout containment: keep in-flow subtree from inflating document scroll metrics
        "min-w-0 [contain:layout]",
        mergedClasses.root,
        className,
        fullWidth && "w-full",
      ) || undefined;

    const rootStyle: CSSProperties = {
      ...(fullWidth ? { width: "100%" } : {}),
      ...style,
    };
    const hasRootStyle = Object.keys(rootStyle).length > 0;

    // The value leaves room for the clear button laid over its end.
    const valueClassName =
      (clearable && selectedValues.length > 0 && !unstyled
        ? mergeSlot(`${baseClasses.value} ${MSSD_CLEARABLE_VALUE_SPACE}`, classesProp?.value)
        : mergedClasses.value) || undefined;

    const displayedChips = selectedOptions.slice(0, maxVisible);
    const remainingCount = selectedOptions.length - maxVisible;

    // One object for both triggers. The custom one was handed its own copy of
    // this list in three components, and the copies drifted: `type="button"`
    // and CascadingDropdown's `aria-controls` reached the default trigger only.
    const triggerProps = {
      type: "button" as const,
      id: triggerId,
      role: "combobox" as const,
      "aria-expanded": isOpen,
      "aria-haspopup": "listbox" as const,
      "aria-controls": isOpen ? listboxId : undefined,
      "aria-activedescendant": showSearch ? undefined : activeDescendantId,
      ...comboboxNameProps({ valueId, labelId, hasLabel: !!label, ariaLabel, ariaLabelledBy, hasValueElement: !renderTrigger }),
      "aria-invalid": (error || undefined) as boolean | undefined,
      "aria-describedby": [ariaDescribedBy, description && descriptionId, error && errorMessage ? errorId : undefined, success && !error && successMessage ? successId : undefined].filter(Boolean).join(" ") || undefined,
      "aria-required": (required || undefined) as boolean | undefined,
      disabled,
      onClick: handleToggle,
      // Not a keyboard focus: the helper asks for no focus ring, which a bare
      // `focus()` after the prevented mouse-down drew on every click.
      onMouseDown: focusTriggerOnMouseDown,
      onKeyDown: handleKeyDownWithPassthrough,
      onFocus: handleFocusWithin,
      onBlur: handleBlurWithin,
      "data-disabled": (disabled || undefined) as true | undefined,
      "data-error": (error || undefined) as true | undefined,
      "data-valid": ((!error && success) || undefined) as true | undefined,
      "data-open": (isOpen || undefined) as true | undefined,
      "data-placeholder": (selectedOptions.length === 0 || undefined) as true | undefined,
    };

    const chevron = (
      <ChevronDownIcon
        className={mergedClasses.icon || undefined}
        style={isOpen ? { transform: "rotate(180deg)" } : undefined}
      />
    );

    return (
      <div
        className={rootClassName}
        style={hasRootStyle ? rootStyle : undefined}
        data-disabled={disabled || undefined}
        data-error={error || undefined}
        data-open={isOpen || undefined}
        data-full-width={fullWidth || undefined}
        data-valid={(!error && success) || undefined}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={triggerId}
            className={mergedClasses.label || undefined}
          >
            {/* <bdi> on the label and description, as DatePicker does: an
                English line in an RTL page keeps its end punctuation at the end,
                and the block stays on the field's side. The messages cannot
                wrap their text (the live region must hold it directly), so they
                take MSSD_MESSAGE_DIRECTION instead. */}
            <bdi>{label}</bdi>
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}

        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}><bdi>{description}</bdi></div>
        )}

        <div
          ref={setControlNode}
          className={mergedClasses.control || undefined}
        >
          {renderTrigger ? (
            renderTrigger(
              { ...triggerProps, ref: renderTriggerRefCallback },
              { isOpen, selectedOptions, placeholder },
            )
          ) : (
            <div className={TRIGGER_STACK}>
              <button
                ref={mergedTriggerRef}
                {...triggerProps}
                className={mergedClasses.trigger || undefined}
              >
                {chipsShown && (
                  <span id={valueId} style={SR_ONLY_STYLE}>
                    {selectedOptions.map((option) => option.label).join(", ")}
                  </span>
                )}
                <span
                  id={chipsShown ? undefined : valueId}
                  className={valueClassName}
                >
                  {chipsShown ? null : selectedOptions.length > 0 ? (
                    <span className="truncate">
                      {selectedOptions.length} selected
                    </span>
                  ) : (
                    // Laid out by its own first strong character: an English
                    // "Select fruits..." on an RTL page otherwise shows its
                    // trailing dots on the left, as "...Select fruits".
                    <span className="truncate [unicode-bidi:plaintext]">{placeholder}</span>
                  )}
                </span>
                {showChevron && chevron}
              </button>
              {chipsShown && (
                <div
                  ref={chipLayerRef}
                  className={mergedClasses.trigger || undefined}
                  style={CHIP_LAYER_STYLE}
                  data-disabled={disabled || undefined}
                  onFocus={handleFocusWithin}
                  onBlur={handleBlurWithin}
                >
                  <span className={valueClassName}>
                    {displayedChips.map((option) => (
                      <SelectedChip
                        key={option.value}
                        option={option}
                        classes={mergedClasses}
                        onRemove={handleRemoveOptionAndFocus}
                        disabled={disabled}
                      />
                    ))}
                    {remainingCount > 0 && (
                      // Left to right, as MultiSelectDropdown's is: on an RTL
                      // page the bare "+1" read as "1+".
                      <span className={mergedClasses.count || undefined} dir="ltr">
                        +{remainingCount}
                      </span>
                    )}
                  </span>
                  {showChevron && (
                    <span aria-hidden="true" style={{ visibility: "hidden", display: "contents" }}>
                      {chevron}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {clearable && selectedValues.length > 0 && (
            <button
              type="button"
              aria-label="Clear all selections"
              className={mergedClasses.clearTrigger || undefined}
              onFocus={handleFocusWithin}
              onBlur={handleBlurWithin}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
                triggerNode?.focus({ preventScroll: true });
              }}
            >
              {clearIcon ?? <ClearIconDefault className="w-4 h-4" />}
            </button>
          )}

          <DropdownContent
            triggerElement={triggerNode}
            isOpen={isOpen}
            keepMounted={keepMounted}
            position={dropdownSide}
            forcePosition={forceDropdownSide}
            zIndex={dropdownZIndex}
            gap={dropdownOffset}
            portalContainer={portalContainer}
            classes={mergedClasses}
            dropdownId={dropdownId}
            listboxAriaLabel={listboxAriaLabel}
            contentRef={dropdownContentRef}
          >
            {showSearch && (
              <div className={mergedClasses.searchControl || undefined}>
                <SearchIcon className={mergedClasses.searchIcon || undefined} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={searchPlaceholder}
                  aria-label={searchInputAriaLabel}
                  aria-controls={listboxId}
                  // The active-descendant relationship follows the focus:
                  // opening the menu moves focus here, so the trigger's
                  // `aria-activedescendant` described the highlight to an
                  // element nobody was on. `aria-autocomplete` was missing too.
                  // The `combobox` role stays on the trigger — see
                  // SearchableDropdown for why.
                  aria-autocomplete="list"
                  aria-activedescendant={activeDescendantId}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  onFocus={handleFocusWithin}
                  onBlur={handleBlurWithin}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(mergedClasses.searchInput, TEXT_DIRECTION_FROM_CONTENT)}
                />
              </div>
            )}

            {/* Outside the listbox: it owns options and groups, and the search
                field and status message are neither. */}
            {/* Status lines are laid out by their own first strong character,
                like the trigger placeholder: an English "Loading..." on an RTL
                page otherwise shows as "...Loading". */}
            {loading ? (
              <>
                <div role="status" className={cn(mergedClasses.loading, MSSD_PLAINTEXT_BIDI)}>
                  {loadingContent}
                </div>
                <div className={mergedClasses.loading || undefined}>
                  {Array.from({ length: shimmerCount }).map((_, i) => (
                    <div key={i} className={mergedClasses.loadingItem || undefined} />
                  ))}
                </div>
              </>
            ) : loadFailed && error && errorMessage ? (
              // The failure, where the user is looking. The message under the
              // trigger sits behind the open popup, which said "no results".
              <div role="status" data-error={error || undefined} className={cn(mergedClasses.empty, MSSD_PLAINTEXT_BIDI)}>
                {errorMessage}
              </div>
            ) : awaitingQuery ? null : displayOptions.length === 0 ? (
              <div role="status" className={cn(mergedClasses.empty, MSSD_PLAINTEXT_BIDI)}>
                {emptyContent}
              </div>
            ) : null}

            <div
              id={listboxId}
              role="listbox"
              aria-label={listboxAriaLabel}
              aria-multiselectable="true"
              aria-busy={loading || undefined}
              className={mergedClasses.list || undefined}
            >
              {loading || displayOptions.length === 0
                ? null
                : displayOptions.map((option, index) => (
                    <OptionItem
                      key={option.value}
                      option={option}
                      isSelected={selectedValues.includes(option.value)}
                      isFocused={index === focusedIndex}
                      dropdownId={dropdownId}
                      index={index}
                      classes={mergedClasses}
                      checkboxIcon={checkboxIcon}
                      onToggle={handleOptionToggle}
                      onHover={setFocusedIndex}
                    />
                  ))}
            </div>
          </DropdownContent>
        </div>

        {name && (
          <FormValue
            entries={selectedOptions.map((o) => [name, o.value] as const)}
            required={required}
            disabled={disabled}
            onReset={resetValue}
            focusTarget={triggerRef}
          />
        )}

        <div id={`${dropdownId}-status`} role="status" aria-live="polite" aria-atomic="true" style={SR_ONLY_STYLE}>{statusMessage}</div>

        <ErrorAlert id={errorId} className={messageClassName} message={error && errorMessage} />

        <SuccessStatus id={successId} className={messageClassName} message={success && !error && successMessage} />
      </div>
    );
  }
);

MultiSelectSearchableDropdown.displayName = "MultiSelectSearchableDropdown";

export default MultiSelectSearchableDropdown;
