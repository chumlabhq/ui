"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { CountryFlag, CountryFlagShimmer } from "@chumlab/ui/country-flag";

export default function CountryFlagExample() {
  const [isLoading, setIsLoading] = useState(true);
  return (
    <>
      <Button
        size="sm"
        className="border border-cl-border bg-cl-bg-elevated text-cl-text hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
        onClick={() => setIsLoading(!isLoading)}
      >
        {isLoading ? "Show Flags" : "Show Shimmer"}
      </Button>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {
          isLoading ? (
            <>
              <CountryFlagShimmer size={32} className="rounded-[3px]" />
              <CountryFlagShimmer size={48} className="rounded-[3px]" />
              <CountryFlagShimmer size={48} className="rounded-[3px]" />
            </>
          ) : (
            <>
              <CountryFlag code="us" size={32} className="rounded-[3px]" />
              <CountryFlag code="gb" size={48} className="rounded-[3px]" />
              <CountryFlag code="jp" size={48} className="rounded-[3px]" />
            </>
          )
        }
      </div>
      <CountryFlag code="us" loading size={48} className="rounded-[3px]" />
      <CountryFlag code="gb" loading size={48} className="rounded-[3px]" />
    </>
  );
}
