import {
  forwardRef,
  useCallback,
  useRef,
  useMemo,
  useImperativeHandle,
} from "react";
import { useId } from "react";
import {
  AccordionContext,
  AccordionDispatchContext,
  AccordionConfigContext,
  AccordionExpandedContext,
} from "./utils/context.js";
import {
  DEFAULT_ACCORDION_CLASSES,
  DEFAULT_HEADING_LEVEL,
  DEFAULT_ORIENTATION,
  DEFAULT_LOOP,
  DEFAULT_SIZE,
  DEFAULT_VARIANT,
  DEFAULT_ANIMATION_EASING,
  DEFAULT_ANIMATION_DURATION,
  DEFAULT_ANNOUNCE_EXPANDED,
  SIZE_CLASSES,
  VARIANT_CLASSES,
  UNSTYLED_ACCORDION_CLASSES,
} from "./utils/constants.js";
import { Slot } from "../../utils/Slot.js";
import type {
  AccordionProps,
  AccordionDispatchValue,
  AccordionConfigValue,
  AccordionClasses,
  AccordionRef,
} from "./utils/types.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { useAccordionFocus } from "./hooks/useAccordionFocus.js";
import { useAccordionStorage, useStorageSync } from "./hooks/useAccordionStorage.js";
import { useAccordionStateManager } from "./hooks/useAccordionStateManager.js";
import { usePrintStyles } from "./hooks/usePrintStyles.js";
import { useReducedMotion } from "./hooks/useReducedMotion.js";

import { structuralOnly, motionSafeClasses } from "../../utils/classLayers.js";
const DEFAULT_PREVENT_CLOSE_TIMEOUT = 10000;

/**
 * Component: Accordion
 *
 * Purpose:
 * A vertically stacked set of collapsible sections. Each item has a trigger
 * (header) that toggles the visibility of its associated content panel.
 *
 * AI Usage Guidelines:
 * - Use selectionMode="single" collapsible for FAQs and settings panels
 * - Use selectionMode="multiple" for multi-section forms or filter panels
 * - Works out-of-the-box with no props beyond selectionMode and children
 * - Prefer variant/size props over custom classes for common styling
 * - Use defaultValue (uncontrolled) or value+onValueChange (controlled)
 *
 * Behavior:
 * - Single mode: one item open at a time (collapsible allows closing all)
 * - Multiple mode: any number open, optional maxExpanded limit
 * - Full keyboard navigation (Arrow keys, Home, End, Enter/Space)
 * - ARIA-compliant with aria-expanded, role="region", aria-live announcements
 * - Smooth CSS transitions with configurable duration/easing
 * - Supports unstyled mode for fully custom styling
 *
 * Reference:
 * - ACCORDION.ai.md (this directory) — full AI knowledge doc with props, styling guide, patterns
 * - src/pages/demo/AccordionDemo.tsx — live demo with all features implemented
 */
const Accordion = forwardRef<AccordionRef, AccordionProps>((props, ref) => {
  const {
    selectionMode,
    orientation = DEFAULT_ORIENTATION,
    dir,
    disabled = false,
    loop = DEFAULT_LOOP,
    classes: classesProp,
    headingLevel = DEFAULT_HEADING_LEVEL,
    children,
    className,
    asChild = false,
    id: propId,
    size = DEFAULT_SIZE,
    variant = DEFAULT_VARIANT,
    animationEasing = DEFAULT_ANIMATION_EASING,
    animationDuration = DEFAULT_ANIMATION_DURATION,
    reduceMotion = "auto",
    unstyled = false,
    defaultExpandAll = false,
    expandOnPrint = false,
    storageKey,
    onKeyDown,
    preventClose,
    preventCloseTimeout = DEFAULT_PREVENT_CLOSE_TIMEOUT,
    "aria-label": ariaLabel,
    "aria-busy": ariaBusy,
    "aria-live": ariaLive,
    announceExpanded = DEFAULT_ANNOUNCE_EXPANDED,
    ...rest
  } = props;

  // Extract union-discriminated props to prevent DOM leakage via ...rest
  const {
    collapsible: _collapsible,
    maxExpanded: _maxExpanded,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    ...domProps
  } = rest as Record<string, unknown>;

  const generatedId = useId();
  const accordionId = propId ?? `accordion-${generatedId}`;
  const collapsible = selectionMode === "single" ? ((props as { collapsible?: boolean }).collapsible ?? false) : true;
  const maxExpanded = selectionMode === "multiple" ? (props as { maxExpanded?: number }).maxExpanded : undefined;
  const controlledValue = (props as { value?: string | string[] }).value;
  const defaultValue = (props as { defaultValue?: string | string[] }).defaultValue;
  const onValueChange = (props as { onValueChange?: (...args: unknown[]) => void }).onValueChange;

  const elementRef = useRef<HTMLDivElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);

  const effectiveReduceMotion = useReducedMotion(reduceMotion, unstyled);

  // One <style> for every Accordion on the page, not one each.
  usePrintStyles(expandOnPrint);

  const {
    registerItem,
    unregisterItem,
    focusItem,
    focusItemByValue,
    getOrderedItems,
    itemCount,
  } = useAccordionFocus({ loop });

  const isControlled = controlledValue !== undefined;
  const { readFromStorage, writeToStorage } = useAccordionStorage({
    storageKey,
    isControlled,
  });

  const announce = useCallback(
    (message: string) => {
      if (announcerRef.current && announceExpanded) {
        announcerRef.current.textContent = message;
      }
    },
    [announceExpanded],
  );

  const {
    expandedValues,
    expandedStore,
    toggleItem,
    expandAll,
    collapseAll,
    expand,
    collapse,
    isExpanded,
    pendingItem,
    internalValue,
    storageRead,
  } = useAccordionStateManager({
    selectionMode,
    collapsible,
    maxExpanded,
    controlledValue,
    defaultValue,
    onValueChange,
    announceExpanded,
    announce,
    defaultExpandAll,
    getOrderedItems,
    itemCount,
    preventClose,
    preventCloseTimeout,
    readFromStorage,
  });

  useStorageSync(internalValue, writeToStorage, isControlled || !storageRead);

  const sizeClasses = unstyled ? structuralOnly(SIZE_CLASSES[size]) : SIZE_CLASSES[size];
  // ADR 001: `unstyled` strips decoration, not layout. The variant and size maps
  // are default class sets like any other, so they take the same split rather
  // than collapsing to "" — otherwise `overflow-hidden` on a bordered accordion
  // and `w-full` on its trigger disappear along with the colours.
  const variantClasses = unstyled
    ? structuralOnly(VARIANT_CLASSES[variant])
    : VARIANT_CLASSES[variant];
  // The prop, not the bare query: the class strings carry motion utilities of
  // their own, and only the prop reaches those.
  const prefersReducedMotionForClasses = useReducedMotion(reduceMotion);

  const baseClassesRaw = unstyled ? UNSTYLED_ACCORDION_CLASSES : DEFAULT_ACCORDION_CLASSES;
  const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotionForClasses);

  const mergedClasses: AccordionClasses = useMemo(
    () => ({
      root:
        mergeSlot(cn(baseClasses.root, variantClasses.root), classesProp?.root),
      item: mergeSlot(variantClasses.item, classesProp?.item),
      trigger:
        mergeSlot(cn(baseClasses.trigger, sizeClasses.trigger, variantClasses.trigger), classesProp?.trigger),
      itemText: mergeSlot(baseClasses.itemText, classesProp?.itemText),
      body:
        mergeSlot(cn(baseClasses.body, sizeClasses.content), classesProp?.body),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      icon:
        mergeSlot(cn(baseClasses.icon, sizeClasses.icon), classesProp?.icon),
      itemIndicator:
        mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
      description:
        mergeSlot(cn(baseClasses.description, sizeClasses.subtitle), classesProp?.description),
      itemIcon: mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
      triggerActions: mergeSlot(baseClasses.triggerActions, classesProp?.triggerActions),
      header: mergeSlot(baseClasses.header, classesProp?.header),
    }),
    [classesProp, sizeClasses, variantClasses, baseClasses],
  );

  const toggle = useCallback(
    (value: string) => toggleItem(value),
    [toggleItem],
  );

  useImperativeHandle(
    ref,
    () => ({
      expandAll,
      collapseAll,
      expand,
      collapse,
      toggle,
      getExpandedValues: () => Array.from(expandedValues),
      isExpanded,
      focusItem: (value: string, scrollIntoView?: boolean) => focusItemByValue(value, scrollIntoView),
      getItemCount: () => itemCount,
      element: elementRef.current,
    }),
    [
      expandAll,
      collapseAll,
      expand,
      collapse,
      toggle,
      expandedValues,
      isExpanded,
      focusItemByValue,
      itemCount,
    ],
  );

  const dispatchValue: AccordionDispatchValue = useMemo(
    () => ({
      toggleItem,
      registerItem,
      unregisterItem,
      focusItem,
      focusItemByValue,
    }),
    [toggleItem, registerItem, unregisterItem, focusItem, focusItemByValue],
  );

  const effectiveDuration = effectiveReduceMotion ? 0 : animationDuration;

  const configValue: AccordionConfigValue = useMemo(
    () => ({
      orientation,
      classes: mergedClasses,
      headingLevel,
      reduceMotion: effectiveReduceMotion,
      unstyled,
      accordionId,
      disabled,
      size,
      variant,
      animationDuration: effectiveDuration,
      animationEasing,
      expandOnPrint,
    }),
    [
      orientation,
      mergedClasses,
      headingLevel,
      effectiveReduceMotion,
      unstyled,
      accordionId,
      disabled,
      size,
      variant,
      effectiveDuration,
      animationEasing,
      expandOnPrint,
    ],
  );

  const contextValue = useMemo(
    () => ({
      selectionMode,
      collapsible,
      loop,
      itemCount,
      announceExpanded,
      maxExpanded,
      pendingItem,
    }),
    [
      selectionMode,
      collapsible,
      loop,
      itemCount,
      announceExpanded,
      maxExpanded,
      pendingItem,
    ],
  );

  const hasExpanded = expandedValues.size > 0;
  const Comp = asChild ? Slot : "div";

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      const itemValue =
        target.closest("[data-value]")?.getAttribute("data-value") ?? null;
      onKeyDown?.(e, itemValue);
    },
    [onKeyDown],
  );

  return (
    <AccordionExpandedContext.Provider value={expandedStore}>
      <AccordionDispatchContext.Provider value={dispatchValue}>
        <AccordionConfigContext.Provider value={configValue}>
          <AccordionContext.Provider value={contextValue}>
            <Comp
              ref={elementRef}
              id={accordionId}
              className={cn(mergedClasses.root, className) || undefined}
              data-orientation={orientation}
              data-state={hasExpanded ? "has-expanded" : "all-closed"}
              data-selection-mode={selectionMode}
              data-size={size}
              data-variant={variant}
              data-accordion-expand-print={expandOnPrint || undefined}
              dir={dir}
              aria-label={ariaLabel}
              aria-busy={ariaBusy}
              onKeyDown={onKeyDown ? handleKeyDown : undefined}
              {...domProps}
            >
              {/*
                The live region goes first. As the last child it made the last
                item stop matching `:last-child`, so the default and bordered
                variants drew a divider under it (`last:border-b-0` missed) and
                separated's `space-y-2` left a gap below it.
              */}
              {announceExpanded && (
                <div
                  ref={announcerRef}
                  role="status"
                  aria-live={ariaLive ?? "polite"}
                  aria-atomic="true"
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    padding: 0,
                    margin: -1,
                    overflow: "hidden",
                    clip: "rect(0, 0, 0, 0)",
                    whiteSpace: "nowrap",
                    border: 0,
                  }}
                />
              )}
              {children}
            </Comp>
          </AccordionContext.Provider>
        </AccordionConfigContext.Provider>
      </AccordionDispatchContext.Provider>
    </AccordionExpandedContext.Provider>
  );
});

Accordion.displayName = "Accordion";

export default Accordion;
