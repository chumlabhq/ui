import { TabPanel } from "../../components/TabPanel/index.js";
import type { Fixtures } from "./types.js";
import { motionOverrides } from "./_motion.js";
import { TABS } from "./_data.js";
import { CircleIcon } from "./_icons.js";
import { withNeighbours, KEY_TABS } from "./_keys.js";

const fixtures: Fixtures<typeof TabPanel> = [
  { name: "default", props: { tabs: TABS }, children: (tab) => `${tab.label} panel` },
  { name: "disabled", props: { tabs: TABS, disabled: true }, children: (tab) => `${tab.label} panel` },
  { name: "vertical", props: { tabs: TABS, orientation: "vertical" } },
  {
    name: "manual-activation",
    props: { tabs: TABS, activationMode: "manual" },
    children: (tab) => `${tab.label} panel`,
    note: "Arrow keys move focus without selecting; Enter or Space activates.",
  },
  { name: "second-active", props: { tabs: TABS, defaultValue: "two" } },
  { name: "with-tooltips", props: { tabs: TABS.map((t) => ({ ...t, tooltip: "Tip" })), showTooltips: true } },
  { name: "kept-mounted", props: { tabs: TABS, keepMounted: "visited" } },
  {
    name: "inactive-count",
    props: {
      tabs: [
        { id: "one", label: "First", count: 3 },
        { id: "two", label: "Second", count: 12 },
      ],
      defaultValue: "two",
    },
    note: "The only fixture that renders `countInactive`. TABS gives its count to the tab that is active by default, so the inactive badge never appeared — which is how its contrast went unaudited.",
  },
  {
    name: "icon-left",
    props: {
      tabs: TABS.map((t) => ({ ...t, icon: <CircleIcon /> })),
      iconPosition: "start" as const,
    },
    note: "The first fixture to give a tab an icon. `iconPosition` had never been rendered by any fixture, so it was in the 151 props whose markup no gate had seen — and it had never worked: the tab button had no flex layout, so the icon sat above the label in both positions rather than beside it.",
  },
  {
    name: "icon-right",
    props: {
      tabs: TABS.map((t) => ({ ...t, icon: <CircleIcon /> })),
      iconPosition: "end" as const,
    },
  },
  { name: "keys", props: { tabs: KEY_TABS }, wrap: withNeighbours },
];
export default [...fixtures, ...motionOverrides(fixtures[0])];
