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

const POSITION_NAMES = {
  "top-end": "Tara Evans",
  "top-start": "Tom Stone",
  "bottom-end": "Ben Ellis",
  "bottom-start": "Bea Shaw",
} as const;

export default function AvatarExample() {
  return (
    <>
      {
        (
                     ["top-end", "top-start", "bottom-end", "bottom-start"] as const
                   ).map((pos) => (
          <div key={pos} className="text-center">
            <Avatar
              name={POSITION_NAMES[pos]}
              autoColor
              colors={SUBTLE_COLORS}
              status={{ type: "online", position: pos }}
            />
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">
              {pos}
            </p>
          </div>
        ))
      }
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
    </>
  );
}
