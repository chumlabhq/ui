import { TextAreaLabel } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  return (
    <div className="space-y-4 w-full max-w-xl">
      <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3">
        <TextAreaLabel
          label="Notes"
          htmlFor="custom-ta"
          className="text-[13px] font-medium block text-cl-text-secondary shrink-0 sm:mt-2 sm:w-32"
        />
        <textarea
          id="custom-ta"
          placeholder="Add a note"
          rows={3}
          className="w-full px-3.5 py-2.5 rounded-cl-lg border outline-none text-sm pointer-coarse:text-base/5 resize-y transition-all duration-150 bg-cl-bg-input border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary shadow-sm shadow-black/[0.04] focus:ring-2 focus:ring-cl-accent-halo focus:border-cl-border-input-focus"
        />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3">
        <TextAreaLabel
          label="Reason"
          htmlFor="req-ta"
          required
          className="text-[13px] font-medium block text-cl-text-secondary shrink-0 sm:mt-2 sm:w-32"
        />
        <textarea
          id="req-ta"
          required
          rows={3}
          placeholder="The * comes from `required`"
          className="w-full px-3.5 py-2.5 rounded-cl-lg border outline-none text-sm pointer-coarse:text-base/5 resize-y transition-all duration-150 bg-cl-bg-input border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary shadow-sm shadow-black/[0.04] focus:ring-2 focus:ring-cl-accent-halo focus:border-cl-border-input-focus"
        />
      </div>
    </div>
  );
}
