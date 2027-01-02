import { RadioButton, RadioGroup } from "@chumlab/ui/radio-button";

export default function RadioButtonExample() {
  return (
    <>
      <div className="space-y-1.5 text-center">
        <RadioGroup
          name="color-green"
          aria-label="Green color example"
          defaultValue="a"
          size="lg"
          classes={{
            root: "",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
          }}
        >
          <RadioButton
            value="a"
            label="Green"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "",
              control: "data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600 data-[state=checked]:text-white",
            }}
          />
        </RadioGroup>
      </div>
      <div className="space-y-1.5 text-center">
        <RadioGroup
          name="color-amber"
          aria-label="Amber color example"
          defaultValue="a"
          size="lg"
          classes={{
            root: "",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
          }}
        >
          <RadioButton
            value="a"
            label="Amber"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "",
              control: "data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600 data-[state=checked]:text-white",
            }}
          />
        </RadioGroup>
      </div>
      <div className="space-y-1.5 text-center">
        <RadioGroup
          name="color-rose"
          aria-label="Rose color example"
          defaultValue="a"
          size="lg"
          classes={{
            root: "",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
          }}
        >
          <RadioButton
            value="a"
            label="Rose"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "",
              control: "data-[state=checked]:bg-rose-600 data-[state=checked]:border-rose-600 data-[state=checked]:text-white",
            }}
          />
        </RadioGroup>
      </div>
      <div className="space-y-1.5 text-center">
        <RadioGroup
          name="color-purple"
          aria-label="Purple color example"
          defaultValue="a"
          size="lg"
          classes={{
            root: "",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
          }}
        >
          <RadioButton
            value="a"
            label="Purple"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "",
              control: "data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600 data-[state=checked]:text-white",
            }}
          />
        </RadioGroup>
      </div>
      <div className="space-y-1.5 text-center">
        <RadioGroup
          name="color-default"
          aria-label="Default color example"
          defaultValue="a"
          size="lg"
          classes={{
            root: "",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
          }}
        >
          <RadioButton
            value="a"
            label="Default"
            classes={{
              root: "flex items-center gap-2",
              label: "text-sm font-medium text-cl-text",
              description: "text-xs text-cl-text-secondary",
            }}
          />
        </RadioGroup>
      </div>
    </>
  );
}
