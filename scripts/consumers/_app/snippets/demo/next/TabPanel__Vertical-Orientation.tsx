"use client";

import { useState } from "react";
import { type Tab, TabPanel } from "@chumlab/ui/tab-panel";

const SettingsIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
  </svg>
);

const tabsWithIcons: Tab[] = [
  { id: "home", label: "Home", icon: <HomeIcon className="w-5 h-5" /> },
  { id: "users", label: "Users", icon: <UsersIcon className="w-5 h-5" /> },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
  },
];

export default function TabPanelExample() {
  const [verticalTab, setVerticalTab] = useState("home");
  return (
    <TabPanel
      tabs={tabsWithIcons}
      value={verticalTab}
      onValueChange={setVerticalTab}
      orientation="vertical"
      classes={{
        // Stacked on a phone, side by side from `sm`. The 160px column
        // left the panel ~140px at 390px wide.
        root: "flex flex-col sm:flex-row gap-0 w-full",
        // From `sm`, `border-b-0` drops the default list's bottom
        // border, which drew an L with the column's `border-e`.
        // `sm:overflow-visible` lifts the default list's scroll clip,
        // which would cut the indicator off where it overlaps the border.
        list: "flex flex-col gap-1 pe-0 sm:min-w-[160px] sm:overflow-visible sm:border-b-0 sm:border-e border-cl-border",
        // The focus ring is an outline pulled 4px inside the tab, not
        // the default inset `ring-2`: that ring sat on the tab's edge
        // and hid the accent edge bar under its own accent line.
        item: "relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border-none text-start w-full focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-cl-accent focus-visible:-outline-offset-4",
        // An edge bar, not the default underline across the bottom of
        // the tab: on the start edge when stacked, on the column's inner
        // edge from `sm`.
        // `sm:-end-px` lays it over the column's 1px `border-e` instead of
        // beside it, which showed a 2px accent next to a 1px grey line.
        indicator: "absolute inset-y-0 start-0 end-auto sm:start-auto sm:-end-px h-auto w-0.5 bg-cl-accent",
        content: "flex-1 p-4",
      }}
    >
      <div className="text-sm leading-relaxed text-cl-text-secondary rtl:text-right" dir="auto">
        Vertical tab content for{" "}
        <strong className="font-medium text-cl-text">
          {verticalTab}
        </strong>
      </div>
    </TabPanel>
  );
}
