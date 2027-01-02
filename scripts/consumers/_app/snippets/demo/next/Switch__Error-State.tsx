"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  const [termsSwitch, setTermsSwitch] = useState(false);
  const [notifySwitch, setNotifySwitch] = useState(true);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Accept terms of service"
        checked={termsSwitch}
        onCheckedChange={setTermsSwitch}
        error={!termsSwitch}
        errorMessage="You must accept the terms to continue"
        className="min-h-12"
        classes={{ row: "justify-between" }}
      />
      <Switch
        label="Enable notifications"
        checked={notifySwitch}
        onCheckedChange={setNotifySwitch}
        error
        errorMessage="Notification service is currently unavailable"
        classes={{ row: "justify-between" }}
      />
    </div>
  );
}
