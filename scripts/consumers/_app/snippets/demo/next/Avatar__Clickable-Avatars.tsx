"use client";

import { useState } from "react";
import { Avatar } from "@chumlab/ui/avatar";
import { Tooltip } from "@chumlab/ui/tooltip";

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
  const [avatarButtonClicks, setAvatarButtonClicks] = useState(0);
  const [profileButtonClicks, setProfileButtonClicks] = useState(0);
  return (
    <>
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
        className="flex items-center gap-3 px-3 py-2 rounded-cl-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent hover:bg-cl-bg-hover cursor-pointer"
      >
        <Avatar name="Jane Doe" autoColor colors={SUBTLE_COLORS} status="online" />
        <span className="text-sm font-medium text-cl-text">Jane Doe</span>
      </button>
      <div
        className="rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
      >
        <div>
          {`avatar onClick: ${avatarButtonClicks ? `fired ${avatarButtonClicks}×` : "not fired yet"}`}
        </div>
        <div>
          {`profile onClick: ${profileButtonClicks ? `fired ${profileButtonClicks}×` : "not fired yet"}`}
        </div>
      </div>
    </>
  );
}
