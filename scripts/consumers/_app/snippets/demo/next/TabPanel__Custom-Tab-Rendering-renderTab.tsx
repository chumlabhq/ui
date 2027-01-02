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

const InboxIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
    />
  </svg>
);

const tabsWithCounts: Tab[] = [
  {
    id: "inbox",
    label: "Inbox",
    icon: <InboxIcon className="w-5 h-5" />,
    count: 12,
  },
  {
    id: "users",
    label: "Users",
    icon: <UsersIcon className="w-5 h-5" />,
    count: 5,
  },
  {
    id: "settings",
    label: "Settings",
    icon: <SettingsIcon className="w-5 h-5" />,
    count: 0,
  },
];

export default function TabPanelExample() {
  const [renderTabTab, setRenderTabTab] = useState("inbox");
  return (
    <TabPanel
      tabs={tabsWithCounts}
      value={renderTabTab}
      onValueChange={setRenderTabTab}
      classes={{
        root: "w-full",
        list: "inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-cl-md bg-cl-bg-hover",
        item: "relative flex items-center gap-2 min-h-11 sm:min-h-0 px-3 sm:px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text",
        // The wrapper in renderTab draws the count as a corner badge, so the
        // built-in one stays for screen readers only.
        count: "sr-only",
        indicator: "hidden",
        content: "p-4 mt-2",
      }}
      renderTab={
        (props, defaultElement) => (
          <div key={props.tab.id} className="relative shrink-0">
            {defaultElement}
            {props.tab.count != null && props.tab.count > 0 && (
              <span
                aria-hidden="true"
                className={"absolute -top-1 -end-1 min-w-4 h-4 px-1 rounded-full text-cl-on-error text-[10px] font-semibold flex items-center justify-center bg-cl-error"}
              >
                {props.tab.count}
              </span>
            )}
          </div>
        )
      }
    >
      <div className="text-sm leading-relaxed text-cl-text-secondary rtl:text-right" dir="auto">
        Tab content for{" "}
        <strong className="font-medium text-cl-text">
          {renderTabTab}
        </strong>
      </div>
    </TabPanel>
  );
}
