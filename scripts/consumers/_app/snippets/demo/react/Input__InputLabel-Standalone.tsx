import { InputLabel } from "@chumlab/ui/input";

export default function InputExample() {
  return (
    <div className="space-y-4 w-full sm:max-w-md">
      <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <InputLabel
          label="Display name"
          htmlFor="custom-input"
          className="text-[13px] font-medium mb-1.5 block text-cl-text-secondary mb-0 shrink-0 sm:w-32"
        />
        <input
          id="custom-input"
          type="text"
          placeholder="Ada Lovelace"
          className="w-full px-3.5 py-2.5 rounded-cl-lg border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 bg-cl-bg-input border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary shadow-sm focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus [unicode-bidi:plaintext] placeholder:[unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]"
        />
      </div>
      <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <InputLabel
          label="Company"
          htmlFor="req"
          required
          className="text-[13px] font-medium mb-1.5 block text-cl-text-secondary mb-0 shrink-0 sm:w-32"
        />
        <input
          id="req"
          type="text"
          required
          placeholder="The * comes from `required`"
          className="w-full px-3.5 py-2.5 rounded-cl-lg border outline-none text-sm pointer-coarse:text-base/5 transition-all duration-150 bg-cl-bg-input border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary shadow-sm focus:ring-2 focus:ring-cl-accent focus:border-cl-border-input-focus [unicode-bidi:plaintext] placeholder:[unicode-bidi:plaintext] [text-align:-webkit-match-parent] [text-align:match-parent]"
        />
      </div>
    </div>
  );
}
