import { Section, CodeBlock } from "./components/index.js";

/** Inline code in the guides' prose. */
/** `whitespace-nowrap`: a token in prose never breaks at its hyphens ("--cl-" read as "-" then "-cl-"). */
const CODE = "font-mono text-[12px] text-accent whitespace-nowrap";

/**
 * Bulleted list. Body copy takes `dir="auto"` so an English sentence keeps its
 * full stop and its leading code run at the right ends when the demo direction
 * is RTL. In a list it goes on a span inside each item rather than on the
 * `<ul>` or `<li>`: a list or item that resolved to left-to-right put its
 * marker on the left while `rtl:text-right` pushed the text to the right edge.
 */
const LIST =
  "space-y-2 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl list-disc ps-5 marker:text-accent rtl:text-right";

/** Inline text link, as on the Introduction page: accent-as-text at the hover stop (ADR 007), with a ring. */
const LINK =
  "text-cl-accent-hover underline underline-offset-2 hover:text-cl-text rounded-cl-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

const AiLlmDemo = () => {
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
          AI &amp; LLM.
        </h1>
        <p
          dir="auto"
          className="text-[15.5px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          Patterns for building chat surfaces, streaming UIs, and tool-call
          flows with Chumlab UI. Plus: what makes our component APIs friendly
          to LLM-assisted code generation.
        </p>
      </header>

      <Section
        title="LLM-friendly APIs"
        description="The properties that make Chumlab UI components reliable for AI tooling to emit."
      >
        <ul className={LIST}>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Strict TypeScript types</span>{" "}
              — every prop, every variant, every event handler. LLMs
              autocomplete and type-check against the same surface area you
              do.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">JSDoc + @example blocks</span>{" "}
              on every public component. The published{" "}
              <a href="/llms.txt" className={LINK}>
                <code className="font-mono text-[12px]">llms.txt</code>
              </a>{" "}
              file at the root makes the entire API discoverable to retrieval
              tools (Cursor, Claude, Copilot) without scraping.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Predictable className merge</span>{" "}
              — overrides win, defaults compose. LLMs don&rsquo;t have to
              guess about precedence.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Flat, predictable exports</span>{" "}
              — <code className={CODE}>ModalHeader</code>,{" "}
              <code className={CODE}>DrawerBody</code>,{" "}
              <code className={CODE}>AccordionItem</code>. One import shape, no
              dot-notation for an LLM to guess at.
            </span>
          </li>
        </ul>
      </Section>

      <Section
        title="Streaming UIs"
        description="The primitives we reach for when building chat and streaming experiences."
      >
        <ul className={LIST}>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Toast</span> — surfacing
              non-blocking status (model switched, tokens left, request rate
              limited). Stacking is built in.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Loaders</span> —{" "}
              <code className={CODE}>PulseLoader</code>,{" "}
              <code className={CODE}>DotLoader</code>,{" "}
              <code className={CODE}>CircularLoader</code> and{" "}
              <code className={CODE}>LinearLoader</code>, four separate
              components, for the typical &quot;thinking&quot; states between
              streamed tokens.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Modal / Drawer</span> —
              tool-call confirmations, settings panels, prompt history.
            </span>
          </li>
          <li>
            <span dir="auto">
              <span className="text-fg font-medium">Accordion</span> —
              collapsible reasoning traces, plan steps, or chain-of-thought
              sections without overwhelming the conversation.
            </span>
          </li>
        </ul>
      </Section>

      <Section
        title="Token-by-token streaming"
        description="A pattern for rendering streamed assistant output without re-mounting on every token."
      >
        <CodeBlock
          code={`function StreamingMessage({ content }: { content: string }) {
  // Keep the streamed text one text node and let React update it in place.
  // Wrapping each token in its own span is what causes the flicker you see in
  // some chat UIs; the cursor below is a sibling of the text, not a wrapper.
  return (
    <p className="text-[14px] leading-[1.6] text-cl-text whitespace-pre-wrap">
      {content}
      <span className="inline-block w-[2px] h-[14px] bg-cl-accent animate-cursor ms-0.5" />
    </p>
  );
}`}
        />
        <p
          dir="auto"
          className="mt-4 text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          <code className={CODE}>text-cl-text</code> and{" "}
          <code className={CODE}>bg-cl-accent</code> are the library&rsquo;s
          token utilities, which your Tailwind generates when you import{" "}
          <code className={CODE}>@chumlab/ui/tokens.css</code>; without
          Tailwind, use <code className={CODE}>var(--cl-text)</code> and{" "}
          <code className={CODE}>var(--cl-accent)</code>. The{" "}
          <code className={CODE}>animate-cursor</code> class is this
          site&rsquo;s, not the package&rsquo;s —{" "}
          <code className={CODE}>@chumlab/ui/styles.css</code> carries
          component styling only, so paste the keyframe into your own
          stylesheet or the bar will not blink:
        </p>
        <CodeBlock
          code={`@keyframes cursor-blink {
  0%, 50% { opacity: 1; }
  50.01%, 100% { opacity: 0; }
}
.animate-cursor { animation: cursor-blink 0.9s steps(1) infinite; }

@media (prefers-reduced-motion: reduce) {
  .animate-cursor { animation: none; }
}`}
        />
      </Section>

      <Section
        title="Provider-agnostic"
        description="Chumlab UI doesn't care which model or framework you use."
      >
        <p
          dir="auto"
          className="text-[14px] text-fg-secondary leading-[1.6] max-w-2xl rtl:text-right"
        >
          We don&rsquo;t bundle an SDK. Pair the components with Vercel AI
          SDK, OpenAI&rsquo;s Node client, Anthropic&rsquo;s, the Google
          Gemini SDK, or your own backend stream — the components just
          render whatever string you pass in.
        </p>
      </Section>
    </div>
  );
};

export default AiLlmDemo;
