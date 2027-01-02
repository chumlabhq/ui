import { Avatar } from "@chumlab/ui/avatar";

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

export default function AvatarExample() {
  return (
    <>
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
    </>
  );
}
