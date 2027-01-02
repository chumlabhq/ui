import {
  useRef,
  useEffect,
  useId,
  forwardRef,
  memo,
  useMemo,
  useState,
  useCallback,
} from "react";
import { useLayer } from "../../utils/layers.js";
import type { CSSProperties, ReactNode } from "react";
import type {
  SearchableDropdownProps,
  SearchableDropdownClasses,
} from "./utils/types.js";
import { useDropdown } from "./utils/useDropdown.js";
import { ChevronDownIcon, SearchIcon } from "./utils/icons.js";
import {
  scrollOptionIntoView,
  isBrowser,
} from "./utils/helpers.js";
import SearchableDropdownShimmer from "./components/SearchableDropdownShimmer.js";
import { SearchableDropdownOption as SearchableDropdownOptionComponent } from "./components/SearchableDropdownOption.js";
import { cn } from "../../utils/scopedCn.js";
import { TEXT_DIRECTION_FROM_CONTENT, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import {
  DEFAULT_SEARCHABLEDROPDOWN_CLASSES,
  UNSTYLED_SEARCHABLEDROPDOWN_CLASSES,
  CLEARABLE_VALUE_SPACE,
  ANCHOR_WIDTH_VAR,
} from "./utils/constants.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { mergeRefs, setRef } from "../../utils/mergeRefs.js";
import { useAnchoredPosition } from "../../utils/useAnchoredPosition.js";
import { readViewport } from "../../utils/anchoredPosition.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { comboboxNameProps } from "../../utils/comboboxName.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import { useControlledSwitchWarning } from "../../utils/useControlledSwitchWarning.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
/**
 * A string placeholder or label laid out by its own direction: in an RTL page
 * the trailing ellipsis of "Select a fruit..." otherwise lands at its start,
 * while the search field in the panel already reads its own text's direction.
 */
const isolateText = (content: ReactNode): ReactNode =>
  typeof content === "string" ? <bdi>{content}</bdi> : content;

const DefaultClearIcon = () => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    width={16}
    height={16}
    aria-hidden="true"
    focusable="false"
  >
    <path
      fillRule="evenodd"
      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

/** Whole options a forced side must show under the search row, or it flips. */
const MIN_VISIBLE_OPTIONS = 2;
/** `computeAnchoredPosition`'s default distance from the viewport's edge. */
const VIEWPORT_MARGIN = 8;

/**
 * The height the panel needs to show its search row, any status, and the
 * first `MIN_VISIBLE_OPTIONS` options whole — measured from the rows
 * themselves, which a cap on the panel does not shrink.
 */
function panelHeightFloor(panel: HTMLElement): number {
  const list = panel.querySelector<HTMLElement>('[role="listbox"]');
  let height = panel.offsetHeight - panel.clientHeight;
  for (const child of Array.from(panel.children)) {
    if (child !== list) height += child.getBoundingClientRect().height;
  }
  if (!list) return height;
  const listStyle = getComputedStyle(list);
  height += (parseFloat(listStyle.paddingTop) || 0) + (parseFloat(listStyle.paddingBottom) || 0);
  const rows = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]')).slice(0, MIN_VISIBLE_OPTIONS);
  for (const row of rows) height += row.getBoundingClientRect().height;
  return height;
}

/** The height a panel may take on `side` of the trigger, as the positioner counts it. */
function roomOnSide(side: "top" | "bottom", trigger: HTMLElement, gap: number): number {
  const rect = trigger.getBoundingClientRect();
  const room = side === "top" ? rect.top : (window.visualViewport?.height ?? window.innerHeight) - rect.bottom;
  return Math.max(0, room - gap - VIEWPORT_MARGIN);
}

interface Occlusion {
  /** The trigger is wholly outside the visible band: the panel is not drawn. */
  hidden: boolean;
  /** Pixels off the panel's top that lie in the band the page keeps obscured. */
  clipTop: number;
}
const NO_OCCLUSION: Occlusion = { hidden: false, clipTop: 0 };
const HIDDEN_OCCLUSION: Occlusion = { hidden: true, clipTop: 0 };
/** Opacity, not visibility: a hidden focused field would drop the focus. */
const occlusionStyle = ({ hidden, clipTop }: Occlusion): CSSProperties =>
  hidden
    ? { opacity: 0, pointerEvents: "none" }
    : clipTop > 0
      // The sides and bottom reach out past the box, so the shadow survives.
      ? { clipPath: `inset(${clipTop}px -32px -32px -32px)` }
      : {};

interface SearchableDropdownContentProps {
  triggerElement: HTMLElement | null;
  isOpen: boolean;
  keepMounted: boolean;
  position: "top" | "bottom";
  forcePosition: boolean;
  zIndex: number;
  gap: number;
  portalContainer?: HTMLElement | null;
  classes: Required<SearchableDropdownClasses>;
  contentRef?: React.RefObject<HTMLDivElement | null>;
  listboxId: string;
  dropdownId: string;
  focusedIndex: number;
  loading: boolean;
  ariaLabel: string;
  showSearch: boolean;
  searchPlaceholder: string;
  searchInputAriaLabel: string;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchIcon?: ReactNode;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  /** True when the menu was opened by a touch: the search field is not focused then. */
  openedByTouch: boolean;
  onSearchInputKeyDown: (event: React.KeyboardEvent) => void;
  onSearchInputKeyDownCapture?: (event: React.KeyboardEvent) => void;
  onSearchInputBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  /** The loading or empty message, beside the listbox rather than inside it. */
  status?: ReactNode;
  children: ReactNode;
}

const SearchableDropdownContent = memo(function SearchableDropdownContent({
  triggerElement,
  isOpen,
  keepMounted,
  position: preferredPosition,
  forcePosition,
  zIndex,
  gap,
  portalContainer,
  classes,
  contentRef,
  listboxId,
  dropdownId,
  focusedIndex,
  loading,
  ariaLabel,
  showSearch,
  searchPlaceholder,
  searchInputAriaLabel,
  searchQuery,
  onSearchQueryChange,
  searchIcon,
  searchInputRef,
  openedByTouch,
  onSearchInputKeyDown,
  onSearchInputKeyDownCapture,
  onSearchInputBlur,
  status,
  children,
}: SearchableDropdownContentProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  /**
   * The side the panel first opened on, held until it closes. The panel's
   * height changes while it is open — a five-row shimmer while a search
   * loads, two results when it lands — and re-deciding the side on each
   * change moved the search field the user was typing in by the panel's
   * height, mid-word.
   *
   * A scroll does decide it again (see below): the lock is against the
   * panel's own height, not against the trigger moving.
   */
  const [openedSide, setOpenedSide] = useState<"top" | "bottom" | null>(null);
  const side = openedSide ?? preferredPosition;
  const forceSide = forcePosition || openedSide !== null;
  const coords = useAnchoredPosition(triggerElement, dropdownRef, isOpen, {
    side,
    gap,
    forceSide,
    fit: true,
  });
  if (!isOpen && openedSide !== null) setOpenedSide(null);
  /**
   * `forceDropdownSide` holds the side unless it cannot show the search row
   * and two whole options. Capped to the room left there, a trigger 110 px
   * from the viewport's bottom opened a 56 px panel — the search row and a
   * 13 px strip of list — and under `lockScroll` nothing could make it
   * taller. Then the side with more room is taken, once, at opening.
   */
  useIsomorphicLayoutEffect(() => {
    if (!isOpen || openedSide !== null) return;
    if (coords?.side !== "top" && coords?.side !== "bottom") return;
    let chosen: "top" | "bottom" = coords.side;
    const panel = dropdownRef.current;
    if (forcePosition && panel && triggerElement && coords.maxHeight !== undefined) {
      if (coords.maxHeight < panelHeightFloor(panel)) {
        const opposite = chosen === "top" ? "bottom" : "top";
        if (roomOnSide(opposite, triggerElement, gap) > coords.maxHeight) chosen = opposite;
      }
    }
    setOpenedSide(chosen);
  });

  /**
   * A scroll of the page decides the side again, as the positioner would with
   * nothing held. Locked for good, a `defaultOpen` menu that opened at load —
   * its trigger 16,900 px below the viewport, so "top" — stayed above its
   * trigger when the reader scrolled to it, over the section's heading and
   * description with 460 px free below. Scrolls inside the panel (its list)
   * are not the trigger moving and change nothing; a forced side stays forced.
   *
   * The free decision is the shared positioner's own, kept unforced beside the
   * held one; it is taken only after a scroll, so the panel's height changing
   * under a search still moves nothing.
   */
  const freeCoords = useAnchoredPosition(triggerElement, dropdownRef, isOpen && !forcePosition, {
    side: preferredPosition,
    gap,
    fit: true,
  });
  const scrolledRef = useRef(false);
  useEffect(() => {
    if (!isOpen || forcePosition || !isBrowser) return;
    const handleScroll = (event: Event) => {
      if (event.target instanceof Node && dropdownRef.current?.contains(event.target)) return;
      scrolledRef.current = true;
    };
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      scrolledRef.current = false;
    };
  }, [isOpen, forcePosition]);
  useIsomorphicLayoutEffect(() => {
    if (!scrolledRef.current || openedSide === null) return;
    if (freeCoords?.side !== "top" && freeCoords?.side !== "bottom") return;
    scrolledRef.current = false;
    if (freeCoords.side !== openedSide) setOpenedSide(freeCoords.side);
  }, [freeCoords, openedSide]);

  /**
   * The panel is not drawn where its trigger cannot be seen. Scrolled under
   * chumlab.com's sticky header, the trigger took the panel with it and the
   * options drew over the site's navigation; scrolled out of view entirely,
   * an open panel followed it off the page with nothing to say what it
   * belonged to. The band the page declares obscured (its root
   * `scroll-padding`, which the positioner already keeps a panel out of) is
   * clipped off the panel, and a trigger wholly outside the visible band
   * hides it until the trigger comes back. It stays open: scrolling back
   * shows it again, where a `defaultOpen` menu far down the page waits.
   */
  const [occlusion, setOcclusion] = useState(NO_OCCLUSION);
  useIsomorphicLayoutEffect(() => {
    const panel = dropdownRef.current;
    let next = NO_OCCLUSION;
    if (isOpen && coords && panel && triggerElement) {
      const trigger = triggerElement.getBoundingClientRect();
      // A trigger with no box (not laid out) says nothing about where it is.
      if (trigger.width > 0 || trigger.height > 0) {
        const { height, insetTop = 0, insetBottom = 0 } = readViewport();
        if (trigger.bottom <= insetTop || trigger.top >= height - insetBottom) {
          next = HIDDEN_OCCLUSION;
        } else {
          const clipTop = Math.max(0, Math.ceil(insetTop - panel.getBoundingClientRect().top));
          if (clipTop > 0) next = { hidden: false, clipTop };
        }
      }
    }
    if (next.hidden !== occlusion.hidden || next.clipTop !== occlusion.clipTop) setOcclusion(next);
  });

  /**
   * The tallest a top-side panel has been since it opened, held as its
   * minimum until it closes. Above the trigger the panel is anchored by its
   * bottom edge, so a filter that shortened the list moved its top — and the
   * search field in it — down by the height the list lost: 200 px between
   * two keystrokes. Held, the field stays where it was and the list ends
   * early. Below the trigger the top edge is the anchor, and nothing moves.
   */
  const [heldHeight, setHeldHeight] = useState<number | null>(null);
  if (!isOpen && heldHeight !== null) setHeldHeight(null);
  useIsomorphicLayoutEffect(() => {
    if (!isOpen || openedSide !== "top" || coords?.side !== "top") return;
    const panel = dropdownRef.current;
    if (!panel) return;
    const height = panel.getBoundingClientRect().height;
    if (height > (heldHeight ?? 0) + 0.5) setHeldHeight(height);
  });
  const minHeight =
    heldHeight !== null && openedSide === "top" && coords?.side === "top"
      ? Math.min(heldHeight, coords.maxHeight ?? Infinity)
      : undefined;

  useEffect(() => {
    if (!isOpen || focusedIndex < 0) return;
    const optionEl = document.getElementById(
      `${dropdownId}-option-${focusedIndex}`,
    );
    if (optionEl) {
      scrollOptionIntoView(optionEl);
    }
  }, [isOpen, focusedIndex, dropdownId]);

  /**
   * Opening moves focus into the search field, except after a touch: there
   * the focus raised the on-screen keyboard over half the list before the
   * user had asked to type. The field takes focus when they tap it.
   */
  const openSinceMount = useRef(isOpen);
  useEffect(() => {
    if (!isOpen) openSinceMount.current = false;
    else if (showSearch && !openSinceMount.current && !openedByTouch && searchInputRef.current) {
      searchInputRef.current.focus({ preventScroll: true });
    }
  }, [isOpen, showSearch, searchInputRef, openedByTouch]);

  return (
    <MenuSurface
      ref={mergeRefs(dropdownRef, contentRef)}
      trigger={triggerElement}
      isOpen={isOpen}
      side={side}
      forceSide={forceSide}
      gap={gap}
      zIndex={zIndex}
      portalContainer={portalContainer}
      keepMounted={keepMounted}
      matchTriggerWidth={false}
      // Capped to the room on its side, so a panel that fits neither side —
      // or is held to one by `forceDropdownSide` — scrolls its list rather
      // than running off the viewport, where `lockScroll` left no way to
      // reach its end.
      fitAvailableHeight
      // At least as wide as the trigger, wider when the options need it. Sized
      // by its content alone, the panel took the search field's intrinsic
      // width: 268 px under a 1038 px full-width trigger. A variable the
      // `content` slot's `min-w-*` reads rather than an inline `min-width`, so
      // a consumer's own width class still wins.
      style={
        coords
          ? ({
              [ANCHOR_WIDTH_VAR]: `${coords.width}px`,
              ...(minHeight === undefined ? {} : { minHeight }),
              ...occlusionStyle(occlusion),
            } as CSSProperties)
          : undefined
      }
      // The panel is announced even though it is no longer the listbox: it is
      // portalled to the body, and the search field inside it would otherwise
      // sit in a subtree that tells a screen-reader user nothing about what it
      // belongs to (portal-semantics.contract).
      role="group"
      aria-label={ariaLabel}
      className={classes.content || undefined}
      data-state={isOpen ? "open" : "closed"}
      data-position={coords?.side ?? preferredPosition}
      data-dropdown-id={dropdownId}
    >
      {showSearch && (
        <div className={classes.searchControl || undefined}>
          {searchIcon ?? <SearchIcon className={cn(classes.searchIcon) || undefined} />}
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            onKeyDown={onSearchInputKeyDown}
            onKeyDownCapture={onSearchInputKeyDownCapture}
            onBlur={onSearchInputBlur}
            placeholder={searchPlaceholder}
            className={cn(classes.searchInput, TEXT_DIRECTION_FROM_CONTENT)}
            aria-label={searchInputAriaLabel}
            aria-autocomplete="list"
            aria-controls={listboxId}
            // The active-descendant relationship follows the focus. Opening
            // the menu moves focus here, so `aria-activedescendant` on the
            // trigger described the arrow-key highlight to an element nobody
            // was on: the navigation happened and was announced to nobody.
            //
            // The `combobox` role stays on the trigger. Exactly one element may
            // hold it, the trigger is what owns and announces the value, and a
            // textbox supports `aria-activedescendant` and `aria-autocomplete`
            // on its own — so the relationship moves without the role.
            aria-activedescendant={
              focusedIndex >= 0
                ? `${dropdownId}-option-${focusedIndex}`
                : undefined
            }
          />
        </div>
      )}
      {status}
      {/* The search field and the "no results" message are siblings of the
          listbox, not children of it: a listbox owns options and groups, and a
          textbox inside one is announced as part of the list. */}
      <div
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        className={classes.list || undefined}
      >
        {children}
      </div>
    </MenuSurface>
  );
});

/**
 * `onFocus` and `onBlur` describe the field, not the trigger element. Opening
 * moves focus into the search field in the portalled panel, and closing
 * brings it back: reported as the trigger's own blur and focus, a form
 * library marked the field touched the moment it was opened.
 */
function useFieldFocus({
  isOpen,
  triggerNode,
  contentRef,
  onFocus,
  onBlur,
}: {
  isOpen: boolean;
  triggerNode: HTMLElement | null;
  contentRef: React.RefObject<HTMLDivElement | null>;
  onFocus?: (event: React.FocusEvent<HTMLElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void;
}) {
  const hasFocusRef = useRef(false);
  const pendingBlurRef = useRef<React.FocusEvent<HTMLElement> | null>(null);
  const isInField = useCallback(
    (node: EventTarget | null) =>
      node instanceof Node &&
      (!!triggerNode?.parentElement?.contains(node) || !!contentRef.current?.contains(node)),
    [triggerNode, contentRef],
  );
  const handleTriggerFocus = useCallback(
    (event: React.FocusEvent<HTMLElement>) => {
      pendingBlurRef.current = null;
      if (hasFocusRef.current) return;
      hasFocusRef.current = true;
      onFocus?.(event);
    },
    [onFocus],
  );
  const handleFieldBlur = useCallback(
    (event: React.FocusEvent<HTMLElement>) => {
      if (!hasFocusRef.current) return;
      if (isInField(event.relatedTarget)) return;
      if (!event.relatedTarget && isOpen) {
        // Focus went nowhere — a press on a row or on the page. Decided once
        // the menu has closed and the focus has been handed back, or not.
        pendingBlurRef.current = event;
        return;
      }
      hasFocusRef.current = false;
      onBlur?.(event);
    },
    [isInField, isOpen, onBlur],
  );
  useEffect(() => {
    if (isOpen || !pendingBlurRef.current) return;
    const timer = setTimeout(() => {
      const pending = pendingBlurRef.current;
      pendingBlurRef.current = null;
      if (!pending || !hasFocusRef.current || isInField(document.activeElement)) return;
      hasFocusRef.current = false;
      onBlur?.(pending);
    });
    return () => clearTimeout(timer);
  }, [isOpen, isInField, onBlur]);
  return { handleTriggerFocus, handleFieldBlur };
}

/**
 * Component: SearchableDropdown
 *
 * Purpose:
 * Single-select dropdown with built-in search input, async search/prefetch,
 * portal rendering, and keyboard navigation.
 *
 * AI Usage Guidelines:
 * - Use for selecting a single value with search/filter capability
 * - Minimum: `<SearchableDropdown options={[...]} onValueChange={handler} />`
 * - Use `searchOptions` for async search, `loadInitialOptions` for prefetch
 * - Pair `value` with `onValueChange` for controlled mode
 *
 * Behavior:
 * - Built-in search input with local filtering or async search
 * - Portal-rendered popup (never clipped by overflow ancestors)
 * - Auto-flips position (disable with `forceDropdownSide`)
 * - Full keyboard navigation with type-ahead
 *
 * Reference:
 * - SEARCHABLEDROPDOWN.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/SearchableDropdownDemo.tsx — live demo
 */
const SearchableDropdown = forwardRef<
  HTMLButtonElement,
  SearchableDropdownProps
>((props, forwardedRef) => {
  const {
    options = [],
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    id,
    name,
    placeholder = "Select an option",
    disabled = false,
    error = false,
    errorMessage,
    label,
    description,
    success = false,
    successMessage,
    required = false,
    clearable = false,
    showSearch = true,
    searchPlaceholder = "Search...",
    searchInputAriaLabel = "Search options",
    emptyContent = "No results found",
    showChevron = true,
    showSelectedIcon = true,
    selectedIcon,
    fullWidth = false,
    loading: externalLoading = false,
    searchOptions,
    searchDebounce = 300,
    initialOptions = [],
    loadInitialOptions,
    loadInitialOnOpen = false,
    onLoadError,
    shimmerCount = 5,
    loadingContent = "Loading...",
    unstyled = false,
    classes: classesProp,
    className,
    style,
    keepMounted = false,
    portalContainer,
    lockScroll = false,
    dropdownSide = "bottom",
    forceDropdownSide = false,
    dropdownZIndex: dropdownZIndexProp,
    dropdownOffset = 4,
    typeaheadTimeout = 500,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    onBlur,
    onFocus,
    onKeyDown: onKeyDownProp,
    renderTrigger,
    chevronIcon,
    clearIcon,
    searchIcon,
  } = props;

  const dropdownZIndex = useLayer(dropdownZIndexProp);

  const prefersReducedMotion = useReducedMotion();

  const baseClassesRaw = unstyled ? UNSTYLED_SEARCHABLEDROPDOWN_CLASSES : DEFAULT_SEARCHABLEDROPDOWN_CLASSES;

  const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

  const mergedClasses: Required<SearchableDropdownClasses> = useMemo(
    () => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      control: mergeSlot(baseClasses.control, classesProp?.control),
      trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
      value: mergeSlot(baseClasses.value, classesProp?.value),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      list: mergeSlot(baseClasses.list, classesProp?.list),
      item: mergeSlot(baseClasses.item, classesProp?.item),
      icon: mergeSlot(baseClasses.icon, classesProp?.icon),
      itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
      clearTrigger: mergeSlot(baseClasses.clearTrigger, classesProp?.clearTrigger),
      empty: mergeSlot(baseClasses.empty, classesProp?.empty),
      label: mergeSlot(baseClasses.label, classesProp?.label),
      message: mergeSlot(baseClasses.message, classesProp?.message),
      description: mergeSlot(baseClasses.description, classesProp?.description),
      searchControl: mergeSlot(baseClasses.searchControl, classesProp?.searchControl),
      searchInput: mergeSlot(baseClasses.searchInput, classesProp?.searchInput),
      searchIcon: mergeSlot(baseClasses.searchIcon, classesProp?.searchIcon),
      loading: mergeSlot(baseClasses.loading, classesProp?.loading),
      loadingItem: mergeSlot(baseClasses.loadingItem, classesProp?.loadingItem),
    }),
    [classesProp, baseClasses],
  );

  const generatedId = useId();
  const dropdownId = id || generatedId;
  const listboxId = `${dropdownId}-listbox`;
  const triggerId = id ?? `${dropdownId}-trigger`;
  const labelId = `${dropdownId}-label`;
  const valueId = `${dropdownId}-value`;

  useAccessibleNameWarning("SearchableDropdown", { label, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy });
  const errorId = `${dropdownId}-error`;
  const successId = `${dropdownId}-success`;
  const descriptionId = `${dropdownId}-description`;
  const statusId = `${dropdownId}-status`;

  const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownContentRef = useRef<HTMLDivElement | null>(null);

  const {
    isOpen,
    searchQuery,
    focusedIndex,
    isSearching,
    isLoadingInitial,
    loadFailed,
    displayOptions,
    selectedOption,
    internalValue,
    shouldRestoreFocusRef,
    setSearchQuery,
    setFocusedIndex,
    handleToggle,
    handleClose,
    handleClear,
    handleOptionSelect,
    handleKeyDown,
    resetValue,
  } = useDropdown({
    options,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    clearable,
    showSearch,
    searchOptions,
    searchDebounce,
    initialOptions,
    loadInitialOptions,
    loadInitialOnOpen,
    onLoadError,
    typeaheadTimeout,
    label,
    "aria-label": ariaLabel,
  });

  /**
   * A required field the browser refused to submit. The native bubble was the
   * only sign: the trigger took focus with no error styling, so nothing on the
   * page said which field was wrong. Cleared by the next choice, and by the
   * form's reset: a reset that leaves the field empty changed no value, and
   * the red border outlived it.
   */
  const rootRef = useRef<HTMLDivElement>(null);
  const [nativeInvalid, setNativeInvalid] = useState(false);
  const [invalidValue, setInvalidValue] = useState(internalValue);
  if (nativeInvalid && invalidValue !== internalValue) setNativeInvalid(false);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !name) return;
    const handleInvalid = (event: Event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.name !== name) return;
      setInvalidValue(internalValue);
      setNativeInvalid(true);
    };
    // Capture: `invalid` does not bubble.
    root.addEventListener("invalid", handleInvalid, true);
    return () => root.removeEventListener("invalid", handleInvalid, true);
  }, [name, internalValue]);
  const showError = error || nativeInvalid;
  const handleFormReset = useCallback(() => {
    setNativeInvalid(false);
    resetValue();
  }, [resetValue]);

  /**
   * The menu closed by a pointer — a click on an option or outside. Focus
   * comes back to the trigger from the search field, and WebKit carries a
   * text field's focus-visible over to a programmatic focus: every tap on an
   * option left the keyboard ring on the trigger. `focusVisible: false` says
   * it was not the keyboard; ignored where unsupported, as Pagination does.
   */
  const pointerClosedRef = useRef(false);
  /** The last press on the trigger was a touch (see `SearchableDropdownContent`). */
  const [openedByTouch, setOpenedByTouch] = useState(false);
  const handleTriggerPointerDown = useCallback((event: React.PointerEvent<HTMLElement>) => {
    setOpenedByTouch(event.pointerType === "touch");
  }, []);

  const loading = externalLoading || isSearching || isLoadingInitial;
  /**
   * What the panel says when it has no options. `emptyContent` claims a search
   * found nothing, which is true only once one has run:
   * - after a load rejected, the panel said "No cities match." while the
   *   error under the trigger said the search never ran. It shows that error
   *   instead (hidden from assistive technology, which already has it as the
   *   field's alert and description), or nothing when there is none;
   * - an async field opened before anything was typed said "No countries
   *   found" under an empty search field. It waits for the query.
   */
  const emptyStatus: ReactNode = loadFailed ? (
    error && errorMessage ? (
      <div aria-hidden="true" data-error="" className={mergedClasses.empty || undefined}>
        {errorMessage}
      </div>
    ) : null
  ) : searchOptions && !searchQuery.trim() ? null : (
    <div role="status" className={mergedClasses.empty || undefined}>
      {emptyContent}
    </div>
  );
  const currentValue = value !== undefined ? value : internalValue;
  useControlledSwitchWarning(value !== undefined, "SearchableDropdown");

  /**
   * "Selected: …" is announced once the menu has been opened or the value has
   * changed, not on mount: filled at load, every instance on a page put its
   * value in a live region before anyone had touched it — 49 on the
   * phone-input docs page.
   */
  const [mountValue] = useState(currentValue);
  const [announceSelection, setAnnounceSelection] = useState(isOpen);
  if (!announceSelection && (isOpen || currentValue !== mountValue)) setAnnounceSelection(true);

  const activeDescendantId =
    isOpen && focusedIndex >= 0
      ? `${dropdownId}-option-${focusedIndex}`
      : undefined;

  const statusMessage = loading
    ? loadingContent
    : isOpen
      ? `${displayOptions.length} option${displayOptions.length === 1 ? "" : "s"} available`
      : selectedOption && announceSelection
        ? `Selected: ${selectedOption.label}`
        : "";

  useEffect(() => {
    if (!isOpen) return;
    if (!isBrowser) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (triggerNode?.contains(target)) return;
      const portalDropdown = (target as HTMLElement).closest?.(
        `[data-dropdown-id="${dropdownId}"]`,
      );
      if (portalDropdown) return;
      pointerClosedRef.current = true;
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

  useEffect(() => {
    if (!isOpen) return;
    if (!isBrowser) return;

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "Tab") return;
      // Only keys pressed in this component, or with focus nowhere (after a
      // click on the panel's non-focusable rows). A menu left open — a
      // `defaultOpen` one on page load — otherwise took Tab and Escape from
      // every other control on the page and moved focus to its own trigger.
      const target = event.target as Node | null;
      const inside =
        !target ||
        target === document.body ||
        target === document.documentElement ||
        !!triggerNode?.contains(target) ||
        !!dropdownContentRef.current?.contains(target);
      if (!inside) return;
      if (event.key === "Tab") triggerNode?.focus();
      handleClose();
      if (event.key === "Escape") {
        event.preventDefault();
      } else if (event.key === "Tab") {
        shouldRestoreFocusRef.current = false;
      }
    };

    document.addEventListener("keydown", handleDocumentKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleDocumentKeyDown, true);
    };
  }, [isOpen, handleClose, shouldRestoreFocusRef, triggerNode]);

  const handleOptionPointerSelect = useCallback(
    (option: Parameters<typeof handleOptionSelect>[0]) => {
      pointerClosedRef.current = true;
      handleOptionSelect(option);
    },
    [handleOptionSelect],
  );

  const { handleTriggerFocus, handleFieldBlur } = useFieldFocus({
    isOpen,
    triggerNode,
    contentRef: dropdownContentRef,
    onFocus,
    onBlur,
  });

  useEffect(() => {
    if (isOpen) return;
    if (shouldRestoreFocusRef.current) {
      const options: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
      if (pointerClosedRef.current) options.focusVisible = false;
      triggerNode?.focus(options);
      shouldRestoreFocusRef.current = false;
    }
    pointerClosedRef.current = false;
  }, [isOpen, shouldRestoreFocusRef, triggerNode]);

  useEffect(() => {
    if (!lockScroll || !isOpen || !isBrowser) return;

    const preventScroll = (e: Event) => {
      if (dropdownContentRef.current?.contains(e.target as Node)) return;
      e.preventDefault();
    };

    window.addEventListener("wheel", preventScroll, { capture: true, passive: false });
    window.addEventListener("touchmove", preventScroll, { capture: true, passive: false });

    return () => {
      window.removeEventListener("wheel", preventScroll, { capture: true } as EventListenerOptions);
      window.removeEventListener("touchmove", preventScroll, { capture: true } as EventListenerOptions);
    };
  }, [lockScroll, isOpen]);

  const rootClassName = cn(mergedClasses.root, className) || undefined;
  const rootStyle: CSSProperties = {
    ...(fullWidth ? { width: "100%" } : {}),
    ...style,
  };
  const hasRootStyle = Object.keys(rootStyle).length > 0;

  const listboxAriaLabel =
    ariaLabel ?? (typeof label === "string" ? label : undefined) ?? "Options";

  const handleKeyDownWithPassthrough = useCallback(
    (event: React.KeyboardEvent) => {
      setOpenedByTouch(false);
      onKeyDownProp?.(event);
      if (!event.defaultPrevented) {
        handleKeyDown(event);
      }
    },
    [onKeyDownProp, handleKeyDown],
  );

  const handleSearchInputKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      event.stopPropagation();
      handleKeyDown(event);
    },
    [handleKeyDown],
  );

  const handleSearchInputKeyDownCapture = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "Tab") return;
      handleClose();
      if (event.key === "Escape") {
        event.preventDefault();
      } else if (event.key === "Tab") {
        shouldRestoreFocusRef.current = false;
      }
    },
    [handleClose, shouldRestoreFocusRef],
  );

  const mergedTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      setTriggerNode(node);
      setRef(forwardedRef, node);
    },
    [forwardedRef],
  );

  const renderTriggerRefCallback = useCallback(
    (node: HTMLElement | null) => {
      setTriggerNode(node);
      setRef(forwardedRef, node as HTMLButtonElement | null);
    },
    [forwardedRef],
  );

  const triggerProps = {
    type: "button" as const,
    id: triggerId,
    role: "combobox" as const,
    "aria-expanded": isOpen,
    "aria-haspopup": "listbox" as const,
    "aria-controls": isOpen ? listboxId : undefined,
    "aria-activedescendant": showSearch ? undefined : activeDescendantId,
    "aria-invalid": (showError || undefined) as boolean | undefined,
    "aria-describedby": [ariaDescribedBy, description && descriptionId, error && errorMessage ? errorId : undefined, success && !error && successMessage ? successId : undefined].filter(Boolean).join(" ") || undefined,
    "aria-required": (required || undefined) as boolean | undefined,
    ...comboboxNameProps({ valueId, labelId, hasLabel: !!label, ariaLabel, ariaLabelledBy, hasValueElement: !renderTrigger }),
    disabled,
    onClick: handleToggle,
    onKeyDown: handleKeyDownWithPassthrough,
    onPointerDown: handleTriggerPointerDown,
    onFocus: handleTriggerFocus,
    onBlur: handleFieldBlur,
    "data-disabled": (disabled || undefined) as true | undefined,
    "data-error": (showError || undefined) as true | undefined,
    "data-valid": ((!error && success) || undefined) as true | undefined,
    "data-open": (isOpen || undefined) as true | undefined,
    "data-placeholder": (!selectedOption || undefined) as true | undefined,
  };

  return (
    <div
      ref={rootRef}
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
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      {description && (
        <div id={descriptionId} className={mergedClasses.description || undefined}>{description}</div>
      )}

      <div className={mergedClasses.control || undefined}>
        {renderTrigger ? (
          renderTrigger(
            { ...triggerProps, ref: renderTriggerRefCallback },
            { isOpen, selectedOption, placeholder },
          )
        ) : (
          <button
            ref={mergedTriggerRef}
            {...triggerProps}
            className={mergedClasses.trigger || undefined}
          >
            <span
              id={valueId}
              className={
                // Room for the clear button drawn over the trigger's end;
                // merged like the slot, so a consumer's own pe-* wins.
                (clearable && selectedOption && !unstyled
                  ? mergeSlot(`${baseClasses.value} ${CLEARABLE_VALUE_SPACE}`, classesProp?.value)
                  : mergedClasses.value) || undefined
              }
            >
              {isolateText(
                selectedOption
                  ? selectedOption.selectedContent ||
                    selectedOption.content ||
                    selectedOption.label
                  : placeholder,
              )}
            </span>
            {showChevron && (
              chevronIcon ? (
                <span
                  className={mergedClasses.icon || undefined}
                  style={isOpen ? { transform: "rotate(180deg)" } : undefined}
                >
                  {chevronIcon}
                </span>
              ) : (
                <ChevronDownIcon
                  className={cn(mergedClasses.icon) || undefined}
                  style={isOpen ? { transform: "rotate(180deg)" } : undefined}
                />
              )
            )}
          </button>
        )}

        {clearable && selectedOption && (
          <button
            type="button"
            aria-label="Clear selection"
            className={mergedClasses.clearTrigger || undefined}
            onClick={(e) => {
              e.stopPropagation();
              handleClear(e);
              // `detail` is 0 for a keyboard-activated click: only a pointer
              // press drops the ring (see `pointerClosedRef`).
              const options: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
              if (e.detail > 0) options.focusVisible = false;
              triggerNode?.focus(options);
            }}
          >
            {clearIcon ?? <DefaultClearIcon />}
          </button>
        )}

        <SearchableDropdownContent
          triggerElement={triggerNode}
          isOpen={isOpen}
          keepMounted={keepMounted}
          position={dropdownSide}
          forcePosition={forceDropdownSide}
          zIndex={dropdownZIndex}
          gap={dropdownOffset}
          portalContainer={portalContainer}
          classes={mergedClasses}
          contentRef={dropdownContentRef}
          listboxId={listboxId}
          dropdownId={dropdownId}
          focusedIndex={focusedIndex}
          loading={loading}
          ariaLabel={listboxAriaLabel}
          showSearch={showSearch}
          searchPlaceholder={searchPlaceholder}
          searchInputAriaLabel={searchInputAriaLabel}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          searchIcon={searchIcon}
          searchInputRef={searchInputRef}
          openedByTouch={openedByTouch}
          onSearchInputKeyDown={handleSearchInputKeyDown}
          onSearchInputKeyDownCapture={handleSearchInputKeyDownCapture}
          onSearchInputBlur={handleFieldBlur}
          status={
            loading ? (
              <SearchableDropdownShimmer
                count={shimmerCount}
                className={mergedClasses.loading}
                itemClassName={mergedClasses.loadingItem}
              />
            ) : displayOptions.length === 0 ? (
              emptyStatus
            ) : null
          }
        >
          {loading
            ? null
            : displayOptions.map((option, index) => (
                <SearchableDropdownOptionComponent
                  key={option.value}
                  option={option}
                  isSelected={option.value === currentValue}
                  isFocused={index === focusedIndex}
                  separatorBefore={!!option.separatorBefore && index > 0 && !searchQuery.trim()}
                  dropdownId={dropdownId}
                  index={index}
                  classes={mergedClasses}
                  showSelectedIcon={showSelectedIcon}
                  selectedIcon={selectedIcon}
                  onSelect={handleOptionPointerSelect}
                  onHover={setFocusedIndex}
                />
              ))}
        </SearchableDropdownContent>
      </div>

      {name && (
        <FormValue
          entries={[[name, selectedOption ? (currentValue ?? "") : ""]]}
          required={required}
          disabled={disabled}
          onReset={handleFormReset}
          focusTarget={triggerNode}
        />
      )}

      <div
        id={statusId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={SR_ONLY_STYLE}
      >
        {statusMessage}
      </div>

      <ErrorAlert id={errorId} className={mergedClasses.message || undefined} message={error && errorMessage} />

      <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && successMessage} />
    </div>
  );
});

SearchableDropdown.displayName = "SearchableDropdown";

export default SearchableDropdown;
