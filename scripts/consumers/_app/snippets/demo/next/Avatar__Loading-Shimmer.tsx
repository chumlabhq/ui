"use client";

import { useState } from "react";
import { Avatar, AvatarGroupShimmer, AvatarShimmer } from "@chumlab/ui/avatar";
import { Button } from "@chumlab/ui/button";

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
  const [isLoading, setIsLoading] = useState(true);
  return (
    <>
      <Button
        size="sm"
        className="pointer-coarse:min-h-11 px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer"
        onClick={() => setIsLoading(!isLoading)}
      >
        {isLoading ? "Show Content" : "Show Shimmer"}
      </Button>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {
          isLoading ? (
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
          )
        }
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <Avatar loading />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">default</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <Avatar loading size="lg" />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">large</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <Avatar loading shape="rounded" />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">rounded</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <Avatar loading shape="square" />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">square</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <AvatarGroupShimmer count={3} showCount />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">showCount</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <AvatarGroupShimmer count={4} size="lg" shape="rounded" />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">large + rounded</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <AvatarGroupShimmer count={3} spacing={-16} />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">custom spacing</p>
      </div>
      <div className="flex flex-col items-center justify-end self-stretch text-center">
        <AvatarGroupShimmer count={3} animate={false} />
        <p className="mt-2 text-xs font-medium text-cl-text-tertiary">no animation</p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">
            Default (page-colored ring)
          </p>
          <div className="p-4 rounded-cl-md bg-[#eceef2]">
            <AvatarGroupShimmer count={3} />
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[10px] font-medium text-cl-text-tertiary">
            Matched ring (surface color)
          </p>
          <div className="p-4 rounded-cl-md bg-[#eceef2]">
            <AvatarGroupShimmer count={3} ringColor="#eceef2" />
          </div>
        </div>
      </div>
    </>
  );
}
