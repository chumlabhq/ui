"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [animationSwitch, setAnimationSwitch] = useState(false);
  const [animationSwitchBouncy, setAnimationSwitchBouncy] = useState(false);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Notifications"
        checked={animationSwitch}
        onCheckedChange={setAnimationSwitch}
        animationDuration={500}
        transitionTimingFunction="ease-in-out"
        classes={{ row: "justify-between" }}
      />
      <Switch
        label="Auto-save"
        checked={animationSwitchBouncy}
        onCheckedChange={setAnimationSwitchBouncy}
        animationDuration={300}
        transitionTimingFunction="cubic-bezier(0.68, -0.55, 0.265, 1.55)"
        classes={{ row: "justify-between" }}
      />
    </div>
  );
}
