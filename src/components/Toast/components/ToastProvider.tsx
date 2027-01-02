import { useState, useCallback, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LAYERS } from "../../../utils/layers.js";
import type {
  ToastConfig,
  ToastContextValue,
  ToastOptions,
  ToastProviderProps,
} from "../utils/types.js";
import Toast from "../Toast.js";
import { ToastContext } from "../utils/context.js";
import { positionClasses, stackDirectionClasses, PROGRESS_KEYFRAMES, TOAST_REGION_ATTR, TOAST_REGION_FOCUS } from "../utils/constants.js";
import { cn } from "../../../utils/scopedCn.js";
import { useHydrated } from "../../../utils/useHydrated.js";
import { isBrowser } from "../../../utils/isBrowser.js";
import { useReducedMotion } from "../../../utils/useReducedMotion.js";
import { useIsomorphicLayoutEffect } from "../../../utils/useIsomorphicLayoutEffect.js";

interface ToastState extends ToastConfig {
  visible: boolean;
  /** Pushed out by `maxToasts`: its `onDismiss` is still owed. */
  evicted?: boolean;
}

export const ToastProvider = ({
  children,
  position = "bottom-end",
  maxToasts = 5,
  containerClassName,
  defaultDuration = 5000,
  animationDuration = 500,
  gap = 12,
  zIndex = LAYERS.toast,
  closeOnEscape = true,
  containerAriaLabel = "Notifications",
  classes: providerClasses,
  unstyled: providerUnstyled = false,
}: ToastProviderProps) => {
  const [toasts, setToasts] = useState<ToastState[]>([]);
  const idCounterRef = useRef(0);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const regionRef = useRef<HTMLDivElement>(null);
  const toastsRef = useRef<ToastState[]>([]);
  // Ids whose `onDismiss` has run, so a toast pushed out by `maxToasts` that
  // also times out while it leaves reports once.
  const notifiedRef = useRef<Set<string>>(new Set());

  // Deferred by one render rather than decided by `isBrowser`: a server
  // renders no container, so a first client render that portals one is a
  // subtree the server never sent. See `useHydrated`.
  const portalTarget = useHydrated() ? document.body : null;
  const reduceStackMotion = useReducedMotion("auto", providerUnstyled);

  useEffect(() => {
    toastsRef.current = toasts;
  }, [toasts]);

  // A toast pushed out by `maxToasts` is dismissed as surely as one that timed
  // out, so its `onDismiss` runs too: a caller counting its toasts through it
  // would otherwise count one that is gone. Run here, not in the state
  // updater, which React may call twice.
  useEffect(() => {
    const notified = notifiedRef.current;
    toasts.forEach((t) => {
      if (!t.evicted || notified.has(t.id)) return;
      notified.add(t.id);
      t.onDismiss?.(t.id);
    });
    // Forget the ones that have left, so the set does not grow for the life
    // of the page.
    notified.forEach((id) => {
      if (!toasts.some((t) => t.id === id)) notified.delete(id);
    });
  }, [toasts]);

  // Focus goes back only when it is in what is leaving: inside one of the
  // toasts being dismissed, or on the region itself (reached with F8) once no
  // toast is left in it. A user who has moved on to a field keeps their place;
  // a toast timing out must not pull the caret back to the button that made it.
  const focusIsLeaving = useCallback((leavingIds: readonly string[]) => {
    if (!isBrowser) return false;
    const region = regionRef.current;
    const active = document.activeElement as HTMLElement | null;
    if (!region || !active || !region.contains(active)) return false;
    if (active === region) {
      return !toastsRef.current.some((t) => t.visible && !leavingIds.includes(t.id));
    }
    const host = active.closest("[data-toast-id]");
    return !!host && leavingIds.includes(host.getAttribute("data-toast-id") ?? "");
  }, []);

  // Not `preventScroll`: it only runs when the user was in the toast, so the
  // element they return to should be brought into view with them.
  const restoreFocus = useCallback(() => {
    const previous = previousFocusRef.current;
    previousFocusRef.current = null;
    if (previous && previous.isConnected) previous.focus();
  }, []);

  const removeToast = useCallback((id: string) => {
    if (focusIsLeaving([id])) restoreFocus();
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, visible: false } : t))
    );

    const tid = setTimeout(() => {
      timeoutIdsRef.current.delete(tid);
      setToasts((prev) => {
        const next = prev.filter((t) => t.id !== id);
        if (next.length === 0) previousFocusRef.current = null;
        return next;
      });
    }, animationDuration);
    timeoutIdsRef.current.add(tid);
  }, [animationDuration, focusIsLeaving, restoreFocus]);

  const addToast = useCallback(
    (config: ToastOptions | string): string => {
      const id = (typeof config !== "string" && config.id) || `toast-${++idCounterRef.current}-${Date.now()}`;

      if (isBrowser) {
        const active = document.activeElement as HTMLElement;
        const isToastElement =
          active?.closest?.("[data-toast-id]") || (active && regionRef.current?.contains(active));
        if (!isToastElement) {
          previousFocusRef.current = active;
        }
      }

      notifiedRef.current.delete(id);
      const toastConfig: ToastState =
        typeof config === "string"
          ? {
              id,
              message: config,
              variant: "info",
              duration: defaultDuration,
              visible: true,
            }
          : {
              ...config,
              id,
              duration: config.duration ?? defaultDuration,
              visible: true,
            };

      setToasts((prev) => {
        if (prev.some((t) => t.id === id)) return prev.map((t) => (t.id === id ? toastConfig : t));
        const newToasts = [...prev, toastConfig];
        if (newToasts.length > maxToasts) {
          const overflowCount = newToasts.length - maxToasts;
          const result = newToasts.map((t, i) =>
            i < overflowCount && t.visible ? { ...t, visible: false, evicted: true } : t,
          );
          const overflowIds = newToasts.slice(0, overflowCount).map((t) => t.id);
          const tid = setTimeout(() => {
            timeoutIdsRef.current.delete(tid);
            if (focusIsLeaving(overflowIds)) restoreFocus();
            setToasts((cur) => cur.filter((t) => !overflowIds.includes(t.id)));
          }, animationDuration);
          timeoutIdsRef.current.add(tid);
          return result;
        }
        return newToasts;
      });

      return id;
    },
    [defaultDuration, maxToasts, animationDuration, focusIsLeaving, restoreFocus],
  );

  const success = useCallback(
    (message: ReactNode, options?: Partial<ToastConfig>): string => {
      return addToast({ ...options, message, variant: "success" });
    },
    [addToast],
  );

  const warning = useCallback(
    (message: ReactNode, options?: Partial<ToastConfig>): string => {
      return addToast({ ...options, message, variant: "warning" });
    },
    [addToast],
  );

  const error = useCallback(
    (message: ReactNode, options?: Partial<ToastConfig>): string => {
      return addToast({ ...options, message, variant: "error" });
    },
    [addToast],
  );

  const info = useCallback(
    (message: ReactNode, options?: Partial<ToastConfig>): string => {
      return addToast({ ...options, message, variant: "info" });
    },
    [addToast],
  );

  const dismiss = useCallback(
    (id: string) => {
      removeToast(id);
    },
    [removeToast],
  );

  const dismissAll = useCallback(() => {
    if (focusIsLeaving(toastsRef.current.map((t) => t.id))) restoreFocus();
    setToasts((prev) => prev.map((t) => ({ ...t, visible: false })));
    // Removes what it hid, not everything: a toast added while these leave is
    // still showing, and must not vanish with them.
    const tid = setTimeout(() => {
      timeoutIdsRef.current.delete(tid);
      setToasts((cur) => {
        const next = cur.filter((t) => t.visible);
        if (next.length === 0) previousFocusRef.current = null;
        return next;
      });
    }, animationDuration);
    timeoutIdsRef.current.add(tid);
  }, [animationDuration, focusIsLeaving, restoreFocus]);

  // F8 moves focus to the notifications, the way a landmark shortcut would:
  // the region is portalled to the end of the body, so without it a keyboard
  // user tabs through the whole page to reach a toast's close button. The
  // region is made focusable only for this, so a click on a toast does not
  // land focus on it. Escape or the close button then returns focus.
  //
  // With more than one provider showing toasts, F8 moves through their regions
  // in document order: the one after the region that has focus, else the
  // first. Every provider works out the same target and only that one acts,
  // so the listeners need no shared state.
  const hasVisibleToast = toasts.some((t) => t.visible);
  useEffect(() => {
    if (!hasVisibleToast) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "F8" || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const region = regionRef.current;
      if (!region) return;
      const active = document.activeElement as HTMLElement | null;
      const regions = Array.from(
        document.querySelectorAll<HTMLElement>(`[${TOAST_REGION_ATTR}="active"]`),
      );
      const current = regions.findIndex((r) => !!active && r.contains(active));
      const target = regions.length ? regions[(current + 1) % regions.length] : region;
      if (target !== region) return;
      event.preventDefault();
      // Where focus goes back to is the page, never another toast region.
      if (active && !active.closest(`[${TOAST_REGION_ATTR}]`)) previousFocusRef.current = active;
      region.tabIndex = -1;
      region.focus();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasVisibleToast]);

  // A leaving toast is made `inert` (below), so Tab cannot land on a close
  // button that is fading out of sight. The browser drops focus already inside
  // it to the body a frame later; send it back to where it came from first.
  // `removeToast` and `dismissAll` have done this before hiding; this catches
  // a toast pushed out by `maxToasts` while the user is in it.
  useIsomorphicLayoutEffect(() => {
    if (!isBrowser) return;
    const active = document.activeElement as HTMLElement | null;
    const leaving = active?.closest?.("[inert]");
    if (leaving && regionRef.current?.contains(leaving)) restoreFocus();
  }, [toasts, restoreFocus]);

  useEffect(() => {
    const ids = timeoutIdsRef.current;
    return () => {
      ids.forEach(clearTimeout);
      ids.clear();
    };
  }, []);

  const contextValue: ToastContextValue = {
    toast: addToast,
    success,
    warning,
    error,
    info,
    dismiss,
    dismissAll,
  };

  const stackDirection = position.startsWith("top") ? "top" : "bottom";

  // One Escape, one toast: the newest still on screen. A toast already leaving
  // is skipped, so a second press reaches the one under it.
  const escapeTargetId = closeOnEscape
    ? toasts.filter((t) => t.visible).at(-1)?.id
    : undefined;

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <style>{PROGRESS_KEYFRAMES}</style>
      {portalTarget &&
        createPortal(
          <div
            style={{
              position: "fixed",
              zIndex,
              pointerEvents: "none",
              inset: 0,
            }}
          >
            <div
              className={cn(
                // Sized to its widest toast, never wider than the viewport
                // less a 1rem gutter on each side. `w-max` because a centred
                // stack sits at `left: 50%`, where shrink-to-fit would cap it
                // at half the screen.
                "fixed flex pointer-events-none w-max max-w-[calc(100vw-2rem)]",
                !providerUnstyled && TOAST_REGION_FOCUS,
                positionClasses[position],
                stackDirectionClasses[stackDirection],
                containerClassName,
              )}
              style={{ gap: 0 }}
              ref={regionRef}
              onBlur={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.removeAttribute("tabindex");
              }}
              aria-keyshortcuts="F8"
              data-toast-region={hasVisibleToast ? "active" : "idle"}
              role="region"
              aria-live="polite"
              aria-label={containerAriaLabel}
            >
              {toasts.map((toast) => {
                const { visible: _visible, evicted: _evicted, ...toastConfig } = toast;
                return (
                <div
                  key={toast.id}
                  className="pointer-events-auto grid"
                  data-evicted={toast.evicted ? "" : undefined}
                  // Leaving (dismissed, timed out or pushed out): out of the
                  // tab order and the accessibility tree while it fades.
                  inert={!toast.visible || undefined}
                  style={{
                    // Pushed out by `maxToasts`: out of the flow at once, fading
                    // where it was and behind the toasts that stay. Kept in the
                    // flow, it would hold its slot while the new toast already
                    // has one, so a quick burst grows the stack past `maxToasts`
                    // and off the screen for the length of the fade.
                    ...(toast.evicted && {
                      position: "absolute",
                      insetInlineStart: 0,
                      insetInlineEnd: 0,
                      zIndex: -1,
                      pointerEvents: "none",
                    }),
                    gridTemplateRows: toast.visible ? "1fr" : "0fr",
                    opacity: toast.visible ? 1 : 0,
                    transform: toast.visible ? "scale(1)" : "scale(0.96)",
                    marginBottom: stackDirection === "bottom" ? (toast.visible ? gap : 0) : 0,
                    marginTop: stackDirection === "top" ? (toast.visible ? gap : 0) : 0,
                    // The stack's open and close: off under prefers-reduced-motion
                    // and under `unstyled`, as each toast's own progress bar is.
                    transition: reduceStackMotion ? undefined : `grid-template-rows ${animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity ${Math.round(animationDuration * 0.5)}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), transform ${Math.round(animationDuration * 0.5)}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), margin ${animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
                  }}
                >
                  <div className="overflow-hidden">
                    <Toast
                      {...toastConfig}
                      onDismiss={(id) => {
                        if (!notifiedRef.current.has(id)) {
                          notifiedRef.current.add(id);
                          toastConfig.onDismiss?.(id);
                        }
                        removeToast(id);
                      }}
                      closeOnEscape={toast.id === escapeTargetId}
                      providerClasses={providerClasses}
                      providerUnstyled={providerUnstyled}
                    />
                  </div>
                </div>
                );
              })}
            </div>
          </div>,
          portalTarget,
        )}
    </ToastContext.Provider>
  );
};

ToastProvider.displayName = "ToastProvider";

export default ToastProvider;
