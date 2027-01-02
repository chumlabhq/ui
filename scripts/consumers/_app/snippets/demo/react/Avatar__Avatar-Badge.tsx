import type { CSSProperties } from "react";
import { Avatar, AvatarBadge } from "@chumlab/ui/avatar";

const BADGE_TONES = [
  { bg: "#c7d2fe", text: "#4338ca", darkBg: "#312e81", darkText: "#a5b4fc" },
  { bg: "#ddd6fe", text: "#6d28d9", darkBg: "#3b0764", darkText: "#c4b5fd" },
  { bg: "#a5f3fc", text: "#155e75", darkBg: "#164e63", darkText: "#67e8f9" },
  { bg: "#a7f3d0", text: "#065f46", darkBg: "#064e3b", darkText: "#6ee7b7" },
];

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

const POSITION_NAMES = {
  "top-end": "Tara Evans",
  "top-start": "Tom Stone",
  "bottom-end": "Ben Ellis",
  "bottom-start": "Bea Shaw",
} as const;

const badgeToneStyle = (i: number) => {
  const t = BADGE_TONES[i % BADGE_TONES.length];
  return {
    backgroundColor: t.bg,
    color: t.text,
    "--avatar-dark-bg": t.darkBg,
    "--avatar-dark-text": t.darkText,
  } as CSSProperties;
};

const BADGE_PEOPLE = [
  "Ava Reed",
  "Max Kim",
  "Dev Patel",
  "Priya Nair",
  "Omar Hale",
  "Sofia Lund",
  "Zoe Park",
];

export default function AvatarExample() {
  return (
    <>
      {
        [
                       { label: "count", props: { count: 5 } },
                       { label: "max=99", props: { count: 150, max: 99 } },
                       { label: "dot", props: { dot: true } },
                       {
                         label: "pulse",
                         props: { dot: true, pulse: true, color: "#22c55e" }
                       },
                       {
                         label: "outline",
                         props: { count: 3, variant: "outline" as const }
                       },
                       {
                         label: "soft",
                         props: { count: 7, variant: "soft" as const }
                       },
                       { label: "showZero", props: { count: 0, showZero: true } }
                     ].map(({ label, props }, i) => (
          <div key={label} className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar
                name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]}
                size="lg"
                style={badgeToneStyle(i)}
              />
              <AvatarBadge {...props} />
            </div>
            <p className="mt-3 text-xs font-medium text-cl-text-tertiary">
              {label}
            </p>
          </div>
        ))
      }
      {
        (["xs", "sm", "md", "lg"] as const).map((s, i) => (
          <div key={s} className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar
                name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]}
                size="lg"
                style={badgeToneStyle(i)}
              />
              <AvatarBadge count={3} size={s} />
            </div>
            <p className="mt-3 text-xs font-medium text-cl-text-tertiary">
              {s}
            </p>
          </div>
        ))
      }
      {
        (
                       [
                         { tone: "accent" as const, label: "accent (default)", count: 5 },
                         { tone: "error" as const, label: "error", count: 5 },
                         { tone: "accent" as const, label: "accent dot", dot: true },
                         { tone: "error" as const, label: "error dot", dot: true }
                       ]
                     ).map(({ tone, label, count, dot }, i) => (
          <div key={label} className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar
                name={BADGE_PEOPLE[i % BADGE_PEOPLE.length]}
                size="lg"
                style={badgeToneStyle(i)}
              />
              <AvatarBadge tone={tone} count={count} dot={dot} />
            </div>
            <p className="mt-3 text-xs font-medium text-cl-text-tertiary">
              {label}
            </p>
          </div>
        ))
      }
      {
        (
                       [
                         "top-end",
                         "top-start",
                         "bottom-end",
                         "bottom-start"
                       ] as const
                     ).map((pos) => (
          <div key={pos} className="text-center pt-2 pb-1">
            <div className="relative inline-flex">
              <Avatar name={POSITION_NAMES[pos]} autoColor colors={SUBTLE_COLORS} />
              <AvatarBadge dot color="#22c55e" position={pos} />
            </div>
            <p className="mt-3 text-xs font-medium text-cl-text-tertiary">
              {pos}
            </p>
          </div>
        ))
      }
      <div className="text-center pt-2 pb-1">
        <div className="relative inline-flex">
          <Avatar name="Cara Vo" size="lg" autoColor colors={SUBTLE_COLORS} />
          <AvatarBadge count={2} overlap="circular" />
        </div>
        <p className="mt-3 text-xs font-medium text-cl-text-tertiary">circular</p>
      </div>
      <div className="text-center pt-2 pb-1">
        <div className="relative inline-flex">
          <Avatar name="Rex Quinn" size="lg" shape="square" autoColor colors={SUBTLE_COLORS} />
          <AvatarBadge count={2} overlap="rectangular" />
        </div>
        <p className="mt-3 text-xs font-medium text-cl-text-tertiary">rectangular</p>
      </div>
      <div className="text-center pt-2 pb-1">
        <div className="relative inline-flex">
          <Avatar name="Owen Fry" size="lg" autoColor colors={SUBTLE_COLORS} />
          <AvatarBadge count={9} offset={{ x: 2, y: -2 }} />
        </div>
        <p className="mt-3 text-xs font-medium text-cl-text-tertiary">custom offset</p>
      </div>
    </>
  );
}
