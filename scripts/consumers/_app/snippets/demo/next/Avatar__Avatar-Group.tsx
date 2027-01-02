import { Avatar, AvatarGroup } from "@chumlab/ui/avatar";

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
      <AvatarGroup>
        <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
      <AvatarGroup maxVisible={3}>
        <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Edward Fox" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
      <AvatarGroup maxVisible={3} total={50}>
        <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
      <AvatarGroup maxVisible={2} showTooltip>
        <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
      <div className="text-center">
        <AvatarGroup spacing={-16}>
          <Avatar name="A" autoColor colors={SUBTLE_COLORS} />
          <Avatar name="B" autoColor colors={SUBTLE_COLORS} />
          <Avatar name="C" autoColor colors={SUBTLE_COLORS} />
        </AvatarGroup>
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">spacing=-16 (tight)</p>
      </div>
      <div className="text-center">
        <AvatarGroup spacing={4}>
          <Avatar name="D" autoColor colors={SUBTLE_COLORS} />
          <Avatar name="E" autoColor colors={SUBTLE_COLORS} />
          <Avatar name="F" autoColor colors={SUBTLE_COLORS} />
        </AvatarGroup>
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">spacing=4 (spaced)</p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">
            Default (page-colored ring)
          </p>
          <div className="p-4 rounded-cl-md bg-[#eceef2]">
            <AvatarGroup>
              <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
              <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
              <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
            </AvatarGroup>
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">
            Matched ring (surface color)
          </p>
          <div className="p-4 rounded-cl-md bg-[#eceef2]">
            <AvatarGroup ringColor="#eceef2">
              <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
              <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
              <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
            </AvatarGroup>
          </div>
        </div>
      </div>
      <AvatarGroup reverseOrder>
        <Avatar name="First" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Second" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Third" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
      <AvatarGroup
        maxVisible={2}
        renderSurplus={
          (count) => (
            <span className="ms-2 text-xs font-medium text-cl-text-secondary">
              <bdi>and {count} more...</bdi>
            </span>
          )
        }
      >
        <Avatar name="Alice Brown" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Bob Chen" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Charlie Davis" autoColor colors={SUBTLE_COLORS} />
        <Avatar name="Diana Evans" autoColor colors={SUBTLE_COLORS} />
      </AvatarGroup>
    </>
  );
}
