"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { MultiSelectDropdown } from "@chumlab/ui/multi-select-dropdown";

const answerToppings = () => [
  { value: "basil", label: "Basil" },
  { value: "mushroom", label: "Mushroom" },
  { value: "olive", label: "Olive" },
  { value: "pepper", label: "Pepper" },
];

type NextLoad = "succeed" | "fail" | "slow" | "empty";

const MODES: Array<{ mode: Exclude<NextLoad, "succeed">; label: string; says: string }> = [
  { mode: "fail", label: "Fail", says: "The next load fails." },
  { mode: "slow", label: "Be slow", says: "The next load takes 3 seconds." },
  { mode: "empty", label: "Return nothing", says: "The next load returns no items." },
];

function NextLoadControl({ loader }: { loader: { next: NextLoad; setNext: (mode: NextLoad) => void } }) {
  return (
    <div role="group" aria-label="Next load" className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-cl-text-secondary">
          <bdi>Make the next load:</bdi>
        </span>
        {MODES.map(({ mode, label }) => (
          <Button
            key={mode}
            aria-pressed={loader.next === mode}
            onClick={() => loader.setNext(loader.next === mode ? "succeed" : mode)}
            className="border border-cl-border bg-cl-bg-elevated text-cl-text aria-pressed:border-cl-accent aria-pressed:text-cl-accent pointer-coarse:min-h-11"
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="text-sm text-cl-text-secondary">
        <bdi>{MODES.find((m) => m.mode === loader.next)?.says ?? "The next load succeeds."}</bdi>
      </p>
    </div>
  );
}

interface FakeLoader<A extends unknown[], T> {
  /** What the next load will do; it goes back to "succeed" once that load settles. */
  next: NextLoad;
  setNext: (mode: NextLoad) => void;
  /** Hand this to the component: `loadOptions`, `searchOptions`, `loadChildren`, or your own fetch. */
  load: (...args: A) => Promise<T[]>;
  /** Hand this to the component's `onLoadError`: it sets `error`, and the next good load clears it. */
  onLoadError: (error: unknown) => void;
  /** What to show in the field's `errorMessage` after a failed load; null once a load succeeds. */
  error: string | null;
}

function useFakeLoader<A extends unknown[], T>(answer: (...args: A) => T[], failedText: string, latency = 400): FakeLoader<A, T> {
  const nextRef = useRef<NextLoad>("succeed");
  const [next, setNextState] = useState<NextLoad>("succeed");
  const [error, setError] = useState<string | null>(null);
  const onLoadError = useCallback(() => setError(failedText), [failedText]);
  const setNext = useCallback((mode: NextLoad) => {
    nextRef.current = mode;
    setNextState(mode);
  }, []);
  const load = useCallback(
    (...args: A) => {
      const mode = nextRef.current;
      return new Promise<T[]>((resolve, reject) => {
        setTimeout(() => {
          if (mode === "fail") reject(new Error("The server did not answer."));
          else {
            setError(null);
            resolve(mode === "empty" ? [] : answer(...args));
          }
          // After it settles, not when it starts: a re-render mid-load would
          // hand the component a new callback and cancel the load it is in.
          if (mode !== "succeed") setNext("succeed");
        }, mode === "slow" ? 3000 : latency);
      });
    },
    [answer, latency, setNext],
  );
  return { next, setNext, load, onLoadError, error };
}

export default function MultiSelectDropdownExample() {
  const toppings = useFakeLoader(answerToppings, "Couldn't load the toppings. Open the list again to retry.");
  return (
    <div className="w-full space-y-4">
      <div className="w-full sm:max-w-sm">
        <MultiSelectDropdown
          label="Toppings"
          placeholder="Choose toppings"
          loadOptions={toppings.load}
          loadOnOpen
          onLoadError={toppings.onLoadError}
          error={toppings.error !== null}
          errorMessage={toppings.error}
          loadingContent="Loading toppings…"
          emptyContent="No toppings to show."
        />
      </div>
      <NextLoadControl loader={toppings} />
    </div>
  );
}
