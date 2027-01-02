import { useEffect } from "react";

/**
 * Takes index.html's `<link rel="canonical" href="https://chumlab.com/">` out
 * while a `noindex` page is shown, and puts it back, where it was, when the
 * page goes. Left in place, a noindex page declared the homepage as its
 * canonical: two contradictory signals. Used by the 404 page and the
 * `/preview/*` routes.
 */
export function useNoCanonical(): void {
  useEffect(() => {
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) return;
    const parent = link.parentNode;
    const next = link.nextSibling;
    link.remove();
    return () => {
      if (parent && !document.head.querySelector('link[rel="canonical"]')) {
        parent.insertBefore(link, next && next.parentNode === parent ? next : null);
      }
    };
  }, []);
}
