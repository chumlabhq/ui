import { Input } from "@chumlab/ui/input";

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

export default function InputExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
      <Input
        label="Username"
        value="ada.lovelace"
        disabled
        startIcon={<LockIcon className="text-cl-text-secondary" />}
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none cursor-not-allowed text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
        }}
      />
      <Input
        label="Nickname"
        placeholder="Ada"
        disabled
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none cursor-not-allowed text-cl-text placeholder:text-cl-text-tertiary",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
        }}
      />
      <Input
        label="Account ID"
        value="ACC-20431"
        readOnly
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
          control: "cursor-default",
        }}
      />
    </div>
  );
}
