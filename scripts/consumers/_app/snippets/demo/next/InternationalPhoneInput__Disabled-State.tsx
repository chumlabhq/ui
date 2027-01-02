import { InternationalPhoneInput } from "@chumlab/ui/international-phone-input";

export default function InternationalPhoneInputExample() {
  return (
    <div className="w-full sm:max-w-md">
      <InternationalPhoneInput
        label="Phone Number"
        disabled
        placeholder="Phone number"
        classes={{
          root: "flex flex-col gap-1",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-tertiary",
          /* No opacity here: the group already dims a disabled field to 0.5, and a
             second opacity-50 painted it at 0.25. */
          input: "flex-1 min-w-0 w-0 h-10 px-3 rounded-cl-md border bg-transparent outline-none text-sm pointer-coarse:text-base/5 cursor-not-allowed text-cl-text-secondary placeholder:text-cl-text-secondary border-cl-border bg-cl-bg-hover",
          countrySelect: {
            trigger: "flex items-center justify-between gap-2 h-10 px-3 rounded-cl-md border transition-all duration-150 outline-none min-w-0 sm:min-w-[130px] cursor-not-allowed border-cl-border bg-cl-bg-hover text-cl-text-secondary"
          },
        }}
      />
    </div>
  );
}
