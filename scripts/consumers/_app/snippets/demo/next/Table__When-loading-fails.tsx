"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@chumlab/ui/button";
import { Table } from "@chumlab/ui/table";
import type { ColumnDef } from "@tanstack/react-table";

interface Order {
  id: string;
  customer: string;
  total: string;
}

const answerOrders = (): Order[] => [
  { id: "1042", customer: "Ada Lovelace", total: "€120.00" },
  { id: "1043", customer: "Grace Hopper", total: "€86.50" },
  { id: "1044", customer: "Katherine Johnson", total: "€240.10" },
];

const orderColumns: ColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "total", header: "Total" },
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

export default function TableExample() {
  const orders = useFakeLoader(answerOrders, "Couldn't load the orders.");
  const [orderRows] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [, setOrderAttempt] = useState(0);
  const reloadOrders = () => {
    setOrdersLoading(true);
    setOrderAttempt((n) => n + 1);
  };
  return (
    <div className="w-full space-y-4">
      <Table
        columns={orderColumns}
        data={orderRows}
        loading={ordersLoading}
        shimmerCount={3}
        getRowId={(row) => row.id}
        emptyContent={
          orders.error ? (
            <div role="alert" className="space-y-3 py-4 text-center">
              <p className="text-sm text-cl-text">
                {orders.error}
              </p>
              <Button
                onClick={reloadOrders}
                className="border border-cl-border bg-cl-bg-elevated text-cl-text"
              >
                Try again
              </Button>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-cl-text-secondary">No orders yet.</p>
          )
        }
      />
      <div className="flex flex-wrap items-start gap-4">
        <NextLoadControl loader={orders} />
        <Button
          onClick={reloadOrders}
          className="border border-cl-border bg-cl-bg-elevated text-cl-text"
        >
          Reload
        </Button>
      </div>
    </div>
  );
}
