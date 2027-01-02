import { useId, useState } from "react";
import { Section, CodeBlock, DemoWrapper } from "./components/index.js";
import { Dropdown } from "../../components/Dropdown/index.js";
import { Button } from "../../components/Button/index.js";
import { Switch } from "../../components/Switch/index.js";
import { Checkbox } from "../../components/Checkbox/index.js";

/** Inline code in the guides' prose. */
/** `whitespace-nowrap`: a token in prose never breaks at its hyphens ("--cl-" read as "-" then "-cl-"). */
const CODE = "font-mono text-[12px] text-accent whitespace-nowrap";

/**
 * Body copy. `dir="auto"` so an English sentence keeps its full stop and its
 * leading code run at the right ends when the demo direction is RTL.
 */
const NOTE = "mt-4 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right";

/** Inline text link, as on the Introduction page: accent-as-text at the hover stop (ADR 007), with a ring. */
const LINK =
  "text-cl-accent-hover underline underline-offset-2 hover:text-cl-text rounded-cl-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

const StylingDemo = () => {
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
          Styling.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Four ways to override any Chumlab UI primitive, ranked by effort,
          then two escape hatches: rendering as your own element and choosing
          where floating content mounts. Pick whichever fits your project —
          they all compose cleanly.
        </p>
      </header>

      <Section
        title="1. className"
        description="The path of least resistance. Pass a className to any primitive and it merges with the defaults."
      >
        <CodeBlock
          code={`<Button className="rounded-full bg-emerald-500 hover:bg-emerald-600">
  Subscribe
</Button>`}
        />
        <p dir="auto" className={NOTE}>
          Works with Tailwind, CSS Modules, plain CSS, or any combination.
          The library uses the Tailwind merge convention so utility
          conflicts resolve to your override &mdash; including against its own{" "}
          <code className={CODE}>cl-</code> token
          utilities, so{" "}
          <code className={CODE}>rounded-none</code>{" "}
          genuinely replaces a component&rsquo;s{" "}
          <code className={CODE}>rounded-cl-md</code>.
          You never need{" "}
          <code className={CODE}>!important</code>.
        </p>
      </Section>

      <Section
        title="2. The classes prop"
        description="When you need to target an internal element (not just the root) without ejecting."
      >
        <CodeBlock
          code={`<Modal
  classes={{
    overlay: "bg-black/85 backdrop-blur-sm",
    content: "rounded-2xl border-emerald-500/30",
    title: "font-serif italic",
  }}
>
  ...
</Modal>`}
        />
        <p dir="auto" className={NOTE}>
          Every composite primitive (Modal, Drawer, Accordion, Table,
          Pagination, etc.) exposes a typed <code className={CODE}>classes</code>{" "}
          prop with named slots. The TypeScript types tell you what slots
          are available — IDE autocompletion does the rest.
        </p>
        <p dir="auto" className={NOTE}>
          <strong className="text-fg">A plain utility you pass replaces the
          library&apos;s for that property, in every state.</strong>{" "}
          Passing{" "}
          <code className={CODE}>text-red-500</code>{" "}
          to a slot drops the library&apos;s{" "}
          <code className={CODE}>hover:text-…</code>{" "}
          and{" "}
          <code className={CODE}>data-[state=checked]:text-…</code>{" "}
          for that slot too — otherwise they would sit beside your class and win
          in their own state, which is the shape where your override is in the
          DOM and does nothing. If you want a hover of your own, pass it:{" "}
          <code className={CODE}>
            &quot;text-red-500 hover:text-red-400&quot;
          </code>
          . A variant you pass is never dropped — only the library&apos;s, and
          only where it collides with a plain utility of yours.
        </p>
      </Section>

      <Section
        title="3. CSS variables"
        description="Theme-level overrides that propagate through every primitive. The library reads `--cl-*` tokens."
      >
        <CodeBlock
          code={`:root {
  --cl-accent: oklch(64% 0.18 248);
  --cl-bg: #0b0d10;
  --cl-border: rgba(255, 255, 255, 0.06);
}`}
        />
        <p dir="auto" className={NOTE}>
          See the{" "}
          <a href="/guides/theming" className={LINK}>
            Theming guide
          </a>{" "}
          for the full token list, the light-theme selector, and which tokens
          move together.
        </p>
      </Section>

      <Section
        title="4. Unstyled mode"
        description="When you want to keep our accessibility logic but bring your own visuals top to bottom."
      >
        <CodeBlock
          code={`import { Dropdown } from "@chumlab/ui";

<Dropdown
  options={options}
  unstyled
  classes={{
    trigger: "my-trigger-styles",
    content: "my-menu-styles",
    item: "my-item-styles",
  }}
/>`}
        />
        <p dir="auto" className={NOTE}>
          Every component accepts{" "}
          <code className={CODE}>unstyled</code>. It
          drops the default classes and keeps everything else — focus management,
          keyboard navigation, ARIA wiring, and portal rendering. Name the slots
          you want through{" "}
          <code className={CODE}>classes</code>.
        </p>

        <DemoWrapper className="mt-6" layout="flex-col">
          <UnstyledRows />
        </DemoWrapper>
        <p dir="auto" className={NOTE}>
          The second row is the same three components with{" "}
          <code className={CODE}>unstyled</code>: the decorative paint removed.
          They still focus, still toggle, still announce themselves. The one
          thing kept is a Checkbox&rsquo;s checked state: its fill and check
          stay, so a checked box still reads as checked, and that is why the
          Checkbox&rsquo;s box looks the same in the first two rows. The
          dashed outlines are the demo&rsquo;s, not the components&rsquo;: an unstyled Switch has nothing left to draw,
          so without them you could not find it. The focus ring is paint too:
          tab into the second row and the Button and Switch draw only the
          browser&rsquo;s default outline, while the Checkbox shows nothing,
          because focus lands on its hidden native input. The third row is the
          same again with a few classes of your own, which is the point of the
          mode — including a focus style on each control, and on the
          Checkbox&rsquo;s <code className={CODE}>classes.control</code> a{" "}
          <code className={CODE}>has-[:focus-visible]:</code> one, since that
          visible box never takes focus itself. With a screen reader, all three
          rows announce identically.
        </p>
      </Section>

      <Section
        title="Render as your own element"
        description="`asChild` merges a component's props, styling and behaviour onto the child you give it, instead of rendering its own wrapper."
      >
        <CodeBlock
          code={`import { Button } from "@chumlab/ui";

// Renders an <a>, not a <button>, and keeps everything Button does.
<Button asChild>
  <a href="/pricing">See pricing</a>
</Button>`}
        />
        <DemoWrapper className="mt-6" layout="block">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button>A real button</Button>
            <Button asChild>
              <a href="/button">An anchor wearing Button</a>
            </Button>
          </div>
        </DemoWrapper>
        <p dir="auto" className={NOTE}>
          The second control is an{" "}
          <code className={CODE}>&lt;a&gt;</code> —
          right-click it and you will be offered &ldquo;open in new tab&rdquo;,
          which a button cannot do (it opens the Button page). Use this when the semantics have to change but the
          appearance and keyboard handling should not. Only the child's own
          element survives; anything Button would have wrapped it in does not.
        </p>
      </Section>

      <Section
        title="Where floating content renders"
        description="Menus, calendars and tooltips portal to the end of `document.body` so they cannot be clipped. `portalContainer` sends them somewhere else."
      >
        <CodeBlock
          code={`const [container, setContainer] = useState<HTMLElement | null>(null);

<div ref={setContainer} className="relative isolate">
  <Dropdown options={options} portalContainer={container} />
</div>`}
        />
        <PortalContainerExample />
        <p dir="auto" className={NOTE}>
          Both menus behave identically; only their position in the DOM differs.
          Reach for this when the surface has to live inside a subtree —
          a shadow root, a container with its own stacking context, or a modal
          whose focus trap would otherwise treat the menu as outside itself.
          The surface is{" "}
          <code className={CODE}>position: fixed</code>, so an ancestor&rsquo;s{" "}
          <code className={CODE}>overflow: hidden</code> does not clip it — the
          box above sits in a card that clips, and its menu still opens past
          the edge. The cost is a containing block: an ancestor with a{" "}
          <code className={CODE}>transform</code>,{" "}
          <code className={CODE}>filter</code> or{" "}
          <code className={CODE}>contain</code> becomes the box the fixed menu
          is placed and clipped against, which is what the default portal to
          the body avoids.
        </p>
      </Section>
    </div>
  );
};

/** Row caption: its own line on a phone, a fixed column from `sm` up. */
const ROW_CAPTION = "basis-full sm:basis-auto sm:w-32 shrink-0 text-[12px] text-fg-tertiary";
/**
 * `text-[14px] text-cl-text`: an unstyled control inherits its type, and the
 * wrapper's 16px made the bare row read larger than the styled one.
 */
const ROW = "flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-cl-text";

/**
 * The styled row's Button wears a painted fill, as the Button page's primary
 * recipe does: Button's own default has neither fill nor border, so beside the
 * unstyled row it looked barer than the "unstyled + classes" one.
 */
const STYLED_BUTTON =
  "rounded-cl-lg bg-cl-accent text-cl-on-accent hover:bg-cl-accent/90 active:bg-cl-accent/80 focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg";

/**
 * Demo scaffolding, not part of any component: marks where a bare control
 * sits, since an unstyled Switch paints nothing at all.
 */
const FOOTPRINT =
  "inline-flex rounded-[2px] outline-1 outline-dashed outline-offset-4 outline-cl-border-strong";

/** What "bring your own visuals" looks like: the minimum to make each control legible again. */
const OWN_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-cl-accent";

/**
 * The same ring for a Checkbox, whose focus lands on the hidden native input
 * inside `classes.control`, so the control has to show it with `has-`.
 */
const OWN_FOCUS_WITHIN =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cl-accent";

/**
 * The row-3 Checkbox's own checked paint, matching its Switch (a `cl-text`
 * thumb and border). An unstyled Checkbox still fills its checked box with the
 * accent and `text-cl-on-accent`; recolouring only the check left a faint tick
 * on that fill (about 2.4:1 in dark), so the fill is replaced along with it.
 */
const OWN_CHECKED =
  "data-[state=checked]:border-cl-text data-[state=checked]:bg-cl-text data-[state=checked]:text-cl-bg";

const UnstyledRows = () => (
  <>
    <div className={ROW}>
      <span className={ROW_CAPTION}>styled</span>
      <Button className={STYLED_BUTTON}>Save</Button>
      <Switch defaultChecked aria-label="Notifications" />
      <Checkbox defaultChecked label="Remember me" />
    </div>
    <div className={ROW}>
      <span className={ROW_CAPTION}>unstyled</span>
      <span className={FOOTPRINT}>
        <Button unstyled>Save</Button>
      </span>
      <span className={FOOTPRINT}>
        <Switch unstyled defaultChecked aria-label="Notifications" />
      </span>
      <span className={FOOTPRINT}>
        <Checkbox unstyled defaultChecked label="Remember me" />
      </span>
    </div>
    <div className={ROW}>
      <span className={ROW_CAPTION}>unstyled + classes</span>
      <Button
        unstyled
        className={`rounded-cl-sm border border-cl-border-strong px-3 py-1 text-[13px] text-cl-text hover:bg-cl-bg-hover cursor-pointer ${OWN_FOCUS}`}
      >
        Save
      </Button>
      <Switch
        unstyled
        defaultChecked
        aria-label="Notifications"
        classes={{
          control: `rounded-full border border-cl-border-input px-[3px] cursor-pointer data-[state=checked]:justify-end data-[state=checked]:border-cl-text ${OWN_FOCUS}`,
          thumb: "h-3 w-3 rounded-full bg-cl-text",
        }}
      />
      <Checkbox
        unstyled
        defaultChecked
        label="Remember me"
        classes={{
          control: `rounded-[3px] border border-cl-border-input cursor-pointer ${OWN_CHECKED} ${OWN_FOCUS_WITHIN}`,
          label: "text-[13px] text-cl-text",
        }}
      />
    </div>
  </>
);

const PORTAL_OPTIONS = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
  { value: "c", label: "Cherry" },
];

/**
 * Two identical dropdowns, one portalled to the body and one into the box
 * beside it. Inspecting the DOM is the demonstration — there is nothing to see
 * on screen, which is the point.
 */
const PortalContainerExample = () => {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const id = useId();
  return (
    // Block, not the wrapper's default flex row: as a flex item the grid
    // shrank to its content and never reached its two columns at full width.
    <DemoWrapper className="mt-6" layout="block">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div id={`${id}-default`} className="eyebrow mb-2">default — portals to body</div>
          {/* The same box as the other column, so the two triggers are the
              same width and sit on the same line. */}
          <div className="rounded-cl-md border border-border-faint p-3">
            <Dropdown
              aria-labelledby={`${id}-default`}
              options={PORTAL_OPTIONS}
              placeholder="Pick a fruit"
            />
          </div>
        </div>
        <div>
          <div id={`${id}-contained`} className="eyebrow mb-2">portalContainer — renders in this box</div>
          <div
            ref={setContainer}
            className="relative isolate rounded-cl-md border border-border-faint p-3"
          >
            <Dropdown
              aria-labelledby={`${id}-contained`}
              options={PORTAL_OPTIONS}
              placeholder="Pick a fruit"
              portalContainer={container}
            />
          </div>
        </div>
      </div>
    </DemoWrapper>
  );
};

export default StylingDemo;
