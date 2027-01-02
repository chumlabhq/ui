import { TextArea } from "@chumlab/ui/textarea";

export default function TextAreaExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
      <div className="space-y-1.5">
        <span
          id="textarea-theme-underline"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Underline
        </span>
        <TextArea
          aria-labelledby="textarea-theme-underline"
          placeholder="Enter text..."
          rows={3}
          classes={{ control: "px-0 gap-2.5 transition-all duration-150 rounded-none border-0 border-b-2 bg-transparent border-cl-border-input focus-within:ring-0 focus-within:border-cl-border-input-focus", input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary" }}
        />
      </div>
      <div className="space-y-1.5">
        <span
          id="textarea-theme-blue"
          className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
        >
          Blue accent
        </span>
        <TextArea
          aria-labelledby="textarea-theme-blue"
          placeholder="Blue accent theme..."
          rows={3}
          classes={{ control: "rounded-cl-lg border gap-2.5 transition-all duration-150 border-cl-accent/80 bg-cl-accent/[0.06] shadow-sm focus-within:border-cl-accent focus-within:ring-2 focus-within:ring-cl-accent/40", input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary" }}
        />
      </div>
    </div>
  );
}
