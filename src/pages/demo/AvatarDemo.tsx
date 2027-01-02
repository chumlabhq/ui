import { useState, type CSSProperties } from "react";
import {
  Avatar,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
  AvatarShimmer,
  AvatarGroupShimmer,
  } from "../../components/Avatar/index.js";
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
import { Table } from "../../components/Table/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";
import { Tooltip } from "../../components/Tooltip/index.js";
import { Button } from "../../components/Button/index.js";

/**
 * Real names for the avatars that demonstrate something else. A label used as
 * a name drew its own initials — `accent (default)` became `A(`, the four
 * corner positions read `T`, `T`, `B`, `B`, and `online`/`offline` both read
 * `O` — which looked like an initials bug. Every avatar on this page that
 * shows a prop, not a person, takes a person's name; the caption under it
 * names the prop.
 */
const POSITION_NAMES = {
  "top-end": "Tara Evans",
  "top-start": "Tom Stone",
  "bottom-end": "Ben Ellis",
  "bottom-start": "Bea Shaw",
} as const;

const SHAPE_NAMES = {
  circle: "Chloe Ray",
  rounded: "Ravi Shah",
  square: "Sam Ortiz",
} as const;

const STATUS_NAMES = {
  online: "Liam Cole",
  offline: "Maya Fox",
  away: "Noah Reid",
  busy: "Iris Vale",
} as const;

const BADGE_PEOPLE = [
  "Ava Reed",
  "Max Kim",
  "Dev Patel",
  "Priya Nair",
  "Omar Hale",
  "Sofia Lund",
  "Zoe Park",
];

const GRID_PEOPLE = [
  "Alice Brown",
  "Bob Chen",
  "Charlie Davis",
  "Diana Evans",
  "Edward Fox",
  "Fiona Green",
  "George Hall",
  "Hannah Ives",
];

/**
 * Four tones for the rows that demonstrate the badge, cycled by position.
 *
 * The row should read as composed: `autoColor` hashing the label gave seven
 * unrelated hues and buried the variant under the colour, and pinning it to one
 * entry made the whole row the same indigo. Four is enough to look deliberate
 * and few enough that the eye stops reading it as data.
 *
 * They are four adjacent cool hues — indigo, violet, cyan, emerald — at
 * matching lightness and low saturation, so no single avatar steps forward and
 * the badge stays the thing that changes. Light and dark walk the same hue
 * order, so switching theme re-lights the row instead of repainting it in a
 * different palette.
 *
 * MEASURED, not assumed. This comment used to say the pairs were "already a
 * contrast-checked pair" because they came from the library's ramps, and two of
 * the four were not: cyan sat at 3.29:1 and emerald at 3.32:1 against their own
 * backgrounds, under the 4.5 an avatar's initials need. Indigo (5.10) and
 * violet (4.80) were fine. The two were stepped down one shade — cyan to
 * #155e75 for 6.49, emerald to #047857 for 4.84 — and the dark pairs all clear
 * it already, at 5.73 to 8.12. The light fills then moved from the 100 stop to
 * the 200 stop, because a 100 tint sits at 1.04 to 1.17 against the #f8f9fb
 * demo card and the circle's edge vanished; the 200 stop reads 1.18 to 1.42,
 * with each text colour re-picked to keep 5.30, 5.12, 5.82 and 5.99.
 * `e2e/demo-contrast.spec.ts` is what measures it
 * now; the fixture sweep never could, because `autoColor` hashes the NAME and
 * the fixtures only ever land on a few entries.
 *
 * Set directly rather than through `autoColor`, which offers no way to choose:
 * it derives the index from a hash of the name, and its dark colours come from
 * its own array at that index, so a curated light palette would have been
 * paired with whatever dark tone the hash happened to land on.
 */
const BADGE_TONES = [
  { bg: "#c7d2fe", text: "#4338ca", darkBg: "#312e81", darkText: "#a5b4fc" },
  { bg: "#ddd6fe", text: "#6d28d9", darkBg: "#3b0764", darkText: "#c4b5fd" },
  { bg: "#a5f3fc", text: "#155e75", darkBg: "#164e63", darkText: "#67e8f9" },
  { bg: "#a7f3d0", text: "#065f46", darkBg: "#064e3b", darkText: "#6ee7b7" },
];

/**
 * `--avatar-dark-*` is how Avatar carries its dark values: it injects a rule
 * keyed on those properties being present, so the pair below survives a theme
 * switch without this page knowing which theme is on.
 */
const badgeToneStyle = (i: number) => {
  const t = BADGE_TONES[i % BADGE_TONES.length];
  return {
    backgroundColor: t.bg,
    color: t.text,
    "--avatar-dark-bg": t.darkBg,
    "--avatar-dark-text": t.darkText,
  } as CSSProperties;
};

/**
 * Soft tints for autoColor, with dark twins. A module constant rather than a
 * member of `getClasses()`: every copied snippet that uses it then carries one
 * declaration by name, not the whole palette inlined at each avatar (the Avatar
 * Group snippet ran to 55k characters that way).
 *
 * The notes live here, above the declaration, and not between its entries:
 * the snippet builder copies the declaration's text, comments inside it
 * included, so a review note there was pasted into every example.
 *
 * Light fills are the 200 stop, not the 100: a 100 tint sits at 1.04 to 1.17
 * against the #f8f9fb demo card and the circle's edge disappeared, leaving
 * floating initials (#fef2f2 was 1.04). The 200 stop reads 1.18 to 1.42. Each
 * text colour is the shade that keeps the initials over 4.5:1 on its fill —
 * 5.30, 4.72, 5.99, 5.69, 5.70, 5.12, 5.82, 5.74 in order; red is 800, not
 * 500, which was 3.44:1.
 *
 * Dark twins walk the same hue order, so a theme switch re-lights each avatar
 * rather than repainting it in whatever the default hash picked.
 */
const SUBTLE_COLORS = {
  backgrounds: [
    "#c7d2fe",
    "#bfdbfe",
    "#a7f3d0",
    "#fde68a",
    "#fbcfe8",
    "#ddd6fe",
    "#a5f3fc",
    "#fecaca",
  ],
  text: [
    "#4338ca",
    "#1d4ed8",
    "#065f46",
    "#92400e",
    "#9d174d",
    "#6d28d9",
    "#155e75",
    "#991b1b",
  ],
  darkBackgrounds: [
    "#312e81",
    "#1e3a8a",
    "#064e3b",
    "#713f12",
    "#831843",
    "#3b0764",
    "#164e63",
    "#7f1d1d",
  ],
  darkText: [
    "#a5b4fc",
    "#93c5fd",
    "#6ee7b7",
    "#fcd34d",
    "#f9a8d4",
    "#c4b5fd",
    "#67e8f9",
    "#fca5a5",
  ],
};

const getClasses = (dark: boolean) => ({
  brandColors: {
    backgrounds: ["#1e40af", "#7c3aed", "#0e7490", "#b91c1c"],
    text: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
  },

  card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary:
    "px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90",
  // `unicode-bidi: plaintext` lets each English caption order its own
  // punctuation in a right-to-left page — `shape="rounded"` was painted
  // `"shape="rounded`. It also makes `start` resolve against the caption's
  // own (LTR) paragraph, which pinned every label to the left of an RTL page;
  // `match-parent` resolves the alignment against the parent's direction
  // instead, so labels sit at the page's start and centred cells stay centred.
  label: `text-xs font-medium text-cl-text-tertiary [unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]`,
  // The caption UNDER an example, inside the demo card, which the snippet
  // copies: the plain styling only. The bidi fix above is the page's concern,
  // not the reader's, so it is applied from the card instead (`bidiCaptions`,
  // on DemoWrapper, whose own className the snippet does not carry).
  caption: "text-xs font-medium text-cl-text-tertiary",
  bidiCaptions:
    "[&_p]:[unicode-bidi:plaintext] [&_p]:[text-align:-webkit-match-parent] [&_p]:[text-align:match-parent]",
  // Same bidi fix as the labels: an English sentence in an RTL page otherwise
  // paints its final period at the start of the line.
  note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent [unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]`,
  fallbackBg: "bg-cl-bg-hover",
  stateDisplay: `text-sm font-mono text-cl-text-secondary`,
  captionCell: "flex flex-col items-center justify-end self-stretch text-center",
  // The ring demo needs a surface that is plainly not the page background in
  // both themes, and the token scale has none: `bg-cl-elevated` is a hair off
  // white (#f8f9fb on #ffffff), and everything with more separation is
  // translucent, which a solid ring colour cannot match. So an opaque neutral
  // pair, kept next to the colour it has to equal so the two cannot drift.
  ringSurface: dark ? "p-4 rounded-cl-md bg-[#171a21]" : "p-4 rounded-cl-md bg-[#eceef2]",
  ringSurfaceColor: dark ? "#171a21" : "#eceef2",
});

const AvatarDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses(dark);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [clickLog, setClickLog] = useState<string[]>([]);
  const [groupCountClicks, setGroupCountClicks] = useState(0);
  const [avatarButtonClicks, setAvatarButtonClicks] = useState(0);
  const [profileButtonClicks, setProfileButtonClicks] = useState(0);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Avatar"
        description="A flexible avatar component for displaying user images, initials, or fallback content. Supports status indicators, badges, tooltips, auto-generated colors, grouping, and fully customizable styling via the classes system."
        code={`import {\n  Avatar,\n  AvatarGroup,\n  AvatarGroupCount,\n  AvatarBadge,\n  AvatarShimmer,\n  AvatarGroupShimmer,\n} from "@chumlab/ui/avatar";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Avatar" />

      <Section
        title="Basic Usage"
        description="An image, or the initials of the name when there is none: two words give two initials, one word gives one. For custom fallback content, see Fallback Content."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Avatar
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
            alt="John Doe"
            name="John Doe"
          />
          <Avatar name="Jane Smith" autoColor />
          <Avatar name="Alex" autoColor />
        </DemoWrapper>
      </Section>

      <Section
        title="Sizes"
        description="Presets: xs, sm, md, lg, xl, or any custom pixel number."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          {(
            [
              ["xs", "Xena Sol"],
              ["sm", "Sam Moss"],
              ["md", "Mia Diaz"],
              ["lg", "Leo Grant"],
              ["xl", "Xavi Lopez"],
            ] as const
          ).map(([s, person]) => (
            // Bottom-aligned cells, so every caption sits on one line however
            // tall the avatar above it is.
            <div key={s} className={c.captionCell}>
              <Avatar
                name={person}
                size={s}
                autoColor
                colors={SUBTLE_COLORS}
              />
              <p className={`mt-2 ${c.caption}`}>{s}</p>
            </div>
          ))}
          <div className={c.captionCell}>
            <Avatar name="Olivia Park" size={80} autoColor colors={SUBTLE_COLORS} />
            <p className={`mt-2 ${c.caption}`}>80px</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Shapes ─────────────────────────────────────────────────────── */}
      <Section
        title="Shapes"
        description="circle (default), rounded, and square."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          {(["circle", "rounded", "square"] as const).map((s) => (
            <div key={s} className="text-center">
              <Avatar
                name={SHAPE_NAMES[s]}
                shape={s}
                size="lg"
                autoColor
                colors={SUBTLE_COLORS}
              />
              <p className={`mt-2 ${c.caption}`}>{s}</p>
            </div>
          ))}
        </DemoWrapper>
      </Section>

      {/* ─── Max Initials ───────────────────────────────────────────────── */}
      <Section
        title="Max Initials"
        description="Control how many initials are shown with maxInitials."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          <div className="text-center">
            <Avatar
              name="John Michael Doe"
              maxInitials={1}
              autoColor
              colors={SUBTLE_COLORS}
            />
            <p className={`mt-2 ${c.caption}`}>maxInitials=1</p>
          </div>
          <div className="text-center">
            <Avatar
              name="John Michael Doe"
              maxInitials={2}
              autoColor
              colors={SUBTLE_COLORS}
            />
            <p className={`mt-2 ${c.caption}`}>maxInitials=2</p>
          </div>
          <div className="text-center">
            <Avatar
              name="John Michael Doe"
              maxInitials={3}
              autoColor
              colors={SUBTLE_COLORS}
            />
            <p className={`mt-2 ${c.caption}`}>maxInitials=3</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Fallback Content ──────────────────────────────────────────── */}
      <Section
        title="Fallback Content"
        description="Use the fallback prop to show custom content (icon, emoji, etc.) when no image or name is provided."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          <div className="text-center">
            <Avatar fallback={<span>?</span>} aria-label="Unknown user" />
            <p className={`mt-2 ${c.caption}`}>text fallback</p>
          </div>
          <div className="text-center">
            <Avatar
              aria-label="Guest"
              fallback={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              }
            />
            <p className={`mt-2 ${c.caption}`}>icon fallback</p>
          </div>
          <div className="text-center">
            <Avatar
              src="data:image/gif;base64,invalid"
              alt="Profile photo unavailable"
              fallback={<span>!</span>}
              imageConfig={{ loading: "eager" }}
            />
            <p className={`mt-2 ${c.caption}`}>image error fallback</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Auto Colors ────────────────────────────────────────────────── */}
      <Section
        title="Auto-Generated Colors"
        description="autoColor picks a colour from a hash of the name, so the same name always gets the same colour. These eight names land on all eight entries of the palette."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {[
            "Alice",
            "Bob",
            "Charlie",
            "Diana",
            "Ethan",
            "Flora",
            "Gus",
            "Hector",
          ].map((name) => (
            <Avatar key={name} name={name} autoColor colors={SUBTLE_COLORS} />
          ))}
        </DemoWrapper>
      </Section>

      {/* ─── Custom Color Palettes ──────────────────────────────────────── */}
      <Section
        title="Custom Color Palettes"
        description="Provide custom color arrays for autoColor generation."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Subtle pastel palette (with its own dark twins)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              {["Custom 1", "Custom 2", "Custom 3"].map((n) => (
                <Avatar
                  key={n}
                  name={n}
                  autoColor
                  colors={{
                    backgrounds: ["#e0f2fe", "#fce7f3", "#dcfce7"],
                    text: ["#0369a1", "#be185d", "#15803d"],
                    darkBackgrounds: ["#0c4a6e", "#831843", "#14532d"],
                    darkText: ["#7dd3fc", "#f9a8d4", "#86efac"],
                  }}
                />
              ))}
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Brand colors (white text on dark backgrounds, kept in both themes)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              {["Brand A", "Brand B", "Brand C", "Brand D"].map((n) => (
                <Avatar key={n} name={n} autoColor colors={c.brandColors} />
              ))}
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Text Styling ───────────────────────────────────────────────── */}
      <Section
        title="Text & Initials Styling"
        description="Customize initials via classes.fallback or textStyle."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Avatar
            name="Leo Grant"
            autoColor
            colors={SUBTLE_COLORS}
            classes={{ fallback: "font-bold" }}
          />
          <Avatar
            name="Ada Wong"
            autoColor
            colors={SUBTLE_COLORS}
            classes={{ fallback: "font-light" }}
          />
          <Avatar
            name="Nina Kerr"
            autoColor
            colors={SUBTLE_COLORS}
            textStyle={{ fontStyle: "italic" }}
          />
          <Avatar
            name="Kai Moreno"
            className={c.fallbackBg}
            textStyle={{ color: "var(--cl-accent)", fontWeight: 600 }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Bordered ───────────────────────────────────────────────────── */}
      <Section
        title="Bordered Avatars"
        description="bordered={true} for auto-generated color, or a CSS border string."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          <div className="text-center">
            <Avatar name="Elle Burns" autoColor colors={SUBTLE_COLORS} bordered />
            <p className={`mt-2 ${c.caption}`}>bordered=true</p>
          </div>
          <div className="text-center">
            <Avatar
              name="Finn Hart"
              autoColor
              colors={SUBTLE_COLORS}
              bordered="2px solid #a5b4fc"
            />
            <p className={`mt-2 ${c.caption}`}>custom string</p>
          </div>
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
              name="John Doe"
              bordered="2px solid #86efac"
            />
            <p className={`mt-2 ${c.caption}`}>with image</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Status Indicator ───────────────────────────────────────────── */}
      <Section
        title="Status Indicator"
        description="Show online/offline/away/busy status. Use a string shorthand or config object."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          {(["online", "offline", "away", "busy"] as const).map((s) => (
            <div key={s} className="text-center">
              <Avatar name={STATUS_NAMES[s]} autoColor colors={SUBTLE_COLORS} status={s} />
              <p className={`mt-2 ${c.caption}`}>{s}</p>
            </div>
          ))}
        </DemoWrapper>
      </Section>

      {/* ─── Status Position & Custom Color ─────────────────────────────── */}
      <Section
        title="Status Position & Custom Color"
        description="Position the indicator at any corner and override the default color."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
            {(
              ["top-end", "top-start", "bottom-end", "bottom-start"] as const
            ).map((pos) => (
              <div key={pos} className="text-center">
                <Avatar
                  name={POSITION_NAMES[pos]}
                  autoColor
                  colors={SUBTLE_COLORS}
                  status={{ type: "online", position: pos }}
                />
                <p className={`mt-2 ${c.caption}`}>{pos}</p>
              </div>
            ))}
          </DemoWrapper>
          <DemoWrapper isDarkMode={dark} layout="inline">
            <Avatar
              name="Pia Lowe"
              autoColor
              colors={SUBTLE_COLORS}
              status={{ type: "online", color: "#8b5cf6" }}
            />
            <Avatar
              name="Rosa Diaz"
              autoColor
              colors={SUBTLE_COLORS}
              status={{ type: "online", color: "#ec4899" }}
            />
            <Avatar
              name="Cy Nolan"
              autoColor
              colors={SUBTLE_COLORS}
              status={{ type: "online", color: "#06b6d4" }}
            />
          </DemoWrapper>
        </div>
      </Section>

      {/* ─── Tooltip ────────────────────────────────────────────────────── */}
      <Section
        title="Tooltip"
        description="Simple string tooltip or full config object with side, offset, delay."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Avatar
            name="Sara Lin"
            autoColor
            colors={SUBTLE_COLORS}
            tooltip="Simple tooltip"
          />
          <Avatar
            name="Tess Bryant"
            autoColor
            colors={SUBTLE_COLORS}
            tooltip={{
              content: "Bottom tooltip",
              side: "bottom",
              sideOffset: 8,
            }}
          />
          <Avatar
            name="Dan Ortiz"
            autoColor
            colors={SUBTLE_COLORS}
            tooltip={{ content: "Appears after 500ms", delayDuration: 500 }}
          />
          <Avatar
            name="Nia Adams"
            autoColor
            colors={SUBTLE_COLORS}
            tooltip={{ content: "No arrow", showArrow: false }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Avatar Badge ───────────────────────────────────────────────── */}
      <Section
        title="Avatar Badge"
        description="Overlay notification badges with count, dot, variants, sizes, and positioning."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Variants & dot
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
              {[
                { label: "count", props: { count: 5 } },
                { label: "max=99", props: { count: 150, max: 99 } },
                { label: "dot", props: { dot: true } },
                {
                  label: "pulse",
                  props: { dot: true, pulse: true, color: "#22c55e" },
                },
                {
                  label: "outline",
                  props: { count: 3, variant: "outline" as const },
                },
                {
                  label: "soft",
                  props: { count: 7, variant: "soft" as const },
                },
                { label: "showZero", props: { count: 0, showZero: true } },
              ].map(({ label, props }, i) => (
                <div key={label} className="text-center pt-2 pb-1">
                  <div className="relative inline-flex">
                    <Avatar name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]} size="lg" style={badgeToneStyle(i)} />
                    <AvatarBadge {...props} />
                  </div>
                  <p className={`mt-3 ${c.caption}`}>{label}</p>
                </div>
              ))}
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>Sizes</p>
            <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
              {(["xs", "sm", "md", "lg"] as const).map((s, i) => (
                <div key={s} className="text-center pt-2 pb-1">
                  <div className="relative inline-flex">
                    <Avatar name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]} size="lg" style={badgeToneStyle(i)} />
                    <AvatarBadge count={3} size={s} />
                  </div>
                  <p className={`mt-3 ${c.caption}`}>{s}</p>
                </div>
              ))}
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>Tone</p>
            <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
              {(
                [
                  { tone: "accent" as const, label: "accent (default)", count: 5 },
                  { tone: "error" as const, label: "error", count: 5 },
                  { tone: "accent" as const, label: "accent dot", dot: true },
                  { tone: "error" as const, label: "error dot", dot: true },
                ]
              ).map(({ tone, label, count, dot }, i) => (
                <div key={label} className="text-center pt-2 pb-1">
                  <div className="relative inline-flex">
                    <Avatar name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]} size="lg" style={badgeToneStyle(i)} />
                    <AvatarBadge tone={tone} count={count} dot={dot} />
                  </div>
                  <p className={`mt-3 ${c.caption}`}>{label}</p>
                </div>
              ))}
            </DemoWrapper>
            <p className={c.note}>
              A count is a notification, not a fault, so the default is the
              accent. Reserve <code>tone="error"</code> for a badge that reports
              something wrong.
            </p>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>Positions</p>
            <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
              {(
                [
                  "top-end",
                  "top-start",
                  "bottom-end",
                  "bottom-start",
                ] as const
              ).map((pos) => (
                <div key={pos} className="text-center pt-2 pb-1">
                  <div className="relative inline-flex">
                    <Avatar
                      name={POSITION_NAMES[pos]}
                      autoColor
                      colors={SUBTLE_COLORS}
                    />
                    <AvatarBadge dot color="#22c55e" position={pos} />
                  </div>
                  <p className={`mt-3 ${c.caption}`}>{pos}</p>
                </div>
              ))}
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Overlap modes & custom offset
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
              <div className="text-center pt-2 pb-1">
                <div className="relative inline-flex">
                  <Avatar name="Cara Vo" size="lg" autoColor colors={SUBTLE_COLORS} />
                  <AvatarBadge count={2} overlap="circular" />
                </div>
                <p className={`mt-3 ${c.caption}`}>circular</p>
              </div>
              <div className="text-center pt-2 pb-1">
                <div className="relative inline-flex">
                  <Avatar
                    name="Rex Quinn"
                    size="lg"
                    shape="square"
                    autoColor
                    colors={SUBTLE_COLORS}
                  />
                  <AvatarBadge count={2} overlap="rectangular" />
                </div>
                <p className={`mt-3 ${c.caption}`}>rectangular</p>
              </div>
              <div className="text-center pt-2 pb-1">
                <div className="relative inline-flex">
                  <Avatar name="Owen Fry" size="lg" autoColor colors={SUBTLE_COLORS} />
                  <AvatarBadge count={9} offset={{ x: 2, y: -2 }} />
                </div>
                <p className={`mt-3 ${c.caption}`}>custom offset</p>
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Avatar Group ───────────────────────────────────────────────── */}
      <Section
        title="Avatar Group"
        description="Stack avatars with automatic overflow counting, custom spacing, and layout variants."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Default stack
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup>
                <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                <Avatar
                  name="Charlie Davis"
                  autoColor
                  colors={SUBTLE_COLORS}
                />
                <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              max=3 with surplus
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup maxVisible={3}>
                <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                <Avatar
                  name="Charlie Davis"
                  autoColor
                  colors={SUBTLE_COLORS}
                />
                <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Edward Fox" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              total=50 (server-side count)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup maxVisible={3} total={50}>
                <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                <Avatar
                  name="Charlie Davis"
                  autoColor
                  colors={SUBTLE_COLORS}
                />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              showTooltip on surplus
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup maxVisible={2} showTooltip>
                <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                <Avatar
                  name="Charlie Davis"
                  autoColor
                  colors={SUBTLE_COLORS}
                />
                <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Custom spacing
            </p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              <div className="text-center">
                <AvatarGroup spacing={-16}>
                  <Avatar name="A" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="B" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="C" autoColor colors={SUBTLE_COLORS} />
                </AvatarGroup>
                <p className={`mt-2 ${c.caption}`}>spacing=-16 (tight)</p>
              </div>
              <div className="text-center">
                <AvatarGroup spacing={4}>
                  <Avatar name="D" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="E" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="F" autoColor colors={SUBTLE_COLORS} />
                </AvatarGroup>
                <p className={`mt-2 ${c.caption}`}>spacing=4 (spaced)</p>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Ring color on a raised surface (compare default vs matched)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className={`overflow-visible ${c.bidiCaptions}`}
            >
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">Default (page-colored ring)</p>
                  <div className={c.ringSurface}>
                    <AvatarGroup>
                      <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                      <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                      <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
                    </AvatarGroup>
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">Matched ring (surface color)</p>
                  <div className={c.ringSurface}>
                    <AvatarGroup ringColor={c.ringSurfaceColor}>
                      <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                      <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                      <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
                    </AvatarGroup>
                  </div>
                </div>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              reverseOrder
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup reverseOrder>
                <Avatar name="First" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Second" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Third" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              renderSurplus (custom)
            </p>
            {/* `<bdi>` inside, not `dir="auto"` on the span: the English text
                needs its own direction so the dots stay at its end in an RTL
                page, but `ms-2` has to resolve against the page's direction,
                or the gap lands on the wrong side (0px in RTL). */}
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup
                maxVisible={2}
                renderSurplus={(count) => (
                  <span className="ms-2 text-xs font-medium text-cl-text-secondary">
                    <bdi>and {count} more...</bdi>
                  </span>
                )}
              >
                <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
                <Avatar
                  name="Charlie Davis"
                  autoColor
                  colors={SUBTLE_COLORS}
                />
                <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Avatar Group Variants ──────────────────────────────────────── */}
      <Section
        title="Group Layout Variants"
        description='layout="stack" (default), "grid" (wraps onto rows), or "inline".'
        isDarkMode={dark}
      >
        <div className="space-y-4">
          {/* Written out once per layout rather than mapped over the three
              names: the copied snippet carries what is inside each card, and a
              map collapsed it to its first entry — one stack, no grid, no
              inline. The grid is narrow and full enough to visibly wrap; with
              three avatars it looked the same as inline. */}
          <div>
            <p className={`mb-2 ${c.label}`}>stack</p>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <AvatarGroup layout="stack">
                {GRID_PEOPLE.slice(0, 3).map((person) => (
                  <Avatar key={person} name={person} autoColor colors={SUBTLE_COLORS} />
                ))}
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>grid</p>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <AvatarGroup layout="grid" spacing={0} className="max-w-[13rem]">
                {GRID_PEOPLE.map((person) => (
                  <Avatar key={person} name={person} autoColor colors={SUBTLE_COLORS} />
                ))}
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>inline</p>
            <DemoWrapper isDarkMode={dark} layout="block" className="overflow-visible">
              <AvatarGroup layout="inline" spacing={4}>
                {GRID_PEOPLE.slice(0, 3).map((person) => (
                  <Avatar key={person} name={person} autoColor colors={SUBTLE_COLORS} />
                ))}
              </AvatarGroup>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Avatar Group Click ─────────────────────────────────────────── */}
      <Section
        title="Group Click Handler"
        description="onAvatarClick receives {index, name} and the event."
        isDarkMode={dark}
      >
        <DemoWrapper
          isDarkMode={dark}
          layout="block"
          className="overflow-visible"
        >
          <AvatarGroup
            onAvatarClick={(info) => {
              setClickLog((prev) => [
                `Clicked: ${info.name ?? "unknown"} (index ${info.index})`,
                ...prev.slice(0, 4),
              ]);
            }}
          >
            <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
            <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
            <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
          </AvatarGroup>
          {clickLog.length > 0 && (
            <div
              className={`mt-3 text-xs font-mono space-y-1 text-cl-text-secondary`}
            >
              {clickLog.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          )}
        </DemoWrapper>
      </Section>

      {/* ─── Standalone AvatarGroupCount ─────────────────────────────────── */}
      <Section
        title="AvatarGroupCount (Standalone)"
        description="Use AvatarGroupCount independently with variants, custom format, and click handler."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>Variants</p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              {(["solid", "outline", "ghost"] as const).map((v) => (
                <div key={v} className="text-center">
                  <AvatarGroupCount count={5} variant={v} />
                  <p className={`mt-2 ${c.caption}`}>{v}</p>
                </div>
              ))}
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Custom format & showPlus
            </p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              <div className="text-center">
                <AvatarGroupCount count={12} showPlus />
                <p className={`mt-2 ${c.caption}`}>+12</p>
              </div>
              <div className="text-center">
                <AvatarGroupCount count={12} showPlus={false} />
                <p className={`mt-2 ${c.caption}`}>no plus</p>
              </div>
              <div className="text-center">
                <AvatarGroupCount
                  count={1234}
                  format={(n) =>
                    n > 999 ? `${(n / 1000).toFixed(1)}k` : `${n}`
                  }
                />
                <p className={`mt-2 ${c.caption}`}>custom format</p>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              With tooltip & click
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <AvatarGroupCount
                count={8}
                tooltip="View all 8 members"
                onClick={() => setGroupCountClicks((n) => n + 1)}
              />
              <div
                className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
                data-demo-action
              >
                {`onClick: ${groupCountClicks ? `fired ${groupCountClicks}×` : "not fired yet"}`}
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Loading & Shimmer ──────────────────────────────────────────── */}
      <Section
        title="Loading & Shimmer"
        description="Shimmer placeholders for avatars and groups. Use AvatarShimmer, AvatarGroupShimmer, or the loading prop directly on Avatar."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Toggle shimmer / content
            </p>
            <DemoWrapper isDarkMode={dark} layout="block">
              <Button size="sm" className={`pointer-coarse:min-h-11 ${c.btn}`} onClick={() => setIsLoading(!isLoading)}>
                {isLoading ? "Show Content" : "Show Shimmer"}
              </Button>
              <div className="mt-4 flex flex-wrap items-center gap-4">
              {isLoading ? (
                <>
                  <AvatarShimmer size="sm" />
                  <AvatarShimmer />
                  <AvatarShimmer size="lg" />
                  <AvatarShimmer shape="rounded" />
                  <AvatarShimmer shape="square" />
                  <AvatarShimmer animate={false} />
                </>
              ) : (
                <>
                  <Avatar name="Alice" size="sm" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="Bob" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="Charlie" size="lg" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="Diana" shape="rounded" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="Edward" shape="square" autoColor colors={SUBTLE_COLORS} />
                  <Avatar name="Fiona" autoColor colors={SUBTLE_COLORS} />
                </>
              )}
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              loading prop on Avatar
            </p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              <div className={c.captionCell}>
                <Avatar loading />
                <p className={`mt-2 ${c.caption}`}>default</p>
              </div>
              <div className={c.captionCell}>
                <Avatar loading size="lg" />
                <p className={`mt-2 ${c.caption}`}>large</p>
              </div>
              <div className={c.captionCell}>
                <Avatar loading shape="rounded" />
                <p className={`mt-2 ${c.caption}`}>rounded</p>
              </div>
              <div className={c.captionCell}>
                <Avatar loading shape="square" />
                <p className={`mt-2 ${c.caption}`}>square</p>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              AvatarGroupShimmer options
            </p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              <div className={c.captionCell}>
                <AvatarGroupShimmer count={3} showCount />
                <p className={`mt-2 ${c.caption}`}>showCount</p>
              </div>
              <div className={c.captionCell}>
                <AvatarGroupShimmer count={4} size="lg" shape="rounded" />
                <p className={`mt-2 ${c.caption}`}>large + rounded</p>
              </div>
              <div className={c.captionCell}>
                <AvatarGroupShimmer count={3} spacing={-16} />
                <p className={`mt-2 ${c.caption}`}>custom spacing</p>
              </div>
              <div className={c.captionCell}>
                <AvatarGroupShimmer count={3} animate={false} />
                <p className={`mt-2 ${c.caption}`}>no animation</p>
              </div>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Ring color on a raised surface
            </p>
            <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">Default (page-colored ring)</p>
                  <div className={c.ringSurface}>
                    <AvatarGroupShimmer count={3} />
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">Matched ring (surface color)</p>
                  <div className={c.ringSurface}>
                    <AvatarGroupShimmer count={3} ringColor={c.ringSurfaceColor} />
                  </div>
                </div>
              </div>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Image Config ───────────────────────────────────────────────── */}
      <Section
        title="Image Configuration"
        description="Fine-tune how the image loads through imageConfig: loading (lazy or eager), decoding, and fetchPriority. It also passes srcSet, sizes, crossOrigin and referrerPolicy to the img."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
              name="John Doe"
              imageConfig={{ loading: "lazy" }}
            />
            <p className={`mt-2 ${c.caption}`}>lazy (default)</p>
          </div>
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
              name="Marco Silva"
              imageConfig={{ loading: "eager", decoding: "sync" }}
            />
            <p className={`mt-2 ${c.caption}`}>eager + sync</p>
          </div>
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
              name="Ethan Brooks"
              imageConfig={{ fetchPriority: "high" }}
            />
            <p className={`mt-2 ${c.caption}`}>high priority</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Image Error ────────────────────────────────────────────────── */}
      <Section
        title="Image Error Handling"
        description="Graceful fallback to initials when image fails to load."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          <Avatar
            src={imageError ? "" : "data:image/gif;base64,invalid"}
            name="John Doe"
            autoColor
            colors={SUBTLE_COLORS}
            onError={() => setImageError(true)}
            imageConfig={{ loading: "eager" }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Classes System"
        description="Override internal element styling with the classes prop. Slots: root, control, image, fallback (the initials or fallback content), status, loading."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              Custom initials styling
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Avatar
                name="Leo Grant"
                autoColor
                colors={SUBTLE_COLORS}
                classes={{ fallback: "font-bold tracking-wider" }}
              />
              <Avatar
                name="Nina Kerr"
                autoColor
                colors={SUBTLE_COLORS}
                classes={{ fallback: "italic" }}
              />
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              Custom status class (accent ring)
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Avatar
                name="Rhea Moss"
                autoColor
                colors={SUBTLE_COLORS}
                status="online"
                classes={{
                  // The default dot already has a page-coloured cutout ring, so
                  // the override has to look different: an accent ring, a
                  // token so it holds in both themes.
                  status: "absolute block rounded-full ring-2 ring-cl-accent",
                }}
              />
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              unstyled + gradient root
            </p>
            <DemoWrapper isDarkMode={dark} layout="inline">
              <Avatar
                name="Kai Moreno"
                unstyled
                classes={{
                  root: "inline-flex items-center justify-center rounded-cl-lg bg-linear-to-br from-cl-accent to-cl-accent-hover text-cl-on-accent font-bold",
                  control:
                    "absolute inset-0 overflow-hidden flex items-center justify-center rounded-cl-lg",
                }}
                size="lg"
              />
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Clickable ──────────────────────────────────────────────────── */}
      <Section
        title="Clickable Avatars"
        description="Wrap avatars in buttons or links. Prefer wrapping over asChild for focus management."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline">
          {/* The tooltip goes on the button, not the avatar inside it: an
              avatar's own tooltip adds a focusable trigger, which nested a
              second Tab stop inside the button and showed the tip only there. */}
          <Tooltip content="Click me!" className="overflow-visible">
            <button
              type="button"
              aria-label="Chris Doyle's profile"
              onClick={() => setAvatarButtonClicks((n) => n + 1)}
              className="inline-flex cursor-pointer rounded-full hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg-elevated"
            >
              <Avatar name="Chris Doyle" autoColor colors={SUBTLE_COLORS} />
            </button>
          </Tooltip>
          <button
            type="button"
            onClick={() => setProfileButtonClicks((n) => n + 1)}
            className={`flex items-center gap-3 px-3 py-2 rounded-cl-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent hover:bg-cl-bg-hover cursor-pointer`}
          >
            <Avatar
              name="Jane Doe"
              autoColor
              colors={SUBTLE_COLORS}
              status="online"
            />
            <span
              className={`text-sm font-medium text-cl-text`}
            >
              Jane Doe
            </span>
          </button>
          <div
            className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
            data-demo-action
          >
            <div>{`avatar onClick: ${avatarButtonClicks ? `fired ${avatarButtonClicks}×` : "not fired yet"}`}</div>
            <div>{`profile onClick: ${profileButtonClicks ? `fired ${profileButtonClicks}×` : "not fired yet"}`}</div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Group Size / Shape / Bordered ─────────────────────────────── */}
      <Section
        title="Group Inherited Props"
        description="AvatarGroup passes size, shape, and bordered to all children via context."
        isDarkMode={dark}
      >
        <div className="space-y-4">
          <div>
            <p className={`mb-2 ${c.label}`}>
              size=&quot;lg&quot; (all children inherit)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup size="lg">
                <Avatar name="Alice" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Charlie" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              shape=&quot;rounded&quot;
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup shape="rounded">
                <Avatar name="Alice" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Charlie" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              bordered (all children get border)
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup bordered>
                <Avatar name="Alice" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Charlie" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
          <div>
            <p className={`mb-2 ${c.label}`}>
              dir=&quot;rtl&quot;
            </p>
            <DemoWrapper
              isDarkMode={dark}
              layout="block"
              className="overflow-visible"
            >
              <AvatarGroup dir="rtl">
                <Avatar name="Alice" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Bob" autoColor colors={SUBTLE_COLORS} />
                <Avatar name="Charlie" autoColor colors={SUBTLE_COLORS} />
              </AvatarGroup>
            </DemoWrapper>
          </div>
        </div>
      </Section>

      {/* ─── Badge Invisible ───────────────────────────────────────────── */}
      <Section
        title="Badge Invisible"
        description="Use invisible to hide a badge without unmounting (preserves layout)."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="inline" className={`overflow-visible ${c.bidiCaptions}`}>
          <div className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar name="Vera Holt" size="lg" autoColor colors={SUBTLE_COLORS} />
              <AvatarBadge count={3} />
            </div>
            <p className={`mt-3 ${c.caption}`}>visible</p>
          </div>
          <div className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar name="Hugo Pratt" size="lg" autoColor colors={SUBTLE_COLORS} />
              <AvatarBadge count={3} invisible />
            </div>
            <p className={`mt-3 ${c.caption}`}>invisible=true</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reduce Motion ──────────────────────────────────────────────── */}
      <Section
        title="Reduce Motion"
        description="Set reduceMotion={true} to disable image fade-in and shimmer pulse animations."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} className={c.bidiCaptions} layout="inline">
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
              name="John Doe"
            />
            <p className={`mt-2 ${c.caption}`}>default (auto)</p>
          </div>
          <div className="text-center">
            <Avatar
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
              name="Marco Silva"
              reduceMotion={true}
            />
            <p className={`mt-2 ${c.caption}`}>reduceMotion=true</p>
          </div>
          <div className="text-center">
            <AvatarShimmer reduceMotion={true} />
            <p className={`mt-2 ${c.caption}`}>shimmer (no pulse)</p>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Avatars in rows ──────────────────────────────────────────────── */}
      <Section
        title="Avatars in rows"
        description="Avatar inside a Table cell, beside each person's name, and inside each Dropdown option, where the picked person's initials show in the list. With no image, an Avatar draws the initials of its name."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="w-full space-y-6">
            <Table
              caption="The team"
              getRowId={(person) => person.id}
              data={[
                { id: "ada", name: "Ada Lovelace", role: "Engineer" },
                { id: "grace", name: "Grace Hopper", role: "Admiral" },
                { id: "alan", name: "Alan Turing", role: "Researcher" },
              ]}
              columns={[
                {
                  id: "name",
                  accessorKey: "name",
                  header: "Name",
                  cell: ({ row }) => (
                    <span className="flex items-center gap-2">
                      <Avatar name={row.original.name} size="sm" />
                      {row.original.name}
                    </span>
                  ),
                },
                { id: "role", accessorKey: "role", header: "Role" },
              ]}
            />
            <div className="w-full sm:max-w-xs">
              <Dropdown
                label="Assign to"
                options={["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((name) => ({
                  value: name,
                  label: name,
                  content: (
                    <span className="flex items-center gap-2">
                      <Avatar name={name} size="xs" />
                      {name}
                    </span>
                  ),
                }))}
              />
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Reference — generated from the schema and the .ai.md ──────── */}
      <ComponentDocs name="Avatar" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Image and fallback content are driven by props; there is no separate internal form state. Control `src` / `name` from your data layer and let the component handle loading and error fallbacks."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Broken image URLs should show the initials or fallback slot—verify your `onError` handling in design reviews.",
          "Very long names truncate in initials; confirm max length with design tokens.",
          "Status badges and groups add extra DOM—test zoom and high-contrast themes.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `name` or meaningful `alt` / `aria-label` for standalone avatars.",
          "Use stable `src` URLs or cache-bust intentionally to avoid flicker.",
          "Reserve group overflow counts for supplementary information, not primary identity.",
        ]}
        donts={[
          "Do not use avatars as the only cue for critical account actions.",
          "Do not omit accessible names on icon-only or image-only avatars.",
          "Do not load huge unoptimized images without size constraints.",
        ]}
      />

      <CopyPasteBlock name="Avatar" />
    </div>
  );
};

export default AvatarDemo;
