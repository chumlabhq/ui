"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pagination, type PaginationClasses } from "@chumlab/ui/pagination";

const JUMP_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

const PAGINATION_CLASSES = {
  root: "flex flex-wrap items-center gap-2",
  navTrigger: "p-1.5 sm:p-2 rounded-cl-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border border-cl-border hover:bg-cl-bg-hover text-cl-text-secondary",
  ellipsis: "px-2 select-none text-cl-text-tertiary",
  rowsPerPage: {
    trigger: "flex items-center gap-2 px-3 py-1.5 rounded-cl-md transition-colors cursor-pointer border border-cl-border bg-cl-bg-panel hover:bg-cl-bg-hover text-cl-text",
    content: "rounded-cl-md shadow-lg py-1 min-w-[64px] bg-cl-bg-panel border border-cl-border",
    icon: "w-4 h-4 transition-transform text-cl-text-secondary",
    positioner: "",
    item: "px-4 py-1.5 w-full text-start cursor-pointer transition-colors hover:bg-cl-bg-hover data-[selected]:bg-cl-accent-bg data-[selected]:text-cl-accent-hover data-[highlighted]:bg-cl-bg-hover text-cl-text",
  },
  label: "text-sm text-cl-text-secondary",
  pageInfo: "flex items-center",
} satisfies PaginationClasses;

const JumpToPageEllipsis = ({
  onValueChange,
  max,
  variant = "default",
}: {
  onValueChange: (page: number) => void;
  /** The last page, so a number past it is refused rather than clamped out of sight. */
  max: number;
  variant?: "default" | "pill" | "ghost";
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  // Escape puts focus back on the "…" it came from; a blur does not, because
  // the user has already moved somewhere else.
  const restoreFocusRef = useRef(false);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      buttonRef.current?.focus();
    }
  }, [isEditing]);

  const close = (restoreFocus: boolean) => {
    restoreFocusRef.current = restoreFocus;
    setIsEditing(false);
    setValue("");
    setInvalid(false);
  };

  const handleSubmit = () => {
    if (value.trim() === "") {
      close(true);
      return;
    }
    const page = Number(value);
    if (!Number.isInteger(page) || page < 1 || page > max) {
      setInvalid(true);
      return;
    }
    // The ellipsis this input lives in may not exist on the new page, so focus
    // goes to the page the user just jumped to.
    const nav = inputRef.current?.closest("nav");
    onValueChange(page);
    close(false);
    requestAnimationFrame(() => {
      nav?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
    });
  };

  const buttonStyles = {
    default: `shrink-0 min-w-6 px-1.5 sm:px-2.5 py-1 rounded-cl-md text-sm cursor-pointer transition-colors text-cl-text-tertiary hover:bg-cl-bg-hover hover:text-cl-text-secondary ${JUMP_FOCUS_RING}`,
    pill: `shrink-0 size-8 min-[360px]:size-9 rounded-full flex items-center justify-center text-sm cursor-pointer transition-all text-cl-text-tertiary border border-cl-border hover:bg-cl-bg-hover hover:text-cl-text-secondary ${JUMP_FOCUS_RING}`,
    ghost: `shrink-0 px-2 py-1 rounded-cl-md text-sm cursor-pointer transition-colors text-cl-text-tertiary hover:text-cl-text-secondary ${JUMP_FOCUS_RING}`,
  };

  // 16px under `sm`: iOS Safari zooms the page into any input set smaller.
  // Ghost is underline-only: appearance-none, because WebKit paints its native
  // textfield box (a filled, rounded field) under [appearance:textfield].
  const inputStyles = {
    default: "shrink-0 w-12 px-1 py-1 text-base sm:text-sm text-center rounded-cl-md outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-cl-bg-panel border border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary focus:border-cl-border-input-focus focus:ring-1 focus:ring-cl-accent-halo aria-[invalid=true]:border-cl-error",
    pill: "shrink-0 size-8 min-[360px]:size-9 text-base sm:text-sm text-center rounded-full outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-cl-bg-panel border border-cl-border-input-focus text-cl-text placeholder:text-cl-text-tertiary ring-1 ring-cl-accent-halo aria-[invalid=true]:border-cl-error",
    ghost: "shrink-0 w-10 px-1 py-1 text-base sm:text-sm text-center rounded-none border-b-2 border-t-0 border-x-0 outline-none transition-colors bg-transparent appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none border border-cl-border-input-focus text-cl-text placeholder:text-cl-text-tertiary aria-[invalid=true]:border-cl-error",
  };

  if (!isEditing) {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsEditing(true)}
        className={buttonStyles[variant]}
        aria-label="Jump to page"
      >
        &hellip;
      </button>
    );
  }

  // A refused number says why, visibly and out loud: the live region is in
  // the DOM for as long as the input is, so filling it is announced, and the
  // input points at it so the hint is read again on return.
  return (
    <span className="relative inline-flex shrink-0">
      <input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setInvalid(false);
        }}
        onKeyDown={(e) => {
          // preventDefault: an empty Enter puts focus back on the "…" inside
          // this keydown, and the same keystroke would then press it and
          // reopen the input.
          if (e.key === "Enter") {
            e.preventDefault();
            handleSubmit();
          }
          if (e.key === "Escape") close(true);
        }}
        onBlur={() => close(false)}
        className={inputStyles[variant]}
        min={1}
        max={max}
        step={1}
        aria-label={`Jump to page, 1 to ${max}`}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? hintId : undefined}
        placeholder={variant === "ghost" ? "Go" : "#"}
      />
      <span
        id={hintId}
        aria-live="polite"
        className="pointer-events-none absolute top-full start-1/2 z-10 mt-1 -translate-x-1/2 rtl:translate-x-1/2 whitespace-nowrap text-xs text-cl-error"
      >
        {invalid ? `Enter 1\u2013${max}` : ""}
      </span>
    </span>
  );
};

export default function PaginationExample() {
  const [jumpPage, setJumpPage] = useState(25);
  const [jumpPillPage, setJumpPillPage] = useState(15);
  const [jumpGhostPage, setJumpGhostPage] = useState(10);
  return (
    <div className="space-y-8 pb-3">
      <div className="space-y-3">
        <Pagination
          value={jumpPage}
          totalPages={50}
          onValueChange={setJumpPage}
          renderEllipsis={
            ({ onValueChange }) => (
              <JumpToPageEllipsis
                onValueChange={onValueChange}
                max={50}
                variant="default"
              />
            )
          }
          classes={PAGINATION_CLASSES}
        />
      </div>
      <div className="border-t pt-8 border-cl-border">
        <div className="space-y-3">
          <Pagination
            value={jumpPillPage}
            totalPages={50}
            onValueChange={setJumpPillPage}
            renderEllipsis={
              ({ onValueChange }) => (
                <JumpToPageEllipsis
                  onValueChange={onValueChange}
                  max={50}
                  variant="pill"
                />
              )
            }
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center gap-1",
              navTrigger: "p-1.5 min-[360px]:p-2 rounded-full shadow-sm transition-shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text-secondary",
              item: "size-8 min-[360px]:size-9 rounded-full shadow-sm flex items-center justify-center text-sm transition-shadow cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover",
              list: "flex items-center gap-1",
              navIcon: "w-4 h-4 text-cl-text-secondary",
            }}
          />
        </div>
      </div>
      <div className="border-t pt-8 border-cl-border">
        <div className="space-y-3">
          <Pagination
            value={jumpGhostPage}
            totalPages={30}
            onValueChange={setJumpGhostPage}
            renderEllipsis={
              ({ onValueChange }) => (
                <JumpToPageEllipsis
                  onValueChange={onValueChange}
                  max={30}
                  variant="ghost"
                />
              )
            }
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex items-center",
              navTrigger: "p-1.5 rounded-cl-md border border-transparent transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:bg-cl-bg-hover text-cl-text-secondary",
              item: "min-w-[36px] h-9 rounded-cl-md border border-transparent flex items-center justify-center text-sm font-medium transition-colors cursor-pointer text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover",
              list: "flex items-center gap-1",
              navIcon: "w-4 h-4",
            }}
          />
        </div>
      </div>
    </div>
  );
}
