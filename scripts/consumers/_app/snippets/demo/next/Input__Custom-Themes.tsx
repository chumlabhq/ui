import { Input } from "@chumlab/ui/input";

const Icon = ({
  d,
  size = 16,
  className = "",
}: {
  d: string;
  size?: number;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {d.split("|").map((path, i) => (
      <path key={i} d={path} />
    ))}
  </svg>
);

const SearchIcon = ({ className = "" }: { className?: string }) => (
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
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export default function InputExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
      {
        (
          [
            [
              "Pill shape",
              "px-5 rounded-full",
              "Search...",
              <SearchIcon className={"text-cl-text-tertiary"} />
            ],
            [
              "Underline",
              "px-0 gap-2.5 transition-all duration-150 rounded-none border-0 border-b-2 bg-transparent shadow-none border-cl-border-input focus-within:ring-0 focus-within:border-cl-border-input-focus",
              "Enter text...",
              undefined
            ],
            [
              "Accent border",
              // A start-edge stripe, not an all-round accent border: at rest
              // that read as an already-focused field.
              "border-s-4 border-s-cl-accent",
              "Accent theme...",
              undefined
            ],
            [
              "Elevated shadow",
              // The base carries dark:shadow-none, which outranks a plain
              // shadow-cl-md in dark, so the shadow is marked important
              // rather than restated under dark:. The elevated surface
              // token lifts the field in both themes: a shadow barely
              // reads on a near-black card.
              "shadow-cl-md! bg-cl-bg-elevated",
              "Floating...",
              undefined
            ],
            [
              "Green money",
              "border-cl-success focus-within:ring-cl-success focus-within:border-cl-success",
              "0.00",
              <Icon
                d="M12 2v20|M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                className={"text-cl-success"}
              />
            ],
            [
              "Square, large type",
              "rounded-none gap-3",
              "Square input...",
              undefined
            ]
          ] as const
        ).map(([label, wCls, ph, icon]) => (
          <div key={String(label)} className="space-y-1.5">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider text-cl-text-tertiary"
            >
              {label}
            </span>
            <Input
              aria-label={String(label)}
              placeholder={ph as string}
              startIcon={icon}
              size={String(label) === "Square, large type" ? "lg" : undefined}
              classes={{ control: wCls as string }}
            />
          </div>
        ))
      }
    </div>
  );
}
