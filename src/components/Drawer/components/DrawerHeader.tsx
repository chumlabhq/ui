import { forwardRef, useEffect, useMemo, useRef } from "react";
import type { DrawerHeaderProps } from "../utils/types.js";
import { useDrawerContext } from "../utils/context.js";
import { cn } from "../../../utils/scopedCn.js";
import { mergeRefs } from "../../../utils/mergeRefs.js";
import { useIsomorphicLayoutEffect } from "../../../utils/useIsomorphicLayoutEffect.js";

/** What counts as the header's title when the dialog is named. */
const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6, [role='heading']";

const DrawerHeader = forwardRef<HTMLDivElement, DrawerHeaderProps>(
  ({ children, className, id: idProp, style, ...rest }, ref) => {
    const context = useDrawerContext();
    const id = idProp ?? context?.titleId;
    const localRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMemo(() => mergeRefs(localRef, ref), [ref]);

    // Only when the header takes the drawer's own title id: a header given its
    // own `id` names something else, and the panel must not point at it.
    const owns = !idProp && !!context;
    const register = context?.registerTitle;
    useEffect(() => {
      if (!owns || !register) return;
      register(true);
      return () => register(false);
    }, [owns, register]);

    /**
     * Name the dialog by the heading, not the header.
     *
     * No dependency list on purpose: the heading is consumer markup and can
     * appear, change or go on any render. The setter is a state setter, so an
     * unchanged id costs nothing. A heading without an id gets one derived from
     * the title id; one that has its own keeps it.
     */
    const registerTarget = context?.registerTitleTarget;
    const titleId = context?.titleId;
    useIsomorphicLayoutEffect(() => {
      if (!owns || !registerTarget) return;
      const heading = localRef.current?.querySelector<HTMLElement>(HEADING_SELECTOR);
      if (!heading) {
        registerTarget(undefined);
        return;
      }
      if (!heading.id) heading.id = `${titleId}-heading`;
      registerTarget(heading.id);
    });
    useEffect(() => {
      if (!owns || !registerTarget) return;
      return () => registerTarget(undefined);
    }, [owns, registerTarget]);

    return (
      <div
        ref={mergedRef}
        id={id}
        className={cn(className) || undefined}
        style={context?.swipeGrip ? { touchAction: "none", ...style } : style}
        data-drawer-header
        {...rest}
      >
        {children}
      </div>
    );
  },
);

DrawerHeader.displayName = "DrawerHeader";

export default DrawerHeader;
