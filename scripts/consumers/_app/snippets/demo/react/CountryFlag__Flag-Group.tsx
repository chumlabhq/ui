import { CountryFlag, CountryFlagGroup } from "@chumlab/ui/country-flag";

export default function CountryFlagExample() {
  return (
    <>
      <CountryFlagGroup
        size={48}
        classes={{
          root: "flex items-center -space-x-1.5",
          item: "rounded-[3px] outline-2 outline-solid outline-cl-bg-elevated",
          count: "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
        }}
      >
        <CountryFlag code="us" className="rounded-[3px]" />
        <CountryFlag code="gb" className="rounded-[3px]" />
        <CountryFlag code="jp" className="rounded-[3px]" />
        <CountryFlag code="de" className="rounded-[3px]" />
      </CountryFlagGroup>
      <CountryFlagGroup
        size={48}
        maxVisible={3}
        classes={{
          root: "flex items-center -space-x-1.5",
          item: "rounded-[3px] outline-2 outline-solid outline-cl-bg-elevated",
          count: "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
        }}
      >
        <CountryFlag code="us" className="rounded-[3px]" />
        <CountryFlag code="gb" className="rounded-[3px]" />
        <CountryFlag code="jp" className="rounded-[3px]" />
        <CountryFlag code="de" className="rounded-[3px]" />
        <CountryFlag code="fr" className="rounded-[3px]" />
      </CountryFlagGroup>
      <CountryFlagGroup
        size={64}
        maxVisible={2}
        showCountTooltip
        classes={{
          root: "flex items-center -space-x-1.5",
          item: "rounded-[3px] outline-2 outline-solid outline-cl-bg-elevated",
          count: "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
        }}
      >
        <CountryFlag code="us" alt="United States" className="rounded-[3px]" />
        <CountryFlag code="gb" alt="United Kingdom" className="rounded-[3px]" />
        <CountryFlag code="jp" alt="Japan" className="rounded-[3px]" />
        <CountryFlag code="de" alt="Germany" className="rounded-[3px]" />
      </CountryFlagGroup>
      <div className="p-4 rounded-cl-md bg-gray-900">
        <CountryFlagGroup
          size={48}
          classes={{
            root: "flex items-center -space-x-1.5",
            item: "rounded-[3px] outline-2 outline-solid outline-gray-900",
            count:
              "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-gray-800 text-gray-200 outline-2 outline-solid outline-gray-900",
          }}
        >
          <CountryFlag code="us" className="rounded-[3px]" />
          <CountryFlag code="gb" className="rounded-[3px]" />
          <CountryFlag code="jp" className="rounded-[3px]" />
          <CountryFlag code="de" className="rounded-[3px]" />
        </CountryFlagGroup>
      </div>
      <CountryFlagGroup
        size={48}
        maxVisible={2}
        classes={{
          root: "flex items-center -space-x-1.5",
          item: "rounded-[3px] outline-2 outline-solid outline-cl-bg-elevated",
          count: "shrink-0 flex items-center justify-center rounded-[3px] text-[11px] font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
        }}
        renderSurplus={
          (count) => (
            <span
              // 14px less the row's 6px overlap: an 8px gap to the flag.
              className={"ms-3.5 text-xs font-medium text-cl-text-secondary"}
            >
              and {count} more
            </span>
          )
        }
      >
        <CountryFlag code="us" className="rounded-[3px]" />
        <CountryFlag code="gb" className="rounded-[3px]" />
        <CountryFlag code="jp" className="rounded-[3px]" />
        <CountryFlag code="de" className="rounded-[3px]" />
      </CountryFlagGroup>
      <CountryFlagGroup
        size={56}
        classes={{
          root: "flex items-center -space-x-1.5",
          item: "rounded outline-2 outline-solid outline-cl-bg-elevated",
          count:
            "shrink-0 flex items-center justify-center rounded text-xs font-semibold select-none bg-cl-bg-elevated shadow-[inset_0_0_0_99px_var(--cl-bg-hover)] text-cl-text-secondary outline-2 outline-solid outline-cl-bg-elevated",
        }}
      >
        <CountryFlag code="us" className="rounded" />
        <CountryFlag code="gb" className="rounded" />
        <CountryFlag code="jp" className="rounded" />
      </CountryFlagGroup>
    </>
  );
}
