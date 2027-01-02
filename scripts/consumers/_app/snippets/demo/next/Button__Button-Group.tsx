"use client";

import { useState } from "react";
import { Button, ButtonGroup } from "@chumlab/ui/button";

export default function ButtonExample() {
  const [alignment, setAlignment] = useState("left");
  return (
    <>
      <ButtonGroup
        className="inline-flex gap-0 *:relative *:focus-visible:z-20 *:not-first:-ms-px *:not-first:not-hover:not-aria-pressed:not-focus-visible:[clip-path:inset(0_0_0_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:rtl:[clip-path:inset(0_1px_0_0)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:rtl:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:not-first:hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:hover:not-aria-pressed:not-focus-visible:[[aria-pressed=true]+&]:rtl:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:has-[+[aria-pressed=true]]:not-focus-visible:[clip-path:polygon(0_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,0_100%)] *:has-[+[aria-pressed=true]]:not-focus-visible:rtl:[clip-path:polygon(1px_0,100%_0,100%_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:has-[+[aria-pressed=true]]:[clip-path:polygon(1px_0,calc(100%-1px)_0,calc(100%-1px)_1px,calc(100%-1.5px)_1px,calc(100%-1.5px)_calc(100%-1px),calc(100%-1px)_calc(100%-1px),calc(100%-1px)_100%,1px_100%)] *:not-first:not-hover:not-aria-pressed:not-focus-visible:has-[+[aria-pressed=true]]:rtl:[clip-path:polygon(1px_0,calc(100%-1px)_0,calc(100%-1px)_100%,1px_100%,1px_calc(100%-1px),1.5px_calc(100%-1px),1.5px_1px,1px_1px)] *:not-first:rounded-s-none *:not-last:rounded-e-none *:aria-pressed:z-10 *:aria-pressed:bg-cl-accent/15 *:aria-pressed:text-cl-accent *:aria-pressed:inset-ring-cl-accent/60 *:aria-pressed:hover:bg-cl-accent/20 *:aria-pressed:hover:inset-ring-cl-accent/60"
        aria-label="Alignment"
      >
        <Button
          aria-pressed={alignment === "left"}
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg inset-ring inset-ring-cl-border-strong text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] hover:inset-ring-cl-border-input focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          onClick={() => setAlignment("left")}
        >
          Left
        </Button>
        <Button
          aria-pressed={alignment === "middle"}
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg inset-ring inset-ring-cl-border-strong text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] hover:inset-ring-cl-border-input focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          onClick={() => setAlignment("middle")}
        >
          Middle
        </Button>
        <Button
          aria-pressed={alignment === "right"}
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg inset-ring inset-ring-cl-border-strong text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] hover:inset-ring-cl-border-input focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          onClick={() => setAlignment("right")}
        >
          Right
        </Button>
      </ButtonGroup>
      <p className="mt-2 text-xs font-medium text-cl-text-tertiary">
        {`Selected: ${alignment}`}
      </p>
      <ButtonGroup className="inline-flex gap-2" aria-label="Save changes">
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg shadow-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 active:bg-cl-accent/80 shadow-accent/25 hover:shadow-lg hover:shadow-accent/30 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Save
        </Button>
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] active:bg-cl-bg-hover inset-ring inset-ring-border-soft shadow-sm shadow-black/[0.04] hover:shadow focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Cancel
        </Button>
      </ButtonGroup>
      <ButtonGroup
        className="inline-flex flex-col gap-2"
        orientation="vertical"
        aria-label="Steps"
      >
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg shadow-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 active:bg-cl-accent/80 shadow-accent/25 hover:shadow-lg hover:shadow-accent/30 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          fullWidth
        >
          First
        </Button>
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] active:bg-cl-bg-hover inset-ring inset-ring-border-soft shadow-sm shadow-black/[0.04] hover:shadow focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          fullWidth
        >
          Second
        </Button>
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg inset-ring inset-ring-cl-border-strong text-cl-text hover:bg-cl-bg-hover active:bg-cl-text/4 shadow-sm shadow-black/[0.03] hover:inset-ring-cl-border-input focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
          fullWidth
        >
          Third
        </Button>
      </ButtonGroup>
    </>
  );
}
