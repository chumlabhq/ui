import type { ReactNode } from "react";

export type ToastVariant = "success" | "warning" | "error" | "info";

export type ToastPosition =
  | "top-start"
  | "top-end"
  | "top-center"
  | "bottom-start"
  | "bottom-end"
  | "bottom-center";

export interface ToastClasses {
  /** The toast surface — the coloured card the whole notice sits on. */
  root?: string;
  /**
   * The padded row inside `root` that holds the icon, the message and the close
   * button. Style `root` for the toast's outer box and this for its contents.
   */
  body?: string;
  /** The auto-dismiss progress groove that `range` fills. */
  track?: string;
  /** The message line, which is the toast's accessible name. */
  title?: string;
  /** Description text element */
  description?: string;
  /** The fill inside `track`, which shrinks as the auto-dismiss timer runs. */
  range?: string;
  /** The dismiss button. */
  closeTrigger?: string;
  /** Icon wrapper element */
  icon?: string;
}

/** What `toast` takes: a `ToastConfig` whose `id` is optional. */
export type ToastOptions = Omit<ToastConfig, "id"> & { id?: string };

/**
 * Everything one toast can be told. The useToast methods take it with the id optional, and fill in what they set themselves.
 */
export interface ToastConfig {
  /** Every toast on screen has one. You never have to pass it: the useToast methods take it as optional and generate one when it is left out. Pass your own to dismiss the toast by name later; showing a toast with the id of one still on screen replaces it. */
  id: string;
  /** Which status this is, choosing the colour and the status glyph. */
  variant?: ToastVariant;
  /** The main line, and the toast's accessible name. */
  message?: ReactNode;
  /** A second line under the message. */
  description?: ReactNode;
  /** Arbitrary nodes below the text. Interactive content here is the caller's to style — the library paints nothing inside it. */
  content?: ReactNode;
  /** Milliseconds before it dismisses itself. `Infinity` keeps it until dismissed. */
  duration?: number;
  /** Draws a bar counting the duration down. */
  showProgress?: boolean;
  /** Overrides that bar's colour. */
  progressColor?: string;
  /** Replaces the variant's default status glyph. Pass `null` to render no icon. */
  icon?: ReactNode;
  /** Renders the dismiss button. */
  showCloseButton?: boolean;
  /** Fires with the toast's `id` when it is dismissed: its close button, Escape, its duration running out, or `maxToasts` pushing it out. */
  onDismiss?: (id: string) => void;
  /** `alert` interrupts a screen reader, `status` waits for a pause. Errors want the first, confirmations the second. */
  role?: "alert" | "status";
  /** Inline styles for the toast surface. */
  style?: React.CSSProperties;
  /** Holds the countdown while a pointer rests on the toast, so it cannot vanish mid-read. */
  pauseOnHover?: boolean;
  /** Accessible name for the dismiss button, for translating it. */
  closeAriaLabel?: string;
  /** Class overrides for this toast's slots. */
  classes?: ToastClasses;
  /** Drops the decorative defaults and keeps the structural ones. */
  unstyled?: boolean;
}

export interface ToastProps extends Omit<ToastConfig, "id"> {
  id: string;
  providerClasses?: ToastClasses;
  providerUnstyled?: boolean;
  /**
   * Dismisses this toast on Escape, through the same path as its close button.
   * `ToastProvider` sets it on the newest toast only.
   */
  closeOnEscape?: boolean;
  /** Merged onto the toast root after the default and `classes.container` styles,
   *  so a consumer's class wins on conflict. Every other component already
   *  accepted this; Toast was the one that did not. */
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/**
 * Props for the ToastProvider component.
 *
 * @example
 * ```tsx
 * <ToastProvider position="bottom-end"><App /></ToastProvider>
 * ```
 */
export interface ToastProviderProps {
  /** Content rendered inside this element. */
  children: ReactNode;
  /** Toast position on screen. Default: `"bottom-end"`. */
  position?: ToastPosition;
  /** How many toasts may be visible at once. Older ones leave as new ones arrive. */
  maxToasts?: number;
  /** Additional classes for the toast container. */
  containerClassName?: string;
  /** How long a toast stays up, in milliseconds, when it does not set its own. */
  defaultDuration?: number;
  /** Enter and exit transition duration in milliseconds. */
  animationDuration?: number;
  /** Space between stacked toasts, in pixels. */
  gap?: number;
  /** Stacking order for the toast container. */
  zIndex?: number;
  /**
   * Dismisses the newest toast when Escape is pressed, unless something above
   * it — an open dialog, drawer or menu — has already handled the key. On by
   * default.
   */
  closeOnEscape?: boolean;
  /** Accessible name for the toast region. */
  containerAriaLabel?: string;
  /** Class overrides for this component's slots. */
  classes?: ToastClasses;
  /** Drops the decorative default classes and keeps the structural ones, along with focus, keyboard and ARIA wiring. */
  unstyled?: boolean;
}

/**
 * What useToast returns: one method per status, plus the two dismissals.
 */
export interface ToastContextValue {
  /** Shows a toast and returns its id. The other methods are this with `variant` filled in. */
  toast: (config: ToastOptions | string) => string;
  /** Shows a success toast. */
  success: (message: ReactNode, options?: Partial<ToastConfig>) => string;
  /** Shows a warning toast. */
  warning: (message: ReactNode, options?: Partial<ToastConfig>) => string;
  /** Shows an error toast, which announces immediately. */
  error: (message: ReactNode, options?: Partial<ToastConfig>) => string;
  /** Shows an informational toast. */
  info: (message: ReactNode, options?: Partial<ToastConfig>) => string;
  /** Dismisses one toast by the id `toast` returned. */
  dismiss: (id: string) => void;
  /** Dismisses everything currently on screen. */
  dismissAll: () => void;
}
