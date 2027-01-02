"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Input } from "@chumlab/ui/input";

export default function ButtonExample() {
  const [formSubmit, setFormSubmit] = useState("not fired yet");
  const [plainClicks, setPlainClicks] = useState(0);
  return (
    <>
      <form
        onSubmit={
          (e) => {
            e.preventDefault();
            setFormSubmit(
              `${JSON.stringify([...new FormData(e.currentTarget).entries()])} at ${new Date().toLocaleTimeString()}`,
            );
          }
        }
        className="flex flex-wrap items-end gap-3"
      >
        <Input name="name" label="Name" defaultValue="Ada Lovelace" className="w-44" />
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg shadow-md bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 active:bg-cl-accent/80 shadow-accent/25 hover:shadow-lg hover:shadow-accent/30 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg min-h-[42px]"
          type="submit"
        >
          Submit (type=submit)
        </Button>
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-cl-lg bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] active:bg-cl-bg-hover inset-ring inset-ring-border-soft shadow-sm shadow-black/[0.04] hover:shadow focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg min-h-[42px]"
          type="reset"
        >
          Reset (type=reset)
        </Button>
        <Button
          className="cursor-pointer font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none px-4 py-2.5 rounded-cl-lg text-cl-text-secondary hover:bg-cl-bg-hover active:bg-cl-text/4 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg min-h-[42px]"
          onClick={() => setPlainClicks((n) => n + 1)}
        >
          Button (default type=button)
        </Button>
      </form>
      <div
        className="mt-3 rounded-cl-md px-3 py-2 text-xs font-mono bg-cl-bg-elevated text-cl-text-tertiary"
      >
        {`onSubmit: ${formSubmit}`}
        <br />
        {`type="button" clicks: ${plainClicks} (none of them submitted)`}
      </div>
    </>
  );
}
