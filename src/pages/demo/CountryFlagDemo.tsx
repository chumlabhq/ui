import type { CountryFlagGroupClasses } from "../../components/CountryFlag/index.js";
import { useState } from "react";
import {
  CountryFlag,
  CountryFlagGroup,
  CountryFlagShimmer,
  CountryFlagGroupShimmer,
  } from "../../components/CountryFlag/index.js";
import { Button } from "../../components/Button/index.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { useTheme } from "./ThemeContext.js";

const getClasses = () => ({
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  // On Button: its default is a bare text button, which read as a label here.
  // Hover needs no `enabled:` guard — a disabled Button takes no pointer events.
  btn: "border border-cl-border bg-cl-bg-elevated text-cl-text hover:border-cl-border-input-hover hover:bg-cl-bg-hover",
  flag: "rounded-[3px]",
  flagLg: "rounded",
  // The ring is a cut-out between overlapping flags, so it is the colour of
  // the surface the group sits on — the demo frame (bg-cl-bg-elevated), not the
  // page. 2px, not 1.5px: Chromium snaps outline widths down to whole pixels.
  // The surplus tile is opaque: a translucent fill let the flag it overlaps
  // show through as a bright sliver. The inset shadow tints the opaque surface.
  flagGroup: {
    root: "flex items-center -space-x-1.5",
    item: `rounded-[3px] outline-2 outline-solid outline-cl-bg-elevated`,
    count: `shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated`,
  } satisfies CountryFlagGroupClasses,
  // A surface that is dark in both themes, with the ring cut from that surface.
  flagGroupDark: {
    root: "flex items-center -space-x-1.5",
    item: "rounded-[3px] outline-2 outline-solid outline-gray-900",
    count:
      "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-gray-800 text-gray-200 outline-2 outline-solid outline-gray-900",
  } satisfies CountryFlagGroupClasses,
  fallback: `inline-flex items-center justify-center rounded-[3px] text-[10px] font-bold tracking-wide bg-cl-bg-hover text-cl-text-tertiary`,
});

// Flags the page shows nowhere else, two per replay. A flag already in memory
// paints on its first frame by design — no fade for a cached image — so only a
// flag being loaded for the first time can show the fade-in at all. Every
// packaged flag the page does not otherwise use, and never reused: a short list
// wrapped round after ten replays onto flags already in memory, and "default"
// then looked exactly like "no transition".
const FADE_CODES = (
  "ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq " +
  "bs bt bv bw by bz cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz dj dk dm do dz ec " +
  "ee eg eh er es et fi fj fk fm fo ga gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk " +
  "hm hn hr ht hu id ie il im io iq ir is it je jm jo ke kg kh ki km kn kp kr kw ky kz la lb " +
  "lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx " +
  "my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa " +
  "re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg " +
  "th tj tk tl tm tn to tr tt tv tw tz ua ug um uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw"
).split(" ");
const MAX_REPLAYS = Math.floor(FADE_CODES.length / 2);

const CountryFlagDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const [isLoading, setIsLoading] = useState(true);
  // Re-mounts the two flags below so the fade-in plays again. Without it the
  // section showed three motionless boxes: the transition had already finished
  // and the other two cases are motion turned OFF.
  const [motionRun, setMotionRun] = useState(0);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Country Flag"
        description="A lightweight component for rendering country flags from SVG files. Supports sizes, aspect ratios, tooltips, grouping with overflow, loading shimmer, error fallback, and fully customizable styling."
        code={`import { CountryFlag, CountryFlagGroup } from "@chumlab/ui/country-flag";`}
      />

      <SetupNote />

      <ComponentAnatomy name="CountryFlag" />

      <Section
        title="Basic Usage"
        description="Render a flag by passing a two-letter ISO country code."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {}
          {["us", "gb", "jp", "de", "fr", "in", "br", "ca"].map((code) => (
            <CountryFlag key={code} code={code} size={48} />
          ))}
        </DemoWrapper>
      </Section>

      <Section
        title="Sizes"
        description="Presets: xs, sm, md, lg, xl, 2xl, or any custom pixel number."
        isDarkMode={dark}
      >
        {/* Bottom-aligned, so the captions share one line under flags of
            different heights instead of stepping down with each size. */}
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-end gap-4">
          {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((s) => (
            <div key={s} className="text-center">
              <CountryFlag code="us" size={s} className={c.flag} />
              <p className={`mt-2 ${c.label}`}>{s}</p>
            </div>
          ))}
          <div className="text-center">
            <CountryFlag code="us" size={48} className={c.flag} />
            <p className={`mt-2 ${c.label}`}>48px</p>
          </div>
          <div className="text-center">
            <CountryFlag code="us" size={64} className={c.flag} />
            <p className={`mt-2 ${c.label}`}>64px</p>
          </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Aspect Ratio ───────────────────────────────────────────────── */}
      <Section
        title="Aspect Ratio"
        description="Control height via aspectRatio (height/width). Default is 0.75 (4:3)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex flex-wrap items-end gap-4">
          {[0.5, 0.625, 0.75, 1].map((ratio) => (
            <div key={ratio} className="text-center">
              <CountryFlag
                code="jp"
                size={48}
                aspectRatio={ratio}
                className={c.flag}
              />
              <p className={`mt-2 ${c.label}`}>{ratio}</p>
            </div>
          ))}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Tooltip ────────────────────────────────────────────────────── */}
      <Section
        title="Tooltip"
        description="Add tooltips via string or config object. Keyboard users reach each flag with Tab; on touch, a tap opens it. 64px flags keep each one a 48px-tall target."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <CountryFlag
            code="us"
            size={64}
            tooltip="United States"
            className={c.flag}
          />
          <CountryFlag
            code="gb"
            size={64}
            tooltip="United Kingdom"
            className={c.flag}
          />
          <CountryFlag
            code="jp"
            size={64}
            tooltip={{ content: "Japan", side: "bottom" }}
            className={c.flag}
          />
          <CountryFlag
            code="de"
            size={64}
            tooltip={{ content: "Germany", showArrow: false }}
            className={c.flag}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Fallback ───────────────────────────────────────────────────── */}
      <Section
        title="Error Fallback"
        description="Custom fallback content when the flag image fails to load."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="text-center">
            <CountryFlag
              code="xx"
              size={48}
              className={c.flag}
              fallback={
                <span
                  className={c.fallback}
                  style={{ width: 48, height: 36, borderRadius: 3 }}
                >
                  ??
                </span>
              }
            />
            <p className={`mt-2 ${c.label}`}>invalid code</p>
          </div>
          <div className="text-center">
            <CountryFlag
              code=""
              size={48}
              className={c.flag}
              fallback={
                <span
                  className={c.fallback}
                  style={{ width: 48, height: 36, borderRadius: 3 }}
                >
                  --
                </span>
              }
            />
            <p className={`mt-2 ${c.label}`}>empty code</p>
          </div>
          <div className="text-center">
            <CountryFlag
              code="zz"
              size={48}
              className={c.flag}
              fallback={
                <span
                  className={c.fallback}
                  style={{ width: 48, height: 36, borderRadius: 3 }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4" />
                    <path d="M12 16h.01" />
                  </svg>
                </span>
              }
            />
            <p className={`mt-2 ${c.label}`}>icon fallback</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Loading / Shimmer ──────────────────────────────────────────── */}
      <Section
        title="Loading & Shimmer"
        description="Show a shimmer placeholder while data loads."
        isDarkMode={dark}
      >
        {/* The toggle sits inside the frame so the copy-paste code carries it:
            outside, the snippet declared `setIsLoading` and never called it,
            and pasted code showed shimmers forever. */}
        <DemoWrapper isDarkMode={dark} layout="block">
          {/* The library's Button, not a hand-classed <button>: it carries
              the 44px touch target and drops hover while disabled. */}
          <Button size="sm" className={c.btn} onClick={() => setIsLoading(!isLoading)}>
            {isLoading ? "Show Flags" : "Show Shimmer"}
          </Button>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {isLoading ? (
              <>
                <CountryFlagShimmer size={32} className="rounded-[3px]" />
                <CountryFlagShimmer size={48} className="rounded-[3px]" />
                <CountryFlagShimmer size={48} className="rounded-[3px]" />
              </>
            ) : (
              <>
                <CountryFlag code="us" size={32} className={c.flag} />
                <CountryFlag code="gb" size={48} className={c.flag} />
                <CountryFlag code="jp" size={48} className={c.flag} />
              </>
            )}
          </div>
        </DemoWrapper>
        <div className="mt-4">
          <p className={`mb-2 ${c.label}`}>
            loading prop on CountryFlag
          </p>
          <DemoWrapper isDarkMode={dark} layout="inline">
            <CountryFlag
              code="us"
              loading
              size={48}
              className="rounded-[3px]"
            />
            <CountryFlag
              code="gb"
              loading
              size={48}
              className="rounded-[3px]"
            />
          </DemoWrapper>
        </div>
      </Section>

      {/* ─── Group ──────────────────────────────────────────────────────── */}
      <Section
        title="Flag Group"
        description="Stack flags with automatic overflow counting, similar to AvatarGroup."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Default (all visible)
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <CountryFlagGroup size={48} classes={c.flagGroup}>
                <CountryFlag code="us" className="rounded-[3px]" />
                <CountryFlag code="gb" className="rounded-[3px]" />
                <CountryFlag code="jp" className="rounded-[3px]" />
                <CountryFlag code="de" className="rounded-[3px]" />
              </CountryFlagGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              max=3 with surplus count
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <CountryFlagGroup size={48} maxVisible={3} classes={c.flagGroup}>
                <CountryFlag code="us" className="rounded-[3px]" />
                <CountryFlag code="gb" className="rounded-[3px]" />
                <CountryFlag code="jp" className="rounded-[3px]" />
                <CountryFlag code="de" className="rounded-[3px]" />
                <CountryFlag code="fr" className="rounded-[3px]" />
              </CountryFlagGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              showCountTooltip on surplus (hover +2)
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              {/* 64px: the +2 is the one tile here you tap, so it gets a
                  48px-tall target. */}
              <CountryFlagGroup
                size={64}
                maxVisible={2}
                showCountTooltip
                classes={c.flagGroup}
              >
                <CountryFlag
                  code="us"
                  alt="United States"
                  className="rounded-[3px]"
                />
                <CountryFlag
                  code="gb"
                  alt="United Kingdom"
                  className="rounded-[3px]"
                />
                <CountryFlag code="jp" alt="Japan" className="rounded-[3px]" />
                <CountryFlag
                  code="de"
                  alt="Germany"
                  className="rounded-[3px]"
                />
              </CountryFlagGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              On dark background
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <div className="p-4 rounded-cl-md bg-gray-900">
                <CountryFlagGroup size={48} classes={c.flagGroupDark}>
                  <CountryFlag code="us" className="rounded-[3px]" />
                  <CountryFlag code="gb" className="rounded-[3px]" />
                  <CountryFlag code="jp" className="rounded-[3px]" />
                  <CountryFlag code="de" className="rounded-[3px]" />
                </CountryFlagGroup>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Custom surplus renderer
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <CountryFlagGroup
                size={48}
                maxVisible={2}
                classes={c.flagGroup}
                renderSurplus={(count) => (
                  <span
                    // 14px less the row's 6px overlap: an 8px gap to the flag.
                    className={`ms-3.5 text-xs font-medium text-cl-text-secondary`}
                  >
                    and {count} more
                  </span>
                )}
              >
                <CountryFlag code="us" className="rounded-[3px]" />
                <CountryFlag code="gb" className="rounded-[3px]" />
                <CountryFlag code="jp" className="rounded-[3px]" />
                <CountryFlag code="de" className="rounded-[3px]" />
              </CountryFlagGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Large size group
            </p>
            {/* Written out flat, not spread from c.flagGroup: the copy-paste
                code showed the spread, an overridden `item` and a template
                literal wrapping the same long class string. */}
            <DemoWrapper isDarkMode={dark} layout="block">
              <CountryFlagGroup
                size={56}
                classes={{
                  root: "flex items-center -space-x-1.5",
                  item: "rounded outline-2 outline-solid outline-cl-bg-elevated",
                  count:
                    "shrink-0 flex items-center justify-center rounded text-xs font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
                }}
              >
                <CountryFlag code="us" className="rounded" />
                <CountryFlag code="gb" className="rounded" />
                <CountryFlag code="jp" className="rounded" />
              </CountryFlagGroup>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Group Shimmer ──────────────────────────────────────────────── */}
      <Section
        title="Group Shimmer"
        description="Loading placeholder for flag groups."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* The ring is cut from the frame's surface, as the real groups'
              outline-cl-bg-elevated is; unset, it is the page colour. Set as
              a class, not a `style` cast to CSSProperties: the snippet's
              value import of that type fails under verbatimModuleSyntax. */}
          <CountryFlagGroupShimmer
            count={4}
            size={48}
            showCount
            className="rounded-[3px] [--cl-flag-group-ring:var(--cl-bg-elevated)]"
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Override internal elements with the classes prop. Slots: root, image, fallback."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <CountryFlag
            code="us"
            size={48}
            classes={{
              // border-0: the default hairline stayed under the ring as a dark
              // 1px band between ring and flag.
              root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-cl-lg shadow-lg ring-2 ring-cl-accent border-0",
            }}
          />
          <CountryFlag
            code="gb"
            size={48}
            aspectRatio={1}
            classes={{
              root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full shadow-lg",
            }}
          />
          <CountryFlag
            code="jp"
            size={48}
            classes={{
              root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-none",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Reduce Motion ──────────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description="Two pairs: the fade-in and the shimmer pulse, each with `reduceMotion` off and on. A flag already in memory paints at once, with no fade, so Replay loads two flags this page has not shown yet: watch the first one fade in while the second appears at once."
        isDarkMode={dark}
      >
        {/* The button sits inside the frame so the copy-paste code carries it:
            outside, the snippet never called `setMotionRun` and FADE_CODES was
            dead code. Two pairs, each kept together, so a narrow screen wraps
            pair under pair instead of leaving "no pulse" alone on a row. */}
        <DemoWrapper isDarkMode={dark} layout="block">
          {/* Out of unseen flags, a replay could only show a cached one with
              no fade, so the button says so rather than replaying nothing. */}
          <Button
            size="sm"
            className={c.btn}
            onClick={() => setMotionRun((n) => n + 1)}
            disabled={motionRun >= MAX_REPLAYS}
          >
            {motionRun >= MAX_REPLAYS ? "Reload the page to replay" : "Replay fade-in"}
          </Button>
          <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex gap-4">
            <div className="text-center">
              <CountryFlag
                key={`auto-${motionRun}`}
                code={motionRun === 0 ? "us" : FADE_CODES[motionRun * 2 - 2]}
                size={48}
                className={c.flag}
              />
              <p className={`mt-2 ${c.label}`}>default (auto)</p>
            </div>
            <div className="text-center">
              <CountryFlag
                key={`reduced-${motionRun}`}
                code={motionRun === 0 ? "gb" : FADE_CODES[motionRun * 2 - 1]}
                size={48}
                reduceMotion={true}
                className={c.flag}
              />
              <p className={`mt-2 ${c.label}`}>no transition</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <CountryFlagShimmer size={48} className="rounded-[3px]" />
              <p className={`mt-2 ${c.label}`}>pulse (default)</p>
            </div>
            <div className="text-center">
              <CountryFlagShimmer
                size={48}
                reduceMotion={true}
                className="rounded-[3px]"
              />
              <p className={`mt-2 ${c.label}`}>no pulse</p>
            </div>
          </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Base Path ───────────────────────────────────────────── */}
      <Section
        title="Custom Base Path"
        description="Fetch flags from a CDN or your own directory instead of the packaged SVGs. This one loads from this site's own `/flags` directory; Chumlab's flag CDN is exported as `CHUMLAB_FLAG_CDN`."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <CountryFlag
            code="us"
            size={48}
            // Same-origin: the docs page makes no third-party request.
            basePath="/flags"
            className={c.flag}
            fallback={
              <span
                className={c.fallback}
                style={{ width: 48, height: 36, borderRadius: 3 }}
              >
                US
              </span>
            }
          />
        </DemoWrapper>
        <div className={c.note}>
          Without{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-hover text-cl-text`}
          >
            basePath
          </code>
          , flags ship inside the package and no request leaves the app. With it,
          each flag is fetched from{" "}
          <code
            className={`px-1 py-0.5 rounded text-[11px] font-mono bg-cl-bg-hover text-cl-text`}
          >
            {"{basePath}/{code}.svg"}
          </code>
          . Keep a fallback for when that request fails.
        </div>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      <ComponentDocs name="CountryFlag" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Flags are purely presentational from `code` (and optional image props). There is no internal country selection state—pair with a dropdown or form field when users pick a country."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Missing or invalid ISO codes should map to your `fallback` UI.",
          "Tooltip and group layouts can overlap on small viewports—test responsive breakpoints.",
          "A `basePath` must resolve to the same flag files in every environment, or production shows the fallback.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `alt` text or `aria-label` when the flag conveys meaning.",
          "Use consistent sizes within a row for visual rhythm.",
          "Handle `onError` for broken flag assets in production monitoring.",
        ]}
        donts={[
          "Do not use flags alone to select phone country without an explicit control.",
          "Do not ship enormous raster assets for tiny sizes.",
          "Do not rely on color alone for state—pair with labels where needed.",
        ]}
      />

      <CopyPasteBlock name="CountryFlag" />
    </div>
  );
};

export default CountryFlagDemo;
