"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [sizeSwitch, setSizeSwitch] = useState(false);
  const [sizeSwitchSmall, setSizeSwitchSmall] = useState(false);
  const [sizeSwitchLarge, setSizeSwitchLarge] = useState(false);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Small"
        checked={sizeSwitchSmall}
        onCheckedChange={setSizeSwitchSmall}
        style={{
          ["--switch-tracker-width" as string]: "1.75rem",
          ["--switch-tracker-height" as string]: "1rem",
          ["--switch-thumb-size" as string]: "0.75rem",
        }}
        classes={{ row: "justify-between", label: "text-xs" }}
      />
      <Switch
        label="Default"
        checked={sizeSwitch}
        onCheckedChange={setSizeSwitch}
        classes={{ row: "justify-between" }}
      />
      <Switch
        label="Large"
        checked={sizeSwitchLarge}
        onCheckedChange={setSizeSwitchLarge}
        style={{
          ["--switch-tracker-width" as string]: "3rem",
          ["--switch-tracker-height" as string]: "1.75rem",
          ["--switch-thumb-size" as string]: "1.5rem",
        }}
        classes={{ row: "justify-between", label: "text-base" }}
      />
    </div>
  );
}
