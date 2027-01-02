"use client";

import { useState } from "react";
import { Switch } from "@chumlab/ui/switch";

const SunIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-[#b45309]"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
  </svg>
);

const MoonIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-cl-accent-fill"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      fillRule="evenodd"
      d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"
      clipRule="evenodd"
    />
  </svg>
);

const CrossIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-[#6b7280]"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={3}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    className="w-2.5 h-2.5 text-cl-accent-fill"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={3}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

export default function SwitchExample() {
  const [iconSwitch, setIconSwitch] = useState(true);
  const [themeSwitch, setThemeSwitch] = useState(false);
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Email notifications"
        checked={iconSwitch}
        onCheckedChange={setIconSwitch}
        checkedIcon={<CheckIcon />}
        uncheckedIcon={<CrossIcon />}
        classes={{ row: "justify-between" }}
      />
      <Switch
        label="Reading view theme"
        description={
          themeSwitch
            ? "Dark mode enabled for articles"
            : "Light mode enabled for articles"
        }
        checked={themeSwitch}
        onCheckedChange={setThemeSwitch}
        checkedIcon={<MoonIcon />}
        uncheckedIcon={<SunIcon />}
        classes={{ row: "justify-between" }}
      />
    </div>
  );
}
