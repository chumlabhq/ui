import {
  CircularLoader,
  LinearLoader,
  DotLoader,
  PulseLoader,
  } from "../../components/Loader/index.js";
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
import { Button } from "../../components/Button/index.js";
import { useTheme } from "./ThemeContext.js";

const getClasses = () => ({
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  text: `text-sm text-cl-text-secondary`,
  textMuted: `text-xs text-cl-text-secondary`,
  /* A row of labelled loaders: two columns on a phone, so a wrapped row is
     never one item alone, and one line from sm up. */
  row: `grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10`,
  /* A three-item row stays one line on a phone too, so the third item never
     wraps alone under the first. */
  rowThree: `grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:items-start sm:gap-10`,
  col: `flex flex-col items-center gap-3`,
  /* Matches the inline DemoWrapper's own gap, so a pair that fits one line
     looks like four loose items. */
  pair: `flex items-center gap-4`,
  colLabel: `text-center text-xs font-medium text-cl-text-tertiary`,
  /* The busy-button row: an 8px gap (and 12px button padding) below sm,
     so all three fit one line from a 375px phone up. The dots-only
     button sits second, so on a narrower screen the labelled
     "Processing" wraps, never the small dots button alone. */
  busyRow: `flex flex-wrap items-center gap-2 sm:gap-4`,
  /* Busy buttons are disabled, so no hover or pointer cursor. One fixed
     height, so a dots-only button lines up with the labelled ones. */
  btnBusy: `inline-flex h-9 min-w-14 items-center justify-center gap-2 px-3 sm:px-4 text-sm font-medium rounded-cl-md bg-cl-text text-cl-bg cursor-not-allowed`,
  /* Full-strength text on the track surface: Button's disabled opacity-50
     already dims it, and secondary text on the 4% hover tint under that read
     as "unavailable", not "busy" (2.6:1 in light). */
  btnBusyMuted: `inline-flex h-9 min-w-14 items-center justify-center gap-2 px-3 sm:px-4 text-sm font-medium rounded-cl-md bg-cl-bg-track text-cl-text cursor-not-allowed`,
 sectionCard: `rounded-cl-lg p-8 flex flex-col items-center justify-center gap-3 border border-cl-border bg-cl-bg-elevated`,
  inlineAlert: `flex items-center gap-2 rounded-cl-md px-3 py-2 text-sm bg-cl-accent-surface border border-cl-accent text-cl-text`,
});

const LoaderDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();

  return (
    <div className="space-y-10">
      <DocsHero
        title="Loader"
        description='Lightweight, animated loading indicators. Four variants — CircularLoader, LinearLoader, DotLoader, and PulseLoader — each configurable for size, animation duration, and color. All use role="status" and aria-label out of the box.'
        code={`import { CircularLoader, LinearLoader, DotLoader, PulseLoader } from "@chumlab/ui/loader";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Loader" />

      <Section
        title="Basic Usage"
        description="All four loader variants work out-of-the-box with built-in styles and proper aria attributes. LinearLoader fills its container, so give it a width."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* Two pairs, so a row too narrow for all four (320px) wraps a
              pair, never the pulse alone under the other three. */}
          <div className={c.pair}>
            <CircularLoader aria-label="Loading, circular" />
            <div className="w-32 sm:w-40">
              <LinearLoader aria-label="Loading, linear" />
            </div>
          </div>
          <div className={c.pair}>
            <DotLoader aria-label="Loading, dots" />
            <PulseLoader aria-label="Loading, pulse" />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="All Variants"
        description="Four loader variants for different use cases."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            <div className={c.col}>
              <div className="flex h-10 items-center">
                <CircularLoader size={32} aria-label="Loading, circular variant" />
              </div>
              <span className={c.label}>Circular</span>
            </div>
            <div className={c.col}>
              <div className="flex h-10 w-32 items-center sm:w-40">
                <LinearLoader trackColor="var(--cl-bg-track)" aria-label="Loading, linear variant" />
              </div>
              <span className={c.label}>Linear</span>
            </div>
            <div className={c.col}>
              <div className="flex h-10 items-center">
                <DotLoader aria-label="Loading, dot variant" />
              </div>
              <span className={c.label}>Dot</span>
            </div>
            <div className={c.col}>
              <div className="flex h-10 items-center">
                <PulseLoader aria-label="Loading, pulse variant" />
              </div>
              <span className={c.label}>Pulse</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Circular — Sizes"
        description="Use the size prop to control dimensions in pixels."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            {[16, 24, 40, 64].map((s) => (
              <div key={s} className={c.col}>
                <div className="flex h-16 items-center">
                  <CircularLoader size={s} aria-label={`Loading, ${s}px circular`} />
                </div>
                <span className={c.label}>{s}px</span>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Circular — Colors"
        description="The spinner uses currentColor, so you can set the color via a CSS class or inline style."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            {[
              { cls: "text-cl-accent", name: "Accent" },
              { cls: "text-cl-success", name: "Success" },
              { cls: "text-cl-error", name: "Error" },
              { cls: "text-cl-warning", name: "Warning" },
            ].map(({ cls, name }) => (
              <div key={name} className={c.col}>
                <CircularLoader size={32} className={cls} aria-label={`Loading, ${name.toLowerCase()} circular`} />
                <span className={c.label}>{name}</span>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Circular — Animation Duration"
        description="Control the animation duration in milliseconds. Lower values spin faster."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.rowThree}>
            {[
              { animationDuration: 2000, label: "Slow (2s)" },
              { animationDuration: 750, label: "Normal (0.75s)" },
              { animationDuration: 350, label: "Fast (0.35s)" },
            ].map(({ animationDuration, label }) => (
              <div key={label} className={c.col}>
                <CircularLoader
                  size={32}
                  animationDuration={animationDuration}
                  aria-label={`Loading, ${label.toLowerCase()}`}
                />
                <span className={c.colLabel}>{label}</span>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Circular — Track Color"
        description="The trackColor prop sets the background circle color, painted as given, so pass one strong enough to read: the surface tokens (--cl-accent-surface, --cl-error-bg) are 10–20% alpha and all but vanish as a track. By default the track is currentColor at 20% opacity."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            <div className={c.col}>
              <CircularLoader size={32} className="text-cl-text" aria-label="Loading, default track" />
              <span className={c.label}>Default track</span>
            </div>
            <div className={c.col}>
              <CircularLoader
                size={32}
                className="text-cl-text"
                trackColor="color-mix(in srgb, var(--cl-accent) 45%, transparent)"
                aria-label="Loading, accent track"
              />
              <span className={c.label}>Accent track</span>
            </div>
            <div className={c.col}>
              <CircularLoader
                size={32}
                className="text-cl-accent"
                trackColor="color-mix(in srgb, var(--cl-text) 30%, transparent)"
                aria-label="Loading, neutral track"
              />
              <span className={c.label}>Neutral track</span>
            </div>
            <div className={c.col}>
              <CircularLoader
                size={32}
                className="text-cl-error"
                trackColor="color-mix(in srgb, var(--cl-error) 40%, transparent)"
                aria-label="Loading, error track"
              />
              <span className={c.label}>Error track</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Circular — Thickness"
        description="The thickness prop controls the stroke width of both the track and the spinner arc."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            {[
              { thickness: 1, label: "Thin (1)" },
              { thickness: 2, label: "Normal (2)" },
              { thickness: 4, label: "Thick (4)" },
              { thickness: 6, label: "Extra thick (6)" },
            ].map(({ thickness, label }) => (
              <div key={label} className={c.col}>
                <CircularLoader
                  size={40}
                  thickness={thickness}
                  aria-label={`Loading, ${label.toLowerCase()}`}
                />
                <span className={c.label}>{label}</span>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Linear — Basic"
        description="An indeterminate horizontal progress bar. Great for page-level or section-level loading states."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="w-full max-w-xs sm:max-w-md">
            <LinearLoader trackColor="var(--cl-bg-track)" aria-label="Loading, basic linear" />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Linear — Heights"
        description="The height prop controls bar thickness in pixels."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-6 w-full max-w-xs sm:max-w-md">
            {[2, 4, 8].map((h) => (
              <div key={h} className="flex flex-col gap-2">
                <span className={c.label}>{h}px</span>
                <LinearLoader
                  trackColor="var(--cl-bg-track)"
                  height={h}
                  aria-label={`Loading, ${h}px bar`}
                />
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Linear — Colors"
        description="Uses currentColor for the bar and a separate trackColor for the background."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-md">
            <LinearLoader
              className="text-cl-accent"
              trackColor="var(--cl-accent-bg)"
              aria-label="Loading, accent linear"
            />
            <LinearLoader
              className="text-cl-success"
              trackColor="var(--cl-success-bg)"
              aria-label="Loading, success linear"
            />
            <LinearLoader
              className="text-cl-error"
              trackColor="var(--cl-error-bg)"
              aria-label="Loading, error linear"
            />
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Linear — Animation Duration"
        description="Animation duration in milliseconds via the animationDuration prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-md">
            {[
              { animationDuration: 3000, label: "Slow (3s)" },
              { animationDuration: 1500, label: "Normal (1.5s)" },
              { animationDuration: 700, label: "Fast (0.7s)" },
            ].map(({ animationDuration, label }) => (
              <div key={label} className="flex flex-col gap-2">
                <span className={c.label}>{label}</span>
                <LinearLoader
                  trackColor="var(--cl-bg-track)"
                  animationDuration={animationDuration}
                  aria-label={`Loading, ${label.toLowerCase()}`}
                />
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Dot — Basic"
        description="Three bouncing dots. A common pattern in messaging and chat interfaces."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <DotLoader aria-label="Loading, basic dots" />
        </DemoWrapper>
      </Section>

      <Section
        title="Dot — Sizes & Count"
        description="Control the dot diameter, gap, and number of dots."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            <div className={c.col}>
              <div className="flex h-4 items-center">
                <DotLoader size={6} gap={3} aria-label="Loading, small dots" />
              </div>
              <span className={c.label}>Small</span>
            </div>
            <div className={c.col}>
              <div className="flex h-4 items-center">
                <DotLoader aria-label="Loading, default dots" />
              </div>
              <span className={c.label}>Default</span>
            </div>
            <div className={c.col}>
              <div className="flex h-4 items-center">
                <DotLoader size={14} gap={6} aria-label="Loading, large dots" />
              </div>
              <span className={c.label}>Large</span>
            </div>
            <div className={c.col}>
              <div className="flex h-4 items-center">
                <DotLoader count={5} aria-label="Loading, five dots" />
              </div>
              <span className={c.label}>5 dots</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Dot — Colors"
        description="Uses currentColor, so apply any color class or inline style."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            {[
              { cls: "text-cl-accent", name: "Accent" },
              { cls: "text-cl-success", name: "Success" },
              { cls: "text-cl-error", name: "Error" },
              { cls: "text-cl-warning", name: "Warning" },
            ].map(({ cls, name }) => (
              <div key={name} className={c.col}>
                <DotLoader size={10} className={cls} aria-label={`Loading, ${name.toLowerCase()} dots`} />
                <span className={c.label}>{name}</span>
              </div>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Pulse — Basic"
        description="A pulsing dot with expanding ripple rings. Great for center-screen loading states."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <PulseLoader aria-label="Loading, basic pulse" />
        </DemoWrapper>
      </Section>

      <Section
        title="Pulse — Sizes & Rings"
        description="Control the circle diameter and the number of ripple rings."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className={c.row}>
            {[24, 40, 64].map((s) => (
              <div key={s} className={c.col}>
                <div className="flex h-16 items-center">
                  <PulseLoader size={s} aria-label={`Loading, ${s}px pulse`} />
                </div>
                <span className={c.label}>{s}px</span>
              </div>
            ))}
            <div className={c.col}>
              <div className="flex h-16 items-center">
                <PulseLoader rings={3} aria-label="Loading, 3 rings" />
              </div>
              <span className={c.label}>40px, 3 rings</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="With Label"
        description='Pair loaders with text for a common loading pattern. The text is the status, so the loader beside it is aria-hidden and the row carries role="status".'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col items-start gap-6">
            <div role="status" className="flex items-center gap-3">
              <div className="flex w-8 shrink-0 justify-center">
                <CircularLoader size={20} aria-hidden />
              </div>
              <span className={c.text}>Loading...</span>
            </div>
            <div role="status" className="flex items-center gap-3">
              <div className="flex w-8 shrink-0 justify-center">
                <DotLoader size={6} aria-hidden />
              </div>
              <span className={c.text}>Typing</span>
            </div>
            <div role="status" className="flex items-center gap-3">
              <div className="flex w-8 shrink-0 justify-center">
                <PulseLoader size={32} aria-hidden />
              </div>
              <span className={c.text}>Please wait...</span>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="In Context"
        description="Real-world usage patterns showing loaders in buttons, cards, and inline alerts."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="flex flex-col gap-6">
            <div className={c.busyRow}>
              {/* Loading buttons, as Button's own `loading` makes them: disabled
                  and aria-busy, so they do not look or act live mid-action.
                  The label says what is happening, so the spinner is
                  aria-hidden and takes the button's text colour. */}
              <Button type="button" className={c.btnBusyMuted} disabled aria-busy>
                <CircularLoader size={16} className="text-current" aria-hidden />
                Saving...
              </Button>
              <Button type="button" className={c.btnBusy} disabled aria-busy aria-label="Loading results">
                <DotLoader size={5} gap={3} className="text-current" aria-hidden />
              </Button>
              <Button type="button" className={c.btnBusy} disabled aria-busy>
                <CircularLoader size={16} className="text-current" aria-hidden />
                Processing
              </Button>
            </div>

            <div role="status" className={c.sectionCard}>
              <CircularLoader size={36} thickness={3} aria-hidden />
              <p className={c.textMuted}>Loading content...</p>
            </div>

            <div
              className={`rounded-cl-lg border overflow-hidden border-cl-border`}
            >
              <LinearLoader
                height={3}
                trackColor="var(--cl-accent-bg)"
                borderRadius={0}
                aria-label="Loading card"
              />
              <div className={`p-6 bg-cl-bg-elevated`}>
                <div
                  className={`h-4 w-32 sm:w-48 rounded bg-cl-bg-skeleton`}
                />
                <div
                  className={`mt-2 h-3 w-48 sm:w-64 rounded bg-cl-bg-hover`}
                />
              </div>
            </div>

            <div role="status" className={c.inlineAlert}>
              <CircularLoader size={14} thickness={2} aria-hidden />
              Syncing your data...
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <ComponentDocs name="Loader" />

      <DocControlledPattern
        isDarkMode={dark}
        summary="Loaders are presentational. Control visibility with parent loading state; there is no internal async state. Use CircularLoader for inline/button contexts, LinearLoader for page/section bars, DotLoader for chat/typing indicators, and PulseLoader for center-screen loading states."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Long requests should pair with cancel/retry at the data layer.",
          "Multiple inline loaders need distinct accessible names if labeled.",
          "Reduced motion preferences should shorten or disable endless animations.",
          "Linear loaders at the top of a container should use borderRadius={0}.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Mark decorative loaders with `aria-hidden` when adjacent text explains status.",
          "Provide loading text for page-level busy regions when appropriate.",
          "Keep contrast sufficient on all backgrounds (use dark-mode-aware colors).",
          "Use the right variant for the context — dots for typing, linear for pages.",
        ]}
        donts={[
          "Do not use infinite spinners without timeout or error handling.",
          "Do not rely on color-only loading indicators.",
          "Do not nest focusable controls inside purely decorative loaders.",
          "Do not use Pulse loaders in tight inline spaces — they need room.",
        ]}
      />

      <CopyPasteBlock name="Loader" />
    </div>
  );
};

export default LoaderDemo;
