import { RadioButton, RadioGroup } from "@chumlab/ui/radio-button";

export default function RadioButtonExample() {
  return (
    <div className="space-y-4">
      <div>
        <p
          id="disabled-group-label"
          className="text-xs font-medium mb-2 text-cl-text-secondary"
        >
          Group disabled
        </p>
        <RadioGroup
          name="disabled-group"
          aria-labelledby="disabled-group-label"
          defaultValue="option-a"
          disabled
          size="md"
          classes={
            {
              root: "",
              label: "text-sm font-medium text-cl-text",
              description: "text-xs text-cl-text-secondary"
            }
          }
        >
          <RadioButton
            value="option-a"
            label="Option A"
            classes={
              {
                root: "flex items-center gap-2",
                label: "text-sm font-medium text-cl-text",
                description: "text-xs text-cl-text-secondary"
              }
            }
          />
          <RadioButton
            value="option-b"
            label="Option B"
            classes={
              {
                root: "flex items-center gap-2",
                label: "text-sm font-medium text-cl-text",
                description: "text-xs text-cl-text-secondary"
              }
            }
          />
        </RadioGroup>
      </div>
      <div>
        <p
          id="individual-disabled-label"
          className="text-xs font-medium mb-2 text-cl-text-secondary"
        >
          Individual disabled
        </p>
        <RadioGroup
          name="disabled-individual"
          aria-labelledby="individual-disabled-label"
          defaultValue="standard"
          size="md"
          classes={
            {
              root: "",
              label: "text-sm font-medium text-cl-text",
              description: "text-xs text-cl-text-secondary"
            }
          }
        >
          <RadioButton
            value="standard"
            label="Standard delivery"
            classes={
              {
                root: "flex items-center gap-2",
                label: "text-sm font-medium text-cl-text",
                description: "text-xs text-cl-text-secondary"
              }
            }
          />
          <RadioButton
            value="express"
            label="Express delivery"
            disabled
            classes={
              {
                root: "flex items-center gap-2",
                label: "text-sm font-medium text-cl-text",
                description: "text-xs text-cl-text-secondary"
              }
            }
          />
        </RadioGroup>
      </div>
    </div>
  );
}
