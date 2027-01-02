import { CountryFlag } from "@chumlab/ui/country-flag";

export default function CountryFlagExample() {
  return (
    <>
      <CountryFlag
        code="us"
        size={48}
        classes={{
          // border-0: the default hairline stayed under the ring as a dark
          // 1px band between ring and flag.
          root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-cl-lg shadow-lg ring-2 ring-cl-accent border-0",
        }}
      />
      <CountryFlag
        code="gb"
        size={48}
        aspectRatio={1}
        classes={{
          root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full shadow-lg",
        }}
      />
      <CountryFlag
        code="jp"
        size={48}
        classes={{
          root: "inline-flex items-center justify-center shrink-0 overflow-hidden rounded-none",
        }}
      />
    </>
  );
}
