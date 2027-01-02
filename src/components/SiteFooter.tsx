import { Link, useLocation } from "react-router-dom";
import { useBuyMeCoffee } from "./useBuyMeCoffee.js";
import { useTheme } from "../contexts/ThemeContext.js";
import logoLight from "../assets/images/logo-light.png";
import logoDark from "../assets/images/logo-dark.png";

/**
 * Deep-space site footer. Four-row layout:
 *   1. Brand block — oversized wordmark + serif italic tagline.
 *   2. Four link columns (Product / Resources / Company / Connect).
 *   3. Status divider — "All systems operational" + version + hairline rule.
 *   4. Bottom row — copyright + feedback line.
 *
 * A handful of decorative starfield dots float at the top to echo the hero.
 * Entrance animations match the rest of the site (IntersectionObserver flips
 * `is-visible` on each row; `prefers-reduced-motion: reduce` short-circuits).
 *
 * Spec hrefs that have no matching `App.tsx` route map to existing
 * conventions: `/components → /accordion`, `/docs → /getting-started`,
 * `/changelog → GitHub releases`,
 * `/license → GitHub LICENSE`. The Support button still triggers the
 * existing BuyMeCoffee modal (no `/support` route exists).
 */

const STARS: Array<{ x: string; y: string; size: string; opacity: number }> = [
  { x: "8%", y: "12%", size: "1px", opacity: 0.25 },
  { x: "22%", y: "34%", size: "0.5px", opacity: 0.18 },
  { x: "39%", y: "9%", size: "1.5px", opacity: 0.32 },
  { x: "55%", y: "26%", size: "0.5px", opacity: 0.15 },
  { x: "68%", y: "14%", size: "1px", opacity: 0.28 },
  { x: "82%", y: "30%", size: "0.5px", opacity: 0.2 },
  { x: "92%", y: "11%", size: "1.5px", opacity: 0.35 },
  { x: "47%", y: "42%", size: "0.5px", opacity: 0.16 },
];

/**
 * The footer lines up with the column of the page it closes. FAQ and the blog
 * lay out in a 1280px column inset 20/32px; Home, its sections and 404 in a
 * 1200px one inset 16-32px. One fixed column put the footer's logo 40px off
 * the FAQ and blog content edge at 1440, and the other column would only move
 * the misalignment to Home.
 */
const WIDE_COLUMN = "max-w-[1280px] px-5 sm:px-8";
const HOME_COLUMN = "max-w-[1200px] px-4 sm:px-5 md:px-6 lg:px-8";
const usesWideColumn = (pathname: string) =>
  pathname === "/faq" || pathname === "/blog" || pathname.startsWith("/blog/");

export function SiteFooter() {
  const { open: openBuyCoffee } = useBuyMeCoffee();
  const { theme } = useTheme();
  const { pathname } = useLocation();
  const column = usesWideColumn(pathname) ? WIDE_COLUMN : HOME_COLUMN;

  return (
    // A full-width rule, and no background of its own.
    //
    // The background is the load-bearing part. Every section used to re-declare
    // `bg-bg-base` on top of a root that already had it — identical colour, but
    // a separate paint each time, and adjacent paints of `rgb(5, 6, 8)` do not
    // come out identical on a P3 / high-dynamic-range display. The 64px margin
    // gap between the last section and this element rendered as a visibly
    // darker band. Proved by stripping the section backgrounds in the live page
    // and watching it go. One element paints the page now; nothing beneath it
    // repaints the same colour, and the rule sits on an unbroken surface.
    //
    // Deliberately NOT wrapped in `Reveal`. The footer is the largest flat
    // surface on the site, and Reveal gives whatever it wraps `will-change:
    // opacity` — which promotes it to its own compositing layer, painting the
    // same token a shade off the section above it. It also meant the footer
    // could sit at `opacity: 0` indefinitely when its observer never reported
    // an intersection.
    <footer className="relative border-t border-cl-border mt-12 sm:mt-16 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[55%] pointer-events-none"
      >
        {STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-cl-text"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
            }}
          />
        ))}
      </div>

      <div className={`relative mx-auto ${column} py-6 sm:py-8`}>
        <div className="mb-6">
          <Link
            to="/"
            aria-label="Chumlab home"
            className="inline-flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-4 focus-visible:ring-offset-cl-bg rounded-md"
            data-track-event="nav_click"
            data-track-location="footer"
            data-track-target="logo"
          >
            <img
              src={theme === "dark" ? logoLight : logoDark}
              alt="Chumlab"
              className="h-10 sm:h-11 w-auto object-contain group-hover:opacity-85 transition-opacity duration-300"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 mb-6">
          <FooterColumn title="Product">
            <FooterLink>
              <Link
                to="/accordion"
                className={LINK_CLASS}
                data-track-event="nav_click"
                data-track-location="footer"
                data-track-target="components"
              >
                Components
              </Link>
            </FooterLink>
            <FooterLink>
              <Link
                to="/getting-started"
                className={LINK_CLASS}
                data-track-event="nav_click"
                data-track-location="footer"
                data-track-target="docs"
              >
                Docs
              </Link>
            </FooterLink>
          </FooterColumn>

          <FooterColumn title="Resources">
            <FooterLink>
              <Link
                to="/blog"
                className={LINK_CLASS}
                data-track-event="nav_click"
                data-track-location="footer"
                data-track-target="blog"
              >
                Blog
              </Link>
            </FooterLink>
            <FooterLink>
              <Link
                to="/faq"
                className={LINK_CLASS}
                data-track-event="nav_click"
                data-track-location="footer"
                data-track-target="faq"
              >
                FAQ
              </Link>
            </FooterLink>
          </FooterColumn>

          <FooterColumn title="Company">
            <FooterLink>
              <button
                type="button"
                onClick={openBuyCoffee}
                className={`cursor-pointer text-start ${LINK_CLASS}`}
                data-track-event="nav_click"
                data-track-location="footer"
                data-track-target="support"
              >
                Support
              </button>
            </FooterLink>
            <FooterLink>
              <a
                href="https://github.com/chumlabhq/ui/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
                className={LINK_CLASS}
                data-track-event="external_link_click"
                data-track-location="footer"
                data-track-target="license"
                data-track-url="https://github.com/chumlabhq/ui/blob/main/LICENSE"
              >
                License (MIT)
              </a>
            </FooterLink>
          </FooterColumn>

          {/* Connect. An items-center inline-flex takes its baseline from the
              svg's bottom edge (it has no text baseline), so these rows sat
              2px above the text-only columns. items-baseline lets the label
              set the baseline; the icon alone is centred with self-center. */}
          <FooterColumn title="Connect">
            <FooterLink>
              <a
                href="https://github.com/chumlabhq/ui"
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK_CLASS} inline-flex items-baseline gap-2`}
                data-track-event="external_link_click"
                data-track-location="footer"
                data-track-target="github"
                data-track-url="https://github.com/chumlabhq/ui"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="w-3.5 h-3.5 self-center"
                  aria-hidden
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
                </svg>
                GitHub
              </a>
            </FooterLink>
            <FooterLink>
              <a
                href="mailto:hello@chumlab.com?subject=Question%20about%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                className={`${LINK_CLASS} inline-flex items-baseline gap-2`}
                data-track-event="email_click"
                data-track-location="footer"
                data-track-target="hello"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-3.5 h-3.5 self-center"
                  aria-hidden
                >
                  <path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6Zm-2 0-8 5-8-5h16Zm0 12H4V8l8 5 8-5v10Z" />
                </svg>
                Email
              </a>
            </FooterLink>
          </FooterColumn>
        </div>

        {/* ROW 3 — Bottom row, separated by a hairline rule. */}
        <div className="border-t border-cl-border pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="font-sans text-[12px] text-cl-text-secondary leading-relaxed">
              © {new Date().getFullYear()} Chumlab
              <span aria-hidden className="text-cl-text-disabled mx-1.5">
                ·
              </span>
              MIT License
              <span aria-hidden className="text-cl-text-disabled mx-1.5">
                ·
              </span>
              Built with <span className="inline-block mx-0.5">☕</span> and way
              too many tabs
            </p>
            <p className="font-sans text-[12px] text-cl-text-secondary leading-relaxed inline-flex items-center gap-2">
              <span aria-hidden>💬</span>
              <span>Got feedback? Ping us at</span>
              <a
                href="mailto:hello@chumlab.com?subject=Feedback%20on%20Chumlab&body=Hi%20Chumlab%20team%2C%0A%0A"
                className="text-cl-text hover:text-cl-accent transition-colors underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg rounded"
                data-track-event="email_click"
                data-track-location="footer"
                data-track-target="feedback"
              >
                hello@chumlab.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

const LINK_CLASS =
  "font-sans text-[14px] text-cl-text hover:text-cl-text transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg rounded";

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-cl-text-tertiary mb-4">
        {title}
      </div>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ children }: { children: React.ReactNode }) {
  return <li>{children}</li>;
}

export default SiteFooter;
