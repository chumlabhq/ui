"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [cssVarSwitch, setCssVarSwitch] = useState(false);
  const [cssVarSwitchGreen, setCssVarSwitchGreen] = useState(true);
  return (
    <div className="w-full max-w-xs space-y-4">
      <div
        style={{
          ["--switch-tracker-checked-bg" as string]: "#7c3aed",
          ["--switch-focus-ring" as string]: "#7c3aed",
        }}
      >
        <Switch
          label="Notifications"
          checked={cssVarSwitch}
          onCheckedChange={setCssVarSwitch}
          classes={{ row: "justify-between" }}
        />
      </div>
      <div
        style={{
          ["--switch-tracker-checked-bg" as string]: "#047857",
          ["--switch-focus-ring" as string]: "#047857",
        }}
      >
        <Switch
          label="Auto-save"
          checked={cssVarSwitchGreen}
          onCheckedChange={setCssVarSwitchGreen}
          classes={{ row: "justify-between" }}
        />
      </div>
    </div>
  );
}
