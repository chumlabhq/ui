"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [colorSwitch, setColorSwitch] = useState(true);
  const [colorSwitchDanger, setColorSwitchDanger] = useState(true);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Auto-save"
        checked={colorSwitch}
        onCheckedChange={setColorSwitch}
        classes={{ row: "justify-between", control: "data-[state=checked]:bg-[#15803d]" }}
      />
      <Switch
        label="Delete drafts on exit"
        checked={colorSwitchDanger}
        onCheckedChange={setColorSwitchDanger}
        classes={{ row: "justify-between", control: "data-[state=checked]:bg-cl-error" }}
      />
    </div>
  );
}
