import { TextArea } from "@chumlab/ui/textarea";

const LockIcon = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export default function TextAreaExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
      <TextArea
        label="Description"
        value="Approved by the review board on 4 March."
        disabled
        startIcon={<LockIcon className="text-cl-text-secondary" />}
        classes={{
          control: "rounded-cl-lg border gap-2.5 cursor-not-allowed border-cl-border-input bg-cl-bg-hover",
          input: "w-full bg-transparent outline-none resize-none cursor-not-allowed text-cl-text-secondary placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
      <TextArea
        label="Notes"
        placeholder="Add a note"
        disabled
        classes={{
          control: "rounded-cl-lg border gap-2.5 cursor-not-allowed border-cl-border-input bg-cl-bg-hover",
          input: "w-full bg-transparent outline-none resize-none cursor-not-allowed text-cl-text-secondary placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
      <TextArea
        label="Terms"
        value="Payment is due within 30 days of the invoice date."
        readOnly
        classes={{
          control: "cursor-default rounded-cl-lg border gap-2.5 transition-all duration-150 text-cl-text-chrome border-cl-border-input bg-cl-bg-input shadow-sm shadow-black/[0.04] focus-within:ring-2 focus-within:ring-cl-accent-halo focus-within:border-cl-border-input-focus",
          input: "w-full bg-transparent outline-none resize-y disabled:resize-none text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          message: "text-xs mt-1.5 flex items-center gap-1.5",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:font-medium data-[at-limit]:text-cl-text-secondary",
        }}
        className="flex flex-col"
      />
    </div>
  );
}
