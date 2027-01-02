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
  DropdownOption,
  DropdownProps,
  DropdownClasses,
} from "./utils/types.js";
import { useDropdown } from "./utils/useDropdown.js";
import {
  ChevronDownIcon,
  CheckIcon as CheckIconDefault,
  ClearIcon as ClearIconDefault,
} from "./utils/icons.js";
import {
  scrollOptionIntoView,
  isBrowser,
} from "./utils/helpers.js";
import DropdownShimmer from "./components/DropdownShimmer.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import {
  DEFAULT_DROPDOWN_CLASSES,
  UNSTYLED_DROPDOWN_CLASSES,
  CLEARABLE_VALUE_SPACE,
} from "./utils/constants.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";
import { mergeRefs, setRef } from "../../utils/mergeRefs.js";
import { useAnchoredPosition } from "../../utils/useAnchoredPosition.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { comboboxNameProps } from "../../utils/comboboxName.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { focusTriggerOnMouseDown } from "../../utils/menu/focusTriggerOnMouseDown.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import { pointerMoved, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";

/** `focusVisible` is in the HTML spec and all three engines, not yet in lib.dom. */
type FocusOptionsWithVisible = FocusOptions & { focusVisible?: boolean };
/**
 * Plain text in the trigger is isolated, so a Latin label in a right-to-left
 * page keeps its trailing punctuation at its end ("Select a fruit...", not
 * "...Select a fruit"). `<bdi>` rather than `dir="auto"` on the slot: the slot
 * keeps the page's direction, so the text still sits at the inline start.
 * Nodes are left as given; their author decides their direction.
 */
/**
 * The `<bdi>` also carries the slot's truncation. Ellipsis is drawn at the
 * inline end of the box that clips, and that box was the slot, in the page's
 * direction: a long Latin label in a right-to-left page lost its beginning,
 * the part that identifies it ("…going beyond the edge"). Clipped here instead,
 * in the text's own direction, it keeps its start and ends in "…". Inline-block
 * so a short label still sits where the slot aligns it; `inherit` so a slot
 * that wraps instead of truncating still wraps.
 */
const ISOLATED_TEXT_STYLE: CSSProperties = {
  display: "inline-block",
  maxWidth: "100%",
  verticalAlign: "top",
  overflow: "inherit",
  textOverflow: "inherit",
};

const isolateText = (content: ReactNode): ReactNode =>
  typeof content === "string" ? <bdi style={ISOLATED_TEXT_STYLE}>{content}</bdi> : content;

const DropdownOptionItem = memo(function DropdownOptionItem({
  option,
  isSelected,
  isFocused,
  dropdownId,
  index,
  classes,
  showSelectedIcon,
  selectedIcon,
  onSelect,
  onHover,
}: {
  option: DropdownOption;
  isSelected: boolean;
  isFocused: boolean;
  dropdownId: string;
  index: number;
  classes: Required<DropdownClasses>;
  showSelectedIcon: boolean;
  selectedIcon?: ReactNode;
  onSelect: (option: DropdownOption) => void;
  onHover: (index: number) => void;
}) {
  const isDisabled = !!option.disabled;

  return (
    <div
      id={`${dropdownId}-option-${index}`}
      role="option"
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      aria-label={option.label}
      className={
        cn(
          classes.item,
        ) || undefined
      }
      data-selected={isSelected || undefined}
      data-highlighted={isFocused || undefined}
      data-disabled={isDisabled || undefined}
      data-value={option.value}
      // Pressing a row must not take focus off the trigger. The row is not
      // focusable, so the press moved focus to <body>, and putting it back
      // from script after the pick drew the keyboard focus ring on a mouse or
      // touch selection (Chromium and WebKit both match :focus-visible there).
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        if (!isDisabled) onSelect(option);
      }}
      onKeyDown={(e) => {
        if (!isDisabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect(option);
        }
      }}
      onMouseMove={() => { if (!isDisabled && pointerMoved()) onHover(index); }}
    >
      <span>{option.content || option.label}</span>
      {isSelected &&
        showSelectedIcon &&
        (selectedIcon || (
          <CheckIconDefault className={cn(classes.itemIndicator) || undefined} />
        ))}
    </div>
  );
});

interface DropdownContentProps {
  triggerElement: HTMLElement | null;
  isOpen: boolean;
  keepMounted: boolean;
  position: "top" | "bottom";
  forcePosition: boolean;
  zIndex: number;
  gap: number;
  portalContainer?: HTMLElement | null;
  classes: Required<DropdownClasses>;
  listboxId: string;
  dropdownId: string;
  focusedIndex: number;
  loading: boolean;
  ariaLabel: string;
  contentRef?: React.RefObject<HTMLDivElement | null>;
  /**
   * The loading or empty message, rendered beside the listbox rather than
   * inside it. A `listbox` owns options and nothing else — axe reported
   * "children which are not allowed: [role=status]" on four fixtures, and a
   * screen reader reading the list would have had to read past it.
   */
  status?: ReactNode;
  children: ReactNode;
}

/**
 * The least room, in px, a forced side must have for the menu to stay there:
 * two 44px rows and the panel's border. See `forcedSideTooShort`.
 */
const FORCED_SIDE_MIN_HEIGHT = 90;

const DropdownContent = memo(function DropdownContent({
  triggerElement,
  isOpen,
  keepMounted,
  position: preferredPosition,
  forcePosition,
  zIndex,
  gap,
  portalContainer,
  classes,
  listboxId,
  dropdownId,
  focusedIndex,
  loading,
  ariaLabel,
  contentRef,
  status,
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
  // A forced side is honoured while it can show at least two rows. Below
  // that, capped to the room there, the panel collapsed to its border (a
  // trigger at the viewport's bottom edge, forced below) and, with
  // `lockScroll`, nothing could bring the options into view. It then opens on
  // the other side, when that has more room, capped the same way. Both rooms
  // come from the trigger and the viewport alone: the panel's own height is
  // the capped one, and deciding from it kept the collapsed panel where it was.
  const forcedSideTooShort =
    forcePosition && coords?.maxHeight !== undefined && coords.maxHeight < FORCED_SIDE_MIN_HEIGHT;
  const oppositeSide = preferredPosition === "top" ? "bottom" : "top";
  const opposite = useAnchoredPosition(triggerElement, dropdownRef, isOpen && forcedSideTooShort, {
    side: oppositeSide,
    gap,
    forceSide: true,
    fit: true,
  });
  const flipped =
    forcedSideTooShort &&
    opposite?.maxHeight !== undefined &&
    coords?.maxHeight !== undefined &&
    opposite.maxHeight > coords.maxHeight;
  const side = flipped ? oppositeSide : preferredPosition;

  useEffect(() => {
    if (!isOpen || focusedIndex < 0) return;
    const optionEl = document.getElementById(
      `${dropdownId}-option-${focusedIndex}`,
    );
    if (optionEl) {
      scrollOptionIntoView(optionEl);
    }
  }, [isOpen, focusedIndex, dropdownId]);

  return (
    <MenuSurface
      ref={mergeRefs(dropdownRef, contentRef)}
      trigger={triggerElement}
      isOpen={isOpen}
      side={side}
      forceSide={forcePosition}
      // Capped to the room on the side it opens on, and its list scrolls
      // inside. A forced side is kept even when it is short (down to two
      // rows, see above); an unforced panel that fits on neither side takes
      // the roomier one. Uncapped, either ran off the viewport edge with its
      // first or last options out of reach. A panel that fits is never
      // shortened: the cap is the room, and the room holds it.
      fitAvailableHeight
      gap={gap}
      zIndex={zIndex}
      portalContainer={portalContainer}
      keepMounted={keepMounted}
      className={classes.content || undefined}
      data-state={isOpen ? "open" : "closed"}
      data-position={flipped ? oppositeSide : (coords?.side ?? preferredPosition)}
      data-dropdown-id={dropdownId}
    >
      {status}
      {/* The listbox is the option list, not the panel around it. The panel
          holds the status message too, and a listbox may own nothing but
          options and groups. */}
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
 * Component: Dropdown
 *
 * Purpose:
 * A single-select dropdown (combobox) with portal rendering, keyboard navigation,
 * async loading, and full style customization via a classes object.
 *
 * AI Usage Guidelines:
 * - Use for selecting one value from a list of options
 * - Minimum required: `options` array with `{ value, label }` objects
 * - Pair `value` with `onValueChange` for controlled mode, or use `defaultValue`
 * - Avoid combining `value` and `defaultValue`
 *
 * Behavior:
 * - Portal-rendered popup (never clipped by overflow ancestors)
 * - Auto-flips position when insufficient viewport space (disable with `forceDropdownSide`)
 * - Full keyboard navigation with type-ahead search
 * - Async option loading with shimmer states
 *
 * Reference:
 * - DROPDOWN.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/DropdownDemo.tsx — live demo
 */
const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(
  (props, forwardedRef) => {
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
      emptyContent = "No options available",
      showChevron = true,
      showSelectedIcon = true,
      selectedIcon,
      fullWidth = false,
      loading: externalLoading = false,
      loadOptions,
      loadOnOpen = false,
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
    } = props;

    const dropdownZIndex = useLayer(dropdownZIndexProp);

    const prefersReducedMotion = useReducedMotion();

    const baseClassesRaw = unstyled
      ? UNSTYLED_DROPDOWN_CLASSES
      : DEFAULT_DROPDOWN_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    const mergedClasses: Required<DropdownClasses> = useMemo(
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

  useAccessibleNameWarning("Dropdown", { label, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy });
    const errorId = `${dropdownId}-error`;
    const successId = `${dropdownId}-success`;
    const descriptionId = `${dropdownId}-description`;
    const statusId = `${dropdownId}-status`;

    const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);

    const {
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
    } = useDropdown({
      options,
      value,
      defaultValue,
      disabled,
      open,
      defaultOpen,
      clearable,
      onValueChange,
      onOpenChange,
      loadOptions,
      loadOnOpen,
      onLoadError,
      dropdownId,
      typeaheadTimeout,
      label,
      "aria-label": ariaLabel,
      loadingContent,
    });

    const loading = externalLoading || isLoadingOptions;

    /**
     * The list closed from a pointer pick. Focus going back to the trigger
     * from script is drawn as keyboard focus by Chromium and WebKit unless it
     * says otherwise, so a mouse or touch pick left the focus ring on the
     * trigger. `focusVisible: false` is ignored where unsupported.
     */
    const pointerClosedRef = useRef(false);

    useEffect(() => {
      if (!isOpen && shouldRestoreFocusRef.current) {
        const options: FocusOptionsWithVisible = { preventScroll: true };
        if (pointerClosedRef.current) options.focusVisible = false;
        triggerNode?.focus(options);
        shouldRestoreFocusRef.current = false;
      }
      if (!isOpen) pointerClosedRef.current = false;
    }, [isOpen, shouldRestoreFocusRef, triggerNode]);

    const handleOptionPointerSelect = useCallback(
      (option: DropdownOption) => {
        pointerClosedRef.current = true;
        handleOptionSelect(option);
      },
      [handleOptionSelect],
    );

    const dropdownContentRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
      if (!lockScroll || !isOpen || !isBrowser) return;

      const preventScroll = (e: Event) => {
        if (dropdownContentRef.current?.contains(e.target as Node)) return;
        e.preventDefault();
      };

      window.addEventListener("wheel", preventScroll, {
        capture: true,
        passive: false,
      });
      window.addEventListener("touchmove", preventScroll, {
        capture: true,
        passive: false,
      });

      return () => {
        window.removeEventListener("wheel", preventScroll, {
          capture: true,
        } as EventListenerOptions);
        window.removeEventListener("touchmove", preventScroll, {
          capture: true,
        } as EventListenerOptions);
      };
    }, [lockScroll, isOpen]);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;

      const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        const target = event.target as Node;
        if (triggerNode?.contains(target)) return;
        const portalDropdown = (target as HTMLElement).closest?.(
          `[data-dropdown-id="${dropdownId}"]`,
        );
        if (portalDropdown) return;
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

    /**
     * Escape and Tab close the menu wherever focus is.
     *
     * The trigger's own handler only sees keys while the trigger has focus, and
     * focus can be somewhere else — moved programmatically, or returned to
     * `<body>` by the browser — with the menu still open. Capture phase, so a
     * child that stops propagation cannot swallow the dismissal.
     *
     * Tab clears the restore flag: it is already taking the user somewhere, and
     * pulling focus back to the trigger would fight that.
     */
    useEffect(() => {
      if (!isOpen || !isBrowser) return;
      const handleDocumentKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape" && event.key !== "Tab") return;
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
    }, [isOpen, handleClose, shouldRestoreFocusRef]);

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
        onKeyDownProp?.(event);
        if (!event.defaultPrevented) {
          handleKeyDown(event);
        }
      },
      [onKeyDownProp, handleKeyDown],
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

    // One object for both triggers. The custom one was handed its own copy of
    // this list in three components, and the copies drifted: `type="button"`
    // and CascadingDropdown's `aria-controls` reached the default trigger only.
    const showClear = clearable && !!selectedOption;

    /**
     * `focusTriggerOnMouseDown` focuses the trigger from script in the press,
     * which both Chromium and WebKit treat as keyboard focus: a mouse click or
     * a tap drew the focus ring on the trigger from the moment the list
     * opened. Focusing it first with `focusVisible: false` says it was a
     * pointer; the shared helper then finds it focused and only prevents the
     * default that would take focus away again in WebKit.
     */
    const handleTriggerMouseDown = useCallback(
      (event: React.MouseEvent<HTMLElement>) => {
        const trigger = event.currentTarget;
        if (event.button === 0 && trigger !== trigger.ownerDocument.activeElement) {
          trigger.focus({ preventScroll: true, focusVisible: false } as FocusOptionsWithVisible);
        }
        focusTriggerOnMouseDown(event);
      },
      [],
    );

    const triggerProps = {
      type: "button" as const,
      id: triggerId,
      role: "combobox" as const,
      "aria-expanded": isOpen,
      "aria-haspopup": "listbox" as const,
      "aria-controls": isOpen ? listboxId : undefined,
      "aria-activedescendant": activeDescendantId,
      "aria-invalid": (error || undefined) as boolean | undefined,
      "aria-describedby": [ariaDescribedBy, description && descriptionId, error && errorMessage ? errorId : undefined, success && !error && successMessage ? successId : undefined].filter(Boolean).join(" ") || undefined,
      "aria-required": (required || undefined) as boolean | undefined,
      ...comboboxNameProps({ valueId, labelId, hasLabel: !!label, ariaLabel, ariaLabelledBy, hasValueElement: !renderTrigger }),
      disabled,
      onClick: handleToggle,
      onMouseDown: handleTriggerMouseDown,
      onKeyDown: handleKeyDownWithPassthrough,
      onFocus,
      onBlur,
      "data-disabled": (disabled || undefined) as true | undefined,
      "data-error": (error || undefined) as true | undefined,
      "data-valid": ((!error && success) || undefined) as true | undefined,
      "data-open": (isOpen || undefined) as true | undefined,
      "data-placeholder": (!selectedOption || undefined) as true | undefined,
    };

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
                  (showClear && !unstyled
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

          {showClear && (
            <button
              type="button"
              aria-label="Clear selection"
              className={mergedClasses.clearTrigger || undefined}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
                // `detail` is 0 for Enter or Space on the button: only a
                // pointer press keeps the ring off the trigger.
                const options: FocusOptionsWithVisible = { preventScroll: true };
                if (e.detail > 0) options.focusVisible = false;
                triggerNode?.focus(options);
              }}
            >
              {clearIcon ?? <ClearIconDefault />}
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
            listboxId={listboxId}
            dropdownId={dropdownId}
            focusedIndex={focusedIndex}
            loading={loading}
            ariaLabel={listboxAriaLabel}
            contentRef={dropdownContentRef}
            status={
              loading ? (
                <DropdownShimmer
                  count={shimmerCount}
                  className={mergedClasses.loading}
                  itemClassName={mergedClasses.loadingItem}
                />
              ) : displayOptions.length === 0 ? (
                <div role="status" className={mergedClasses.empty || undefined}>
                  {emptyContent}
                </div>
              ) : null
            }
          >
            {loading
              ? null
              : displayOptions.map((option, index) => (
                  <DropdownOptionItem
                    key={option.value}
                    option={option}
                    isSelected={option.value === currentValue}
                    isFocused={index === focusedIndex}
                    dropdownId={dropdownId}
                    index={index}
                    classes={mergedClasses}
                    showSelectedIcon={showSelectedIcon}
                    selectedIcon={selectedIcon}
                    onSelect={handleOptionPointerSelect}
                    onHover={setFocusedIndex}
                  />
                ))}
          </DropdownContent>
        </div>

        {name && (
          <FormValue
            entries={[[name, currentValue ?? ""]]}
            required={required}
            disabled={disabled}
            onReset={resetValue}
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
  },
);

Dropdown.displayName = "Dropdown";

export default Dropdown;
