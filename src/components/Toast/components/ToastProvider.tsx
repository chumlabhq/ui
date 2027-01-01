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
import { positionClasses, stackDirectionClasses, PROGRESS_KEYFRAMES } from "../utils/constants.js";
import { cn } from "../../../utils/scopedCn.js";
import { useHydrated } from "../../../utils/useHydrated.js";
import { isBrowser } from "../../../utils/isBrowser.js";
import { useReducedMotion } from "../../../utils/useReducedMotion.js";

interface ToastState extends ToastConfig {
  visible: boolean;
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

  // Deferred by one render rather than decided by `isBrowser`: a server
  // renders no container, so a first client render that portals one is a
  // subtree the server never sent. See `useHydrated`.
  const portalTarget = useHydrated() ? document.body : null;
  const reduceStackMotion = useReducedMotion("auto", providerUnstyled);

  const restoreFocus = useCallback(() => {
    if (previousFocusRef.current && previousFocusRef.current.isConnected) {
      previousFocusRef.current.focus({ preventScroll: true });
      previousFocusRef.current = null;
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, visible: false } : t))
    );

    const tid = setTimeout(() => {
      timeoutIdsRef.current.delete(tid);
      setToasts((prev) => {
        const next = prev.filter((t) => t.id !== id);
        if (next.length === 0) {
          restoreFocus();
        }
        return next;
      });
    }, animationDuration);
    timeoutIdsRef.current.add(tid);
  }, [animationDuration, restoreFocus]);

  const addToast = useCallback(
    (config: ToastOptions | string): string => {
      const id = (typeof config !== "string" && config.id) || `toast-${++idCounterRef.current}-${Date.now()}`;

      if (isBrowser) {
        const active = document.activeElement as HTMLElement;
        const isToastElement = active?.closest?.("[data-toast-id]");
        if (!isToastElement) {
          previousFocusRef.current = active;
        }
      }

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
            i < overflowCount && t.visible ? { ...t, visible: false } : t,
          );
          const overflowIds = newToasts.slice(0, overflowCount).map((t) => t.id);
          const tid = setTimeout(() => {
            timeoutIdsRef.current.delete(tid);
            setToasts((cur) => cur.filter((t) => !overflowIds.includes(t.id)));
          }, animationDuration);
          timeoutIdsRef.current.add(tid);
          return result;
        }
        return newToasts;
      });

      return id;
    },
    [defaultDuration, maxToasts, animationDuration],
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
    setToasts((prev) => prev.map((t) => ({ ...t, visible: false })));
    const tid = setTimeout(() => {
      timeoutIdsRef.current.delete(tid);
      setToasts([]);
      restoreFocus();
    }, animationDuration);
    timeoutIdsRef.current.add(tid);
  }, [animationDuration, restoreFocus]);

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
                "fixed flex pointer-events-none",
                positionClasses[position],
                stackDirectionClasses[stackDirection],
                containerClassName,
              )}
              style={{ gap: 0 }}
              role="region"
              aria-live="polite"
              aria-label={containerAriaLabel}
            >
              {toasts.map((toast) => {
                const { visible: _visible, ...toastConfig } = toast;
                return (
                <div
                  key={toast.id}
                  className="pointer-events-auto grid"
                  style={{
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
                        toastConfig.onDismiss?.(id);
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
