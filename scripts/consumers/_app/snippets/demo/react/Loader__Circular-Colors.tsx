import { CircularLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      {
        [
          { cls: "text-cl-accent", name: "Accent" },
          { cls: "text-cl-success", name: "Success" },
          { cls: "text-cl-error", name: "Error" },
          { cls: "text-cl-warning", name: "Warning" }
        ].map(({ cls, name }) => (
          <div key={name} className="flex flex-col items-center gap-3">
            <CircularLoader
              size={32}
              className={cls}
              aria-label={`Loading, ${name.toLowerCase()} circular`}
            />
            <span className="text-xs font-medium text-cl-text-tertiary">
              {name}
            </span>
          </div>
        ))
      }
    </div>
  );
}
