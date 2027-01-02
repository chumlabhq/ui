import { useEffect, useRef, type RefObject } from "react";
import { cycleTabWithin } from "../../../utils/focusUtils.js";
import { acquireScrollLock, releaseScrollLock } from "../../../utils/scrollLock.js";

/**
 * The modal behaviour the site's two navigation drawers share — the header's
 * hamburger menu and the docs sidebar's "Menu" drawer below `lg`.
 *
 * Both were a panel over an 80% scrim with none of a dialog's keyboard
 * contract: focus stayed on the trigger behind the scrim, Tab walked into the
 * page underneath, Escape did nothing, and closing left focus on `<body>`.
 * While `open` this:
 *
 * - moves focus into the panel (`initialFocus`, else the panel itself, which
 *   needs `tabIndex={-1}`), so a touch open does not raise the keyboard;
 * - keeps Tab inside it with the library's `cycleTabWithin`, the trap Modal and
 *   Drawer use;
 * - closes on Escape, unless something inside already handled that Escape
 *   (`defaultPrevented` — the docs search clears its query first);
 * - gives way to any overlay opened over it: only the most recently opened
 *   drawer answers Tab and Escape, and none answers a key pressed inside
 *   another modal (or one that modal already handled). The header stays
 *   usable above the docs drawer, so a pointer can stack the header drawer or
 *   the Support modal on top; each drawer trapping Tab on its own left focus
 *   stuck, Escape closed the one underneath, and Tab pulled focus out of
 *   Support into the drawer behind it;
 * - locks the page behind it with the library's ref-counted scroll lock;
 * - on close, hands focus back to `trigger` when it would otherwise be lost
 *   (on `<body>`, or inside the panel that just closed). A close that moved
 *   focus somewhere on purpose keeps it there. When the last input while open
 *   was a pointer (a tap on the close button, the scrim or a link), focus goes
 *   back with `focusVisible: false`: WebKit counts a script focus after a touch
 *   as `:focus-visible`, so every tap-close drew the trigger's ring. A keyboard
 *   close (Escape, Enter on the close button) still shows it.
 */
/** Open drawer panels, oldest first: the last one is the one on top. */
const openPanels: HTMLElement[] = [];

/** Whether `target` sits in a modal other than `panel` (one stacked over it, such as the library's Modal). */
function inAnotherModal(target: EventTarget | null, panel: HTMLElement): boolean {
  if (!(target instanceof Element) || panel.contains(target)) return false;
  return target.closest('[aria-modal="true"]') !== null;
}

export function useDrawerDialog({
  open,
  onClose,
  panelRef,
  triggerRef,
  initialFocus,
}: {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  initialFocus?: () => HTMLElement | null | undefined;
}): void {
  // Read through refs so a new closure each render does not re-run the effect
  // (which would release and re-take the lock and re-focus on every render).
  const onCloseRef = useRef(onClose);
  const initialFocusRef = useRef(initialFocus);
  useEffect(() => {
    onCloseRef.current = onClose;
    initialFocusRef.current = initialFocus;
  });

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const trigger = triggerRef.current;

    acquireScrollLock();
    const target = initialFocusRef.current?.() ?? panel;
    target.focus({ preventScroll: true });

    openPanels.push(panel);

    // How the drawer gets closed decides whether the returned focus shows a
    // ring. Capture phase, so a handler that stops propagation cannot hide it.
    let closedByPointer = false;
    const onPointerDown = () => {
      closedByPointer = true;
    };
    const onAnyKeyDown = () => {
      closedByPointer = false;
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onAnyKeyDown, true);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "Tab") return;
      if (event.defaultPrevented) return;
      if (openPanels[openPanels.length - 1] !== panel) return;
      if (inAnotherModal(event.target, panel)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      } else {
        cycleTabWithin(panel, event);
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onAnyKeyDown, true);
      const index = openPanels.lastIndexOf(panel);
      if (index !== -1) openPanels.splice(index, 1);
      releaseScrollLock();
      const active = document.activeElement;
      if (!active || active === document.body || panel.contains(active)) {
        // `focusVisible` is not in every TypeScript DOM lib yet; browsers
        // without it ignore the key.
        trigger?.focus({
          preventScroll: true,
          focusVisible: !closedByPointer,
        } as FocusOptions);
      }
    };
  }, [open, panelRef, triggerRef]);
}

/**
 * Scrolls `nav` so its `aria-current="page"` link is inside it, centred, when
 * it is not already fully visible. Sets `scrollTop` directly rather than
 * calling `scrollIntoView`, which would also scroll the window.
 */
export function revealCurrentLink(nav: HTMLElement | null): void {
  if (!nav) return;
  const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
  if (!link) return;
  const navBox = nav.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();
  if (linkBox.top >= navBox.top && linkBox.bottom <= navBox.bottom) return;
  const offset = linkBox.top - navBox.top + nav.scrollTop;
  nav.scrollTop = Math.max(0, offset - (nav.clientHeight - linkBox.height) / 2);
}
