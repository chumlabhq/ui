import { RadioButton, RadioGroup } from "@chumlab/ui/radio-button";

export default function RadioButtonExample() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-4 pointer-coarse:gap-2">
      {
        (["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
          <div key={s} className="flex flex-col items-center">
            <RadioGroup
              name={`size-${s}`}
              aria-label={s}
              defaultValue="selected"
              size={s}
              classes={{
                root: "h-9 pointer-coarse:h-15 flex items-center",
              }}
            >
              <RadioButton
                value="selected"
                classes={{
                  root: "flex items-center gap-2",
                  label: "text-sm font-medium text-cl-text",
                  description: "text-xs text-cl-text-secondary",
                }}
              />
            </RadioGroup>
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">
              {s}
            </p>
          </div>
        ))
      }
      <div className="flex flex-col items-center">
        <RadioGroup
          name="size-custom"
          aria-labelledby="radio-size-custom"
          defaultValue="selected"
          size={36}
          classes={{
            root: "h-9 pointer-coarse:h-15 flex items-center",
          }}
        >
          <RadioButton
            value="selected"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "text-xs text-cl-text-secondary",
            }}
          />
        </RadioGroup>
        <p id="radio-size-custom" className="mt-2 text-xs font-medium text-cl-text-tertiary">
          36px
        </p>
      </div>
    </div>
  );
}
