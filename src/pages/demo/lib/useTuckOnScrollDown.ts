import { useEffect, useState } from "react";

/** Scroll distance in one direction before the pill tucks away or comes back. */
const TUCK_THRESHOLD = 24;

/**
 * True while the reader is scrolling down the page, false once they scroll
 * back up (or are near the top). The docs' floating Menu pill tucks below the
 * viewport while true, so it does not sit on the text being read; scrolling
 * up, where a reader goes looking for navigation, brings it back. Tucked, it
 * is still in the tab order, and keyboard focus shows it (`focus-visible`).
 */
export function useTuckOnScrollDown(): boolean {
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    // `turn` is where the current run of scrolling in one direction began.
    let turn = window.scrollY;
    let last = window.scrollY;
    let down = false;
    const onScroll = () => {
      const y = window.scrollY;
      const nowDown = y > last;
      if (y !== last && nowDown !== down) {
        down = nowDown;
        turn = last;
      }
      last = y;
      if (y < 80) setTucked(false);
      else if (down && y - turn > TUCK_THRESHOLD) setTucked(true);
      else if (!down && turn - y > TUCK_THRESHOLD) setTucked(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return tucked;
}

