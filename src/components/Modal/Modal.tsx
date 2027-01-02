import {
  forwardRef,
  useEffect,
  useCallback,
  useMemo,
  useId,
  useContext,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type {
  ModalProps,
  ModalClasses,
  ModalHeaderProps,
  ModalBodyProps,
  ModalFooterProps,
  ModalContextValue,
} from "./utils/types.js";
import { CloseIcon } from "./icons.js";
import { ModalContext } from "./ModalContext.js";
import { LAYERS, LAYER_STEP, OverlayLayerContext } from "../../utils/layers.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useAccessibleNameWarning } from "../../utils/useAccessibleNameWarning.js";
import { acquireScrollLock, releaseScrollLock } from "../../utils/scrollLock.js";
import { useHydrated } from "../../utils/useHydrated.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { cycleTabWithin } from "../../utils/focusUtils.js";
import {
  DEFAULT_MODAL_CLASSES,
  UNSTYLED_MODAL_CLASSES,
} from "./utils/constants.js";
import { pushModal, popModal, isTopModal } from "./utils/helpers.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
// ADR: one scale, so a modal and a dropdown inside it cannot disagree.
const BASE_Z_INDEX = LAYERS.overlay;
/** Inline tint used once either overlay prop is set (or when unstyled). */
const DEFAULT_OVERLAY_COLOR = "black";
const DEFAULT_OVERLAY_OPACITY = 0.32;
const Z_INDEX_INCREMENT = LAYER_STEP;

/**
 * Component: Modal
 *
 * Purpose: Accessible dialog overlay with focus trapping, scroll lock, nested modals,
 * animations, Escape to close, and full keyboard navigation.
 *
 * AI Usage Guidelines:
 * - Use `open` + `onOpenChange` for controlled state (or `useModal()` hook)
 * - Pass `title` and optional `description` for header content
 * - Use `nestingLevel` for stacked modals
 * - Built-in overlay, focus trap, scroll lock, and focus restore
 *
 * Reference: MODAL.ai.md (this directory), src/pages/demo/ModalDemo.tsx
 */
const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      open: openProp,
      onOpenChange,
      defaultOpen = false,
      children,
      title,
      description,
      icon,
      showIcon = false,
      showCloseButton = true,
      closeIcon: closeIconProp,
      showHeader = true,
      showOverlay = true,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      lockScroll = true,
      trapFocus = true,
      restoreFocus = true,
      initialFocus,
      keepMounted = false,
      maxWidth,
      maxHeight,
      minWidth,
      minHeight,
      fullScreen = false,
      centered = true,
      overlayColor,
      overlayOpacity,
      animationDuration = 200,
      reduceMotion = "auto",
      nestingLevel: externalNestingLevel,
      maxNestingLevel = 5,
      zIndex: customZIndex,
      classes: classesProp,
      unstyled = false,
      className = "",
      style,
      contentStyle,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    useAccessibleNameWarning("Modal", {
      label: !isOpen || (showHeader || typeof title === "string" ? title : undefined),
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    });

    const generatedId = useId();
    const modalId = `modal-${generatedId}`;
    const titleId = `${modalId}-title`;
    const descriptionId = `${modalId}-description`;
    const contentRef = useRef<HTMLDivElement>(null);
    const mergedContentRef = useMemo(() => mergeRefs(contentRef, ref), [ref]);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const [mounted, setMounted] = useState(isOpen || keepMounted);
    // A modal open on first paint would otherwise portal during hydration,
    // which is a subtree the server never sent. See `useHydrated`.
    const hydrated = useHydrated();

    const prefersReducedMotion = useReducedMotion(reduceMotion);
    const effectiveDuration = prefersReducedMotion ? 0 : animationDuration;
    const shouldAnimate = effectiveDuration > 0;

    const baseClassesRaw = unstyled
      ? UNSTYLED_MODAL_CLASSES
      : DEFAULT_MODAL_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    const mergedClasses = useMemo<Required<ModalClasses>>(() => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      overlay: mergeSlot(baseClasses.overlay, classesProp?.overlay),
      positioner: mergeSlot(baseClasses.positioner, classesProp?.positioner),
      content: mergeSlot(baseClasses.content, classesProp?.content),
      header: mergeSlot(baseClasses.header, classesProp?.header),
      title: mergeSlot(baseClasses.title, classesProp?.title),
      description: mergeSlot(baseClasses.description, classesProp?.description),
      icon: mergeSlot(baseClasses.icon, classesProp?.icon),
      closeTrigger: mergeSlot(baseClasses.closeTrigger, classesProp?.closeTrigger),
      closeIcon: mergeSlot(baseClasses.closeIcon, classesProp?.closeIcon),
      body: mergeSlot(baseClasses.body, classesProp?.body),
    }), [classesProp, baseClasses]);

    const parentContext = useContext(ModalContext);
    const nestingLevel =
      externalNestingLevel ?? (parentContext ? parentContext.nestingLevel + 1 : 0);
    const isNestingAllowed = nestingLevel < maxNestingLevel;

    const zIndex = customZIndex ?? BASE_Z_INDEX + nestingLevel * Z_INDEX_INCREMENT;

    const handleClose = useCallback(() => {
      setIsOpen(false);
    }, [setIsOpen]);

    const [prevOpen, setPrevOpen] = useState(isOpen);
    if (prevOpen !== isOpen) {
      setPrevOpen(isOpen);
      if (isOpen && !mounted) {
        setMounted(true);
      }
    }

    useEffect(() => {
      if (!isOpen && !keepMounted && mounted) {
        const timer = setTimeout(() => setMounted(false), effectiveDuration);
        return () => clearTimeout(timer);
      }
    }, [isOpen, keepMounted, mounted, effectiveDuration]);

    useEffect(() => {
      if (isOpen) {
        pushModal(modalId);
        return () => popModal(modalId);
      }
    }, [isOpen, modalId]);

    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (!isOpen) return;

        if (event.key === "Escape") {
          // Every open modal listens on document, so stopPropagation can't stop a
          // sibling listener on that same node - only the stack tells us who is on
          // top, and only stopImmediatePropagation keeps the rest from firing.
          if (!isTopModal(modalId)) return;
          // Marked even when it declines to close: an open dialog is the top
          // layer, and nothing behind it - a toast - may act on the key.
          event.preventDefault();
          if (!closeOnEscape) return;
          event.stopImmediatePropagation();
          handleClose();
          return;
        }

        if (event.key === "Tab" && trapFocus) {
          // Same stack rule as Escape: a nested modal is portaled to <body>, so
          // to the modal beneath it focus always looks "outside", and without
          // this both traps pull focus on one Tab — each to its own first
          // element — and the top dialog can never be walked through.
          if (!isTopModal(modalId)) return;
          const content = contentRef.current;
          if (!content) return;
          cycleTabWithin(content, event);
        }
      },
      [isOpen, closeOnEscape, trapFocus, handleClose, modalId],
    );

    useEffect(() => {
      if (isOpen) {
        document.addEventListener("keydown", handleKeyDown, true);
        return () => document.removeEventListener("keydown", handleKeyDown, true);
      }
    }, [isOpen, handleKeyDown]);

    useEffect(() => {
      if (lockScroll && isOpen) {
        acquireScrollLock();
        return () => releaseScrollLock();
      }
    }, [isOpen, lockScroll]);

    useEffect(() => {
      if (isOpen) {
        const active = document.activeElement;
        previousActiveElement.current =
          active instanceof HTMLElement ? active : null;
        // A keepMounted dialog is still `visibility: hidden` for a few frames
        // after it opens — the root flips at once, but the content's
        // `transition-all` carries the inherited visibility through the
        // transition's first frames — and focus() on a hidden element is a
        // silent no-op. So when the first attempt does not take, retry each
        // frame until it does, for at most the animation plus a margin, and
        // stop as soon as focus is anywhere inside the dialog.
        const deadline = Date.now() + effectiveDuration + 100;
        let frame = 0;
        const attemptFocus = () => {
          const target = initialFocus?.current ?? contentRef.current;
          if (!target) return;
          target.focus();
          const content = contentRef.current;
          const active = document.activeElement;
          const landed = active === target || (!!content && !!active && content.contains(active));
          if (!landed && Date.now() < deadline) {
            frame = requestAnimationFrame(attemptFocus);
          }
        };
        const timer = setTimeout(attemptFocus, 10);
        return () => {
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          if (restoreFocus && previousActiveElement.current?.focus) {
            previousActiveElement.current.focus({ preventScroll: true });
          }
        };
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps -- effectiveDuration only bounds the retry; re-running on it would restore focus mid-dialog
    }, [isOpen, initialFocus, restoreFocus]);

    // Whether the press behind the current click began and ended on the
    // backdrop. A drag between the dialog and the backdrop (selecting text and
    // overshooting the edge, either way) fires its click on the common
    // ancestor - the positioner - which passes the target check below and
    // would close the modal. `null` means no pointerdown was seen (a synthetic
    // click), which keeps the old behaviour.
    const pressStartedOnBackdrop = useRef<boolean | null>(null);
    // Presses seen since this opening. A click's `detail` counts the presses
    // of its multi-click sequence, so a click whose count exceeds the presses
    // this dialog has seen belongs to a sequence that began before it opened:
    // the second press of a double-click on the trigger lands on the backdrop
    // that has just appeared under the pointer, and would close the dialog
    // the first press opened.
    const pressesSinceOpen = useRef(0);
    useEffect(() => {
      if (isOpen) pressesSinceOpen.current = 0;
    }, [isOpen]);
    const handleBackdropPointerDown = useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        pressesSinceOpen.current += 1;
        pressStartedOnBackdrop.current = event.target === event.currentTarget;
      },
      [],
    );
    const handleBackdropPointerUp = useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) pressStartedOnBackdrop.current = false;
      },
      [],
    );

    const handleOverlayClick = useCallback(
      (event: React.MouseEvent<HTMLDivElement>) => {
        const startedOnBackdrop = pressStartedOnBackdrop.current;
        pressStartedOnBackdrop.current = null;
        if (!closeOnOverlayClick) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        const beganBeforeOpen = event.detail > pressesSinceOpen.current;
        if (event.target === event.currentTarget && startedOnBackdrop !== false && !beganBeforeOpen) {
          handleClose();
        }
      },
      [closeOnOverlayClick, handleClose],
    );

    const handleContentClick = useCallback((event: React.MouseEvent) => {
      event.stopPropagation();
    }, []);

    const contentStyles = useMemo(() => {
      const styles: React.CSSProperties = {
        ...(contentStyle ?? undefined),
        transitionDuration: `${effectiveDuration}ms`,
      };

      if (maxWidth) {
        styles.maxWidth = typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth;
      }
      if (maxHeight) {
        styles.maxHeight = typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;
      }
      if (minWidth) {
        styles.minWidth = typeof minWidth === "number" ? `${minWidth}px` : minWidth;
      }
      if (minHeight) {
        styles.minHeight = typeof minHeight === "number" ? `${minHeight}px` : minHeight;
      }

      return styles;
    }, [contentStyle, maxWidth, maxHeight, minWidth, minHeight, effectiveDuration]);

    const contextValue = useMemo<ModalContextValue>(
      () => ({
        nestingLevel,
        close: handleClose,
      }),
      [nestingLevel, handleClose],
    );

    if (!isNestingAllowed && nestingLevel >= maxNestingLevel) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `Modal: Maximum nesting level (${maxNestingLevel}) reached. Modal will not render.`,
        );
      }
      return null;
    }

    if (!mounted && !keepMounted) {
      return null;
    }

    const hasTitle = title !== undefined && title !== null;
    const hasDescription = description !== undefined && description !== null;

    const modalContent = (
      <OverlayLayerContext.Provider value={zIndex}>
      <ModalContext.Provider value={contextValue}>
        <div
          id={modalId}
          className={unstyled ? [mergedClasses.root, className].filter(Boolean).join(" ") : [
            shouldAnimate && "transition-opacity",
            isOpen ? "opacity-100" : "opacity-0",
            mergedClasses.root,
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          style={{
            ...style,
            zIndex,
            transitionDuration: `${effectiveDuration}ms`,
            pointerEvents: isOpen ? undefined : "none",
            visibility: isOpen ? undefined : "hidden",
          }}
          data-modal-root
          data-open={isOpen || undefined}
          data-nesting-level={nestingLevel}
          data-reduce-motion={prefersReducedMotion || undefined}
        >
          {showOverlay && (
            <div
              className={unstyled ? mergedClasses.overlay : [
                shouldAnimate && "transition-opacity",
                mergedClasses.overlay,
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                // Tint on the background's alpha, not element opacity — see
                // Drawer's overlay. Edge energy behind the default overlay:
                // 1.414 before, 0.082 after (2.999 closed).
                // With neither prop set, the styled overlay's classes carry the
                // tint so dark mode can dim harder (a 32% black barely separates
                // a dialog from a near-black page); unstyled strips those
                // classes, so it keeps the inline default.
                backgroundColor:
                  overlayColor === undefined && overlayOpacity === undefined && !unstyled
                    ? undefined
                    : `color-mix(in srgb, ${overlayColor ?? DEFAULT_OVERLAY_COLOR} ${(overlayOpacity ?? DEFAULT_OVERLAY_OPACITY) * 100}%, transparent)`,
                opacity: isOpen ? 1 : 0,
                transitionDuration: `${effectiveDuration}ms`,
              }}
              onPointerDown={handleBackdropPointerDown}
              onPointerUp={handleBackdropPointerUp}
              onClick={handleOverlayClick}
              aria-hidden="true"
              data-modal-overlay
            />
          )}

          <div
            className={mergedClasses.positioner || undefined}
            onPointerDown={handleBackdropPointerDown}
            onPointerUp={handleBackdropPointerUp}
            onClick={handleOverlayClick}
            data-modal-container
            data-centered={centered || undefined}
          >
            <div
              ref={mergedContentRef}
              id={id}
              role="dialog"
              aria-modal="true"
              // The header is what renders the title and the description, so a
              // dialog with `showHeader={false}` pointed both references at
              // elements that do not exist — a name that resolves to nothing,
              // which the platform cannot compute and a checker cannot see. The
              // string is still known here, so it becomes the label instead.
              aria-label={
                ariaLabel ??
                (!showHeader && typeof title === "string" ? title : undefined)
              }
              aria-labelledby={ariaLabelledBy ?? (showHeader && hasTitle ? titleId : undefined)}
              aria-describedby={
                [ariaDescribedBy, showHeader && hasDescription && descriptionId].filter(Boolean).join(" ") || undefined
              }
              tabIndex={-1}
              className={unstyled ? mergedClasses.content || undefined : [
                // Full-screen anchors the panel to the viewport directly
                // (position: fixed inset-0 with !important) so it bypasses
                // the container's flex/centered layout. Otherwise the
                // container's `relative` declaration wins over `fixed` in
                // Tailwind's cascade order and the panel ends up sized to
                // its own content — covering only the area its content
                // happens to occupy instead of the whole viewport.
                mergedClasses.content,
              ]
                .filter(Boolean)
                .join(" ")}
              style={contentStyles}
              onClick={handleContentClick}
              data-modal-content
              data-fullscreen={fullScreen || undefined}
              data-open={isOpen || undefined}
            >
              {showHeader && (hasTitle || hasDescription || showCloseButton) && (
                <div className={mergedClasses.header || undefined} data-modal-header>
                  {showIcon && icon && (
                    <span className={mergedClasses.icon || undefined}>
                      {icon}
                    </span>
                  )}
                  <div>
                    {hasTitle && (
                      <div id={titleId} className={mergedClasses.title || undefined}>
                        {title}
                      </div>
                    )}
                    {hasDescription && (
                      <div id={descriptionId} className={mergedClasses.description || undefined}>
                        {description}
                      </div>
                    )}
                  </div>
                  {showCloseButton && (
                    <button
                      type="button"
                      onClick={handleClose}
                      className={mergedClasses.closeTrigger || undefined}
                      aria-label="Close modal"
                    >
                      {closeIconProp || <CloseIcon className={mergedClasses.closeIcon || undefined} />}
                    </button>
                  )}
                </div>
              )}
              <div className={mergedClasses.body || undefined} data-modal-body>
                {children}
              </div>
            </div>
          </div>
        </div>
      </ModalContext.Provider>
      </OverlayLayerContext.Provider>
    );

    if (!hydrated) return null;
    return createPortal(modalContent, document.body);
  },
);

Modal.displayName = "Modal";

export const ModalHeader = forwardRef<HTMLDivElement, ModalHeaderProps>(
  ({ children, className = "", ...rest }, ref) => {
    return (
      <div {...rest} ref={ref} className={className} data-modal-header>
        {children}
      </div>
    );
  },
);

ModalHeader.displayName = "ModalHeader";

export const ModalBody = forwardRef<HTMLDivElement, ModalBodyProps>(
  ({ children, className = "", ...rest }, ref) => {
    return (
      <div {...rest} ref={ref} className={className} data-modal-body>
        {children}
      </div>
    );
  },
);

ModalBody.displayName = "ModalBody";

export const ModalFooter = forwardRef<HTMLDivElement, ModalFooterProps>(
  ({ children, className = "", ...rest }, ref) => {
    return (
      <div {...rest} ref={ref} className={className} data-modal-footer>
        {children}
      </div>
    );
  },
);

ModalFooter.displayName = "ModalFooter";

export default Modal;
