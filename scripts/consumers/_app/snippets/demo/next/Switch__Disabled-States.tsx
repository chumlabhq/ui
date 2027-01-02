import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Location sharing"
        checked={false}
        disabled
        classes={{ row: "justify-between" }}
      />
      <Switch
        label="Two-factor authentication"
        checked={true}
        disabled
        classes={{ row: "justify-between" }}
      />
    </div>
  );
}
