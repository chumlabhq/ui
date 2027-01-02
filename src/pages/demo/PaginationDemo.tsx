import type { PaginationClasses } from "../../components/Pagination/index.js";
import {
  useState,
  useRef,
  useEffect,
  useId } from "react";
import { Pagination } from "../../components/Pagination/index.js";
import { Button } from "../../components/Button/index.js";
import { useTheme } from "./ThemeContext.js";
import {
  DocsHero,
  Section,
  DemoWrapper,
  DemoLabel,
  DocControlledPattern,
  DocEdgeCases,
  DocDoDont,
  ComponentDocs,
  ComponentAnatomy,
  CopyPasteBlock,
  SetupNote,
} from "./components/index.js";
import { PhoneFrame } from "./components/PhoneFrame.js";

const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10 19l-7-7m0 0l7-7m-7 7h18"
    />
  </svg>
);

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14 5l7 7m0 0l-7 7m7-7H3"
    />
  </svg>
);

const CaretDownIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

const DoubleArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
    />
  </svg>
);

const DoubleArrowRightIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 5l7 7-7 7M5 5l7 7-7 7"
    />
  </svg>
);

const JUMP_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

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
    default: `shrink-0 w-12 px-1 py-1 text-base sm:text-sm text-center rounded-cl-md outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-cl-bg-panel border border-cl-border-input text-cl-text placeholder:text-cl-text-tertiary focus:border-cl-border-input-focus focus:ring-1 focus:ring-cl-accent-halo aria-[invalid=true]:border-cl-error`,
    pill: `shrink-0 size-8 min-[360px]:size-9 text-base sm:text-sm text-center rounded-full outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-cl-bg-panel border border-cl-border-input-focus text-cl-text placeholder:text-cl-text-tertiary ring-1 ring-cl-accent-halo aria-[invalid=true]:border-cl-error`,
    ghost: `shrink-0 w-10 px-1 py-1 text-base sm:text-sm text-center rounded-none border-b-2 border-t-0 border-x-0 outline-none transition-colors bg-transparent appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none border border-cl-border-input-focus text-cl-text placeholder:text-cl-text-tertiary aria-[invalid=true]:border-cl-error`,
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

/** The page's shared Pagination styling, which the examples below spread and override. */
const PAGINATION_CLASSES = {
  root: "flex flex-wrap items-center gap-2",
  navTrigger: `p-1.5 sm:p-2 rounded-cl-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border border-cl-border hover:bg-cl-bg-hover text-cl-text-secondary`,
  ellipsis: `px-2 select-none text-cl-text-tertiary`,
  rowsPerPage: {
    trigger: `flex items-center gap-2 px-3 py-1.5 rounded-cl-md transition-colors cursor-pointer border border-cl-border bg-cl-bg-panel hover:bg-cl-bg-hover text-cl-text`,
    content: `rounded-cl-md shadow-lg py-1 min-w-[64px] bg-cl-bg-panel border border-cl-border`,
    icon: `w-4 h-4 transition-transform text-cl-text-secondary`,
    positioner: "",
    item: `px-4 py-1.5 w-full text-start cursor-pointer transition-colors hover:bg-cl-bg-hover data-[selected]:bg-cl-accent-bg data-[selected]:text-cl-accent-hover data-[highlighted]:bg-cl-bg-hover text-cl-text`,
  },
  label: `text-sm text-cl-text-secondary`,
  pageInfo: "flex items-center",
} satisfies PaginationClasses;

const getClasses = () => ({
  card: `rounded-cl-lg p-5 bg-cl-bg-elevated`,
  kbd: `px-2 py-1 rounded-cl-md text-[11px] font-mono min-w-[2.5rem] text-center font-medium bg-cl-bg-elevated border border-cl-border text-cl-text-secondary`,
  label: `text-xs font-medium text-cl-text-tertiary`,
  note: `mt-3 p-3 rounded-cl-md text-xs bg-cl-bg-elevated border border-cl-border text-cl-accent`,
  btn: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-bg-elevated text-cl-text border border-cl-border hover:border-cl-border-input-hover hover:bg-cl-bg-hover cursor-pointer`,
  btnPrimary: `px-3 py-1.5 text-xs font-medium rounded-cl-md transition-colors bg-cl-text text-cl-bg hover:opacity-90`,
});

const PaginationDemo = () => {
  const { isDarkMode: dark } = useTheme();
  const c = getClasses();
  const paginationRef = useRef<HTMLElement>(null);
  const [refNote, setRefNote] = useState("");
  const [valueLog, setValueLog] = useState<number[]>([]);

  // Each demo section gets its own independent state
  const [basicPage, setBasicPage] = useState(1);
  const [rowsPage, setRowsPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [manyPagesPage, setManyPagesPage] = useState(1);
  const [sibling2Page, setSibling2Page] = useState(5);
  const [jumpPage, setJumpPage] = useState(25);
  const [jumpPillPage, setJumpPillPage] = useState(15);
  const [jumpGhostPage, setJumpGhostPage] = useState(10);
  const [pageInfoPage, setPageInfoPage] = useState(1);
  const [pageInfoRowsPerPage, setPageInfoRowsPerPage] = useState(10);
  const [reorderedPage, setReorderedPage] = useState(1);
  const [reorderedRowsPerPage, setReorderedRowsPerPage] = useState(10);
  const [externalPage, setExternalPage] = useState(1);
  const [externalRows, setExternalRows] = useState(10);
  const [i18nPage, setI18nPage] = useState(1);
  const [i18nRowsPerPage, setI18nRowsPerPage] = useState(10);
  const [customIconsPage, setCustomIconsPage] = useState(1);
  const [customIconsRowsPerPage, setCustomIconsRowsPerPage] = useState(10);
  const [doubleArrowPage, setDoubleArrowPage] = useState(1);
  const [customRowsPage, setCustomRowsPage] = useState(1);
  const [customRowsPerPage, setCustomRowsPerPage] = useState(20);
  const [dropdownUpPage, setDropdownUpPage] = useState(1);
  const [dropdownUpRowsPerPage, setDropdownUpRowsPerPage] = useState(10);
  const [dropdownDownPage, setDropdownDownPage] = useState(1);
  const [dropdownDownRowsPerPage, setDropdownDownRowsPerPage] = useState(10);
  const [styledPage, setStyledPage] = useState(1);
  const [styledRowsPerPage, setStyledRowsPerPage] = useState(10);
  const [dataAttrPage, setDataAttrPage] = useState(3);
  const [minimalPage, setMinimalPage] = useState(1);
  const [compactPage, setCompactPage] = useState(1);
  const [edgeSinglePage, setEdgeSinglePage] = useState(1);
  const [edgeBoundaryPage, setEdgeBoundaryPage] = useState(1);
  const [refPage, setRefPage] = useState(1);
  const [zIndexPage, setZIndexPage] = useState(1);
  const [zIndexRowsPerPage, setZIndexRowsPerPage] = useState(10);
  const [zIndexValue, setZIndexValue] = useState<number | undefined>(100);
  const [zIndexHost, setZIndexHost] = useState<HTMLDivElement | null>(null);
  const [valuePage, setValuePage] = useState(1);

  return (
    <div className="space-y-10">
      <DocsHero
        title="Pagination"
        description="A flexible, accessible pagination component with optional rows-per-page selector, custom ellipsis rendering, page info display, section reordering, i18n support, and extensive class-driven styling via the classes prop."
        code={`import { Pagination } from "@chumlab/ui/pagination";`}
      />

      <SetupNote />

      <ComponentAnatomy name="Pagination" />

      <Section
        title="Basic Usage"
        description="Minimal setup with value, totalPages, and onValueChange."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Pagination
            value={basicPage}
            totalPages={5}
            onValueChange={setBasicPage}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="With Rows Per Page"
        description="Enable the rows-per-page selector with showRowsPerPage, rowsPerPage, and onRowsPerPageChange."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={rowsPage}
            totalPages={Math.ceil(100 / rowsPerPage)}
            rowsPerPage={rowsPerPage}
            onValueChange={setRowsPage}
            onRowsPerPageChange={(rows) => {
              setRowsPerPage(rows);
              setRowsPage(1);
            }}
            showRowsPerPage
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center justify-between gap-4",
            }}
          />
        </DemoWrapper>
      </Section>

      <Section
        title="Many Pages & Sibling Count"
        description="Ellipsis appear automatically for large page counts. Use siblingCount to control how many pages surround the current one."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="space-y-8">
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>siblingCount=1 (default)</DemoLabel>
              <Pagination
                value={manyPagesPage}
                totalPages={50}
                siblingCount={1}
                onValueChange={setManyPagesPage}
                classes={PAGINATION_CLASSES}
              />
            </div>
            <div
              className="border-t pt-8 border-cl-border"
            >
              <div className="space-y-3">
                <DemoLabel isDarkMode={dark}>siblingCount=2</DemoLabel>
                <Pagination
                  value={sibling2Page}
                  totalPages={30}
                  siblingCount={2}
                  onValueChange={setSibling2Page}
                  classes={PAGINATION_CLASSES}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Custom Ellipsis (Jump to Page)"
        description="Replace the default ellipsis with interactive content via renderEllipsis. Click an ellipsis to type a page number and press Enter."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="space-y-8 pb-3">
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>Default - bordered input</DemoLabel>
              <Pagination
                value={jumpPage}
                totalPages={50}
                onValueChange={setJumpPage}
                renderEllipsis={({ onValueChange }) => (
                  <JumpToPageEllipsis
                    onValueChange={onValueChange}
                    max={50}
                    variant="default"
                  />
                )}
                classes={PAGINATION_CLASSES}
              />
            </div>
            <div
              className="border-t pt-8 border-cl-border"
            >
              <div className="space-y-3">
                <DemoLabel isDarkMode={dark}>
                  Pill - circular input matching pill-style buttons
                </DemoLabel>
                <Pagination
                  value={jumpPillPage}
                  totalPages={50}
                  onValueChange={setJumpPillPage}
                  renderEllipsis={({ onValueChange }) => (
                    <JumpToPageEllipsis
                      onValueChange={onValueChange}
                      max={50}
                      variant="pill"
                    />
                  )}
                  classes={{
                    ...PAGINATION_CLASSES,
                    root: "flex flex-wrap items-center gap-1",
                    navTrigger: `p-1.5 min-[360px]:p-2 rounded-full shadow-sm transition-shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text-secondary`,
                    item: `size-8 min-[360px]:size-9 rounded-full shadow-sm flex items-center justify-center text-sm transition-shadow cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover`,
                    list: "flex items-center gap-1",
                    navIcon: "w-4 h-4 text-cl-text-secondary",
                  }}
                />
              </div>
            </div>
            <div
              className="border-t pt-8 border-cl-border"
            >
              <div className="space-y-3">
                <DemoLabel isDarkMode={dark}>
                  Ghost - underline-only input for minimal styles
                </DemoLabel>
                <Pagination
                  value={jumpGhostPage}
                  totalPages={30}
                  onValueChange={setJumpGhostPage}
                  renderEllipsis={({ onValueChange }) => (
                    <JumpToPageEllipsis
                      onValueChange={onValueChange}
                      max={30}
                      variant="ghost"
                    />
                  )}
                  classes={{
                    ...PAGINATION_CLASSES,
                    root: "flex items-center",
                    navTrigger: `p-1.5 rounded-cl-md border border-transparent transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:bg-cl-bg-hover text-cl-text-secondary`,
                    item: `min-w-[36px] h-9 rounded-cl-md border border-transparent flex items-center justify-center text-sm font-medium transition-colors cursor-pointer text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover`,
                    list: "flex items-center gap-1",
                    navIcon: "w-4 h-4",
                  }}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      <Section
        title="Page Info Display"
        description='Use renderPageInfo to show contextual information like "Page X of Y" between sections.'
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={pageInfoPage}
            totalPages={Math.ceil(100 / pageInfoRowsPerPage)}
            rowsPerPage={pageInfoRowsPerPage}
            onValueChange={setPageInfoPage}
            onRowsPerPageChange={(rows) => {
              setPageInfoRowsPerPage(rows);
              setPageInfoPage(1);
            }}
            showRowsPerPage
            renderPageInfo={({ value, totalPages, rowsPerPage: rpp }) => (
              <span
                className={`text-sm tabular-nums text-cl-text-secondary`}
              >
                Page {value} of {totalPages}
                {rpp ? ` (${rpp} per page)` : ""}
              </span>
            )}
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center justify-between gap-4",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Section Reordering ───────────────────────────────────────── */}
      <Section
        title="Section Reordering"
        description="Use sectionOrder to control the layout. Here, navigation is first and the rows selector is last."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={reorderedPage}
            totalPages={Math.ceil(100 / reorderedRowsPerPage)}
            rowsPerPage={reorderedRowsPerPage}
            onValueChange={setReorderedPage}
            onRowsPerPageChange={(rows) => {
              setReorderedRowsPerPage(rows);
              setReorderedPage(1);
            }}
            showRowsPerPage
            sectionOrder={["nav", "pageInfo", "selector"]}
            renderPageInfo={({ value, totalPages }) => (
              <span
                className={`text-sm tabular-nums text-cl-text-secondary`}
              >
                {value} / {totalPages}
              </span>
            )}
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center justify-between gap-4",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── External Rows Control ────────────────────────────────────── */}
      <Section
        title="External Rows Control"
        description="Manage rows-per-page with your own UI by omitting showRowsPerPage and controlling totalPages externally."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-sm font-medium text-cl-text-secondary`}
              >
                Items per page:
              </span>
              {[10, 25, 50, 100].map((r) => (
                <Button
                  key={r}
                  size="md"
                  onClick={() => {
                    setExternalRows(r);
                    setExternalPage(1);
                  }}
                  className={`rounded-cl-md border ${
                    externalRows === r
                      ? "bg-cl-accent text-cl-on-accent border-cl-border-input-focus"
                      : "border-cl-border text-cl-text hover:bg-cl-bg-hover"
                  }`}
                >
                  {r}
                </Button>
              ))}
            </div>
            <Pagination
              value={externalPage}
              totalPages={Math.ceil(200 / externalRows)}
              onValueChange={setExternalPage}
              classes={PAGINATION_CLASSES}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── i18n / Custom Labels ─────────────────────────────────────── */}
      <Section
        title="i18n / Custom Labels"
        description="Customize all visible text with rowsPerPagePrefix, rowsPerPageSuffix, and dropdownAriaLabel for internationalization."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={i18nPage}
            totalPages={Math.ceil(100 / i18nRowsPerPage)}
            rowsPerPage={i18nRowsPerPage}
            onValueChange={setI18nPage}
            onRowsPerPageChange={(rows) => {
              setI18nRowsPerPage(rows);
              setI18nPage(1);
            }}
            showRowsPerPage
            rowsPerPagePrefix="Afficher"
            rowsPerPageSuffix="lignes"
            dropdownAriaLabel="Lignes par page"
            paginationAriaLabel="Navigation des pages"
            prevAriaLabel="Page pr\u00e9c\u00e9dente"
            nextAriaLabel="Page suivante"
            pageAriaLabel={(page) => `Page ${page}`}
            renderPageInfo={({ value, totalPages }) => (
              <span
                className={`text-sm text-cl-text-secondary`}
              >
                Page {value} sur {totalPages}
              </span>
            )}
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center justify-between gap-4",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Custom Icons ─────────────────────────────────────────────── */}
      <Section
        title="Custom Icons"
        description="Pass icons as elements via prevIcon, nextIcon, and dropdownIcon. Each is rendered as given, so a directional icon has to mirror itself in right-to-left layouts: add rtl:-scale-x-100, as these do."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="space-y-8">
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>
                Component functions (ArrowLeft / ArrowRight / CaretDown)
              </DemoLabel>
              <Pagination
                value={customIconsPage}
                totalPages={Math.ceil(100 / customIconsRowsPerPage)}
                rowsPerPage={customIconsRowsPerPage}
                onValueChange={setCustomIconsPage}
                onRowsPerPageChange={(rows) => {
                  setCustomIconsRowsPerPage(rows);
                  setCustomIconsPage(1);
                }}
                showRowsPerPage
                prevIcon={<ArrowLeftIcon className="w-5 h-5 text-cl-accent rtl:-scale-x-100" />}
                nextIcon={<ArrowRightIcon className="w-5 h-5 text-cl-accent rtl:-scale-x-100" />}
                dropdownIcon={<CaretDownIcon className="w-4 h-4" />}
                classes={{
                  ...PAGINATION_CLASSES,
                  root: "flex flex-wrap items-center justify-between gap-4",
                  navTrigger: `p-2 rounded-cl-md border transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border-cl-border-input-focus bg-cl-accent-bg hover:bg-cl-accent-bg-hover text-cl-accent-hover`,
                  navIcon: "w-5 h-5 text-cl-accent",
                }}
              />
            </div>
            <div
              className="border-t pt-8 border-cl-border"
            >
              <div className="space-y-3">
                <DemoLabel isDarkMode={dark}>
                  ReactNode elements (DoubleArrowLeft / DoubleArrowRight)
                </DemoLabel>
                <div className="flex justify-center">
                  <Pagination
                    value={doubleArrowPage}
                    totalPages={20}
                    onValueChange={setDoubleArrowPage}
                    prevIcon={
                      <DoubleArrowLeftIcon
                        className={`w-5 h-5 text-cl-success rtl:-scale-x-100`}
                      />
                    }
                    nextIcon={
                      <DoubleArrowRightIcon
                        className={`w-5 h-5 text-cl-success rtl:-scale-x-100`}
                      />
                    }
                    classes={{
                      ...PAGINATION_CLASSES,
                      navTrigger: `p-2 rounded-full border transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border-cl-success bg-cl-success-bg hover:bg-cl-success/15`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Custom Row Options ───────────────────────────────────────── */}
      <Section
        title="Custom Row Options & Label"
        description="Provide custom values via rowOptions and change the label with rowsPerPageSuffix."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={customRowsPage}
            totalPages={Math.ceil(200 / customRowsPerPage)}
            rowsPerPage={customRowsPerPage}
            rowOptions={[20, 40, 60, 80, 100]}
            onValueChange={setCustomRowsPage}
            onRowsPerPageChange={(rows) => {
              setCustomRowsPerPage(rows);
              setCustomRowsPage(1);
            }}
            showRowsPerPage
            rowsPerPageSuffix="items"
            classes={{
              ...PAGINATION_CLASSES,
              root: "flex flex-wrap items-center justify-between gap-4",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Dropdown Position ────────────────────────────────────────── */}
      <Section
        title="Dropdown Position"
        description="Control whether the rows-per-page dropdown opens upward (default) or downward with the dropdownSide prop."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="space-y-8">
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>dropdownSide="top" (default)</DemoLabel>
              <Pagination
                value={dropdownUpPage}
                totalPages={Math.ceil(100 / dropdownUpRowsPerPage)}
                rowsPerPage={dropdownUpRowsPerPage}
                onValueChange={setDropdownUpPage}
                onRowsPerPageChange={(rows) => {
                  setDropdownUpRowsPerPage(rows);
                  setDropdownUpPage(1);
                }}
                showRowsPerPage
                dropdownSide="top"
                classes={{
                  ...PAGINATION_CLASSES,
                  root: "flex flex-wrap items-center justify-between gap-4",
                }}
              />
            </div>
            <div
              className="border-t pt-8 border-cl-border"
            >
              <div className="space-y-3">
                <DemoLabel isDarkMode={dark}>dropdownSide="bottom"</DemoLabel>
                <Pagination
                  value={dropdownDownPage}
                  totalPages={Math.ceil(100 / dropdownDownRowsPerPage)}
                  rowsPerPage={dropdownDownRowsPerPage}
                  onValueChange={setDropdownDownPage}
                  onRowsPerPageChange={(rows) => {
                    setDropdownDownRowsPerPage(rows);
                    setDropdownDownPage(1);
                  }}
                  showRowsPerPage
                  dropdownSide="bottom"
                  classes={{
                    ...PAGINATION_CLASSES,
                    root: "flex flex-wrap items-center justify-between gap-4",
                  }}
                />
              </div>
            </div>
          </div>
        </DemoWrapper>
        <div className={c.note}>
          The dropdown is rendered via a React Portal into document.body, so it
          is never clipped by overflow: hidden ancestors. The component handles
          positioning and z-index via inline styles. It uses role="listbox" with
          aria-activedescendant for keyboard navigation.
        </div>
      </Section>

      {/* ─── Pill Style ───────────────────────────────────────────────── */}
      <Section
        title="Pill Style"
        description="Rounded pill-shaped buttons with shadows for a modern, elevated look."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={styledPage}
            totalPages={10}
            rowsPerPage={styledRowsPerPage}
            onValueChange={setStyledPage}
            onRowsPerPageChange={(rows) => {
              setStyledRowsPerPage(rows);
              setStyledPage(1);
            }}
            showRowsPerPage
            classes={{
              ...PAGINATION_CLASSES,
              root: `flex flex-wrap items-center justify-between gap-4 sm:gap-6 px-3 py-4 sm:p-4 rounded-cl-lg bg-cl-bg-hover`,
              row: "flex items-center gap-1",
              navTrigger: `p-[5px] min-[384px]:p-2 rounded-full shadow-sm hover:shadow transition-shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text-secondary`,
              item: `size-7 min-[384px]:size-10 text-sm min-[384px]:text-base rounded-full shadow-sm hover:shadow transition-shadow flex items-center justify-center cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover`,
              list: "flex items-center gap-1",
              rowsPerPage: {
                trigger: `flex items-center gap-2 px-4 py-2 rounded-full shadow-sm hover:shadow transition-shadow cursor-pointer bg-cl-bg-panel border border-cl-border text-cl-text`,
                content: `rounded-cl-lg shadow-lg py-2 min-w-[80px] bg-cl-bg-panel border border-cl-border`,
                icon: `w-4 h-4 text-cl-text-secondary`,
                item: `px-4 py-2 w-full text-start cursor-pointer transition-colors hover:bg-cl-accent/10 data-[selected]:bg-cl-accent-bg data-[selected]:text-cl-accent-hover data-[highlighted]:bg-cl-accent/10 text-cl-text`,
              },
              label: `text-sm font-medium text-cl-text-secondary`,
              ellipsis: `px-2 text-cl-text-tertiary`,
              navIcon: "w-4 h-4 min-[384px]:w-5 min-[384px]:h-5 text-cl-text-secondary",
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Data-Attribute Styling ───────────────────────────────────── */}
      <Section
        title="Data-Attribute Styling"
        description="Use a single classes.item string with data-[active]: variants instead of separate active/inactive classes."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Pagination
            value={dataAttrPage}
            totalPages={10}
            onValueChange={setDataAttrPage}
            classes={{
              ...PAGINATION_CLASSES,
              navTrigger: `p-2 rounded-cl-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:bg-cl-bg-hover text-cl-text-secondary`,
              item: `px-3 py-1 rounded-cl-md transition-colors cursor-pointer text-cl-text-secondary hover:bg-cl-bg-hover data-[active]:bg-cl-accent data-[active]:text-cl-on-accent data-[active]:hover:bg-cl-accent/90 hover:text-cl-text`,
            }}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Minimal / Borderless ─────────────────────────────────────── */}
      <Section
        title="Minimal / Borderless"
        description="A clean, borderless style using only background and text color transitions."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex justify-center">
            <Pagination
              value={minimalPage}
              totalPages={12}
              onValueChange={setMinimalPage}
              classes={{
                ...PAGINATION_CLASSES,
                root: "flex items-center",
                navTrigger: `p-1.5 rounded-cl-md border border-transparent transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:bg-cl-bg-hover text-cl-text-secondary`,
                item: `min-w-[36px] h-9 rounded-cl-md border border-transparent flex items-center justify-center text-sm font-medium transition-colors cursor-pointer text-cl-text-secondary hover:bg-cl-bg-hover hover:text-cl-text data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover`,
                ellipsis: `px-2 text-cl-text-tertiary`,
                list: "flex items-center gap-1",
                navIcon: "w-4 h-4",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Compact ──────────────────────────────────────────────────── */}
      <Section
        title="Compact"
        description="Smaller sizing for tight spaces like card footers or sidebars."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="flex justify-center">
            <Pagination
              value={compactPage}
              totalPages={8}
              onValueChange={setCompactPage}
              classes={{
                ...PAGINATION_CLASSES,
                root: "flex items-center gap-0.5",
                navTrigger: `p-1 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:bg-cl-bg-hover text-cl-text-secondary`,
                item: `min-w-6 px-2 py-0.5 text-sm rounded transition-colors cursor-pointer hover:bg-cl-bg-hover text-cl-text-chrome data-[active]:bg-cl-accent-bg data-[active]:text-cl-accent-hover data-[active]:border data-[active]:border-cl-accent data-[active]:hover:text-cl-accent-hover`,
                list: "flex items-center gap-0.5",
                ellipsis: `px-1.5 text-sm text-cl-text-tertiary`,
                navIcon: "w-3.5 h-3.5",
              }}
            />
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Boundary Conditions ──────────────────────────────────────── */}
      <Section
        title="Boundary Conditions"
        description="Demonstrating zero pages, a single page, and disabled boundary states."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>totalPages=0</DemoLabel>
              <Pagination
                value={1}
                totalPages={0}
                onValueChange={() => {}}
                classes={PAGINATION_CLASSES}
              />
              <p className={c.label}>Both buttons disabled, no page buttons</p>
            </div>
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>totalPages=1</DemoLabel>
              <Pagination
                value={edgeSinglePage}
                totalPages={1}
                onValueChange={setEdgeSinglePage}
                classes={PAGINATION_CLASSES}
              />
              <p className={c.label}>
                Both buttons disabled, single active page
              </p>
            </div>
            <div className="space-y-3">
              <DemoLabel isDarkMode={dark}>First & last page</DemoLabel>
              <Pagination
                value={edgeBoundaryPage}
                totalPages={3}
                onValueChange={setEdgeBoundaryPage}
                classes={PAGINATION_CLASSES}
              />
              <p className={c.label}>
                Navigate to page 1 or 3 to see disabled states
              </p>
            </div>
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Ref Forwarding ───────────────────────────────────────────── */}
      <Section
        title="Ref Forwarding & HTML Attributes"
        description="Forward a ref to the nav element and pass any standard HTML attributes via rest props."
        isDarkMode={dark}
      >
        <div className="mb-3 flex gap-2">
          <button
            className={c.btn}
            onClick={() => {
              paginationRef.current?.focus();
              // The ref always landed and always worked; a nav with
              // tabIndex={-1} taking programmatic focus simply paints nothing,
              // so the section read as broken. Say what got focused.
              const el = document.activeElement as HTMLElement | null;
              setRefNote(
                el === paginationRef.current
                  ? `focus is on <${el?.tagName.toLowerCase()} id="${el?.id}">`
                  : "focus did not move",
              );
            }}
          >
            Focus pagination via ref
          </button>
          <button
            className={c.btn}
            onClick={() => {
              const el = document.getElementById("ref-demo-pagination");
              if (!el) {
                setRefNote("no element with that id");
                return;
              }
              // Was `el.style.outline = "2px solid var(--cl-accent)"`, and it
              // painted nothing: a custom property that does not resolve makes
              // the whole shorthand invalid at computed-value time, so
              // outline-style fell back to `none` and the computed width to
              // 0px. Measured exactly that. A compiled class cannot fail that
              // way, and the point of the section is that the id reached the
              // DOM, which this shows just as well.
              el.classList.add("ring-2", "ring-cl-accent", "ring-offset-2", "rounded-cl-md");
              setRefNote("found by id, highlighted for 1.5s");
              setTimeout(() => {
                el.classList.remove("ring-2", "ring-cl-accent", "ring-offset-2", "rounded-cl-md");
              }, 1500);
            }}
          >
            Highlight via id
          </button>
        </div>
        <p className="mb-3 text-sm text-cl-text-secondary" role="status" aria-live="polite">
          {refNote || "Nothing yet — press a button above."}
        </p>
        <DemoWrapper isDarkMode={dark} layout="block">
          <Pagination
            ref={paginationRef}
            id="ref-demo-pagination"
            data-section="footer"
            tabIndex={-1}
            value={refPage}
            totalPages={5}
            onValueChange={setRefPage}
            className={`px-1.5 py-3 sm:p-3 rounded-cl-md transition-all focus:bg-cl-accent-surface`}
            classes={PAGINATION_CLASSES}
          />
        </DemoWrapper>
      </Section>

      {/* ─── Dropdown Z-Index ─────────────────────────────────────────── */}
      <Section
        title="Dropdown Z-Index"
        description="Use dropdownZIndex to control the stacking order of the rows-per-page dropdown when it overlaps other elements. Here a bar at z-index 60 sits above the default dropdown layer of 50: open the menu under each setting. portalContainer keeps the menu inside the example's isolated box."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <div ref={setZIndexHost} className="isolate flex flex-col gap-4">
            <div className="relative z-[60] flex h-14 items-center rounded-cl-md px-4 text-sm font-medium shadow-md bg-cl-bg-panel border border-cl-border text-cl-text-secondary">
              Sticky bar, z-index 60
            </div>
            <Pagination
              value={zIndexPage}
              totalPages={10}
              onValueChange={setZIndexPage}
              showRowsPerPage
              rowsPerPage={zIndexRowsPerPage}
              onRowsPerPageChange={(rows) => {
                setZIndexRowsPerPage(rows);
                setZIndexPage(1);
              }}
              dropdownZIndex={zIndexValue}
              portalContainer={zIndexHost}
              classes={{
                ...PAGINATION_CLASSES,
                root: "flex flex-wrap items-center justify-between gap-4",
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dropdown layer">
            {[undefined, 100].map((z) => (
              <Button
                key={z ?? "default"}
                size="md"
                aria-pressed={zIndexValue === z}
                onClick={() => setZIndexValue(z)}
                className={`rounded-cl-md border ${
                  zIndexValue === z
                    ? "bg-cl-accent text-cl-on-accent border-cl-border-input-focus"
                    : "border-cl-border text-cl-text hover:bg-cl-bg-hover"
                }`}
              >
                {z === undefined ? "Default (50)" : `dropdownZIndex={${z}}`}
              </Button>
            ))}
          </div>
        </DemoWrapper>
      </Section>

      {/* ─── Disabled State ─────────────────────────────────────────── */}
      <Section
        title="Disabled State"
        description="Use the disabled prop to prevent user interaction with the pagination controls."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark}>
          <Pagination
            value={3}
            totalPages={10}
            onValueChange={() => {}}
            disabled
          />
        </DemoWrapper>
      </Section>

      {/* ─── onValueChange Callback ───────────────────────────────────── */}
      <Section
        title="onValueChange Callback"
        description="Use value and onValueChange to control the active page. Pair with defaultValue for uncontrolled usage."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="flex-col">
          <Pagination
            value={valuePage}
            totalPages={10}
            onValueChange={(page) => {
              setValuePage(page);
              setValueLog((prev) => [...prev.slice(-4), page]);
            }}
            classes={PAGINATION_CLASSES}
          />
          {/* A callback section with nothing rendering what the callback got
              cannot fail visibly: the handler could be dropped entirely and the
              section would look the same. */}
          <p className="text-sm text-cl-text-secondary" role="status" aria-live="polite" data-demo-action>
            {valueLog.length
              ? `onValueChange received: ${valueLog.join(" → ")}`
              : "onValueChange has not fired yet — pick a page."}
          </p>
        </DemoWrapper>
      </Section>

      {/* ─── Uncontrolled ────────────────────────────────────────────────── */}
      <Section
        title="Uncontrolled"
        description="defaultValue sets the first page; after that the pagination keeps its own, with no state in the page."
        isDarkMode={dark}
      >
        <DemoWrapper isDarkMode={dark} layout="block">
          <Pagination defaultValue={3} totalPages={12} />
        </DemoWrapper>
      </Section>

      {/* ─── At phone width ──────────────────────────────────────────────── */}
      <Section
        title="At phone width"
        codeless="the same component at phone width, in a frame; its code is in the sections above"
      >
        <PhoneFrame
          route="/preview/Pagination/phone"
          // One 38 px row under 16 px padding: the default 640 px frame was
          // about 560 px of empty panel.
          height={72}
          lookFor="Page 118 of 240 steps down to the first page, the current one and the last, with previous and next on the same row."
        />
      </Section>

      <ComponentDocs name="Pagination" />

      {/* ─── Accessibility ────────────────────────────────────────────── */}

      <DocControlledPattern
        isDarkMode={dark}
        summary="Wire `value`, `totalPages`, `rowsPerPage`, and handlers from your data layer. The component does not fetch; it reflects the slice you already computed."
      />
      <DocEdgeCases
        isDarkMode={dark}
        items={[
          "Zero or one total pages: hide or simplify controls per UX guidelines.",
          "Changing `rowsPerPage` should reset or clamp `value` in the parent.",
          "Large page counts may need URL sync—keep focus stable after navigation.",
        ]}
      />
      <DocDoDont
        isDarkMode={dark}
        dos={[
          "Provide `paginationAriaLabel` or root `aria-label` / `aria-labelledby`.",
          "Keep keyboard order logical for prev/next and page buttons.",
          "Announce loading states at the table level, not only inside cells.",
        ]}
        donts={[
          "Do not use pagination as the only way to reach records—offer search/filter.",
          "Do not omit disabled state for unavailable prev/next.",
          "Do not generate thousands of page buttons without ellipsis.",
        ]}
      />

      <CopyPasteBlock name="Pagination" />
    </div>
  );
};

export default PaginationDemo;
