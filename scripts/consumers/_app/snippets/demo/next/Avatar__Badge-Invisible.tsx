import { Avatar, AvatarBadge } from "@chumlab/ui/avatar";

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
      <div className="text-center pt-2 pb-1">
        <div className="relative inline-flex">
          <Avatar name="Vera Holt" size="lg" autoColor colors={SUBTLE_COLORS} />
          <AvatarBadge count={3} />
        </div>
        <p className="mt-3 text-xs font-medium text-cl-text-tertiary">visible</p>
      </div>
      <div className="text-center pt-2 pb-1">
        <div className="relative inline-flex">
          <Avatar name="Hugo Pratt" size="lg" autoColor colors={SUBTLE_COLORS} />
          <AvatarBadge count={3} invisible />
        </div>
        <p className="mt-3 text-xs font-medium text-cl-text-tertiary">invisible=true</p>
      </div>
    </>
  );
}
