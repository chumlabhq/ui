import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
      <div className="space-y-1.5">
        <span
          id="textarea-resize-vertical"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Vertical only (resize-y)
        </span>
        <TextArea
          aria-labelledby="textarea-resize-vertical"
          placeholder="Drag the bottom edge..."
          rows={3}
          classes={{ control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus", input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary min-h-16" }}
        />
      </div>
      <div className="space-y-1.5">
        <span
          id="textarea-resize-none"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Fixed height (resize-none)
        </span>
        <TextArea
          aria-labelledby="textarea-resize-none"
          placeholder="Cannot resize this..."
          rows={3}
          classes={{ control: "rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus", input: "w-full bg-transparent outline-none resize-none text-cl-text placeholder:text-cl-text-tertiary" }}
        />
      </div>
      <div className="space-y-1.5">
        <span
          id="textarea-resize-both"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Both axes (resize)
        </span>
        <TextArea
          aria-labelledby="textarea-resize-both"
          placeholder="Drag the corner..."
          rows={3}
          classes={{ control: "w-fit max-w-full rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus", input: "w-44 min-w-32 max-w-full min-h-16 flex-none bg-transparent outline-none resize disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary" }}
        />
      </div>
    </div>
  );
}
