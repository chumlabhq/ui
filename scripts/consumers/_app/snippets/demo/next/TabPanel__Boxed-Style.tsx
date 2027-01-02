"use client";

import { useState } from "react";
import { type Tab, TabPanel } from "@chumlab/ui/tab-panel";

const basicTabs: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

export default function TabPanelExample() {
  const [boxedTab, setBoxedTab] = useState("home");
  return (
    <TabPanel
      tabs={basicTabs}
      value={boxedTab}
      onValueChange={setBoxedTab}
      classes={{
        root: "w-full",
        // The baseline is an inset shadow, not a border, so the active
        // tab's own background paints over it and opens the tab into
        // the panel while the row still scrolls.
        list: "flex items-center gap-1 border-b-0 shadow-[inset_0_-1px_0_var(--cl-border)]",
        item: "relative px-4 py-3 text-sm font-medium transition-colors duration-200 cursor-pointer bg-transparent border border-transparent border-b-0 rounded-t-cl-md data-[state=active]:border-cl-border data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text",
        indicator: "hidden",
        // `border-t-0` after `border`: merged the other way round,
        // `border` won and drew the panel's top edge under the active
        // tab, which then never opened into the panel.
        content: "p-4 rounded-b-lg border border-t-0 border-cl-border bg-cl-bg-panel",
      }}
    >
      <div className="text-sm leading-relaxed text-cl-text-secondary rtl:text-right" dir="auto">
        {
          boxedTab === "home" &&
           "Boxed tabs work well for document-style interfaces where the active panel needs a clear visual boundary."
        }
        {
          boxedTab === "profile" &&
           "User profile information, team membership, and activity history."
        }
        {
          boxedTab === "settings" &&
           "Workspace configuration, billing, and access control settings."
        }
      </div>
    </TabPanel>
  );
}
