import { LinearLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="w-full max-w-xs sm:max-w-md">
      <LinearLoader trackColor="var(--cl-bg-track)" aria-label="Loading, basic linear" />
    </div>
  );
}
