import { useEffect, useId, useState } from "react";
import { Section, CodeBlock, DemoWrapper } from "./components/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";

/** Inline code in the guides' prose. */
/** `whitespace-nowrap`: a token in prose never breaks at its hyphens ("--cl-" read as "-" then "-cl-"). */
const CODE = "font-mono text-[12px] text-accent whitespace-nowrap";

/**
 * Body copy. `dir="auto"` so an English sentence keeps its full stop and its
 * leading code run at the right ends when the demo direction is RTL.
 */
const NOTE = "mt-4 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right";

const AnimationDemo = () => {
  return (
    <div className="space-y-12">
      <header>
        <div className="eyebrow mb-3">Guides</div>
        <div className="rule rule-t mb-8" />
        <h1
          dir="auto"
          className="font-sans font-medium text-fg mb-5 leading-[1.05] rtl:text-right"
          style={{
            fontSize: "clamp(36px, 6vw, 56px)",
            letterSpacing: "-0.03em",
          }}
        >
          Animation.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Built-in transitions, easing curves you can override, and how to
          plug in your own motion library without fighting our defaults.
        </p>
      </header>

      <Section
        title="Defaults"
        description="Every animated primitive ships with sensible defaults — quick, never bouncy."
      >
        {/* `dir="auto"` goes on a span inside each item, not on the list: a
            list that resolved to left-to-right put its markers on the left
            while `rtl:text-right` pushed the text to the right edge. */}
        <ul className="space-y-2 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl list-disc ps-5 marker:text-accent rtl:text-right">
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Hover transitions</span>:{" "}
              <code className={CODE}>transition-colors</code>{" "}
              for color, background, and border; the components that pin a
              duration use{" "}
              <code className={CODE}>duration-200</code>.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Drawer slide</span>:{" "}
              <code className={CODE}>
                cubic-bezier(0.32, 0.72, 0, 1)
              </code>{" "}
              — feels like a soft material. Modal is plainer: an opacity and
              scale transition over{" "}
              <code className={CODE}>animationDuration</code>,
              200ms by default.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Accordion expand</span>: a{" "}
              <code className={CODE}>max-height</code>{" "}
              and opacity transition, 300ms{" "}
              <code className={CODE}>ease-in-out</code>{" "}
              by default. It measures: the panel reads its own{" "}
              <code className={CODE}>scrollHeight</code>{" "}
              on open, because a height transition cannot animate to{" "}
              <code className={CODE}>auto</code>.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Toast stack</span>: slide-in +
              fade over{" "}
              <code className={CODE}>animationDuration</code>,
              500ms by default; auto-dismiss and manual close share the same exit
              transition.
            </span>
          </li>
        </ul>
      </Section>

      <Section
        title="Reduced motion"
        description="Every transition collapses to instant snap-to-final-state when the user opts out."
      >
        <CodeBlock
          code={`@media (prefers-reduced-motion: reduce) {
  .my-component {
    transition: none !important;
    animation: none !important;
  }
}`}
        />
        <p dir="auto" className={NOTE}>
          You don&rsquo;t need to wire this up yourself — Chumlab UI honours
          the OS preference automatically. Custom CSS you write on top of
          a primitive should follow the same rule.
        </p>
      </Section>

      <Section
        title="Bring your own motion"
        description="Use Framer Motion, Motion One, or anything else by passing className or rendering inside a motion wrapper."
      >
        <CodeBlock
          code={`import { motion } from "framer-motion";
import { Modal } from "@chumlab/ui";

// Modal portals to document.body, so a motion wrapper around <Modal> would
// animate an empty div. Animate inside it, and switch its own transition off.
<Modal open={open} onOpenChange={setOpen} reduceMotion>
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
  >
    ...
  </motion.div>
</Modal>`}
        />
        <p dir="auto" className={NOTE}>
          Modal, Drawer and Accordion take{" "}
          <code className={CODE}>reduceMotion</code> to drop their defaults
          entirely and <code className={CODE}>animationDuration</code> to retime
          them, so your motion library doesn&rsquo;t fight them; Toast&rsquo;s
          provider takes <code className={CODE}>animationDuration</code> too.
          Tooltip exposes neither — override its transition through{" "}
          <code className={CODE}>classes</code> instead.
        </p>
        <p dir="auto" className={NOTE}>
          With <code className={CODE}>reduceMotion</code> the dialog unmounts
          the moment it closes, so the snippet above animates the entrance
          only. For an exit, keep Modal&rsquo;s own timing — it holds the node
          for <code className={CODE}>animationDuration</code> — and restyle the
          transition through the slot, keyed off{" "}
          <code className={CODE}>data-open</code>:
        </p>
        <CodeBlock
          code={`<Modal
  open={open}
  onOpenChange={setOpen}
  animationDuration={300}
  classes={{
    content:
      "translate-y-2 data-[open]:translate-y-0 ease-[cubic-bezier(0.32,0.72,0,1)]",
  }}
>
  ...
</Modal>`}
        />
      </Section>

      <Section
        title="Keeping the node for an exit"
        description="A closed surface is unmounted. `keepMounted` keeps it in the DOM and its React state alive — but hidden with `display: none` the moment it closes, so it keeps the node, not an exit animation."
      >
        <CodeBlock
          code={`// Closed: still in the DOM, hidden with display: none in the same render.
// Nothing is held back for a transition — keepMounted does not animate an exit.
<Dropdown options={options} keepMounted />`}
        />
        <KeepMountedExample />
        <p dir="auto" className={NOTE}>
          Open and close each menu and watch its line. The first removes its
          listbox entirely; the second keeps it, inside a wrapper carrying{" "}
          <code className={CODE}>display: none</code>. That surviving node is
          what a test query, a ref held across openings, or state inside the
          menu needs. It is not an exit animation: the wrapper is hidden in the
          same render the menu closes, so a transition keyed on{" "}
          <code className={CODE}>data-state</code> has nothing visible to play
          on. For an animated close, use a surface that holds its node, as
          Modal does for its{" "}
          <code className={CODE}>animationDuration</code>. A hidden subtree is
          not laid out, but its DOM and its React tree stay in memory for every
          closed menu, so it is opt-in rather than the default.
        </p>
      </Section>
    </div>
  );
};

const KEEP_OPTIONS = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
  { value: "c", label: "Cherry" },
];

/**
 * Whether a dropdown's listbox is in the document right now, and whether it
 * shows. Watched, not counted on demand: a "count" button closed any open menu
 * on its own pointerdown, so it could only ever read the same number.
 */
const readPresence = (listboxId: string): "absent" | "hidden" | "shown" => {
  const el = typeof document === "undefined" ? null : document.getElementById(listboxId);
  if (!el) return "absent";
  return el.getClientRects().length ? "shown" : "hidden";
};

const useListboxPresence = (listboxId: string) => {
  const [state, setState] = useState(() => readPresence(listboxId));
  useEffect(() => {
    const update = () => setState(readPresence(listboxId));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden", "data-state"],
    });
    return () => observer.disconnect();
  }, [listboxId]);
  return state;
};

const PRESENCE_TEXT = {
  absent: "not in the DOM",
  hidden: "in the DOM, hidden",
  shown: "in the DOM, showing",
} as const;

const KeepMountedColumn = ({
  caption,
  keepMounted,
}: {
  caption: string;
  keepMounted?: boolean;
}) => {
  const id = useId();
  const presence = useListboxPresence(`${id}-listbox`);
  return (
    <div>
      <div id={`${id}-caption`} className="eyebrow mb-2">
        {caption}
      </div>
      <Dropdown
        id={id}
        aria-labelledby={`${id}-caption`}
        options={KEEP_OPTIONS}
        placeholder="Pick a fruit"
        keepMounted={keepMounted}
      />
      <p
        dir="auto"
        className="mt-3 text-[13px] text-fg-secondary rtl:text-right"
      >
        Listbox:{" "}
        <span className="font-mono text-[12px] text-accent">
          {PRESENCE_TEXT[presence]}
        </span>
      </p>
    </div>
  );
};

/**
 * Two identical dropdowns differing only in `keepMounted`. The difference is
 * visible only once both are closed, which is the whole point of the prop.
 */
const KeepMountedExample = () => (
  // Block, not the wrapper's default flex row: as a flex item the grid shrank
  // to its content and the old count button floated beside it.
  <DemoWrapper className="mt-6" layout="block">
    <div className="grid gap-8 md:grid-cols-2">
      <KeepMountedColumn caption="default — unmounts when closed" />
      <KeepMountedColumn caption="keepMounted — stays, hidden" keepMounted />
    </div>
  </DemoWrapper>
);

export default AnimationDemo;
