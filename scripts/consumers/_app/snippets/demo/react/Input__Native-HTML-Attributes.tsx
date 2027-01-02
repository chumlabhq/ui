import { Input } from "@chumlab/ui/input";

export default function InputExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:max-w-2xl">
      <Input
        label="Zip code"
        description="Five digits"
        placeholder="12345"
        pattern="[0-9]{5}"
        title="Five digit zip code"
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
          control: "has-[input:user-invalid]:border-cl-error",
        }}
      />
      <Input
        label="Age"
        description="18 to 99"
        type="number"
        placeholder="18-99"
        min={18}
        max={99}
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
          control: "has-[input:user-invalid]:border-cl-error",
        }}
      />
      <Input
        label="First name"
        placeholder="Start typing..."
        autoComplete="given-name"
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
        }}
      />
      <Input
        label="Reference code"
        placeholder="Code or IDs..."
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        classes={{
          root: "flex flex-col",
          input: "w-full bg-transparent outline-none text-cl-text placeholder:text-cl-text-tertiary dark:[color-scheme:dark]",
          label: "text-[13px] font-medium mb-1.5 block text-cl-text-secondary",
          description: "text-xs mt-1 mb-1.5 text-cl-text-tertiary",
          prefix: "select-none text-cl-text-tertiary",
          suffix: "select-none text-cl-text-tertiary",
          count: "text-[11px] mt-1 text-end tabular-nums text-cl-text-tertiary data-[at-limit]:text-cl-error",
        }}
      />
    </div>
  );
}
