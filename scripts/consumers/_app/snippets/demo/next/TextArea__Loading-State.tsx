import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
      <div className="space-y-1.5">
        <span
          id="textarea-loading-default"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Default loader
        </span>
        <TextArea
          aria-labelledby="textarea-loading-default"
          placeholder="Loading..."
          loading
          classes={{
            control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
            input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
            label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
            description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
            message: "text-xs mt-1.5 flex items-center gap-1.5",
            count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
          }}
        />
      </div>
      <div className="space-y-1.5">
        <span
          id="textarea-loading-custom"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Custom loader
        </span>
        <TextArea
          aria-labelledby="textarea-loading-custom"
          placeholder="Write a note..."
          loading
          loader={<span className="text-xs font-semibold text-cl-text">Saving...</span>}
          classes={{
            control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
            input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
            label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
            description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
            message: "text-xs mt-1.5 flex items-center gap-1.5",
            count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
          }}
        />
      </div>
      <div className="space-y-1.5">
        <span
          id="textarea-loading-size"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Custom loader size (24px)
        </span>
        <TextArea
          aria-labelledby="textarea-loading-size"
          placeholder="Loading..."
          loading
          loaderSize={24}
          classes={{
            control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
            input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
            label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
            description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
            message: "text-xs mt-1.5 flex items-center gap-1.5",
            count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
          }}
        />
      </div>
    </div>
  );
}
