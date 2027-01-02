"use client";

import { useState } from "react";
import { type Tab, TabPanel } from "@chumlab/ui/tab-panel";

const basicTabs: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

export default function TabPanelExample() {
  const [pillTab, setPillTab] = useState("home");
  return (
    <TabPanel
      tabs={basicTabs}
      value={pillTab}
      onValueChange={setPillTab}
      classes={{
        root: "w-full",
        // Track uses a subtle wash (instead of bg-cl-bg-elevated) so the
        // active pill — which now uses bg-cl-bg-elevated in the dark theme —
        // has a distinct surface to stand out against.
        // `max-w-full overflow-x-auto`: an inline-flex track has no width limit,
        // so on a phone it ran through the card border. `p-1` leaves room for
        // the 3px focus ring inside the scroll clip.
        list: "inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-cl-md bg-cl-bg-hover",
        item: "min-h-11 sm:min-h-0 px-3 sm:px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer bg-transparent border-none rounded-cl-md outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=active]:bg-cl-bg-panel data-[state=active]:text-cl-text data-[state=active]:shadow-sm data-[state=inactive]:text-cl-text-secondary data-[state=inactive]:hover:text-cl-text",
        // The pill is the active marker; the default underline bar is not.
        indicator: "hidden",
        content: "p-4 mt-2",
      }}
    >
      <div className="text-sm leading-relaxed text-cl-text-secondary rtl:text-right" dir="auto">
        {
          pillTab === "home" &&
           "Your dashboard overview with key metrics, recent activity, and quick actions."
        }
        {
          pillTab === "profile" &&
           "Edit your display name, avatar, bio, and social links."
        }
        {
          pillTab === "settings" &&
           "Theme preferences, notification channels, and API key management."
        }
      </div>
    </TabPanel>
  );
}
