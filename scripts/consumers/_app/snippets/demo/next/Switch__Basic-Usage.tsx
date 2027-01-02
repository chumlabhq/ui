"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [basicSwitch, setBasicSwitch] = useState(false);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Email notifications"
        checked={basicSwitch}
        onCheckedChange={setBasicSwitch}
        classes={{ row: "justify-between" }}
      />
      <Switch label="Autoplay videos" defaultChecked classes={{ row: "justify-between" }} />
      <Switch label="Maintenance mode" disabled classes={{ row: "justify-between" }} />
    </div>
  );
}
