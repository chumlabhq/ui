import { type Tab, TabPanel } from "@chumlab/ui/tab-panel";

const basicTabs: Tab[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

export default function TabPanelExample() {
  return (
    <TabPanel tabs={basicTabs} defaultValue="home">
      {
        (tab) => (
          <p className={"text-sm leading-relaxed text-cl-text-secondary rtl:text-right"} dir="auto">
            Content for the <strong className={"font-medium text-cl-text"}>{tab.label}</strong> tab.
          </p>
        )
      }
    </TabPanel>
  );
}
