import { useState } from "react";

/**
 * A demo example at a phone's viewport: an iframe, 360 px wide, loading
 * `/preview/<Component>/<example>`.
 *
 * An iframe, not a narrow div. Popovers place themselves against the viewport,
 * so a 360 px div on a desktop page still opens its menu into the desktop's
 * width; only a document 360 px wide shows where it lands on a phone. On a
 * page already narrower than the frame, the frame takes the page's width,
 * which is then the phone's: 351 px on a Pixel 5, whose page is 393. So the
 * caption and the title say "phone width" and no number, which would be
 * untrue on one of the two.
 *
 * The section around it shows no code: it is the same component the page's
 * other sections show, at a narrower viewport.
 */
export function PhoneFrame({ route, lookFor, height = 640 }: { route: string; lookFor: string; height?: number }) {
  const [, , component = "", example = ""] = route.split("/");
  // The iframe is lazy, so until it scrolls near and loads, the frame is an
  // empty box; say what belongs there until it does.
  const [loaded, setLoaded] = useState(false);
  return (
    <figure data-phone-frame={route} className="space-y-2">
      {/* The border is on the wrapper: on the iframe, it would come out of the
          360 px the document inside gets. */}
      <div className="relative w-fit max-w-full overflow-hidden rounded-cl-md border border-cl-border">
        {!loaded && (
          <p
            aria-hidden
            data-phone-frame-placeholder=""
            className="absolute inset-0 flex items-center justify-center text-sm text-cl-text-secondary pointer-events-none"
          >
            <bdi>Loading phone preview…</bdi>
          </p>
        )}
        <iframe
          src={route}
          title={`${component}, ${example.replace(/-/g, " ")}, at phone width`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          style={{ width: 360, height }}
          className={`block max-w-full ${loaded ? "bg-cl-bg" : "bg-transparent"}`}
        />
      </div>
      <figcaption className="text-sm text-cl-text-secondary max-w-[360px]">
        <bdi>
          <span className="font-medium text-cl-text">At phone width.</span> {lookFor}
        </bdi>
      </figcaption>
    </figure>
  );
}
