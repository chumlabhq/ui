import {
  useState } from "react";
import { Button,
  ButtonGroup } from "../../components/Button/index.js";
import { Input } from "../../components/Input/index.js";
import { useTheme } from "./ThemeContext.js";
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

// Every glyph fills its box (100%, not 16): the icon box is `size`'s to set —
// 12, 16 or 20px — and a hard-coded 16 stood 16px at all three, overflowing the
// sm box so its '+' sat 2px under the label.
const SearchIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
// Directional glyphs mirror in RTL, where "forward" points left.
const ArrowRightIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`rtl:-scale-x-100 ${className}`}
  >
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);
const ArrowLeftIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`rtl:-scale-x-100 ${className}`}
  >
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);
const ArrowUpIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);
const ArrowDownIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </svg>
);
// Non-directional on purpose: `animateIcon="both"` applies one slide direction
// to the leading and trailing icon alike, so a directional glyph would animate
// against itself on one side.
const SparkleIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
  </svg>
);
const PlusIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);
const DownloadIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);
const TrashIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);
const CheckIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const SpinnerIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className={className}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
const ExternalLinkIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" x2="21" y1="14" y2="3" />
  </svg>
);

// No `text-sm` and no padding: those are `size`'s to set, and a className
// carrying them wins — correctly, and invisibly. With `text-sm` in here the
// Sizes section rendered three different paddings at one type size.
const base =
  "cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

// Non-accent recipes ring in the accent with an offset, as primary does. Their
// old `ring-border-active` was rgba(237,239,244,.2) — 1.9:1 on the card — and
// secondary's resting `ring-inset` drew it inside the button as a faint border.
// The resting hairline is an `inset-ring` (its own shadow layer) so the focus
// ring stays outside, and outline uses it instead of `border` so it is as tall
// as its neighbours rather than 2px over.
const focusRing = "focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg";

const getClasses = () => ({
  primary: `${base} rounded-cl-lg shadow-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 active:bg-cl-accent/80 shadow-accent/25 hover:shadow-lg hover:shadow-accent/30 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg`,
  secondary: `${base} rounded-cl-lg bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] active:bg-cl-bg-hover inset-ring inset-ring-border-soft shadow-sm shadow-black/[0.04] hover:shadow ${focusRing}`,
  outline: `${base} rounded-cl-lg inset-ring inset-ring-cl-border-strong text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] hover:inset-ring-cl-border-input ${focusRing}`,
  ghost: `${base} px-4 py-2.5 rounded-cl-lg text-cl-text-secondary hover:bg-cl-bg-hover active:bg-cl-text/4 ${focusRing}`,
  danger: `${base} px-4 py-2.5 rounded-cl-lg shadow-md bg-cl-error text-cl-bg hover:bg-cl-error/90 active:bg-cl-error/80 shadow-danger/20 hover:shadow-lg hover:shadow-danger/25 focus-visible:ring-cl-error focus-visible:ring-offset-cl-bg`,
  success: `${base} px-4 py-2.5 rounded-cl-lg shadow-md bg-cl-success text-cl-bg hover:bg-cl-success/90 active:bg-cl-success/80 shadow-success/20 hover:shadow-lg hover:shadow-success/25 focus-visible:ring-cl-success focus-visible:ring-offset-cl-bg`,
  link: `cursor-pointer text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 underline-offset-4 text-cl-accent hover:text-cl-accent hover:underline focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg`,
  text: `cursor-pointer text-sm font-medium transition-colors rounded-cl-sm text-cl-text-tertiary hover:text-cl-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${focusRing}`,
  // Square: px-3 py-2.5 is 40x40 where p-2.5 was 36x40. It is not grown for
  // touch: every Button's tap area already reaches 44x44 on a coarse pointer
  // (BUTTON_TOUCH_TARGET), so it keeps its neighbours' height.
  iconOnly: `${base} px-3 py-2.5 rounded-cl-lg text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] inset-ring inset-ring-border-soft ${focusRing}`,
 card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
 kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
 note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
});

const ButtonDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const [loading, setLoading] = useState(false);
  const [alignment, setAlignment] = useState("left");
  // The caption below claims span buttons support Enter/Space. Without an
  // onClick there was nothing to observe, so the claim went unverified.
  const [spanActivations, setSpanActivations] = useState(0);
  const [polymorphicClick, setPolymorphicClick] = useState("not fired yet");
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  // type="button" must not submit. A counter that moves while onSubmit does
  // not is what makes that visible.
  const [plainClicks, setPlainClicks] = useState(0);

  const simulateLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="space-y-10">
      <DocsHero
        title="Button"
        description="A flexible, accessible button component supporting icons, loading states, animations, tooltips, polymorphic rendering (button, link, span), and extensive customization via the classes system."
        code={`import { Button, ButtonGroup } from "@chumlab/ui/button";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Button" />

      {/* ─── Basic Usage ─────────────────────────────────────────────────── */}
      <Section
        title="Basic Usage"
        description="The component provides structure (padding, focus ring, disabled state). Pass a className for visual styling."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* Basic usage — className provides the visual theme */}
          <Button className={c.primary}>Primary</Button>
          <Button className={c.secondary}>Secondary</Button>
          <Button className={c.outline}>Outline</Button>
          <Button className={c.ghost}>Ghost</Button>
        </DemoWrapper>
      </Section>

      {/* ─── Basic Variants ─────────────────────────────────────────────── */}
      <Section
        title="Basic Variants"
        description="Different button styles for various use cases."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary}>Primary</Button>
          <Button className={c.secondary}>Secondary</Button>
          <Button className={c.outline}>Outline</Button>
          <Button className={c.ghost}>Ghost</Button>
          <Button className={c.danger}>Danger</Button>
          <Button className={c.success}>Success</Button>
        </DemoWrapper>
      </Section>

      {/* ─── With Icons ─────────────────────────────────────────────────── */}
      <Section
        title="With Icons"
        description="Add leading and trailing icons using startIcon and endIcon props."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} startIcon={<PlusIcon />}>
            Add Item
          </Button>
          <Button className={c.secondary} endIcon={<ArrowRightIcon />}>
            Continue
          </Button>
          <Button
            className={c.outline}
            startIcon={<SearchIcon />}
            endIcon={<ArrowRightIcon />}
          >
            Search
          </Button>
          <Button className={c.success} startIcon={<DownloadIcon />}>
            Download
          </Button>
          <Button className={c.danger} startIcon={<TrashIcon />}>
            Delete
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Icon Only ──────────────────────────────────────────────────── */}
      <Section
        title="Icon Only Buttons"
        description="Always provide aria-label for accessibility. Each paints 40×40px; on a touch screen its tap area reaches 44×44px."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.iconOnly}
            startIcon={<SearchIcon />}
            aria-label="Search"
          />
          <Button
            className={c.iconOnly}
            startIcon={<PlusIcon />}
            aria-label="Add"
          />
          <Button
            className={c.iconOnly}
            startIcon={<DownloadIcon />}
            aria-label="Download"
          />
          <Button
            className={c.iconOnly}
            startIcon={<TrashIcon />}
            aria-label="Delete"
          />
          <Button
            className={`${c.iconOnly} bg-cl-accent hover:bg-cl-accent/90 text-cl-on-accent`}
            startIcon={<CheckIcon />}
            aria-label="Confirm"
          />
        </DemoWrapper>
      </Section>

      {/* ─── Polymorphic Rendering ──────────────────────────────────────── */}
      <Section
        title="Polymorphic Rendering (as prop)"
        description="Render as button (default), anchor link, or span."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              as=&quot;button&quot; (default)
            </p>
            {/* The readout sits inside the wrapper, so the snippet carries it:
                outside, the copied code declared the state and never read it
                (noUnusedLocals) and clicking showed nothing. Readouts are one
                template literal: text and `{expr}` on separate lines lose
                their space in JSX, and the snippet printer breaks them so. */}
            <DemoWrapper isDarkMode={dark} layout="block">
              <Button
                className={c.primary}
                onClick={(e) => setPolymorphicClick(JSON.stringify(e.currentTarget.tagName))}
              >
                Button Element
              </Button>
              <div className="mt-2 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
                {`onClick: ${polymorphicClick}`}
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              as=&quot;a&quot; (anchor link)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button
                as="a"
                href="https://chumlab.com"
                target="_blank"
                rel="noreferrer"
                className={c.link}
              >
                Simple Link
              </Button>
              <Button
                as="a"
                href="https://chumlab.com"
                target="_blank"
                rel="noreferrer"
                className={c.link}
                endIcon={<ExternalLinkIcon />}
                iconAnimation="slideEnd"
              >
                External Link
              </Button>
              <Button
                as="a"
                href="https://chumlab.com"
                target="_blank"
                rel="noreferrer"
                className={c.primary}
              >
                Styled Link
              </Button>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              as=&quot;span&quot; (keyboard accessible)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button
                as="span"
                className={c.text}
                onClick={() => setSpanActivations((n) => n + 1)}
              >
                Text Button
              </Button>
              <Button
                as="span"
                className={c.text}
                endIcon={<ArrowRightIcon />}
                iconAnimation="slideEnd"
                onClick={() => setSpanActivations((n) => n + 1)}
              >
                Learn More
              </Button>
              <span className={c.label} data-span-activations={spanActivations}>
                {`Activated ${spanActivations}x`}
              </span>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Icon Animations (Hover) ────────────────────────────────────── */}
      <Section
        title="Icon Animations (On Hover)"
        description='Animate icons on hover using iconAnimation prop. slideStart and slideEnd are logical: in RTL the arrows mirror and move the other way.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.primary}
            endIcon={<ArrowRightIcon />}
            iconAnimation="slideEnd"
          >
            Slide End
          </Button>
          <Button
            className={c.secondary}
            startIcon={<ArrowLeftIcon />}
            iconAnimation="slideStart"
            animateIcon="leading"
          >
            Slide Start
          </Button>
          <Button
            className={c.outline}
            endIcon={<ArrowUpIcon />}
            iconAnimation="slideUp"
          >
            Slide Up
          </Button>
          <Button
            className={c.ghost}
            endIcon={<ArrowDownIcon />}
            iconAnimation="slideDown"
          >
            Slide Down
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── More Animations ────────────────────────────────────────────── */}
      <Section
        title="More Animation Effects"
        description="Bounce, pulse, and spin effects."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.primary}
            endIcon={<ArrowRightIcon />}
            iconAnimation="bounce"
          >
            Bounce
          </Button>
          <Button
            className={c.secondary}
            startIcon={<SearchIcon />}
            iconAnimation="pulse"
            animateIcon="leading"
          >
            Pulse
          </Button>
          <Button
            className={c.outline}
            startIcon={<SpinnerIcon />}
            iconAnimation="spin"
            animateIcon="leading"
          >
            Spin
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Animate Both ───────────────────────────────────────────────── */}
      <Section
        title="Animate Both Icons"
        description='Use animateIcon="both" to animate leading and trailing icons together.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.primary}
            startIcon={<SparkleIcon />}
            endIcon={<SparkleIcon />}
            iconAnimation="slideEnd"
            animateIcon="both"
          >
            Both Slide
          </Button>
          <Button
            className={c.secondary}
            startIcon={<PlusIcon />}
            endIcon={<PlusIcon />}
            iconAnimation="pulse"
            animateIcon="both"
          >
            Both Pulse
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Continuous Animation ───────────────────────────────────────── */}
      <Section
        title="Continuous Animation"
        description="Set animateOnHover={false} for always-running animations."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.primary}
            endIcon={<ArrowRightIcon />}
            iconAnimation="slideEnd"
            animateOnHover={false}
          >
            Always Sliding
          </Button>
          <Button
            className={c.secondary}
            startIcon={<SpinnerIcon />}
            iconAnimation="spin"
            animateIcon="leading"
            animateOnHover={false}
          >
            Always Spinning
          </Button>
          <Button
            className={c.outline}
            startIcon={<SearchIcon />}
            iconAnimation="pulse"
            animateIcon="leading"
            animateOnHover={false}
          >
            Always Pulsing
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Reduce Motion ──────────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description='Set reduceMotion={true} to disable all icon animations. "auto" respects prefers-reduced-motion.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <div className="text-center">
            <Button
              className={c.primary}
              endIcon={<ArrowRightIcon />}
              iconAnimation="slideEnd"
            >
              Default (auto)
            </Button>
            <p className={`mt-2 ${c.label}`}>respects OS setting</p>
          </div>
          <div className="text-center">
            <Button
              className={c.primary}
              endIcon={<ArrowRightIcon />}
              iconAnimation="slideEnd"
              reduceMotion={true}
            >
              No Animation
            </Button>
            <p className={`mt-2 ${c.label}`}>reduceMotion=true</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Loading States ─────────────────────────────────────────────── */}
      <Section
        title="Loading States"
        description="Use loading to show a spinner. Customize with loadingContent, loaderPosition, and loaderSize."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Default (loaderPosition=&quot;end&quot;)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button className={c.primary} loading>
                Loading
              </Button>
              <Button className={c.secondary} loading>
                Saving
              </Button>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              loaderPosition=&quot;start&quot;
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button className={c.primary} loading loaderPosition="start">
                Processing
              </Button>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              With loadingContent
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button className={c.outline} loading loadingContent="Submitting...">
                Submit
              </Button>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Loading with icon (icon remains visible)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Button
                className={c.success}
                loading
                startIcon={<DownloadIcon />}
              >
                Downloading
              </Button>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Custom Loader ──────────────────────────────────────────────── */}
      <Section
        title="Custom Loader"
        description="Provide a custom loader via the loader prop. Control size with loaderSize."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} loading loaderSize={12}>
            Small Loader
          </Button>
          <Button className={c.primary} loading loaderSize={20}>
            Large Loader
          </Button>
          <Button
            className={c.secondary}
            loading
            loader={
              // Three dots in the label's colour, centred on the label. An
              // accent-coloured text "..." sat on the baseline at text-xs and
              // read as a smudge, not a loader. `motion-safe:` on both custom
              // loaders: the library spinner stops under reduced motion, and a
              // loader you pass in is yours to gate the same way.
              <span className="inline-flex items-center gap-1">
                {[0, 200, 400].map((delay) => (
                  <span
                    key={delay}
                    className="w-1.5 h-1.5 bg-current rounded-full motion-safe:animate-pulse"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
            }
          >
            Custom Dots
          </Button>
          <Button
            className={c.outline}
            loading
            loader={
              <div className="flex gap-0.5">
                <span
                  className="w-1.5 h-1.5 bg-current rounded-full motion-safe:animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-current rounded-full motion-safe:animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-current rounded-full motion-safe:animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            }
          >
            Bouncing Dots
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Interactive Loading ─────────────────────────────────────────── */}
      <Section
        title="Interactive Loading"
        description="Click to trigger a loading state."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* min-w holds the width: "Processing..." plus the spinner is ~20px
              wider than "Click to Load", and pushed the caption sideways. */}
          <Button
            className={`${c.primary} min-w-38`}
            loading={loading}
            loadingContent="Processing..."
            onClick={simulateLoading}
          >
            Click to Load
          </Button>
          <p className={`text-sm text-cl-text-secondary`}>
            {loading ? "Loading for 2 seconds..." : "Click the button"}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Sizes ─────────────────────────────────────────────────────── */}
      <Section
        title="Sizes"
        description='size="sm" | "md" | "lg" sets padding, type, gap, icon box and loader together — 28, 40 and 52px tall. It also emits data-size, so CSS can hang off it. On a touch screen the tap area of every size reaches 44×44px without changing how it looks.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} size="sm">
            Small
          </Button>
          <Button className={c.primary} size="md">
            Medium
          </Button>
          <Button className={c.primary} size="lg">
            Large
          </Button>
        </DemoWrapper>
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.outline}
            size="sm"
            startIcon={<PlusIcon />}
          >
            Small
          </Button>
          <Button
            className={c.outline}
            size="md"
            startIcon={<PlusIcon />}
          >
            Medium
          </Button>
          <Button
            className={c.outline}
            size="lg"
            startIcon={<PlusIcon />}
          >
            Large
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled ───────────────────────────────────────────────────── */}
      <Section
        title="Disabled State"
        description="Use disabled to disable the button."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} disabled>
            Disabled Primary
          </Button>
          <Button className={c.secondary} disabled>
            Disabled Secondary
          </Button>
          <Button className={c.outline} disabled>
            Disabled Outline
          </Button>
          <Button className={c.ghost} disabled startIcon={<PlusIcon />}>
            Disabled with Icon
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Full Width ─────────────────────────────────────────────────── */}
      <Section
        title="Full Width"
        description="Use fullWidth to span the full container."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full space-y-3">
            <Button className={c.primary} fullWidth>
              Full Width Primary
            </Button>
            <Button
              className={c.outline}
              fullWidth
              startIcon={<DownloadIcon />}
            >
              Full Width with Icon
            </Button>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Use the classes prop to override internal element styling. Slots: root, itemText, icon, loading."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button
            className={c.primary}
            classes={{
              itemText: "inline-flex items-center justify-center gap-4",
            }}
            startIcon={<SearchIcon />}
          >
            Wider Gap
          </Button>
          <Button
            className={c.secondary}
            classes={{
              itemText: "inline-flex items-center justify-center gap-1",
            }}
            endIcon={<ArrowRightIcon />}
          >
            Tight Gap
          </Button>
          <Button
            className={c.outline}
            classes={{
              itemText:
                "flex flex-row-reverse items-center justify-center gap-2",
            }}
            startIcon={<CheckIcon />}
          >
            Reversed
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── asChild ────────────────────────────────────────────────────── */}
      <Section
        title="asChild"
        description="Merge button props onto a child element for maximum flexibility."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} asChild>
            <a href="https://chumlab.com" target="_blank" rel="noreferrer">
              Link as Button
            </a>
          </Button>
          <Button className={c.primary} asChild disabled>
            <a href="https://chumlab.com" target="_blank" rel="noreferrer">
              Disabled asChild
            </a>
          </Button>
        </DemoWrapper>
        <div className={c.note}>
          When asChild is combined with disabled or loading, a link child loses
          its href and leaves the Tab order, it is painted disabled, and its
          clicks (middle-click included) are suppressed.
        </div>
      </Section>

      {/* ─── Tooltip ────────────────────────────────────────────────────── */}
      <Section
        title="Tooltip"
        description="Add tooltips using the tooltip prop. Customize with tooltipProps."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Button className={c.primary} tooltip="Save your changes">
            Save
          </Button>
          <Button
            className={c.danger}
            tooltip="Cannot be undone"
            tooltipProps={{ side: "bottom" }}
          >
            Delete
          </Button>
          <Button
            className={c.outline}
            tooltip="Copy to clipboard"
            tooltipProps={{ side: "right", delayDuration: 100 }}
          >
            Copy
          </Button>
          <Button
            className={c.iconOnly}
            startIcon={<SearchIcon />}
            aria-label="Search"
            tooltip="Search items"
            tooltipProps={{ side: "bottom", showArrow: false }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Tooltip Positions ──────────────────────────────────────────── */}
      <Section
        title="Tooltip Positions"
        description="Control tooltip side, offset, and arrow."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {(["top", "right", "bottom", "left"] as const).map((side) => (
            <Button
              key={side}
              className={c.secondary}
              tooltip={`${side} tooltip`}
              tooltipProps={{ side }}
            >
              {side}
            </Button>
          ))}
          <Button
            className={c.primary}
            tooltip="Large offset"
            tooltipProps={{ side: "top", sideOffset: 16 }}
          >
            Offset
          </Button>
          <Button
            className={c.secondary}
            tooltip="No arrow"
            tooltipProps={{ showArrow: false }}
          >
            No Arrow
          </Button>
        </DemoWrapper>
      </Section>

      {/* ─── Button Group ───────────────────────────────────────────────── */}
      <Section
        title="Button Group"
        description="Group related buttons using ButtonGroup with role=group semantics."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Segmented control
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              {/* Holds its selection (aria-pressed), and the segments overlap
                  by their 1px hairline; the focused one rises above its
                  neighbours so the ring is not cut off under the next.
                  The ring is translucent, so two coinciding rings read darker
                  than the outer border; a resting segment clips off its start
                  pixel, leaving its neighbour's end ring as the one divider.
                  Hovered, pressed and focused segments keep their whole ring.
                  The pressed ring is translucent too, so its neighbours clip
                  the ring under it away, hovered or not: the one before drops
                  its end, the one after its start. They clip 1.5px, not 1px,
                  because a segment can sit at a fractional x, where a 1px clip
                  leaves half a device pixel of grey ring under the accent. The
                  pressed edges then sit on the surface, not on a grey ring, and
                  match its outer accent edges. Only the 1px under the pressed
                  segment is cut at full height; the extra half pixel is a notch
                  that keeps the top and bottom 1px rows, so the group's outer
                  border runs on into the accent without a gap (a full-height
                  1.5px cut showed the page through it).
                  The segment styling lives on the group as `*:` variants, keyed
                  to position and `aria-pressed`, so each Button keeps one
                  plain class string. Built per button inside a `.map`, it was a
                  template of ternaries the snippet printed as nested
                  `${(`${("…")}`)}`; written out, each className prints as
                  one string. */}
              <ButtonGroup
                className="inline-flex gap-0 *:relative *:focus-visible:z-20 *:not-first:-ms-px *:not-first:not-hover:not-aria-pressed:not-focus-visible:[clip-path:inset(0_0_0_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:rtl:[clip-path:inset(0_1px_0_0)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:rtl:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:not-first:hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:rtl:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:has-[+[aria-pressed=true]]:not-focus-visible:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:has-[+[aria-pressed=true]]:not-focus-visible:rtl:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:has-[+[aria-pressed=true]]:[clip-path:polygon(1px_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,1px_100%)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:has-[+[aria-pressed=true]]:rtl:[clip-path:polygon(1px_0,calc(100%-1px)_0,calc(100%-1px)_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:rounded-s-none *:not-last:rounded-e-none *:aria-pressed:z-10 *:aria-pressed:bg-cl-accent/15 *:aria-pressed:text-cl-accent *:aria-pressed:inset-ring-cl-accent/60 *:aria-pressed:hover:bg-cl-accent/20 *:aria-pressed:hover:inset-ring-cl-accent/60"
                aria-label="Alignment"
              >
                <Button aria-pressed={alignment === "left"} className={c.outline} onClick={() => setAlignment("left")}>
                  Left
                </Button>
                <Button aria-pressed={alignment === "middle"} className={c.outline} onClick={() => setAlignment("middle")}>
                  Middle
                </Button>
                <Button aria-pressed={alignment === "right"} className={c.outline} onClick={() => setAlignment("right")}>
                  Right
                </Button>
              </ButtonGroup>
              <p className={`mt-2 ${c.label}`}>{`Selected: ${alignment}`}</p>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Action buttons with gap
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <ButtonGroup className="inline-flex gap-2" aria-label="Save changes">
                <Button className={c.primary}>Save</Button>
                <Button className={c.secondary}>Cancel</Button>
              </ButtonGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Vertical group
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <ButtonGroup
                className="inline-flex flex-col gap-2"
                orientation="vertical"
                aria-label="Steps"
              >
                <Button className={c.primary} fullWidth>
                  First
                </Button>
                <Button className={c.secondary} fullWidth>
                  Second
                </Button>
                <Button className={c.outline} fullWidth>
                  Third
                </Button>
              </ButtonGroup>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Form Integration ───────────────────────────────────────────── */}
      <Section
        title="Form Integration"
        description='Use type="submit" for form buttons. Default is type="button" to prevent accidental submission.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmit(
                `${JSON.stringify([...new FormData(e.currentTarget).entries()])} at ${new Date().toLocaleTimeString()}`,
              );
            }}
            className="flex flex-wrap items-end gap-3"
          >
            {/* A field, so submit has something to send and reset something
                to put back. The library's Input, not a hand-classed native
                one: it takes part in the form (name, reset) like any input. */}
            <Input name="name" label="Name" defaultValue="Ada Lovelace" className="w-44" />
            {/* min-h-[42px]: the field is md's 40px plus its 1px border, the
                buttons 40px flat, so under items-end their tops sat 2px
                below the field's. */}
            <Button className={`${c.primary} min-h-[42px]`} type="submit">
              Submit (type=submit)
            </Button>
            <Button className={`${c.secondary} min-h-[42px]`} type="reset">
              Reset (type=reset)
            </Button>
            <Button className={`${c.ghost} min-h-[42px]`} onClick={() => setPlainClicks((n) => n + 1)}>
              Button (default type=button)
            </Button>
          </form>
          <div className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary" data-demo-action>
            {`onSubmit: ${formSubmit}`}
            <br />
            {`type="button" clicks: ${plainClicks} (none of them submitted)`}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Long labels ─────────────────────────────────────────────────── */}
      <Section
        title="Long labels"
        description="The label wraps inside the button, which grows taller rather than wider than its container."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full max-w-[16rem] space-y-3">
            <Button className="border border-cl-border bg-cl-bg-elevated text-cl-text">
              Download the full quarterly report as a PDF (12 MB)
            </Button>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      <ComponentDocs name="Button" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Button is presentational except for `loading` and `disabled`. Use normal React state in parents for toggles; do not expect internal value state beyond loading."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "`asChild` requires exactly one valid element child—merge event handlers carefully.",
          "Anchor buttons (`as=\"a\"`) need `href` for keyboard and SR expectations.",
          "Loading state should pair with `loadingContent` or visible content so progress is clear.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide an accessible name for icon-only buttons.",
          "Use `type=\"button\"` in forms unless you intend to submit.",
          "Disable or show loading for async actions to prevent double submission.",
        ]}
        donts={[
          "Do not rely on color alone for destructive actions.",
          "Do not nest interactive elements inside the button when `asChild` is false.",
          "Do not omit focus styles in custom themes.",
        ]}
      />

      <CopyPasteBlock name="Button" />
    </div>
  );
};

export default ButtonDemo;
