import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
      {
        (["sm", "md", "lg"] as const).map((s) => (
          <div key={s} className="space-y-1.5">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
            >
              {s}
            </span>
            <TextArea
              aria-label={s}
              placeholder={`Size ${s}...`}
              size={s}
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
        ))
      }
    </div>
  );
}
