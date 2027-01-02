import { RadioButton, RadioGroup } from "@chumlab/ui/radio-button";

export default function RadioButtonExample() {
  return (
    <RadioGroup
      name="loading"
      label="Shipping speed"
      defaultValue="standard"
      loading
      size="md"
      classes={{
        root: "",
        label: "text-sm font-medium text-cl-text",
        description: "text-xs text-cl-text-secondary",
      }}
    >
      <RadioButton
        value="standard"
        label="Standard"
        classes={{
          root: "flex items-center gap-2",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
        }}
      />
      <RadioButton
        value="express"
        label="Express"
        classes={{
          root: "flex items-center gap-2",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
        }}
      />
    </RadioGroup>
  );
}
