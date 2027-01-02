import { Switch } from "@chumlab/ui/switch";

export default function SwitchExample() {
  return (
    <div className="w-full max-w-xs space-y-4">
      <Switch
        label="Sync"
        loading
        checked
        classes={{ row: "justify-between", control: "order-last", loading: "ms-auto" }}
      />
      <Switch label="Backups" defaultChecked classes={{ row: "justify-between" }} />
    </div>
  );
}
