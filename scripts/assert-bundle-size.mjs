/**
 * Bundle size as a gate rather than a sentence in a JSON file.
 *
 * `validation.performance` read PASS on numbers measured 2026-04-28 and never
 * re-measured. Table went from an assumed 6.2 KB to a real 15.30 and nothing
 * failed, because the size lived in a record. The 6.2 was not even a
 * measurement — it was the worked example in `ai/07-performance.md`'s OUTPUT
 * FORMAT block, read as data.
 *
 * ── What is gated: `exclusive` ──────────────────────────────────────────────
 *
 * Three numbers exist per entry and only one of them makes a fair ceiling.
 *
 *   own        the component's own chunk. Meaningless: Rollup splits some
 *              components across siblings, so Button is 0.17 KB and Avatar
 *              0.23 KB. A ceiling you pass by moving bytes next door.
 *   closure    the eager static closure of the public entry — what
 *              `@chumlab/ui/<name>` costs imported alone. Honest, but it
 *              charges a component for composing: CountryFlag is 11.19 here
 *              and 1.59 exclusive, the difference being a Tooltip that any
 *              page using Tooltip has already paid for. A gate on this
 *              reddens when composition improves, which points it backwards.
 *   exclusive  bytes reachable from this entry and from no other — the
 *              marginal cost of adding the component to a page already using
 *              the library. GATED.
 *
 * `own` and `closure` are still reported, because the gap between them is the
 * composition story and hiding it would be the same mistake in a new place.
 *
 * ── Shape, and why it is derived from SOURCE ───────────────────────────────
 *
 * The shape sets the ceiling, so hand-assigning it would make the ceiling a
 * matter of opinion. It is derived, first match wins — and it is derived from
 * `src/components/<name>`, not from the built artifact.
 *
 * It used to read the built chunk, which measured a proxy. "Does this component
 * portal?" is a fact about its source; which chunk the `createPortal` call ends
 * up in is a fact about Rollup. When the menu surfaces were extracted behind
 * `MenuSurface`, the call moved into a shared chunk and eight components lost
 * their overlay classification — their ceilings fell 2-4 KB because they got
 * smaller. Three more (Modal, Drawer, Toast) had been misread the same way for
 * longer, their own chunks being too small to hold the call.
 *
 * Reading the whole closure instead would swap one proxy for another: every
 * component that renders a Tooltip would inherit "overlay" from it. Source is
 * the level the question is actually asked at.
 *
 *   surface   renders a two-dimensional cell grid (`role="grid"`)
 *   overlay   renders into a portal — `createPortal`, or `MenuSurface`, which
 *             is the shared surface that portals on its behalf
 *   composed  EITHER ships sub-components of its own — a named export the
 *             package root re-exports from this component's directory, with a
 *             `<Tag>Props` type of its own, which is the same derivation
 *             `build-subcomponent-schemas.mjs` uses — OR imports another
 *             component, resolved by path rather than matched by name:
 *             `../CircularLoader` from inside Loader is Loader's own file, and
 *             a chunk called `AccordionShimmer-*.js` is not evidence that
 *             Accordion depends on something else
 *   control   none of the above
 *
 * The positive half was added because "else control" is a default, not a
 * classification. Accordion portals nothing and imports no sibling, so it fell
 * to control by elimination and was measured against a Button's ceiling while
 * shipping four sub-components and 27 props. A component that ships its own
 * composition is composed on any reading of the ladder; that it also has to be
 * caught by an import was an artefact of there being only one test.
 *
 * ── Ceilings ────────────────────────────────────────────────────────────────
 *
 * Multiples of the library's own floor: 4.15 KB, the closure of Loader, the
 * cheapest complete shipping component. 1.5 / 2 / 2.5 / 3 by shape. Derived
 * from what a component of each shape should cost, not from what the current
 * worst costs — fitting to the breaches is what a baseline does.
 */
import { gzipSync } from "node:zlib";
import {
  readFileSync, existsSync, readdirSync, statSync,
  writeFileSync, rmSync, mkdirSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = resolve(root, "dist");

const FLOOR = 4.15;
const CEILINGS = { control: 6, composed: 8, overlay: 10, surface: 12 };

/**
 * The whole library, deduplicated: every entry's closure unioned once.
 * Individual entries can each stay green while the aggregate drifts, and
 * nothing would have noticed.
 *
 * Every move of this number is a row here, and every row states why. It used
 * to be a bare constant that only ratcheted down, and a down-only ratchet
 * cannot tell a library that got leaner from one that stopped doing its job:
 * both read as a smaller number, and the second one is a defect. That is not
 * hypothetical. 6dd1925 deleted the default styling for every checked,
 * selected and active state; the loss landed in a8c7a15's re-record two days
 * later, where 43 commits shared one window and no single cause had to be
 * named. The gate went green on a regression, and stayed green for five days.
 *
 * So a drop nobody can attribute is now a question rather than a pass: see
 * `attribution` below.
 */

/**
 * @typedef {object} TotalMove
 * @property {number} kb           the record as of this move
 * @property {string} commit       where it moved
 * @property {string} date         when
 * @property {string} reason       why, in a sentence a reader can check
 * @property {"measured"|"attributed"|"unattributed"} attribution
 *   `measured`     — the first record, taken when the gate was written.
 *   `attributed`   — a named change in the window accounts for the delta.
 *   `unattributed` — nothing in the window accounts for it. Allowed, but a
 *                    drop of this kind must also answer `question`.
 * @property {string} [question]   what was checked before accepting it
 */

/** @type {TotalMove[]} */
const LIBRARY_TOTAL_HISTORY = [
  {
    kb: 155.76,
    commit: "c1d6d2e",
    date: "2026-09-02",
    attribution: "measured",
    reason:
      "First record, measured when this gate was written. Nothing to compare against yet.",
  },
  {
    kb: 151.11,
    commit: "a8c7a15",
    date: "2026-09-05",
    attribution: "unattributed",
    reason:
      "Re-record after the gate went red on the shrink check. 43 commits in the window, " +
      "40 of them touching src/; the commit's own source change is Dropdown.tsx +28 lines, " +
      "which adds rather than removes. No single change accounts for -4.65 KB.",
    question:
      "Established retroactively on 2026-09-09, and the answer is bad: 6dd1925 is in this " +
      "window. It deleted 104 state keys AND the default styling for the states they named, " +
      "worth about 1.8 KB of the drop. Restoring that styling is what raised the record to " +
      "148.52. This row is the one the gate should have refused, and it is left here as an " +
      "unattributed drop rather than tidied into a reason it never had.",
  },
  {
    kb: 150.76,
    commit: "aa3a802",
    date: "2026-09-07",
    attribution: "attributed",
    reason:
      "DatePicker's optional halves deferred behind useLazyComponent — MarkerTooltip and " +
      "PresetsPanel moved out of the entry's static closure.",
  },
  {
    kb: 148.35,
    commit: "c75d126",
    date: "2026-09-07",
    attribution: "attributed",
    reason:
      "InternationalPhoneInput's country data packed: constants.ts lost 262 lines of " +
      "per-country object literals for a compact encoding.",
  },
  {
    kb: 147.76,
    commit: "ad3f479",
    date: "2026-09-07",
    attribution: "attributed",
    reason:
      "Table's column-filter dialog split into FilterPanel.tsx and loaded from its own " +
      "chunk, taking 218 lines out of Table's static closure.",
  },
  {
    kb: 146.65,
    commit: "e7f7940",
    date: "2026-09-08",
    attribution: "unattributed",
    reason:
      "Re-measure of every gate record. This commit changes no file under src/ at all; " +
      "5 of the 6 commits in the window do, and none of them is a size change anyone named.",
    question:
      "Re-checked on 2026-09-09. The window is after 6dd1925, so this drop is not the " +
      "deleted styling; it is ordinary drift from the token and portal work in those five " +
      "commits. Accepted as drift, not as a saving anyone can claim.",
  },
  {
    kb: 148.52,
    commit: "(uncommitted)",
    date: "2026-09-09",
    attribution: "attributed",
    reason:
      "INCREASE, the first this record has had. Restored the state styling 6dd1925 deleted " +
      "across Checkbox, RadioButton, Switch, Stepper and TabPanel. Measured 148.51 against " +
      "146.65 and split by building the tree twice: +1.82 KB the restored styling and " +
      "TabPanel's flex layout, +0.04 KB the 18 added cursor-pointer class tokens.",
  },
  {
    kb: 148.7,
    commit: "(uncommitted)",
    date: "2026-09-09",
    attribution: "attributed",
    reason:
      "INCREASE, +0.18 KB. The accordion keyframes now ship. They referenced " +
      "`animation-name: cl-accordion-down` from the components while the " +
      "@keyframes lived only in src/index.css, the docs site's own stylesheet — " +
      "so the animation worked on the site and was dead for every consumer. " +
      "Moving them into dist/styles.css is what the bytes are. `verify:css-names` " +
      "now fails when a name the shipped JS references has no definition in the " +
      "shipped CSS, so this cannot recur silently.",
  },
  {
    kb: 148.71,
    commit: "678837c",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.01 KB. Accordion's controlled value accepts `null`, so the " +
      "state manager gained a branch. Backfilled — see the 150.00 row for why " +
      "these eight rows were established after the fact rather than as they landed.",
  },
  {
    kb: 148.89,
    commit: "6ea7eea",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.18 KB. `useControlledSwitchWarning` called from " +
      "`useControllableState`, which 22 components share. The message strings are " +
      "behind `import.meta.env.DEV` and dist ships none of them — checked, the " +
      "text appears only in .d.ts comments — so this is the plumbing, not the " +
      "prose: two refs and an effect in a module every one of those components " +
      "pulls in.",
  },
  {
    kb: 149.19,
    commit: "36d270d",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.30 KB. AvatarBadge's `tone` doubled its class table — six " +
      "variant strings became twelve, one set per token family — and " +
      "AvatarGroupShimmer went to two elements per placeholder so the ring stops " +
      "inheriting the pulse. Class strings are most of it.",
  },
  {
    kb: 149.93,
    commit: "a3c6059",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.74 KB, the largest single move in the window and the one " +
      "worth reading. AvatarGroupCount gained 119 lines: the cap, the glyph-fit " +
      "arithmetic that sizes the count to the circle, the overlap padding, and " +
      "the group-only style branch. Three rounds of geometry fixes on one " +
      "sub-component cost half the window.\n\n" +
      "CORRECTED 2026-09-10: this row first read \"comments strip; the arithmetic " +
      "does not\". That is false — `build:lib` ships comments into dist. Measured " +
      "directly: `dist/shared/AvatarBadge-*.js` is 9% comment lines, and cutting " +
      "one five-line comment to one line moved the library total 150.22 to " +
      "150.05. So a large share of this +0.74 KB is the prose added alongside " +
      "the logic, not the logic. Prose in `src/components` is shipped bytes.",
  },
  {
    kb: 149.92,
    commit: "76c8ea0",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "DECREASE, -0.01 KB. Avatar's close-out. The fallback-during-load underlay " +
      "adds JSX and the constants extraction removes duplicated literals; they " +
      "net out.",
  },
  {
    kb: 150.0,
    commit: "ad0b666",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.08 KB over 149.92. The skeleton " +
      "fill became `--cl-bg-skeleton` across 8 components, and `bg-cl-bg-skeleton` " +
      "is a longer string than `bg-gray-200` at 13 sites. The token itself is CSS " +
      "and this total is gzipped JS only, so it contributes nothing here. Table's " +
      "dead gradient default and MultiSelectDropdown's two nested `animate-pulse` " +
      "came out in the same pass, which is why 13 renames cost only 80 bytes.\n\n" +
      "The five rows above this one were backfilled on 2026-09-10 by building each " +
      "commit in a worktree and measuring with this same script. They should have " +
      "been recorded as they landed; they were not, because those slices were " +
      "scoped to typecheck and a site build and never ran this gate. 148.70 stood " +
      "while the real figure walked to 149.92 — a ratchet nobody pulls is a number, " +
      "not a gate. CLAUDE.md now requires this gate on any slice touching " +
      "src/components. Two commits in the window changed no component and moved it " +
      "0.00 KB, which is the control that says the ladder measures what it claims.",
  },
  {
    kb: 150.05,
    commit: "(uncommitted)",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.05 KB. AvatarBadge's soft accent count moved from " +
      "`text-cl-accent` to `text-cl-accent-hover`: the first measured 4.31:1 on " +
      "`--cl-accent-bg` in light, under AA at 11px, which `contrast-painted` " +
      "caught the first time this slice ran it. The 15 new visual subjects cost " +
      "nothing — baselines are not shipped — and neither does the fixture-wrap " +
      "fix, which is in the fixture route.\n\n" +
      "The first measurement of this change read +0.22 KB. 0.17 of that was a " +
      "five-line comment explaining the contrast maths, which `build:lib` ships " +
      "verbatim. Trimmed to one line; the reasoning lives in the ADR instead. " +
      "This is what corrected the a3c6059 row above.",
  },
  {
    kb: 150.38,
    commit: "(uncommitted)",
    date: "2026-09-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.31 KB, spread across 19 components rather than concentrated. " +
      "Two conformance fixes, both class strings in constants files:\n" +
      "  * disabled affordances. An absolute audit of every component with a " +
      "`disabled` fixture found 11 that marked an element `data-disabled` and " +
      "painted it no differently, and 11 that kept `cursor: pointer` while " +
      "disabled. `data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed` " +
      "on the bordered slot of each.\n" +
      "  * error on the field, not only the message. 11 components coloured the " +
      "message and left the field neutral; they now carry " +
      "`data-[error]:border-cl-error` (plus the `has-[[data-error]]` form where " +
      "the attribute sits on an input inside the bordered control).\n" +
      "Measured at 150.36 with a DatePicker focus guard that was then reverted; " +
      "the tree now measures 150.34, and the record is left at 150.36 rather " +
      "than lowered, because a ratchet that tracks every 0.02 KB stops being " +
      "read. The next move down should re-record it." +
      "\n\n2026-09-10, still 150.36 and now measured at 150.37: the five " +
      "dropdowns gained `data-[highlighted]:bg-cl-bg-hover` on their option " +
      "slot. They emitted `data-highlighted` on the active option and styled it " +
      "nowhere, so arrowing through any dropdown moved a highlight that painted " +
      "nothing — SC 2.4.7 for the aria-activedescendant pattern. One class " +
      "token across five files, inside the 0.01 KB this record already carries.",
  },
  {
    kb: 150.50,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.07 KB. WCAG 2.2 AA is now claimed whole with no rule " +
      "disabled, which meant fixing `target-size` rather than waiving it: 17 " +
      "controls under 24x24 across both multiselects and Table. The bytes are " +
      "the hit-area class strings plus two glyph sizes — the chip icons filled " +
      "their box with `w-full h-full`, so a 24px box would have drawn a 24px X.",
  },
  {
    kb: 150.61,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.11 KB, and all of it prose. MultiSelectDropdown's chip strip " +
      "dropped `overflow: hidden` and wraps instead, which is what finally made " +
      "the chip remove button 24x24 in fact rather than on paper — the clip was " +
      "taking its negative margin back out of the hit area, 24x20 effective " +
      "against a 24x24 rect, which `target-size` cannot see because it reads the " +
      "rect. Measured three ways: 150.73 with the six-line comment that change " +
      "arrived with, 150.61 with it cut to three lines, 150.49 with no comment " +
      "at all. So the class strings are free — the wrap replaces the clip — and " +
      "the 0.12 KB is the comment, kept because it is the one thing standing " +
      "between the next reader and re-adding `overflow: hidden`. The long form " +
      "lives in the schema and MULTISELECTDROPDOWN.ai.md, which ship as data " +
      "rather than as JS.\n\n" +
      "The 345 descriptions written this slice cost nothing here: they are in " +
      "`utils/types.ts` files, which emit to `.d.ts` and erase from the JS.",
  },
  {
    kb: 150.53,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "DECREASE, -0.08 KB, recorded rather than left standing: a record held " +
      "above the real figure is the hole the a8c7a15 row above documents, and " +
      "a drop nobody attributes is how 1.8 KB of deleted state styling went " +
      "unnoticed for six days. Breadcrumb's collapsed dropdown stopped wrapping " +
      "each item in a Tooltip, which takes the Tooltip import out of the " +
      "Breadcrumb chunk's closure — the menu focuses its first item on open, so " +
      "the tooltip opened with no pointer near it and landed on the row below, " +
      "and the label it repeats is already fully visible in a menu. Against " +
      "that: `border-none` became `border-0` in four components (same reset, " +
      "and the consumer's `border` can beat it), the Button loader takes " +
      "`text-current`, and three comments explaining all of it. Net -0.08.",
  },
  {
    kb: 150.79,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.26 KB. Button's `size` paints for v1: three class strings " +
      "(padding, type, gap, icon box) plus a three-entry loader map, and the " +
      "merge that applies them ahead of the consumer's classes. The prop " +
      "emitted `data-size` and painted nothing before, with the schema calling " +
      "that a decision — sm, md and lg rendered at one height. Button's own " +
      "exclusive chunk carries 0.31 of it, 2.23 to 2.54 KB.\n\n" +
      "Measured with and without the 18-line docblock above the scale: 150.79 " +
      "either way. That refines what the a3c6059 and 150.61 rows found — a " +
      "comment ABOVE an exported declaration becomes JSDoc on the `.d.ts` and " +
      "is stripped from the JS, while a comment INSIDE a value has no " +
      "declaration to attach to and ships verbatim, which is why " +
      "MultiSelectDropdown's mid-object comment cost 0.12 KB and this one costs " +
      "nothing. Position decides, not prose.",
  },
  {
    kb: 151.19,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.40 KB. Input and TextArea took Button's size scale for v1, " +
      "closing the last two places where `size` emitted `data-size` and painted " +
      "nothing — the same schema sentence in three components, and the one that " +
      "had already been read as a decision once. Each carries a three-entry " +
      "record (control padding, input padding and type, and for Input the " +
      "prefix/suffix type) plus the merge that applies it ahead of the " +
      "consumer's classes: Input 2.23 to 2.37 KB exclusive, TextArea 2.27 to " +
      "2.41.\n\n" +
      "The vertical padding moved from the control onto the input itself, which " +
      "costs nothing here and was not cosmetic: with it on the control, `sm` " +
      "rendered a 16px-tall `<input>` inside a 30px box and a click in the " +
      "padding landed on the wrapper. `e2e/target-size.spec.ts` failed it at " +
      "1206x16 against the 24px floor before the scale shipped.",
  },
  {
    kb: 151.60,
    commit: "(uncommitted)",
    date: "2026-09-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.41 KB, across two components fixing defects found by eye on " +
      "the demo pages.\n\n" +
      "Checkbox (+0.10 exclusive, 2.92 to 3.02): the checked, indeterminate, " +
      "error and success fills left the default class string and became a " +
      "resolved record merged ahead of the consumer's classes. As " +
      "`data-[state=checked]:bg-cl-accent` they beat " +
      "`classes={{ control: 'bg-green-500' }}` outright — measured on the " +
      "checked fixture, the consumer's class present in the DOM and the box " +
      "still rgb(91,155,255) — which is the `border-none` defect in its third " +
      "and most visible place. Success is new paint rather than moved paint: " +
      "the message went green and the box stayed accent, so a validated field " +
      "disagreed with itself.\n\n" +
      "CountryFlag (+0.31 closure): the flag surplus now occupies exactly one " +
      "flag's tile inside the row's own overlap, the way AvatarGroup's has " +
      "since 36d270d. It was `minWidth` plus padding with a `marginLeft: 8` " +
      "cancelling that overlap, so it grew with its count and sat outside the " +
      "stack. The bytes are the fit arithmetic and the cap.",
  },
  {
    kb: 152.05,
    commit: "(uncommitted)",
    date: "2026-09-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.45 KB, and it buys a consumer-facing contract rather than " +
      "a look: `src/utils/mergeSlot.ts`, plus routing all 33 components' slot " +
      "merges through it. A library default written as `data-[state=checked]:" +
      "bg-cl-accent` and a consumer's `bg-green-500` are different " +
      "tailwind-merge keys, so both survived and the variant won at paint time " +
      "— the consumer's class in the DOM, doing nothing. Found by eye three " +
      "times and fixed three times as an instance; the sweep then found 99 more " +
      "reachable sites across 20 components, which is what a shared merge " +
      "boundary costs 0.45 KB to close.\n\n" +
      "It is one function rather than 99 edits because the rendered result is " +
      "identical either way — the visual suite did not move a single baseline — " +
      "and 99 hand-plumbed state resolutions would have been 99 chances to get " +
      "one wrong. The cost is bounded: `twMerge` is 0.6us per token pair " +
      "measured, and the work only happens when a consumer actually passes " +
      "`classes`.",
  },
  {
    kb: 152.10,
    commit: "(uncommitted)",
    date: "2026-09-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.05 KB, all of it Tooltip: the arrow's offset on the rotated " +
      "sides. `rotate(90deg)` spins the SVG about its own centre, so the box the " +
      "offsets are measured from does not change and only about half the arrow " +
      "cleared the bubble — the rest lay ON it with both stroked edges showing, " +
      "which is why a right-placed arrow read as a diamond overlapping the card " +
      "rather than a point growing out of it. Measured at dx -2 before and dx -5 " +
      "after, matching top and bottom exactly. The bytes are one derived " +
      "constant and the comment that says why it exists.",
  },
  {
    kb: 152.12,
    commit: "(uncommitted)",
    date: "2026-09-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.02 KB, all of it TextArea's size table: the control now " +
      "releases its right padding when the textarea is its last child, and the " +
      "textarea takes that padding back in the same case. The browser draws a " +
      "resize grip at the TEXTAREA's border-box corner, so the control's " +
      "padding held it 15px inside the visible border with the field's own " +
      "background under it — the vertical half of this was fixed when the size " +
      "scale landed and the horizontal half was left. Measured 15px before and " +
      "1px (the border) after; the visual suite moved 19 pixels on " +
      "`TextArea/labelled` and they are all the grip. The bytes are one " +
      "arbitrary variant and one `last:` per size.",
  },
  {
    kb: 152.16,
    commit: "(uncommitted)",
    date: "2026-09-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.04 KB, all of it Switch: `aria-invalid` on the control in " +
      "the error state, plus the comment that says why. Input, OtpInput and " +
      "Checkbox all expose it; Switch linked `errorMessage` through " +
      "`aria-describedby` and stopped there, so a screen reader read the error " +
      "out while the control it belongs to was still announced as valid. " +
      "Switch has no border to colour, so this attribute and the message are " +
      "the whole of its error state — which is also why nothing had noticed. " +
      "Planted by removing the attribute: the new ARIA case fails alone.",
  },
  {
    kb: 152.61,
    commit: "(uncommitted)",
    date: "2026-09-13",
    attribution: "attributed",
    reason:
      "INCREASE, +0.45 KB, and all of it Drawer's grab handle: two slots in " +
      "the type — `handle` for the hit row and `handleBar` for the bar drawn " +
      "inside it — their default classes, and the element rendered when " +
      "`swipeable` is set. It measured 152.50 with the bar's classes written " +
      "inline; `constants.contract` counts a literal className at a call site " +
      "and that was the ninth in Drawer.tsx against a baseline of eight, so " +
      "the bar became a slot of its own. Two keys rather than one because they " +
      "are two promises: restyling the bar should not shrink the target, and " +
      "widening the target should not redraw the bar. Swipe was pointer-invisible before it — the panel " +
      "took `onPointerDown` and nothing on screen said so, and a drag begun on " +
      "body text selected the text instead. The handle is a 36x4 bar in a " +
      "full-width 20px hit row, `cursor: grab`, `select-none`, `aria-hidden` " +
      "because Escape and the close button already cover the keyboard. " +
      "Rendered only when `swipeable`, so a drawer that cannot be dragged does " +
      "not advertise that it can. Photographed by a new subject, " +
      "`Drawer/swipeable-bottom`, whose plant margin is 132 pixels against a " +
      "budget of 1 at every width — removing the bar's fill.",
  },
  {
    kb: 154.3,
    commit: "eae3cf5",
    date: "2026-09-14",
    attribution: "attributed",
    reason:
      "INCREASE, +1.69 KB, recorded after the fact: eae3cf5 was committed with " +
      "this gate red and the failure was read as machine load, although the " +
      "gate ran at its normal 11s. Measured per entry by building afa8d4a and " +
      "eae3cf5 from clean worktrees. Slider +0.74 closure: `markLabel` split " +
      "from `marker` so labels stop wearing the dot's chip classes, the end " +
      "labels aligned to the track, `--cl-bg-track`, and the cursor classes. " +
      "Drawer +0.63: the drag rewrite — pointer capture on press, a drag that " +
      "ends when `buttons` reports nothing held, secondary buttons ignored, a " +
      "mouse dragging only from the handle, one transform write per frame — " +
      "and the comments saying why. Pagination +0.31: default classes for the " +
      "selected page, which was announced three ways and painted none. " +
      "TimePicker +0.05: `cursor-pointer` on the clock face, found by the " +
      "pointer-affordance gate. The closure deltas sum to 1.73 because shared " +
      "chunks count under more than one entry.",
  },
  {
    kb: 154.56,
    commit: "(uncommitted)",
    date: "2026-09-14",
    attribution: "attributed",
    reason:
      "INCREASE, +0.26 KB. Modal +0.12 closure: `overlayOpacity` moves from the " +
      "overlay's CSS opacity to the alpha of its background, as Drawer's did, " +
      "so the default backdrop blur actually paints — edge energy behind the " +
      "overlay 1.414 before, 0.082 after; the comment is three lines pointing " +
      "at Drawer's rather than a second copy, which is 0.33 KB less than the " +
      "first draft measured. Pagination +0.11: the selected page's text moves " +
      "to `--cl-accent-hover`, because `text-cl-accent` on its tint painted " +
      "4.31:1 in light where 4.50 had been reported, and hover deepens the " +
      "tint instead; the comment records the wrong figure. Slider +0.01: " +
      "`data-disabled` on the control and each mark dot with " +
      "`cursor-not-allowed`, so a disabled slider stops offering a pointer. " +
      "The remaining 0.02 is spread across the shared chunks those three import.",
  },
  {
    kb: 154.63,
    commit: "(uncommitted)",
    date: "2026-09-14",
    attribution: "attributed",
    reason:
      "INCREASE, +0.07 KB, all of it Pagination (+0.08 closure). The selected " +
      "rows-per-page option's text moves from `--cl-accent` to " +
      "`--cl-accent-hover`, because `text-cl-accent` on `--cl-accent-bg` " +
      "painted 4.4999:1 in light and passed only because every contrast gate " +
      "compared a two-decimal ratio; a highlighted or hovered selected option " +
      "now deepens the tint to `--cl-accent-bg-hover` instead of the text. " +
      "Most of the bytes are the rewritten comment that records the measured " +
      "figure and why no fixture had rendered the state. The same text change " +
      "on both multi-select chips and Table's selected filter item swaps one " +
      "class name for another of the same length and measures no change.",
  },
  {
    kb: 155.44,
    commit: "(uncommitted)",
    date: "2026-09-30",
    attribution: "attributed",
    reason:
      "INCREASE, +0.81 KB, and none of it is new behaviour: it is five dev " +
      "warnings that were always in source and never in the package. They were " +
      "guarded by `import.meta.env.DEV`, which the library build folds to " +
      "`false`, so every branch and message was dropped before a consumer's " +
      "bundler saw it. The guard is now `process.env.NODE_ENV`, which the " +
      "build leaves for the consumer, and `assert-dev-warnings` fails when a " +
      "message is compiled out again. Exclusive moves: Button +0.14 (the " +
      "`span` accessible-name message), Modal +0.08 (nesting limit), " +
      "CascadingDropdown +0.06 — not its message, which shipped all along as " +
      "the argument it passes, but `useInertPropWarning`'s body, which rollup " +
      "bundles into its chunk as the only caller and which was an empty " +
      "effect before. Stepper, MultiSelectDropdown, Switch, Dropdown and " +
      "Pagination +0.01 each, not attributed further: none of them carries a " +
      "message. The other 0.48 is the accessible-name and controlled-switch " +
      "messages in their shared chunks, which exclusive measurement assigns " +
      "to no entry. Measured in the vite-react19 consumer's production " +
      "build on 2026-09-30: 4 of 5 messages and every library `console.warn` " +
      "are dropped. CascadingDropdown's survives, because it is the literal " +
      "argument at the call site and `useInertPropWarning`'s body, emptied " +
      "there, is the only part a bundler can remove.",
  },
  {
    kb: 155.4,
    commit: "(uncommitted)",
    date: "2026-09-30",
    attribution: "attributed",
    reason:
      "DECREASE, -0.04 KB, all of it CascadingDropdown (-0.03 exclusive; no " +
      "other entry moved at two decimals). The 0.01 between those is not a " +
      "second move: the total gzips all 80 files as one stream and the " +
      "exclusive figure gzips only CascadingDropdown's own files, so the same " +
      "deleted bytes compress differently in each, and each is rounded to two " +
      "decimals on its own. `useInertPropWarning` now takes the raw " +
      "`onLoadChildren` and `options` and does the tree walk and the message " +
      "inside its guarded effect, so the component's `useMemo` and the " +
      "component-name argument are gone. The message itself still ships in " +
      "the package — it is behind the guard rather than in the call — which " +
      "is why this is small here: the saving is in a consumer's production " +
      "build, where `verify:consumers` now reads 0 of 5 messages in all nine " +
      "templates against 1 of 5 in the five that render this component.",
  },
  {
    kb: 155.44,
    commit: "(uncommitted)",
    date: "2026-09-30",
    attribution: "attributed",
    reason:
      "INCREASE, +0.04 KB, two entries and nothing else. Slider +0.07 " +
      "exclusive, split by building the tree twice: the range's " +
      "`data-[disabled]:opacity-50` costs 0.00 at two decimals (5.47 without " +
      "its comment, as before), and the four-line comment saying why the " +
      "range is a sibling the track's opacity never reached is all 0.07 — " +
      "`build:lib` ships comments, so that prose is bytes. DatePicker -0.02: " +
      "`showClearButton` deleted as a duplicate of `clearable`, taking its " +
      "destructured default and the `??` chain that made `clearable` dead. " +
      "The total moves 0.01 less than the entries sum to because it is one " +
      "gzip stream over all 80 files, not the sum of per-entry streams.",
  },
  {
    kb: 155.63,
    commit: "(uncommitted)",
    date: "2026-10-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.19 KB. A success state now paints the field border an " +
      "error state does: `data-[valid]:border-cl-success` beside every " +
      "`data-[error]:border-cl-error`, and `data-valid` emitted on the twelve " +
      "triggers, cells and radio controls that carried `data-error` alone, so " +
      "the class has an element to match. Exclusive moves, all class strings " +
      "and one attribute each: RadioButton +0.03 (also a `valid` field on the " +
      "group context), DatePicker +0.02, TimePicker +0.02, and +0.01 each for " +
      "CascadingDropdown, Dropdown, Input, InternationalPhoneInput, " +
      "MultiSelectDropdown, MultiSelectSearchableDropdown, OtpInput and " +
      "TextArea. TabPanel +0.01: the count badge's default `bg-cl-accent-bg " +
      "text-cl-accent-hover`. Those sum to 0.16; the other 0.03 is inferred to " +
      "be SearchableDropdown's identical change, which lands in a chunk it " +
      "shares and so under no entry — its exclusive held at 0.23.",
  },
  {
    kb: 155.71,
    commit: "(uncommitted)",
    date: "2026-10-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.08 KB. Escape dismisses the newest toast by default and " +
      "yields to whatever is above it. Exclusive moves, measured against a " +
      "build of 68e2cef from `git archive` rather than against the record: " +
      "Toast +0.07 — the listener moved from the provider to the toast, on " +
      "window, skipping a key an overlay already marked, plus the newest-" +
      "visible lookup and its two comments. Modal +0.01 and Drawer +0.01: " +
      "`preventDefault` on every Escape while open and on top, including under " +
      "`closeOnEscape={false}`. DatePicker +0.01: the month/year list's Escape " +
      "marks the key and fires only while open. CascadingDropdown +0.01: its " +
      "trigger marks Escape only when a submenu or the menu closes, which " +
      "splits one `preventDefault` into two branches and adds a comment. " +
      "Breadcrumb gained a `preventDefault` and Table's inline edit one, while " +
      "Table's grid Escape lost its own; both held at two decimals. Those sum " +
      "to 0.11 at two decimals; " +
      "the total is one gzip stream over all 80 files, not the sum of " +
      "per-entry streams. Table reads 15.86 against its declared 15.85 in both " +
      "builds, so that 0.01 predates this move.",
  },
  {
    kb: 155.74,
    commit: "(uncommitted)",
    date: "2026-10-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.03 KB. Tooltip opens on focus only when the focus is " +
      "`:focus-visible`: an `isFocusVisible` helper and its comment, and the " +
      "asChild trigger forwarding the focus event it used to drop. Measured " +
      "against a build of f3a8320 from `git archive`: Tooltip's own chunk " +
      "4.33 -> 4.38, which is shared, so it lands under no entry's exclusive " +
      "(Tooltip held at 0.16) and shows instead as +0.03 to +0.05 in the " +
      "closures of the seven entries that compose it — Avatar, Breadcrumb, " +
      "Button, CountryFlag, InternationalPhoneInput, Stepper, TabPanel. " +
      "Stepper and CountryFlag exclusive -0.01 each, with no source change in " +
      "either: where the gzip boundaries of the shared chunks fell. The " +
      "underline fix is demo recipes, fixtures and docs, none of which ships.",
  },
  {
    kb: 155.86,
    commit: "(uncommitted)",
    date: "2026-10-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.12 KB, and 80 -> 81 files. React 18 ref paths: a new " +
      "shared `getElementRef` chunk (0.19 KB standalone at gzip -9, computed) " +
      "that Tooltip's asChild trigger and Slot both import, and MenuItem " +
      "wrapped in `forwardRef`. Measured against a build of ebfc46c from " +
      "`git archive`, which reproduces 155.74 across 80 files: closures +0.09 " +
      "to +0.12 for the nine entries that compose Tooltip or Slot — Accordion, " +
      "Avatar, Breadcrumb, Button, CountryFlag, InternationalPhoneInput, " +
      "Stepper, TabPanel, Tooltip — with every exclusive held, because the new " +
      "chunk is shared. Tooltip own 4.38 -> 4.41. CascadingDropdown exclusive " +
      "9.27 -> 9.28 and closure +0.01, the `forwardRef` wrapper. Stepper and " +
      "CountryFlag exclusive +0.01, Accordion own -0.01 and TabPanel own " +
      "+0.01, with no source change in any of the four: where the gzip " +
      "boundaries of the shared chunks fell. No declared breach moved above " +
      "its record.",
  },
  {
    kb: 155.96,
    commit: "b02b4771",
    date: "2026-10-07",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB (159,605 -> 159,700 B gzipped, +95 B), 81 files " +
      "held. AccordionContent's latest-ref fix for the infinite render: the " +
      "callbacks and duration are read through refs synced in a layout " +
      "effect, the main effect keys on `isExpanded` alone, and a ref skips " +
      "mount. Inline callbacks that set parent state had re-run the effect on " +
      "every render. Measured against a build of b02b4771^ from `git archive`: " +
      "Accordion exclusive 9.14 -> 9.22 (+79 B), all of it in the chunk " +
      "holding AccordionContent (+371 B raw), plus a hash change in " +
      "Accordion's index. No other entry moved. f4b06be3 adds 5 B more (155.957 " +
      "-> 155.962), under the 0.01 a row needs.",
  },
  {
    kb: 155.70,
    commit: "(uncommitted)",
    date: "2026-10-07",
    attribution: "attributed",
    reason:
      "DECREASE, -0.26 KB (159,705 -> 159,435 B gzipped, -270 B), 81 files " +
      "held. `renderTrigger(triggerProps, state)`: MultiSelectDropdown, " +
      "MultiSelectSearchableDropdown and CascadingDropdown wrote their trigger " +
      "attributes out twice, once per branch, and now build one object both " +
      "branches spread — exclusive -58 B, -59 B and -9 B (Cascading's net of " +
      "the dedupe and its new subItem disabled tokens). Dropdown +6 B, " +
      "`type` moving into the shared object. TimePicker +5 B, the clockNumber " +
      "disabled tokens. SearchableDropdown and InternationalPhoneInput -2 B " +
      "each, chunk hashes only. Table did not move. Measured against a build " +
      "of f4b06be3, whose library is HEAD's.",
  },
  {
    kb: 155.74,
    commit: "(uncommitted)",
    date: "2026-10-08",
    attribution: "attributed",
    reason:
      "+0.04 KB (159,435 -> 159,476 B gzipped, +41 B), 81 files held, all of " +
      "it TimePicker: own +26 B, closure +20 B, exclusive +23 B. The clock's " +
      "pressed toggles get Pagination's active-item paint (three " +
      "`data-[active]:` tokens on clockHours, clockMinutes and periodButton), " +
      "disabled clock numbers carry aria-disabled, the slider's aria-valuemin/" +
      "max read the bounded range, clearable defaults to true, and the clear " +
      "icon's size test reads the consumer's clearTrigger rather than the " +
      "never-empty default (a3354b7a inverted it). No other entry moved; " +
      "Table held. Measured against a build of 6f7f96a6.",
  },
  {
    kb: 155.72,
    commit: "(uncommitted)",
    date: "2026-10-08",
    attribution: "attributed",
    reason:
      "DECREASE, -0.01 KB (159,472 -> 159,458 B gzipped, -14 B), 81 files " +
      "held. Tooltip: own -20 B, closure -25 B, exclusive -1 B. Its Escape moved " +
      "from a handler passed to both triggers (and composed into asChild " +
      "children) to one window capture listener while open, so it dismisses " +
      "wherever focus is and ahead of a Modal or Drawer. Avatar, Button, " +
      "CountryFlag, Stepper and TabPanel carry Tooltip in their closures, -14 " +
      "to -25 B each; their own/exclusive +-1-2 B are chunk hashes. Table held. " +
      "Measured against a build of a752e433.",
  },
  {
    kb: 155.74,
    commit: "(uncommitted)",
    date: "2026-10-08",
    attribution: "attributed",
    reason:
      "INCREASE, +0.02 KB (159,458 -> 159,479 B gzipped, +21 B), 81 files " +
      "held. MultiSelectSearchableDropdown: own +26 B, closure +33 B, exclusive " +
      "+27 B. Its `loadingItem` slot carried the status text's classes, so its " +
      "shimmer rows painted nothing; it now carries Dropdown's skeleton row, " +
      "`mx-2 my-1.5 h-4 rounded bg-cl-bg-skeleton animate-pulse` (+4 B raw). " +
      "The old string repeated `loading` and `empty` in the same object and " +
      "gzipped as a back-reference; the new one is fresh text in this chunk. " +
      "Every other entry byte-identical, Table held. Measured against a build " +
      "of dc6fc0b2.",
  },  {
    kb: 155.84,
    commit: "(uncommitted)",
    date: "2026-10-08",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB (159,479 -> 159,577 B gzipped, +98 B), 81 files " +
      "held. Button: closure +82 B, exclusive +79 B. Its content span gained " +
      "`align-top` and its `loading` slot went from empty to `inline-flex " +
      "shrink-0`, each with a one-line comment, which ships: an icon-led or " +
      "loading Button stood up to 5px taller than its size. `classLayers` " +
      "gained `/^align-/` as structural, so `unstyled` keeps it; that shared " +
      "chunk is the +1 to +11 B in every other closure. Own and exclusive " +
      "elsewhere -3 to +4 B, chunk hashes. Table held (exclusive 16,239 -> " +
      "16,237 B). Measured against a build of 9d7830c3.",
  },  {
    kb: 155.94,
    commit: "(uncommitted)",
    date: "2026-10-08",
    attribution: "attributed",
    reason:
      "INCREASE, +0.11 KB (159,577 -> 159,685 B gzipped, +108 B), 81 files " +
      "held. Table: own +129 B, closure +139 B, exclusive +131 B (16,237 -> " +
      "16,368 B), its declared breach raised 15.85 -> 15.98 in the same move: " +
      "the custom-checkbox selection becomes a keyboard-operable native " +
      "checkbox (a11y defect: not focusable, no Space); HEAD sat 3.6 B under " +
      "the limit. One input for both paths, visually hidden beside the custom " +
      "icon in a label; its four class strings in constants.ts, where the " +
      "call-site ratchet wants them (Table.tsx 46 -> 45 literals). Every other " +
      "entry byte-identical bar a +4 B shared closure. Measured against a " +
      "build of ba82f508.",
  },  {
    kb: 155.92,
    commit: "(uncommitted)",
    date: "2026-10-09",
    attribution: "attributed",
    reason:
      "DECREASE, -0.03 KB (159,685 -> 159,658 B gzipped, -27 B), 81 files " +
      "held. Control boundaries move to `--cl-border-input`, now #6b7280 in " +
      "both themes, so a field clears 3:1 on every library surface. Switch " +
      "-13 B exclusive: its off-track default became that token, dropping the " +
      "`dark:` duplicate and both hex values. The seven field triggers +1 to " +
      "+3 B each: hover now names `--cl-border-input-hover` instead of the " +
      "rest token. Input, TextArea, Pagination and Table -2 to -1 B: their " +
      "field border names the input token instead of `--cl-border`. Shared " +
      "closure -12 B. No declared breach moved (Table exclusive -2 B). " +
      "Measured against a build of 71d52c1e.",
  },  {
    kb: 156.08,
    commit: "(uncommitted)",
    date: "2026-10-09",
    attribution: "attributed",
    reason:
      "INCREASE, +0.16 KB (159,658 -> 159,823 B gzipped, +165 B), 81 files " +
      "held. Table alone: own +149 B, closure +143 B, exclusive +146 B " +
      "(16,366 -> 16,512 B), its declared breach raised 15.98 -> 16.13 in the " +
      "same move. +102 B is the cell editor fixed (L9): the roving-focus effect " +
      "no longer takes focus from inside the cell, which closed the editor on " +
      "open; Enter and F2 open it; it keeps its own keys; Enter and Escape hand " +
      "focus back to the cell; the cell leaves the tab order while its editor " +
      "is open. +36 B is the editor's field boundary and focus classes, +10 B " +
      "its accessible name. Every other entry byte-identical. Measured against a build of " +
      "76e92aa6.",
  },
  {
    kb: 156.19,
    commit: "(uncommitted)",
    date: "2026-10-09",
    attribution: "attributed",
    reason:
      "INCREASE, +0.12 KB (159,823 -> 159,942 B gzipped, +119 B), 81 files " +
      "held. Table alone: own +134 B, closure +138 B, exclusive +135 B " +
      "(16,512 -> 16,647 B), its declared breach raised 16.13 -> 16.26 in the " +
      "same move. +78 B is footerContent (L10): a footer of rows renders " +
      "directly in <tfoot> instead of nested inside Table's own cell. +57 B is " +
      "Home/End and Ctrl+Home/Ctrl+End on the grid's cells (L10). Every other " +
      "entry byte-identical. Measured against a build of f297c01b.",
  },
  {
    kb: 156.28,
    commit: "(uncommitted)",
    date: "2026-10-10",
    attribution: "attributed",
    reason:
      "INCREASE, +0.09 KB (159,942 -> 160,030 B gzipped, +88 B), 81 files " +
      "held. Table exclusive +68 B (16,647 -> 16,715 B; own +65 B, closure " +
      "+64 B), its declared breach raised 16.26 -> 16.32 in the same move: one " +
      "body tab stop with pinned columns (L11), each pinned part continuing the " +
      "column index. Loader exclusive +12 B (1,745 -> 1,757 B): the LinearLoader " +
      "track fix (L11), the default track painted at 20% on its own instead of " +
      "the root's opacity fading the bar with it. Every other entry " +
      "byte-identical. Measured against a build of 1b1c91f9.",
  },
  {
    kb: 156.24,
    commit: "(uncommitted)",
    date: "2026-10-10",
    attribution: "attributed",
    reason:
      "DECREASE, -0.04 KB (160,030 -> 159,990 B gzipped, -40 B), 81 files " +
      "held. A2a API renames. Accordion exclusive -65 B (9,442 -> 9,377 B): " +
      "its root onExpandedChange(event) and the AccordionExpandEvent payload " +
      "removed, onValueChange already reporting the same change. Table " +
      "exclusive +27 B (16,715 -> 16,742 B), its declared breach raised 16.32 " +
      "-> 16.35 in the same move: onPinnedColumnsChange builds the full new " +
      "array; the renames alone measure 0 B. Toast -7 B (4,570 -> 4,563 B): " +
      "onRemove and onDismiss merged into one onDismiss(id). Drawer -4 B, " +
      "CascadingDropdown +3 B, Avatar +2 B (onLoad/onError forward the " +
      "event), TimePicker -2 B (onBlur forwards the event), MultiSelectDropdown " +
      "-2 B, SearchableDropdown +1 B, Checkbox, Switch, Dropdown -1 B each: " +
      "name lengths. Every other entry byte-identical. Measured against a " +
      "build of cd48847c.",
  },
  {
    kb: 156.41,
    commit: "(uncommitted)",
    date: "2026-10-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.17 KB over the record (measured 156.09 -> 156.41 KB; " +
      "159,834 -> 160,163 B gzipped, +329 B), 81 files held. A2e routing: " +
      "id/aria-* reach the primary control (a11y correctness). DatePicker " +
      "+64 B (12,378 -> 12,442), its declared breach raised 12.09 -> 12.15 in " +
      "the same move. MultiSelectSearchableDropdown +53 B (7,302 -> 7,355), " +
      "Dropdown +51 B (6,248 -> 6,299), MultiSelectDropdown +49 B " +
      "(7,030 -> 7,079), CascadingDropdown +38 B (9,506 -> 9,544): id is the " +
      "trigger's own, aria-labelledby/-describedby reach it. RadioButton +36 B " +
      "(3,272 -> 3,308): id and aria-* on the input, not the label. OtpInput " +
      "+32 B (3,217 -> 3,249): aria-* on the group. Slider +27 B " +
      "(5,689 -> 5,716): id and aria-describedby on the thumbs. ResizablePanel " +
      "+25 B (2,316 -> 2,341): id and aria-* on the separator. Input +8 B, " +
      "TextArea +6 B: the consumer's aria-describedby joined, not overwritten. " +
      "TimePicker -48 B (8,368 -> 8,320): its aria-label and aria-labelledby " +
      "read once from props instead of twice from restProps. Breadcrumb -11 B " +
      "(4,698 -> 4,687): separatorIcon removed. InternationalPhoneInput -1 B. " +
      "Every other entry byte-identical. Code only: the slice's comments were " +
      "deleted before measuring. Measured against a build of ea7c4101.",
  },
  {
    kb: 156.77,
    commit: "(uncommitted)",
    date: "2026-10-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.36 KB (160,163 -> 160,535 B gzipped, +372 B), 81 files " +
      "held. A2f routing: className, style and classes.root share one root, " +
      "and id/aria-* reach the element they name (a11y correctness). Per " +
      "chunk: Tooltip +81 B (4,492 -> 4,573; shared, so Tooltip's exclusive " +
      "moves +2 B): style, id and aria-* on the trigger wrapper, the " +
      "consumer's aria-describedby joined with the tooltip's id. Table +78 B " +
      "(16,727 -> 16,805 exclusive), its declared breach raised 16.35 -> " +
      "16.41 in the same move: id, aria-labelledby and aria-describedby on " +
      "both region renders. Stepper +36 B: aria-labelledby and " +
      "aria-describedby on the navigation. Toast +32 B: id, aria-label, " +
      "aria-labelledby and aria-describedby on the status root. Modal +32 B: " +
      "className and style on the outer layer, id on the dialog, the parts " +
      "spread their attributes. Accordion +29 B: AccordionContent's className " +
      "on the region and style merged, the shimmer spreads its attributes. " +
      "Avatar +25 B: both shimmers spread theirs. InternationalPhoneInput " +
      "+23 B: the group takes the name and description, the input " +
      "numberAriaLabel. Drawer +22 B: className and style on the outer " +
      "layer, id on the dialog. TabPanel +17 B: id on the root, " +
      "aria-describedby on the tablist. TextArea +14 B, Input +10 B, " +
      "FieldWrapper +3 B: style on the field root. Checkbox +9 B: style on " +
      "the root, off the native input. OtpInput -9 B: groupAriaLabel folded " +
      "into aria-label. Breadcrumb -1 B, CountryFlagGroup -1 B, ButtonGroup " +
      "+1 B: minifier noise, no source change. Chunk deltas sum to +401 B; " +
      "the concatenation gzips the shared names once, hence +372 B. No " +
      "comments added. Measured against a build of 6affdbee.",
  },
  {
    kb: 156.92,
    commit: "(uncommitted)",
    date: "2026-10-11",
    attribution: "attributed",
    reason:
      "INCREASE, +0.15 KB (160,535 -> 160,691 B gzipped, +156 B), 81 files " +
      "held. A2g naming: a consumer's name and description reach the element " +
      "a screen reader announces, and win over the component's own. Per " +
      "chunk: Tooltip +54 B (4,573 -> 4,627; shared, Tooltip's exclusive " +
      "unchanged): id and aria-* land on the child it wraps when that child " +
      "takes focus, joined with the child's own and the tooltip's id; the " +
      "asChild path joins instead of replacing. Accordion +44 B (exclusive " +
      "9,401 -> 9,448), its declared breach raised 9.22 -> 9.23 in the same " +
      "move: AccordionItem's id, aria-label and aria-labelledby reach its " +
      "trigger. Checkbox +16 B, Switch +10 B, RadioButton +12 B: a consumer's " +
      "aria-describedby joins the description and error ids. Slider +5 B: a " +
      "consumer's aria-labelledby wins over label. Modal +4 B: a consumer's " +
      "aria-labelledby wins over title, aria-describedby joins the " +
      "description. Breadcrumb +2 B, CountryFlag +1 B, CountryFlagGroup +1 B, " +
      "Stepper +1 B, TabPanel +1 B: no source change, the shared Tooltip " +
      "import's minified names. No comments added to shipped code. Measured " +
      "against a build of 5a873af5.",
  },
  {
    kb: 157.11,
    commit: "(uncommitted)",
    date: "2026-10-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.19 KB (160,691 -> 160,881 B gzipped, +190 B), 81 files " +
      "held. L12 naming/form: DatePicker name submitted nothing (documented " +
      "prop, silent no-op); description joins aria-describedby. Exclusive, " +
      "HEAD ae9b2b11 -> slice: DatePicker +127 B (12,442 -> 12,569), its " +
      "declared breach raised 12.15 -> 12.27 in the same move: hidden inputs " +
      "carry the ISO value for name (about 109 B) and the description joins " +
      "the trigger's aria-describedby (about 18 B). Pagination +83 B " +
      "(4,060 -> 4,143): the rows-per-page trigger is a combobox named by its " +
      "prefix and suffix, \"Rows per page\" when both are empty. Description " +
      "joins aria-describedby: MultiSelectDropdown +22 B (7,079 -> 7,101), " +
      "Dropdown +18 B (6,299 -> 6,317), MultiSelectSearchableDropdown +18 B " +
      "(7,355 -> 7,373), CascadingDropdown +5 B (9,544 -> 9,549), " +
      "SearchableDropdown +1 B exclusive (its chunk +20 B, shared with " +
      "InternationalPhoneInput). Every other entry byte-identical. No comments " +
      "added to shipped code. Measured against a build of ae9b2b11.",
  },
  {
    kb: 157.09,
    commit: "(uncommitted)",
    date: "2026-10-12",
    attribution: "attributed",
    reason:
      "DECREASE, -0.02 KB (160,881 -> 160,865 B gzipped, -16 B), 81 files " +
      "held. L13: CascadingDropdown's submenuSide is logical, and classes reach " +
      "the element they name. Exclusive, HEAD 356b6f16 -> slice: " +
      "CascadingDropdown +56 B (9,549 -> 9,605): \"start\" | \"end\" resolved " +
      "against the closest dir when the submenu opens (utils/side.ts). Table " +
      "-40 B (16,765 from 16,805), its declared breach lowered 16.41 -> 16.37 in " +
      "the same move: the checkbox, expand and drag header cells take headerCell " +
      "only, never the body cell slot, and the three flags that chose it are " +
      "gone. Pagination -28 B (4,143 -> 4,115): the rows-per-page icon takes the " +
      "icon slot plus rotate-180 while open; the dead rotation class string is " +
      "gone. Every other entry byte-identical. No comments added to shipped " +
      "code. Measured against a build of 356b6f16.",
  },
  {
    kb: 157.14,
    commit: "(uncommitted)",
    date: "2026-10-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.05 KB (160,865 -> 160,907 B gzipped, +42 B), 81 files " +
      "held. L14 idrefs: aria-controls names only an element that is rendered. " +
      "Dropdown, SearchableDropdown, MultiSelectDropdown, " +
      "MultiSelectSearchableDropdown and DatePicker set it on the trigger only " +
      "while open; AccordionTrigger only while its item is expanded. Per chunk " +
      "(HEAD 61df3dc1 -> slice): AccordionShimmer +9 B (8,946 -> 8,955, which " +
      "holds AccordionTrigger; Accordion exclusive 9,448 -> 9,457, its declared " +
      "breach raised 9.23 -> 9.24), SearchableDropdown +6 B, " +
      "MultiSelectSearchableDropdown +3 B, MultiSelectDropdown +2 B, Dropdown " +
      "+2 B, index.js +3 B, DatePicker -1 B, and -1 to -3 B on five entry " +
      "files. Chunks sum to +19 B; the total gzips the library as one " +
      "concatenation, which does not add per file. No comments added to " +
      "shipped code. " +
      "Measured against a build of 61df3dc1.",
  },
  {
    kb: 157.58,
    commit: "(uncommitted)",
    date: "2026-10-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.44 KB (160,907 -> 161,360 B gzipped, +453 B), 81 files " +
      "held. L15 pagination fit: Pagination keeps prev, its pages and next on " +
      "one row at phone widths, by fewer siblings, then compact spacing, then " +
      "compact padding, then a scrolling list. Pagination exclusive 4,115 -> " +
      "4,588 B (+473 B). A JS step-down was chosen over a CSS container-query " +
      "variant (+177 B) that collapses the nav to 0 px in flex and centred " +
      "hosts. The parked step-down (v0) measured +401 B exclusive and +366 B " +
      "total against this HEAD; the other +72 B exclusive (+87 B total) fix " +
      "three defects the acceptance spec found: a StrictMode double step, a " +
      "centred host overflowing instead of stepping down, and page buttons " +
      "shrinking instead of the list scrolling. Measured with the L15 " +
      "Accordion change reversed. No comments added to shipped code. " +
      "Measured against a build of d082d87d.",
  },
  {
    kb: 157.64,
    commit: "(uncommitted)",
    date: "2026-10-12",
    attribution: "attributed",
    reason:
      "INCREASE, +0.07 KB (161,360 -> 161,428 B gzipped, +68 B), 81 files " +
      "held; the slice as a whole is 160,907 -> 161,428 B, 157.14 -> 157.64 KB. " +
      "L15 accordion trigger id: a consumer id on AccordionTrigger left the " +
      "panel's aria-labelledby dangling. The trigger reports its id to its " +
      "item, and the panel follows it. Accordion exclusive 9,457 -> 9,510 B " +
      "(+53 B), its declared breach raised 9.24 -> 9.29. No comments added to " +
      "shipped code. Measured against a build of d082d87d.",
  },
  {
    kb: 157.7,
    commit: "(uncommitted)",
    date: "2026-10-15",
    attribution: "attributed",
    reason:
      "INCREASE, +0.06 KB (161,428 -> 161,483 B gzipped, +55 B), 81 -> 82 " +
      "files. X2 focus reveal: Table's grid and the focus trap behind Modal, " +
      "Drawer and the DatePicker calendar moved focus with preventScroll and " +
      "never scrolled the target into view, so a cell past a narrow table's " +
      "edge or a control below a scrolling dialog body took focus out of sight " +
      "in every engine. Both now call one helper, utils/focusAndReveal (the " +
      "82nd file), which keeps preventScroll and follows it with " +
      "scrollIntoView at nearest. Table exclusive 16,766 -> 16,791 B (+25 B), " +
      "its declared breach raised 16.37 -> 16.40; DatePicker 12,568 B, Drawer " +
      "6,063 B and Modal 4,281 -> 4,280 B exclusive held, the helper being " +
      "shared through focusUtils. No comments added to src/components. " +
      "Measured against a build of a3508960.",
  },
  {
    kb: 157.73,
    commit: "(uncommitted)",
    date: "2026-10-15",
    attribution: "attributed",
    reason:
      "INCREASE, +0.03 KB (161,483 -> 161,518 B gzipped, +35 B), 82 files " +
      "held. L16 overlay reach: menus fit the viewport; one shared positioner " +
      "(anchored-position contract). computeAnchoredPosition gained `fit`, " +
      "which caps a surface to the space on the side it opens toward, and " +
      "CascadingDropdown's top-level menu uses it instead of a positioner of " +
      "its own; its items are a roving tab stop (exactly one tabIndex 0). " +
      "shared/useMenuNavigation, which holds the positioner, 2,863 -> 2,985 B " +
      "(+122 B, in no entry's exclusive). Exclusive: CascadingDropdown 9,605 " +
      "-> 9,539 (-66 B; -127 before the tab stop), Modal 4,280 -> 4,183 " +
      "(-97 B, its positioner's conflicting classes removed), Drawer 6,063 -> " +
      "6,096 (+33 B, the panel scrolls and initial focus is revealed), " +
      "TimePicker -6, OtpInput -3, Breadcrumb +2, MultiSelectDropdown -2, " +
      "DatePicker -1, MultiSelectSearchableDropdown -1, " +
      "InternationalPhoneInput +1. Without the tab stop the total was " +
      "161,446 B, -37. No declared breach moved. No comments added to " +
      "src/components. Measured against a build of 6ae96a3b.",
  },
  {
    kb: 157.82,
    commit: "(uncommitted)",
    date: "2026-10-15",
    attribution: "attributed",
    reason:
      "INCREASE, +0.09 KB (161,518 -> 161,607 B gzipped, +89 B), 82 files " +
      "held. L17: keyboard focus enters and leaves submenus (APG menu); " +
      "exactly one tab stop across levels. Exclusive: CascadingDropdown " +
      "9,539 -> 9,668 B (+129 B: the first enabled child is highlighted on " +
      "keyboard entry, a pointer flag keeps hover from moving focus, the " +
      "focus effect reaches into the submenu only when it has a highlighted " +
      "item, the top level gives up its tab " +
      "stop while a submenu item holds it); +190 B in the first shape, cut by " +
      "folding the entry into openSubmenuFor and keeping the flag out of the " +
      "hook. TimePicker 8,314 -> 8,304 B (-10 B, the clock no longer declares " +
      "aria-modal). No declared breach moved. No comments added to " +
      "src/components. Measured against a build of a9e48f31.",
  },
  {
    kb: 158.01,
    commit: "(uncommitted)",
    date: "2026-10-15",
    attribution: "attributed",
    reason:
      "INCREASE, +0.19 KB (161,607 -> 161,805 B gzipped, +198 B), 82 files " +
      "held. L18: sheet content scrolls by touch (drag starts from handle or " +
      "header, sticky handle); initial focus re-revealed while content " +
      "settles (ResizeObserver, e.g. a late web font). Exclusive: Drawer " +
      "6,096 -> 6,287 B (+191 B). Per piece, measured by cutting each from " +
      "the built chunk: the ResizeObserver re-reveal 70 B and its cleanup " +
      "8 B; the drag-start rule (touch on a top or bottom sheet starts only " +
      "from the handle or header) 24 B; the header grip, its touch-action " +
      "style 18 B and the context flag 9 B; the sticky handle classes 15 B; " +
      "the handle's touch-action 11 B; the rest is the sheet panel's " +
      "touch-action moving from pan-x to auto and dependency arrays. No " +
      "declared breach moved. No comments added to src/components; one " +
      "existing comment in Drawer.tsx corrected, which ships no bytes. " +
      "Measured against a build of 645da56b.",
  },
  {
    kb: 158.11,
    commit: "(uncommitted)",
    date: "2026-10-16",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB (161,805 -> 161,905 B gzipped, +100 B), 82 files " +
      "held. L19: TimePicker's typed times respect minTime and maxTime in " +
      "both variants, and its arrow keys move no hidden highlight in the " +
      "clock variant. Exclusive: TimePicker 8,304 -> 8,401 B (+97 B): an " +
      "out-of-range check before each of the three commit paths (Enter, Tab, " +
      "blur), the error state it sets and clears, aria-invalid and data-error " +
      "reading it, and two clock-mode guards in the key handler. No other " +
      "chunk moved; the remaining +3 B is the whole-library gzip. No declared " +
      "breach moved. No comments added to src/components. Measured against a " +
      "build of ba020987.",
  },
  {
    kb: 159.41,
    commit: "(uncommitted)",
    date: "2026-10-16",
    attribution: "attributed",
    reason:
      "INCREASE, +1.30 KB (161,905 -> 163,232 B gzipped, +1,327 B), 82 -> 83 " +
      "files. L20 forms: a form reset restores fields' uncontrolled values, " +
      "and `required` blocks a form's submit and focuses the field. Every rise " +
      "fixes a failure measured at HEAD (fc11ddaf) in Chromium, Firefox and " +
      "WebKit. New shared chunk FormValue, 760 B standalone: the reset " +
      "listener 145 B (its cancelled-reset guard 27 B), the validity probe " +
      "for a value that is non-empty when empty 99 B, the focus redirect 52 B, " +
      "required/disabled/form 25 B, hidden from AT and Tab 65 B, the noop " +
      "onChange 16 B, the rest module scaffold; useFormReset folded into it " +
      "saved 224 B. useControllableState +52 B, the reset it returns. Own " +
      "chunks, each with its HEAD failure: Dropdown +53 B, SearchableDropdown " +
      "+61 B, MultiSelectDropdown +60 B, MultiSelectSearchableDropdown +64 B, " +
      "DatePicker +74 B, TimePicker +50 B, OtpInput +68 B — required and empty " +
      "submitted, and reset left the changed value on screen and in FormData. " +
      "CascadingDropdown +95 B — both, and its empty value is `{}`, so it " +
      "needs the validity probe. Switch +105 B — both, plus `form` reached the " +
      "button but not the submitted value. Slider +103 B — reset left the " +
      "changed value (required is moot: it is never empty). " +
      "InternationalPhoneInput +30 B — reset left the changed number, and " +
      "`form` never reached its submitted values. RadioButton +95 B — required " +
      "submitted (the radios carried no `required`), and reset restored the " +
      "native radio while the group painted the changed one. Checkbox +37 B — " +
      "reset restored the native box while it painted the changed state. Input " +
      "+35 B, TextArea +33 B — reset left the changed text on screen and in " +
      "FormData. FormData is identical to HEAD across 68 configurations. " +
      "DatePicker's declared breach moved with it (below). No comments added " +
      "to src/components or src/utils. Measured against a build of fc11ddaf.",
  },
  {
    kb: 159.44,
    commit: "(uncommitted)",
    date: "2026-10-16",
    attribution: "attributed",
    reason:
      "INCREASE, +0.04 KB (163,232 -> 163,271 B gzipped, +39 B), 83 files " +
      "held. L21: OtpInput replaces a filled cell's digit on click-and-type in " +
      "WebKit, and a disabled field submits nothing. Own chunks: OtpInput " +
      "+20 B, a mouseup handler that keeps a filled cell's selection (WebKit " +
      "collapsed it after the click, so the typed digit was refused); " +
      "InternationalPhoneInput +3 B, Dropdown +2 B, CascadingDropdown +1 B, " +
      "MultiSelectSearchableDropdown +1 B, TimePicker 0, SearchableDropdown 0, " +
      "Slider -2 B — each passes `disabled` to the shared FormValue in place " +
      "of `required && !disabled`, so a disabled field leaves FormData as a " +
      "disabled native control does; MultiSelectDropdown unmoved. The rest " +
      "is the whole-library gzip. No declared breach moved. No comments added " +
      "to src/components or src/utils. Measured against a build of fbe73dab.",
  },
  {
    kb: 159.52,
    commit: "(uncommitted)",
    date: "2026-10-17",
    attribution: "attributed",
    reason:
      "INCREASE, +0.08 KB on the record (163,271 -> 163,352 B gzipped), +125 B " +
      "on a build of c03c0f93 (163,227 B), 83 files held. L24: opening and " +
      "closing a popup never move the page (open-close.spec.ts). Own chunks: " +
      "DatePicker +84 B — a calendar open at mount takes no focus and claims " +
      "aria-modal only once focus moves into it, its focus return on close " +
      "takes preventScroll and is skipped for a calendar open since mount, and " +
      "Escape from one hands focus to the trigger itself; CascadingDropdown " +
      "+26 B — the trigger return takes preventScroll, a menu open at mount " +
      "leaves its search field alone, and the menu drops `min-w-full`, which on " +
      "a fixed popup resolved to the viewport and ran 8 px past a phone screen; " +
      "MultiSelectSearchableDropdown +19 B, TimePicker +19 B, SearchableDropdown " +
      "+10 B — the search field or input takes focus only when the reader opens " +
      "the list; Breadcrumb +13 B (two returns), Pagination +9 B, Table +4 B — " +
      "focus returned on close takes preventScroll; Modal -1 B and Toast 0 B " +
      "own, +10 B and +12 B exclusive, the same in their shared chunks. The " +
      "shared positioner clamps a left or right placement by the popup's own " +
      "width rather than its anchor's, which pulled CascadingDropdown's submenu " +
      "over its item once the menu stopped filling a phone screen (Dropdown +2 B " +
      "and MultiSelectDropdown +1 B own are the same chunk's rehash). The rest " +
      "is the whole-library gzip. DatePicker's declared breach moved with it " +
      "(below). No comments added to src/components or src/utils. Measured " +
      "against a build of c03c0f93.",
  },
  {
    kb: 159.62,
    commit: "(uncommitted)",
    date: "2026-10-18",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB on the record (163,342 -> 163,454 B gzipped, +112 B " +
      "on a build of 7a8e667d), 83 files held. L27: a form's reset is final, " +
      "and every refused submit focuses the field. Own chunks: TimePicker +88 B " +
      "— a reset discards the typed text the field holds (an internal " +
      "useTimePickerState returns the discard; the public useTimePicker's " +
      "return is unchanged) and a blur that began before the reset commits " +
      "nothing, where the Reset click's blur committed the old text after it; " +
      "FormValue +26 B — the hidden input hands focus to the field's control a " +
      "task later, once the browser's own focus step is over, so the input " +
      "blurs and firefox closes its validation message, which kept firefox " +
      "from focusing the field on any later refused submit. The other 24 files " +
      "that moved, +1 to +5 B each (DatePicker +5, RadioButton +5, TextArea +3, " +
      "the searchable dropdowns +3), import FormValue's chunk by a hashed name " +
      "that changed with it. The rest is the whole-library gzip. No declared " +
      "breach moved. No comments added to src/components or src/utils. " +
      "Measured against a build of 7a8e667d.",
  },
  {
    kb: 159.69,
    commit: "(uncommitted)",
    date: "2026-10-18",
    attribution: "attributed",
    reason:
      "INCREASE, +0.07 KB on the record (163,454 -> 163,518 B gzipped, +64 B " +
      "on a build of 50c00bec), 83 files held. L28: every documented DatePicker " +
      "day state paints. Own chunk DatePicker +65 B, its entry -2 B: the day " +
      "cell's default `item` gains a variant group per state that 6dd19258 " +
      "had left unstyled — today's underline +24 B, the selected fill and its " +
      "hover +19 B, the range middle's accent text +10 B, the adjacent month's " +
      "tertiary text +8 B, each measured by removing it from the built chunk. " +
      "No other file moved. DatePicker's declared breach moved with it " +
      "(below). No comments added to src/components or src/utils. Measured " +
      "against a build of 50c00bec.",
  },
  {
    kb: 160.11,
    commit: "(uncommitted)",
    date: "2026-10-18",
    attribution: "attributed",
    reason:
      "INCREASE, +0.42 KB on the record (163,518 -> 163,948 B gzipped, +430 B " +
      "on a build of 5271abba; the per-file rises sum to +439 B), 83 files " +
      "held. S3: every state a component emits or documents paints. Per chunk " +
      "and state, each measured by building with that state's change reverted: " +
      "DatePicker +105 (loading spinner and disabled trigger +86, active " +
      "preset fill +19); InternationalPhoneInput +104 (loading +93, readonly " +
      "+11); RadioButton +78 (a loading group's radios carry data-loading, " +
      "the group shows the spinner and aria-busy); Breadcrumb +33 (the current " +
      "page's weight and colour, lost in 6dd19258); Input +28 (readonly +11, " +
      "the loading dim moved from FieldWrapper's JS class to a variant +17, " +
      "FieldWrapper -17); Slider +26 (dragging +17, in-range mark +12, loading " +
      "moved off an inline style -3); CascadingDropdown +22 (a selected " +
      "top-level option shows the selected icon); MultiSelectSearchableDropdown " +
      "+22 and MultiSelectDropdown +20 (data-placeholder emitted and painted); " +
      "Checkbox +18 (readonly); ResizablePanel +17 (resizing bar +14, disabled " +
      "as a variant +3); TextArea +17 (readonly +12, loading variant +5); " +
      "Dropdown +11, SearchableDropdown +8 (placeholder); TimePicker +10 " +
      "(loading variant). Entries -1 to +2 B. DatePicker's and " +
      "InternationalPhoneInput's declared breaches moved with them (below): " +
      "loading is distinguishable from disabled: spinner and aria-busy. No " +
      "comments added to src/components or src/utils. Measured against a " +
      "build of 5271abba.",
  },
  {
    kb: 160.21,
    commit: "(uncommitted)",
    date: "2026-10-19",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB on the record (163,948 -> 164,051 B gzipped, +103 B " +
      "on a build of 1aee7467), 83 files held. S4: a clear empties its own " +
      "field, and disabled reaches every control. Per chunk and fix, the two " +
      "chunks carrying both split by a build with the disabled half reverted. " +
      "Clear: CascadingDropdown +23, MultiSelectDropdown +19 and " +
      "MultiSelectSearchableDropdown +12 (Clear all writes the hook's own " +
      "state through a clearValue, as a selection does, instead of only " +
      "reporting []); Input -9, TextArea -11, InternationalPhoneInput -7 " +
      "(onClear no longer replaces the clear: the early return goes, and the " +
      "clear calls it after emptying the field); Table -16 (the search reports " +
      "through TanStack's one handler, so typing and Clear search report once, " +
      "not twice). Disabled: CascadingDropdown +16 (a disabled parent opens no " +
      "submenu, and a disabled item takes no hover highlight and no focus on a " +
      "click); MultiSelectDropdown +4, SearchableDropdown +3 and " +
      "MultiSelectSearchableDropdown +3 (a disabled option takes no hover " +
      "highlight, as Dropdown's already took none); Pagination +1 (previous and " +
      "next take `disabled` with the rest); TabPanel +2 (a disabled tab is a " +
      "disabled button); Slider +1 and ResizablePanel -1 (a disabled thumb or " +
      "handle carries no tabindex, so a click cannot focus it). Entries -2 to " +
      "+1 B. No declared breach moved. No comments added to src/components or " +
      "src/utils. Measured against a build of 1aee7467.",
  },
  {
    kb: 160.29,
    commit: "(uncommitted)",
    date: "2026-10-19",
    attribution: "attributed",
    reason:
      "INCREASE, +0.08 KB (164,055 -> 164,135 B gzipped, +80 B on a build of " +
      "cfa00fec), 83 files held. A1b: a popup is never wider than the " +
      "viewport, and TimePicker's trigger fits its column. Per file: the " +
      "shared menu chunk +48 B (the anchored positioner returns a maxWidth, " +
      "the viewport inside its margin, and places the capped width, copying " +
      "the measured rect field by field: a DOMRect's fields are getters, and " +
      "spreading one dropped top and height; " +
      "MenuSurface applies it, so every anchored list, menu and calendar " +
      "is capped at once); DatePicker +21 B (32 px days, a 24 px week-number " +
      "column and a tighter header and panel below `sm`, so the capped " +
      "calendar's content fits it); Drawer +6 B (its left and right sheets " +
      "take maxWidth 100vw, as its top and bottom ones already took width " +
      "100vw); SearchableDropdown +5 B (its search input takes min-w-0, so it " +
      "shrinks with a capped list); TimePicker +4 B (its inline-flex root " +
      "takes max-w-full, so it cannot shrink-wrap past its column). The rest, " +
      "-8 to +2 B on each importer, is the shared chunk's new hashed name in " +
      "their import strings. DatePicker's declared breach moved with it " +
      "(below). No comments added to src/components or src/utils. Measured " +
      "against a build of cfa00fec.",
  },
  {
    kb: 160.33,
    commit: "(uncommitted)",
    date: "2026-10-21",
    attribution: "attributed",
    reason:
      "INCREASE, +0.04 KB (164,138 -> 164,182 B gzipped, +44 B on a build of " +
      "0ea7d77c), 83 files held. M1-L1: Table's pin control shows while its " +
      "header cell has focus within and always on a screen without hover, and " +
      "Toast pauses while focus is inside it. Per chunk: ToastProvider +40 B " +
      "(the pause is two booleans, hovered and focused, either of which holds " +
      "it; onFocus and an onBlur that ignores focus moving within the toast; " +
      "the remaining time is read in the timer effect's cleanup, which " +
      "replaces the two mouse handlers); Table +27 B (two classes on an " +
      "unpinned column's pin control: group-focus-within/header:opacity-100 " +
      "and [@media(hover:none)]:opacity-100). The rest, -1 to +1 B on an " +
      "entry, is Table's chunk's new hashed name in import strings. Table's " +
      "declared breach moved with it (below). No comments added to " +
      "src/components or src/utils. Measured against a build of 0ea7d77c.",
  },
  {
    kb: 160.44,
    commit: "3865a796",
    date: "2026-10-21",
    attribution: "attributed",
    reason:
      "INCREASE, +0.11 KB (164,182 -> 164,289 B gzipped, +107 B on a build of " +
      "9c13207b), 83 files held. Accepted over the 0.10 KB slice limit by the " +
      "maintainer. Modal's name check, +69 B exclusive (useModal +64 B, its " +
      "entry +1 B, the rest identifier renaming in the chunk): an open Modal " +
      "with no accessible name warns once in development through the shared " +
      "useAccessibleNameWarning chunk, counting a title only when it renders " +
      "or becomes the aria-label. CountryFlagGroup's unstyled through the " +
      "group context, +36 B in the group chunk (it selects the unstyled group " +
      "classes, carries unstyled in the context, and the shimmer reads it) and " +
      "+33 B in the flag chunk (a flag is unstyled when it or its group says " +
      "so). The rest, +1 to +5 B on three entries, is the chunks' new hashed " +
      "names in import strings. No declared breach moved. No comments added to " +
      "src/components or src/utils. Measured against a build of 9c13207b.",
  },
  {
    kb: 160.54,
    commit: "02a23d20",
    date: "2026-10-26",
    attribution: "attributed",
    reason:
      "INCREASE, +0.10 KB (164,289 -> 164,389 B gzipped), 83 files held, in " +
      "two moves. a364de95 (SK), +10 B, recorded here because no row did: " +
      "Slider's chunk +15 B (its inline transitions stop under reduced " +
      "motion), its entry -1 B; measured as a build of 3865a796 against one " +
      "of a364de95. This slice, +90 B on a build of a364de95: Tooltip +73 B " +
      "exclusive in its chunk (a blur whose focus lands in the tooltip's own " +
      "content keeps it open when the content is hoverable, a blur from the " +
      "content to anywhere but the trigger closes it, and hoverable content " +
      "takes tabIndex -1 so a press on it moves focus there rather than to " +
      "the body); Drawer +20 B in its chunk (a swipeable panel reserves the " +
      "handle's row as top padding and the handle sits in that row, two class " +
      "constants applied whether or not unstyled). The rest, -2 to +4 B on 13 " +
      "files, is the chunks' new hashed names in import strings (ButtonGroup's " +
      "chunk renamed, 2,741 -> 2,742 B). No declared breach moved. No " +
      "comments added to src/components or src/utils.",
  },
  {
    kb: 160.71,
    commit: "72087ce7",
    date: "2026-10-26",
    attribution: "attributed",
    reason:
      "INCREASE, +0.17 KB (164,389 -> 164,571 B gzipped, +182 B on a build of " +
      "02a23d20), 83 files held. Accepted over the 0.10 KB per-chunk limit by " +
      "the maintainer. A2a, RTL causes C3 and C6. C3, one direction reader: " +
      "readDirection and isRtl (nearest dir, then the computed direction, then " +
      "the document's) live in utils/isBrowser.ts so they ship in the shared " +
      "chunk every entry already loads, useReducedMotion +129 B, instead of a " +
      "new 248 B chunk; the four readers that each had their own read shrink, " +
      "CascadingDropdown -34 B, TabPanel -26 B, Stepper -16 B, and Accordion " +
      "stops defaulting dir to ltr and carrying it in its config, its chunk " +
      "-19 B and its entry -11 B. Scroll lock pads the side the root " +
      "scrollbar is on, measured by a fixed probe at left 0 rather than " +
      "assumed right, scrollLock +161 B (clientLeft was ruled out: WebKit " +
      "reports 0 for a scrollbar on the left). C6, logical spacing and " +
      "alignment: classLayers counts start-/end- insets as structural, " +
      "useReducedMotion +6 B; Table +9 B (logical search and pinned-region " +
      "classes, and an rtl: divider shadow); constants +5 B. The rest, -3 to " +
      "+4 B on 49 files, is class text a letter shorter or longer and the " +
      "chunks' new hashed names in import strings. Accordion's declared " +
      "breach did not rise (9.29 -> 9.25 KB). No comments added to " +
      "src/components or src/utils.",
  },
  {
    kb: 160.90,
    commit: "844a6946",
    date: "2026-10-27",
    attribution: "attributed",
    reason:
      "INCREASE, +0.19 KB (164,571 -> 164,765 B gzipped, +194 B on a build of " +
      "e0a478eb), 83 files held, no file in this total rising 0.10 KB. A2b, " +
      "RTL causes C1 and C2: a floating surface opens from its trigger's " +
      "inline-start edge. C1, the shared positioner, useMenuNavigation +91 B: " +
      "above or below its trigger a surface aligns to the trigger's right edge " +
      "in a right-to-left trigger, one wider than the viewport pins to the " +
      "right margin there, and the result is an inline-start offset written " +
      "for the surface's own direction (a right-to-left widget in a " +
      "left-to-right page, or the reverse, would otherwise land mirrored), " +
      "from two isRtl reads in the hook. C2, the positioners outside it: " +
      "Tooltip +94 B (align start and end follow the trigger's inline " +
      "direction, alignOffset points toward the inline end, side left and " +
      "right stay physical, and the same inline-start write); Table -153 B in " +
      "its chunk, -156 B exclusive, because the filter's placement left " +
      "Table's click handler for FilterPanel, which places the panel from its " +
      "trigger on open and again on every resize (a panel opened at 1024 and " +
      "resized to 360 stayed where 1024 put it: past the right edge left to " +
      "right, at -563 px once it was written as an inline-start offset right " +
      "to left). FilterPanel is loaded with import(), which this gate does " +
      "not follow, so its chunk is not in this total: 1,421 -> 1,690 B, " +
      "+269 B, the placement that left Table plus its direction handling and " +
      "the resize listener. Shared by both positioners, useReducedMotion " +
      "+99 B: the side rotation, the layout-width read and the inline-start " +
      "conversion live once in utils/isBrowser.ts beside isRtl, in the chunk " +
      "every entry already loads. Written as a copy in each positioner they " +
      "cost useMenuNavigation +132 B and Tooltip +142 B, both over the " +
      "0.10 KB per-chunk limit; one copy costs the total 0.06 KB more and both " +
      "fall under it. The rest, -3 to +3 B on 43 files, is the chunks' new " +
      "hashed names in import strings. Table's declared breach moved with it " +
      "(below). No comments added to src/components or src/utils.",
  },
  {
    kb: 161.22,
    commit: "7fa7310c",
    date: "2026-10-28",
    attribution: "attributed",
    reason:
      "INCREASE, +0.32 KB (164,765 -> 165,085 B gzipped, +320 B on a build of " +
      "844a6946), 83 files held. A2c, arrow keys follow the inline direction. " +
      "RadioButton 3.40 → 3.70 KB: cross-engine radio arrows (mirror in RTL, " +
      "wrap, select), 264 B; generated name; over the 0.10 tripwire, approved " +
      "by Aditya 2026-10-28 after measuring 312/264/258/270 B variants " +
      "(exclusive 3,486 -> 3,789 B, +303 B; its chunk +301 B, of which the key " +
      "handler is 264 B measured by removing it from the built chunk, and the " +
      "rest the generated name, the consumer onKeyDown passthrough and the " +
      "isRtl import). CascadingDropdown +39 B exclusive (9,772 -> 9,811, its " +
      "chunk +37 B): the arrow pointing at the submenu's side opens it and the " +
      "other closes it, read through physicalSide from the submenuSide option " +
      "the hook now takes. DatePicker +31 B exclusive (12,916 -> 12,947, its " +
      "chunk +30 B): ArrowLeft and ArrowRight in the calendar grid read the " +
      "grid's direction through isRtl. Table +26 B exclusive (16,659 -> " +
      "16,685, its chunk +22 B): ArrowLeft and ArrowRight in the grid read the " +
      "grid's direction through isRtl; the column resize handle is unchanged. " +
      "OtpInput +17 B exclusive (3,327 -> 3,344, its chunk +17 B): the box row " +
      "carries dir=\"ltr\" and w-fit, so a code reads left to right in a " +
      "right-to-left page and stays at the start of the line. The rest, -1 to " +
      "+2 B on three entry files, is the chunks' new hashed names in import " +
      "strings. The per-file rises sum to 409 B; one gzip stream over all 83 " +
      "files shares their repeated text, hence +320 B. Table's and " +
      "DatePicker's declared breaches moved with them (below). No comments " +
      "added to src/components or src/utils.",
  },
  {
    kb: 161.58,
    commit: "6eb6ccd5",
    date: "2026-10-31",
    attribution: "attributed",
    reason:
      "INCREASE, +0.36 KB (165,085 -> 165,461 B gzipped, +376 B on a build of " +
      "7fa7310c), 83 files held, no chunk's module imports changed. A2d, " +
      "position math and directional icons follow the inline direction. " +
      "Slider +144 B, logical insets, direction sign, pointer from inline " +
      "start, D4 keys; over the tripwire, approved by Aditya 2026-10-29 after " +
      "measuring A/B/C (+144/+145/+151) (on this build its chunk 5,776 -> " +
      "5,917 B, +141 B, exclusive 5,866 -> 6,004 B, +138 B; the 3 B against " +
      "the approved figure are hashed names in import strings). Table +67 B " +
      "exclusive (16,685 -> 16,752, its chunk +70 B): the column resize handle " +
      "sits on the inline-end edge, its arrows read the header's direction " +
      "through isRtl, a press passes the handle's direction to TanStack's " +
      "columnResizeDirection, and the expand icon carries MIRROR_IN_RTL. " +
      "CascadingDropdown +39 B exclusive (9,811 -> 9,850, its chunk +44 B): " +
      "the submenu chevron carries MIRROR_IN_RTL, or MIRROR_IN_LTR when " +
      "submenuSide is start, so it points to the side the submenu opens on. " +
      "DatePicker +17 B exclusive (12,947 -> 12,964, its chunk +20 B): the " +
      "month and year arrows carry MIRROR_IN_RTL. Breadcrumb +15 B (its " +
      "chunk +15 B): the default separator carries MIRROR_IN_RTL. Switch +6 B " +
      "(its chunk +7 B): the checked thumb travels with an rtl: class. " +
      "Pagination +3 B (its chunk +6 B): the default previous and next " +
      "chevrons carry MIRROR_IN_RTL. Shared, useReducedMotion +36 B: " +
      "MIRROR_IN_RTL and MIRROR_IN_LTR live once in utils/isBrowser.ts beside " +
      "isRtl, in the chunk every entry already loads, and the chunks above " +
      "import one or two more bindings from it. The rest, -5 to +3 B on 37 " +
      "files, is the chunks' new hashed names in import strings. Table's and " +
      "DatePicker's declared breaches moved with them (below). No comments " +
      "added to src/components or src/utils.",
  },
  {
    kb: 161.89,
    commit: "1fbb3b54",
    date: "2026-10-31",
    attribution: "attributed",
    reason:
      "INCREASE, +0.31 KB (165,461 -> 165,772 B gzipped, +311 B on a build of " +
      "6eb6ccd5), 83 files held, no chunk's module imports changed, no chunk " +
      "up 0.10 KB or more. A2d2, physical-by-name props become start/end and " +
      "library text reads in its own order. Shared, useReducedMotion +87 B: " +
      "the inline-direction sign (INLINE_SIGN, inlineSigned) moved out of " +
      "Slider into utils/isBrowser.ts so Drawer and AvatarBadge use it too " +
      "(Slider -18 B), and TEXT_DIRECTION_FROM_CONTENT for search fields. " +
      "Drawer (its DrawerCloseButton chunk) +65 B: side start/end with " +
      "logical insets, the slide signed by the page direction and the swipe " +
      "read in the inline direction. Tooltip +58 B: the arrow is offset from " +
      "inside the tooltip's border and a side arrow from the rotated box's " +
      "centre. Avatar (AvatarBadge chunk) +51 B: badge and status corners " +
      "start/end with logical insets and a signed overhang, the count and the " +
      "surplus with dir=auto. ResizablePanel +33 B: resizeDirection start/end, " +
      "default end, arrows and drag in the inline direction. Button " +
      "(ButtonGroup chunk) +18 B: slideEnd/slideStart with their rtl: halves, " +
      "and unstyled stops the icon animation. SearchableDropdown +9 B, " +
      "MultiSelectSearchableDropdown +9 B, Table +8 B, CascadingDropdown +4 B: " +
      "the search fields take their text direction from their text (Table's " +
      "also renames pinnedRightColumns and its two slots to pinnedEnd*). " +
      "InternationalPhoneInput +8 B: the dial code with dir=auto. TimePicker " +
      "+3 B: the clock header with dir=auto. ToastProvider -4 B: corner " +
      "classes start/end. The rest, -5 to +5 B on 9 files, is the chunks' new " +
      "hashed names in import strings. InternationalPhoneInput's declared " +
      "breach moved with it (below); Table's exclusive +5 B (16,752 -> " +
      "16,757) stays inside its record's slack. No comments added to " +
      "src/components or src/utils.",
  },
  {
    kb: 162.01,
    commit: "9eac438b",
    date: "2026-11-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.12 KB (165,772 -> 165,896 B gzipped, +124 B on a build of " +
      "a70149f5), 83 files held, no chunk's module imports changed, no chunk " +
      "up 0.10 KB or more. B run. Phase 1, DatePicker's header row wraps at " +
      "280 px: DatePicker +10 B, its declared breach raised 12.66 -> 12.67 " +
      "(below). Phase 2a, Stepper's connectors get a size per orientation and " +
      "a vertical item stretches: Stepper +32 B. Phase 2b with phase 3, " +
      "AvatarGroup flattens Fragments through one Children.map and Avatar " +
      "passes unstyled to useReducedMotion: AvatarBadge chunk +37 B (the first " +
      "version, toArray with re-keyed cloneElement, measured +105 B). Phase 3, " +
      "unstyled removes inline motion through useReducedMotion's new unstyled " +
      "argument: useReducedMotion +10 B, CountryFlag +10 B, PulseLoader chunk " +
      "(the three loaders) +10 B, ToastProvider chunk (Toast) +10 B, Slider " +
      "+6 B, DrawerCloseButton chunk (Drawer) +6 B, Accordion exclusive +2 B. " +
      "The rest, -4 to +4 B on 30 files, is the chunks' new hashed names in " +
      "import strings. Accordion's record was tightened 9.29 -> 9.25 in the " +
      "same run. No comments added to src/components or src/utils.",
  },
  {
    kb: 162.04,
    commit: "8e247c62",
    date: "2026-11-01",
    attribution: "attributed",
    reason:
      "INCREASE, +0.03 KB (165,896 -> 165,926 B gzipped, +30 B on a build of " +
      "9eac438b), 83 files held, no chunk's module imports changed. C1 slice, " +
      "F-1: Stepper's connector offset follows the indicator's size at both " +
      "breakpoints (a per-variant --cl-step custom property on the list, read " +
      "through calc()) instead of one pixel number per variant in JS: Stepper " +
      "exclusive 5,671 -> 5,697 B (+26 B), the only chunk that moved. The other " +
      "shape measured, a per-variant margin class per orientation, was +55 B JS " +
      "and +107 B CSS against this one's +26 B and +58 B. No comments added to " +
      "src/components or src/utils.",
  },
  {
    kb: 162.19,
    commit: "8e247c62",
    date: "2026-11-02",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2026-11-02, +0.15 KB (165,926 -> 166,079 B gzipped, +153 B), 83 files " +
      "held, no chunk's module imports changed. C run, M1-L2: DatePicker lists the visible " +
      "month's marked days and their labels under the grid (exclusive 12,977 -> 13,144 B, " +
      "+167 B; see its DECLARED_BREACHES entry for the two smaller shapes measured). The total " +
      "moves 14 B less than that because it is one gzip of the 83 files concatenated; per " +
      "file, the only other moves are the renamed chunk's hash in three import strings " +
      "(DatePicker entry -2 B, index -1 B, PresetsPanel -3 B). No comments added to " +
      "src/components or src/utils.",
  },
  {
    kb: 163.49,
    commit: "cdf15a66",
    date: "2026-11-04",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2026-11-04, +1.30 KB (166,056 -> 167,417 B gzipped, +1,361 B, on a build of " +
      "36013216), 83 -> 82 files: srOnlyStyle's chunk folded into the shared useReducedMotion chunk " +
      "so nothing gained an import edge. No chunk's module imports were added; eight lost srOnlyStyle. " +
      "Run E, keyboard and semantics audits. Chunks at or over 0.10 KB, each awaiting approval, with " +
      "the smaller shape measured: useReducedMotion +351 B (returnFocusAfterOutsidePress on 12 " +
      "surfaces, and SR_ONLY_STYLE; without the focusable-target check -73 B, but a press on another " +
      "control then loses its focus), Tooltip +287 B (focus inside the bubble: Escape, Tab, pointer " +
      "leave, outside press; without the outside press -50 B), CascadingDropdown +167 B (documented " +
      "type-ahead, Enter and Space land on the first item, Tab hand-off; without the seed -105 B), " +
      "FilterPanel +147 B, lazy (Tab walks the dialog in every engine; boundary only -10 B, and WebKit " +
      "falls to body), Slider +126 B (loading status and aria-busy, no invented name, range thumbs " +
      "told apart under a label, development warning; without the thumbs -66 B), Breadcrumb +118 B " +
      "(href items are links, first key works, focus returns; without the return -14 B), Pagination " +
      "+115 B (an arrow disabling itself hands focus on; opposite arrow only -44 B). Under 0.10 KB: " +
      "Avatar +93 B (onClick is a button with keys), MultiSelectSearchableDropdown +91 B, TimePicker " +
      "+74 B, Table +70 B, DatePicker +43 B, Stepper +42 B, OtpInput +38 B, Checkbox +29 B; " +
      "the rest -22 to +8 B on hashes and the moved constant. API descriptions only in " +
      "src/components and src/utils.",
  },
  {
    kb: 164.69,
    commit: "55085811",
    date: "2026-11-05",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2026-11-05, commit 55085811, +1.20 KB, on a build of cdf15a66, 82 files either way: no chunk " +
      "added and no import edge added between chunks (compared module by module). Run F, callbacks " +
      "and run E's findings. Chunks at or over 0.10 KB, each awaiting approval, with the smaller shape " +
      "measured: useReducedMotion +234 B (isBrowser: the pointer tracker every hover list reads, F-2, " +
      "and the chip layer's constants, F-1; without reading movement on the first event -16 B, but " +
      "a first real move then highlights nothing), FormValue +137 B (the always-mounted success " +
      "status, F-3, in the one chunk all 15 fields already import; a module of its own costs a new " +
      "chunk, +0.15 KB and 13 import edges, measured 164.86 KB; without data-slot -7 B, but Input, " +
      "TextArea and Phone document it), Table +134 B (single selection, Enter on a row, hover and " +
      "header state, order and grouping handlers, no report of an unchanged edit; without Enter -31 B, " +
      "and a row's action is then pointer only). Under 0.10 KB: DatePicker +93 B, " +
      "MultiSelectSearchableDropdown +87 B, Pagination +70 B, MultiSelectDropdown +68 B, FieldWrapper " +
      "+63 B, InternationalPhoneInput +51 B, Drawer's chunk +47 B, ResizablePanel +47 B, ToastProvider " +
      "+45 B, TimePicker +27 B, CascadingDropdown +26 B, Slider +25 B, useMenuNavigation +15 B, " +
      "Dropdown +14 B, SearchableDropdown +12 B, the rest under 10 B. API descriptions only " +
      "in src/components and src/utils.",
  },
  {
    kb: 164.85,
    commit: "uncommitted (run H, on 20c52da1)",
    date: "2026-12-30",
    attribution: "attributed",
    reason:
      "INCREASE, +0.16 KB (164.69 -> 164.85), on a build of 20c52da1's working tree against a build of a " +
      "git archive of 20c52da1, 82 files either way, no chunk added, no chunk up 0.10 KB or more. Two import " +
      "edges added: shared/Table -> shared/Checkbox and shared/FieldWrapper -> shared/FormValue. Per file, " +
      "gzip -9 (runs/bundle-filediff.log in the run H report): Table +98 B, its default row-selection box is " +
      "the library's Checkbox, passed Table's `unstyled` instead of a native input that painted the OS accent (item 1b; Table's closure " +
      "+4.15 KB because it now loads Checkbox's chunk, Checkbox's exclusive 3.06 -> 0.19 because that chunk " +
      "is now shared). OtpInput +55 B: a description id on the description, and a success status with an id, " +
      "both in the cells' aria-describedby (S6). FormValue +21 B, FieldWrapper -32 B: one ErrorAlert and one " +
      "SuccessStatus, each a live region present and empty before its message, used by every field instead " +
      "of an alert mounted with the error (S6). SearchableDropdown +8 B, Dropdown +5 B, RadioButton +5 B, " +
      "MultiSelectDropdown +3 B, Checkbox +3 B, Switch +1 B: a success id in aria-describedby (S6). " +
      "TimePicker -12 B, CascadingDropdown -5 B, DatePicker -5 B, InternationalPhoneInput -2 B, Slider -2 B: " +
      "their inline error markup replaced by ErrorAlert. Button +4 B: `as` destructured out of the props " +
      "spread onto the element (S5 found `as=\"button\"` rendered as an attribute). The rest, -3 to +3 B on " +
      "16 files, is chunk names in import strings. Table's declared breach moved with it (below).",
  },
  {
    kb: 165.33,
    commit: "uncommitted (run I, on 425d0405)",
    date: "2026-12-30",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2026-12-31, commit 0343f9e1, for Table, +0.48 KB (164.85 -> 165.33), on a build of 425d0405's working tree " +
      "against a build of a git archive of 425d0405, 82 files either way, no chunk added. One import edge added: " +
      "shared/Table -> shared/FormValue. Per file (runs/bundle-filediff-3.log in the run I report): Table +198 B, " +
      "the one chunk at or over 0.10 KB (group-row ids kept out of onSelectedRowIdsChange +93 B, no live regions " +
      "in a row's selection box +73 B, the copy fallback's textarea always removed +12 B; see its DECLARED_BREACHES " +
      "entry for the smaller shape measured). Under 0.10 KB: ToastProvider +93 B (the stack's transition " +
      "is off under prefers-reduced-motion and under `unstyled`, through useReducedMotion, already in the chunk " +
      "through Toast; the close button gains motion-reduce:transition-none), useMenuNavigation +54 B (computeAnchoredPosition's " +
      "belowWhenInlineFails, with MenuSurface's prop: a submenu with no room on either side opens below its row " +
      "instead of over it), FormValue +43 B (MessageRegionsContext and the two regions' early return), " +
      "InternationalPhoneInput +35 B (its picker in the context, and `truncate`), Pagination +31 B and Breadcrumb " +
      "+30 B (keepMounted keeps the closed menu mounted and hidden, and the menu's focus waits for open), " +
      "CascadingDropdown +18 B (the submenu passes belowWhenInlineFails), AccordionShimmer +3 B " +
      "(useAccordionStateManager's defaultExpandAll waits for the items to register). The rest, -4 to +3 B on " +
      "23 files, is chunk names in import strings.",
  },
  {
    kb: 165.56,
    commit: "uncommitted (run J, on 0343f9e1)",
    date: "2026-12-31",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2026-12-31, commit a37b7425, for Table, +0.23 KB (165.33 -> 165.56), on a build of 0343f9e1's working tree " +
      "against a build of a git archive of 0343f9e1, 338 files either way, no chunk and no import edge added " +
      "(runs/bundle-filediff-3.log in the run J report). Per file: Table +157 B, the one chunk at or over 0.10 KB " +
      "(the selection column sized to its box and padding; see its DECLARED_BREACHES entry for the pieces and the " +
      "smaller shape measured). Under 0.10 KB: useMenuNavigation +89 B (useAnchoredPosition measures again, before " +
      "paint, when the surface's width after a commit is not the width its position was computed from: a resized " +
      "page painted Dropdown's and the menus' surfaces 16 px off their trigger for a frame, and on release-gates " +
      "52828800882's WebKit for good). The rest, -2 to +2 B on 17 files, is chunk names in import strings.",
  },
  {
    kb: 165.88,
    commit: "uncommitted (run K, on a37b7425)",
    date: "2026-12-31",
    attribution: "attributed",
    reason:
      "INCREASE, approved by Aditya 2027-01-01, commit 1c69fa07, for Table, +0.32 KB (165.56 -> 165.88), on a build of a37b7425's working tree " +
      "against a build of a git archive of a37b7425, 338 files either way, no chunk and no import edge added " +
      "(runs/bundle-filediff-4.log in the run K report). Table +180 B, the one chunk at or over 0.10 KB: see its " +
      "DECLARED_BREACHES entry for the pieces and the smaller shape measured (the size's padding and type merged into " +
      "the cell's library classes, the expand and drag columns sized to their control, a pinned part's rows level with " +
      "the scrolling part's, and the expand and drag cells giving their tab stop to their control). Under 0.10 KB: " +
      "useMenuNavigation +100 B (0.098 KB): a submenu that opens below its row is at least the row's width, its own " +
      "width read with that minimum lifted (computeAnchoredPosition, useAnchoredPosition, MenuSurface), and a window " +
      "or visualViewport resize measured in its own event with react-dom's flushSync, so the frame at the new width no " +
      "longer paints the surface where the old width put it ([-640..336] against a [24..336] trigger; release-gates " +
      "52952396185's Mobile Safari read that frame as settled). The rest, -1 to +2 B on 16 files, is chunk names in " +
      "import strings.",
  },
  {
    kb: 165.91,
    commit: "uncommitted (run L, on 1c69fa07)",
    date: "2027-01-01",
    attribution: "attributed",
    reason:
      "INCREASE for Table, +0.03 KB (165.88 -> 165.91), on a build of 1c69fa07's working tree against a build of a git " +
      "archive of 1c69fa07, 338 files either way, no chunk and no import edge added (runs/bundle-filediff-1.log in the " +
      "run L report). Table +40 B, under 0.10 KB: the column filter trigger closes its panel on Escape while the panel's " +
      "lazy chunk is still loading (release-gates 53093595365, WebKit: Escape pressed in that window left the panel " +
      "opening after the key, open and focused). The rest, +1 B on components/Table/index.js, is the chunk name in its " +
      "import string.",
  },
  {
    kb: 166.07,
    commit: "uncommitted (chumlab.com fixes, on fe9aa89d)",
    date: "2027-01-02",
    attribution: "attributed",
    reason:
      "INCREASE, +0.16 KB (165.91 -> 166.07), requested by Aditya 2027-01-02 with the fixes ('test fix and deploy " +
      "everything to main'), on a build of fe9aa89d's working tree against a build of a git archive of fe9aa89d, 338 " +
      "files either way, no chunk and no import edge added (gzip -6 per file, hashes stripped: +216 B). DatePicker +75 B: " +
      "the clear button sits over the calendar icon, the icon hidden under it (it had dropped below the field in every " +
      "example since it left the trigger). Tooltip +38 B: no clamp into the viewport while the trigger is out of it. " +
      "SearchableDropdown +25, MultiSelectSearchableDropdown +25, InternationalPhoneInput +26, CascadingDropdown +23: " +
      "the search field's focus indicator moved from a ring on the input to an inset accent line on its row, which a " +
      "search field focused on open no longer paints tight against its text. useMenuNavigation (useAnchoredPosition) " +
      "+14 B: clampOnlyWhenTriggerVisible on by default, and the page's root observed, so a defaultOpen surface far " +
      "down a page stays with its trigger. The rest, +5 B on index.js, is chunk names in import strings.",
  },
  {
    kb: 207.66,
    commit: "uncommitted (chumlab.com page review, on fe9aa89d)",
    date: "2027-01-02",
    attribution: "attributed",
    reason:
      "INCREASE, +41.59 KB (166.07 -> 207.66), requested by Aditya 2027-01-02 ('fix even the minor issues, don't wait " +
      "for any approval'), on a build of fe9aa89d's working tree against a build of a git archive of fe9aa89d, 340 files " +
      "either way, no chunk and no import edge added. Every docs page was reviewed in dark, light, tablet, iPhone, RTL " +
      "and keyboard passes and about 1,170 defects fixed; every component chunk grew, the largest InternationalPhoneInput " +
      "+3.25, SearchableDropdown +3.19, CascadingDropdown +2.68, TimePicker +2.64, Stepper +2.61, DatePicker +2.50, " +
      "Slider +2.19 KB (see each DECLARED_BREACHES entry), and styles.css +4.44 KB. About 13 KB of the JS growth is " +
      "source comments the library build ships (measured by stripping comments from both builds: 17.9 -> 31.1 KB); not " +
      "stripping them is the build's existing behaviour and is left for a separate decision.",
  },
];

const LIBRARY_TOTAL_KB = LIBRARY_TOTAL_HISTORY.at(-1).kb;

/**
 * The ledger has to hold before any measurement is trusted, because a move
 * recorded without a reason is the failure this whole structure exists to
 * prevent — and it would otherwise be found by a reader, months later, with no
 * way left to establish what happened.
 */
const auditHistory = () => {
  const problems = [];
  for (const [i, m] of LIBRARY_TOTAL_HISTORY.entries()) {
    const at = `${m.commit} (${m.kb} KB)`;
    // A one-word reason is the same as no reason once the context is gone.
    if (!m.reason || m.reason.trim().length < 40) {
      problems.push(`${at}: no usable reason for the move`);
    }
    if (i === 0) continue;
    const delta = m.kb - LIBRARY_TOTAL_HISTORY[i - 1].kb;
    if (Math.abs(delta) < 0.01) {
      problems.push(`${at}: recorded as a move but the number did not change`);
    }
    if (m.attribution === "measured") {
      problems.push(`${at}: only the first record may be "measured"`);
    }
    // The clause this ledger exists for. An unattributed rise is someone
    // failing to explain growth, which the grow check already catches; an
    // unattributed FALL is the library quietly losing something, which nothing
    // else catches at all.
    if (m.attribution === "unattributed" && delta < 0 && !m.question) {
      problems.push(
        `${at}: an unattributed drop of ${delta.toFixed(2)} KB with no \`question\` — ` +
          "say what was checked before this was accepted, or attribute it",
      );
    }
  }
  return problems;
};

/**
 * Breaches that are recorded rather than fixed, each with the reason and the
 * number it may not exceed. Down-only, like every other ratchet on this branch:
 * a declared entry that shrinks must be re-recorded, and one that falls under
 * its ceiling must be deleted. A breach that is not here fails the gate.
 *
 * A ceiling is never raised to accommodate a component, and no component is
 * split to satisfy a number.
 */
const DECLARED_BREACHES = new Map([
  [
    "CascadingDropdown",
    {
      kb: 12.46,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): declared at 12.46, over the 10 KB class ceiling (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): submenus re-measured and flipped when they outgrow their room, following the page on scroll, menuitemradio or menuitemcheckbox leaves by selection mode, a clearable trigger, focus no longer jumping back to the previous trigger.",
    },
  ],
  [
    "Slider",
    {
      kb: 8.15,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): declared at 8.15, over the 6 KB class ceiling (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): range thumbs separable at the maximum, marks and edge marks following the fill, aria-readonly and aria-invalid, tooltip border and error fill.",
    },
  ],
  [
    "TimePicker",
    {
      kb: 11.03,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): declared at 11.03, over the 10 KB class ceiling (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): the clock anchored only when its Cancel/OK row fits and a sheet otherwise, the selected number on-accent, a disabled OK state, keyboard fixes.",
    },
  ],
  [
    "Avatar",
    {
      kb: 8.58,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): declared at 8.58, over the 8 KB class ceiling (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): a neutral default fill, a separator ring on badges, the group count's labelling.",
    },
  ],
  [
    "Stepper",
    {
      kb: 8.15,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): declared at 8.15, over the 8 KB class ceiling (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): error colours, connector minimum width and dimmed connectors when disabled, centred bottom labels, the active dot's halo.",
    },
  ],
  [
    "Table",
    {
      kb: 19.07,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): 17.22 -> 19.07 (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): resize handle announces and the demo shows the painted width, pin buttons named by column with the limit stated, filter and header keyboard fixes, sortable-header and handle classes moved to constants. " +
        "2027-01-01, run L: 17.18 -> 17.22 (own chunk +40 B on a build of 1c69fa07's working tree against a git archive of 1c69fa07, runs/bundle-filediff-1.log; no import edge added). One piece: the filter trigger's onKeyDown, closing the panel on Escape while its lazy chunk is in flight (release-gates 53093595365, WebKit), and closeFilterPanel in renderHeaderCell's dependencies. Under 0.10 KB, so no approval row. " +
        "2026-12-31, run K, approved by Aditya 2027-01-01, commit 1c69fa07: 17.01 -> 17.18 (own chunk +180 B on a build of a37b7425's working tree against a git archive of a37b7425, runs/bundle-filediff-4.log; no import edge added: Table.tsx imports TABLE_SYNTHETIC_COLUMN_IDS, TABLE_ROW_CONTROL and TABLE_PART_LINE from its own constants.ts and no longer TABLE_HIT_AREA). Pieces, each measured by building without it: the size's padding and type merged into the cell's classes, the expand and drag columns sized to their control and a pinned part's rows level with the scrolling part's, +73 B together (runs/bundle-filediff-1.log); the expand and drag cells giving their tab stop to their control, with the grid's entry moved past them (axe target-size on the cell its control obscured, a11y-full), +107 B. Smaller shape measured: the control-cell test without its grouped, aggregated and placeholder guards, +168 B in all (runs/bundle-filediff-shapeS1.log), 12 B less, not taken: a placeholder cell renders no control and must keep the tab stop. " +
        "2026-12-31, run J, approved by Aditya 2026-12-31, commit a37b7425: 16.85 -> 17.01 (own chunk +157 B on a build of 0343f9e1's working tree against a git archive of 0343f9e1; no import edge added, no import changed but the type-only `Column`). " +
        "The selection column had no width, so the browser handed it a share of the table's spare width (253.5 px around a 24 px box at 1024; 674 px in a resizable table). Each piece measured by taking it out alone: the resizable table's share mode +114 B (the other columns of the part take percentages of their sizes, so the spare width goes to them: without it the selection column takes 113 px at 768 and 153 px at 1024 again, table-selection-width.spec's plant P4); the selection cells' content-box width, `unstyled` dropping the size padding, and the rest +43 B. " +
        "Smaller shape measured: the first shape, a width function returning a number or a percentage with the header and the cell each setting width, minWidth and maxWidth, was +230 B (gzip 16.85 -> 17.08); this one, one function returning the whole style for both, is +157 B. " +
        "2026-12-30, run I, approved by Aditya 2026-12-31, commit 0343f9e1: 16.66 -> 16.85 (own chunk +198 B, gzip -6, on a build of 425d0405's working tree against a git archive of 425d0405; one import edge added, shared/Table -> shared/FormValue). " +
        "Each piece measured by taking it out alone: the group-row filter in onRowSelectionChange +93 B (under groupBy the consumer was sent the group row's synthetic id); MessageRegionsContext around the row's Checkbox +73 B (each row mounted an empty alert and an empty status: 200 live regions on a 100-row table, now 0); copyToClipboard's fallback +12 B (removes its textarea in finally, and returns execCommand's answer). " +
        "Smaller shape measured: the filter reading `groupingColumnId` in place of `getIsGrouped()` is 4 B larger. Without the provider the regions return; without the filter the wrong ids return. " +
        "2026-12-30, run H: 16.57 -> 16.66 (own chunk +98 B, gzip -9, on a build of 20c52da1's working tree): the default row-selection box is the library's Checkbox, which paints the theme, not a native input painting the OS accent; Table's `unstyled` reaches it. Its chunk is imported, not inlined, so Table's exclusive gains only the call site. " +
        "2026-11-05, run F: 16.43 -> 16.57 (own chunk +134 B on a build of cdf15a66): selectionMode single selects, Enter acts on the row, hover and header state report once, order and grouping fire with no state yet, an unchanged edit stays quiet. Without Enter -31 B. " +
        "2026-11-04, run E, keyboard and semantics: 16.37 -> 16.43 (exclusive 16,760 -> 16,827 B " +
        "gzipped, +67 B; own chunk +70 B, on a build of 36013216): a row carries aria-selected only " +
        "with selection, the expand toggle reports aria-expanded, the expand and drag columns' headers " +
        "are named, decorative icons are aria-hidden, an outside press returns focus to the filter trigger. " +
        "2026-11-04, run E: 16.36 -> 16.37, recording what it measures (exclusive 16,760 B " +
        "gzipped against 16,752 at the last record; the gate had passed it inside the 0.25 slack). " +
        "Walked on builds of each commit: 1fbb3b54 16,757, then 9eac438b 16,758 (+1 B), which is " +
        "where the reading rounds to 16.37, not D2, held through 8e247c62 and 609e32ff; 36013216 " +
        "(D2) 16,760 (+2 B; own 16,402 -> 16,406), lint's two dependency additions in Table.tsx, " +
        "filterDropdownId and resizeIndicatorClassName. " +
        "2026-10-31, A2d: 16.29 -> 16.36 (exclusive 16,685 -> 16,752 B gzipped, +67 B; own " +
        "chunk +70 B), measured on a build of 7fa7310c: the column resize handle sits on the " +
        "inline-end edge, its arrows read the header's direction through isRtl, a press passes " +
        "the handle's direction to TanStack's columnResizeDirection so a drag moves the edge the " +
        "pointer moves, and the expand icon mirrors in a right-to-left page. " +
        "2026-10-28, A2c: 16.27 -> 16.29 (exclusive 16,659 -> 16,685 B gzipped, +26 B; own " +
        "chunk +22 B), measured on a build of 844a6946: ArrowLeft and ArrowRight in the grid " +
        "read the grid's direction through isRtl, so in a right-to-left page each moves to the " +
        "cell it points at; the column resize handle is unchanged. " +
        "2026-10-27, A2b: 16.42 -> 16.27 (exclusive 16,815 -> 16,659 B gzipped, -156 B), " +
        "measured on a build of e0a478eb: the column filter's placement moved out of Table's " +
        "click handler into FilterPanel, its own chunk, which places the panel from its trigger " +
        "on open and on every resize, from the trigger's inline-start edge in either direction. " +
        "2026-10-21, M1-L1: 16.39 -> 16.42 (exclusive 16,780 -> 16,809 B gzipped, +29 B), " +
        "measured on a build of 0ea7d77c: an unpinned column's pin control takes " +
        "group-focus-within/header:opacity-100 and [@media(hover:none)]:opacity-100, so it " +
        "shows while its header cell has focus within and always on a screen without hover, " +
        "where hover never revealed it. " +
        "2026-10-20, G1: 16.40 -> 16.39 (exclusive 16,794 -> 16,780 B gzipped, -14 B), " +
        "lowered by hand to the measured value, all of it S4 14b8cacf (the search reports through " +
        "TanStack's one handler, so typing and Clear search report once, not twice), measured on " +
        "archived builds of 1aee7467 and 14b8cacf; unchanged since. It sat under its record inside " +
        "DECLARED_SLACK_KB, which is how the drop went unrecorded. " +
        "2026-10-15, X2 focus reveal: 16.37 -> 16.40 (exclusive 16,766 -> 16,791 B gzipped, +25 B). " +
        "The grid's roving focus goes through focusAndReveal, so the focused cell is scrolled into " +
        "its region instead of left past the edge of a narrow table. " +
        "2026-10-12, L13: 16.41 -> 16.37 (exclusive 16,805 -> 16,765 B gzipped, -40 B). The " +
        "checkbox, expand and drag header cells stopped taking the body-cell slot. " +
        "2026-10-11, A2f routing: 16.35 -> 16.41 (exclusive 16,727 -> 16,805 B gzipped, +78 B). " +
        "A consumer's id, aria-labelledby and aria-describedby reach the region, which took " +
        "aria-label alone and dropped the rest; both region renders (desktop and mobile card " +
        "view) carry them. " +
        "2026-10-10, A2a API renames: 16.32 -> 16.35 (exclusive 16,715 -> 16,742 B gzipped, +27 B). " +
        "The renames themselves are 0 B: built with every A2a name and the old pin call, Table " +
        "measured 16,715 B, identical to HEAD. All +27 B is onPinnedColumnsChange receiving the " +
        "full new pinnedColumns array (the column appended or filtered out) instead of one id and " +
        "a flag, which every consumer had to fold back into an array themselves. " +
        "2026-10-10, L11: 16.26 -> 16.32 (exclusive 16,647 -> 16,715 B gzipped, +68 B). " +
        "+68 B: one body tab stop with pinned columns (WCAG 2.4.3, APG grid). Pinned parts " +
        "numbered their cells from 0, giving two tab stops and arrows that couldn't cross; the " +
        "cheaper count-from-pinnedColumns variant gives a wrong offset when a pinned column is " +
        "hidden. " +
        "2026-10-09, L10: 16.13 -> 16.26 (exclusive 16,512 -> 16,647 B gzipped, +135 B). " +
        "+78 B: footerContent renders a footer of rows directly in <tfoot> (invalid DOM in " +
        "documented use: the prop is documented as rendered inside <tfoot>, and every row " +
        "passed to it was nested inside Table's own <td>, which the browser reports and the " +
        "parser rearranges, so hydration mismatched). Text and other elements keep the " +
        "full-width row. +57 B: Home/End and Ctrl+Home/Ctrl+End move the focused cell " +
        "(documented keys missing; APG grid). Each measured on its own build, items in that " +
        "order. " +
        "2026-10-09, L9: 15.98 -> 16.13 (exclusive 16,366 -> 16,512 B gzipped, +146 B). " +
        "+102 B: cell editing fixed: the editor closed on open when focus arrived without a " +
        "prior mousedown, there was no keyboard way in (Enter/F2, WCAG 2.1.1), the grid stole " +
        "the editor's arrow keys, and focus was lost on commit and cancel. The focus-steal " +
        "guard alone is +23 B and leaves the keyboard and focus defects. +36 B: the cell " +
        "editor takes the field boundary and focus treatment. +10 B: the editor gets an " +
        "accessible name (axe label, critical). +3 B: the cell leaves the tab order while " +
        "its editor is open (axe target-size). -5 B: one edit handler shared by the " +
        "double-click and the keys. " +
        "15.85 -> 15.98 on 2026-10-08 (exclusive 16,237 -> 16,368 B gzipped, +131 B): " +
        "the custom-checkbox selection becomes a keyboard-operable native checkbox " +
        "(a11y defect: not focusable, no Space); HEAD sat 3.6 B under the limit. " +
        "15.81 -> 15.85 on 2026-09-11: row select, expand, group toggle and drag handle were brought to the 24x24 target-size floor (SC 2.5.8), which is class strings on four controls, hoisted into constants.ts after the call-site literal ratchet caught them (48 -> 46 there). 16.76 until the column-filter dialog moved into a chunk of its own " +
        "(FilterPanel), with the popup behaviour that reads its element — focus " +
        "in, reposition, close on an outside click. It is the only part of " +
        "Table that exists after an interaction rather than at the first paint, " +
        "which is what ADR 003 allows to arrive late. Every other feature is " +
        "gated by a prop the consumer sets before the first render — resize " +
        "handles, filter triggers, the search bar, the mobile cards — so a " +
        "chunk arriving a frame later would widen a header or swap the tree " +
        "after paint. Measured, not assumed: deferring all of those anyway " +
        "reaches 14.67, and 11.64 arrives only when renderHeaderCell, " +
        "renderCell, renderRow and renderTable go too. The residue is the grid. " +
        "Its props, state, TanStack config and 45 class slots cost 11.64 with " +
        "every cell stubbed out — 97% of a surface's ceiling before anything is " +
        "drawn. Subpath entries do not help: they split what a consumer imports " +
        "separately, and these are props on one component. The one exception is " +
        "`exportTableToCSV` at 0.40 KB, which the component never calls and any " +
        "consumer's tree-shaker already drops.",
    },
  ],
  [
    "InternationalPhoneInput",
    {
      kb: 12.00,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): 8.85 -> 12.00 (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): per-country length rules counted on significant digits with the trunk 0, format patterns that no longer cut long numbers, over-long paste rejected rather than silently truncated, search by ISO code and dial digits, a separator after preferred countries, focus ring on the country search row. " +
        "2027-01-02, chumlab.com fixes, requested by Aditya: 8.82 -> 8.85 (own chunk +26 B on a build of fe9aa89d's working tree against a git archive of fe9aa89d): the country search's focus indicator on its row, not a ring on the input. " +
        "2026-12-30, run I: 8.78 -> 8.82 (own chunk +35 B on a build of 425d0405's working tree): the country picker is wrapped in MessageRegionsContext false, so a phone field has one alert and one success region instead of two of each (FormValue was already imported), and the phone input's class gains `truncate`, so a placeholder too long for the field ends in an ellipsis instead of a cut letter at 320 px. " +
        "2026-11-05, run F: 8.75 -> 8.78 (own chunk +51 B on a build of cdf15a66): preferred countries in the order listed, each shared dial code's primary country, the success status. " +
        "10.65 until the 193 countries were packed into a delimited string " +
        "parsed at module load: 4.06 KB gzipped of object literals became 1.90, " +
        "and four fifths of what was there was structure rather than " +
        "information — five repeated keys a bundler cannot dedupe, plus `flag` " +
        "and `label`, which are derivable from the other three in all 193 rows. " +
        "The remaining 0.69 over is the data itself, which cannot be deferred: " +
        "`selectedCountry` resolves out of it during the first render to paint " +
        "the trigger's flag and dial code, so deferring it is a blank trigger " +
        "on first paint. The parse is 0.036 ms, once per module load.\n\n" +
        "8.69 -> 8.75 on 2026-10-18, S3 (exclusive 8,859 -> 8,960 B gzipped, " +
        "+101 B; own chunk +104 B, entry -1 B): loading is distinguishable " +
        "from disabled: spinner and aria-busy. A loading field dimmed nothing " +
        "and typed like an idle one, because its `data-[loading]:` variants " +
        "sat on a wrapper that never carried the attribute. The wrapper now " +
        "carries it, the number input is disabled while loading, and the " +
        "shared CircularLoader shows after it: loading +93 B. Readonly draws a " +
        "dashed border: +11 B.\n\n" +
        "8.75 -> 8.74 on 2026-10-20, G1 (exclusive 8,960 -> 8,954 B gzipped, " +
        "-6 B), lowered by hand to the measured value: it sat 0.01 over since " +
        "S4, inside DECLARED_SLACK_KB, which is how the drop went unrecorded. " +
        "Each step measured on an archived build: S4 14b8cacf -8 B (8,952; " +
        "onClear no longer replaces the clear), A1 cfa00fec +3 B (8,955), " +
        "A1b 684ea8a1 -1 B (8,954, the shared menu chunk's new hashed name " +
        "in an import string); unchanged since.\n\n" +
        "8.74 -> 8.75 on 2026-10-31, A2d2 (exclusive 8,954 -> 8,961 B gzipped, " +
        "+7 B; own chunk +8 B; measured on a build of 6eb6ccd5): the trigger's " +
        "dial code carries dir=auto, so \"+44\" no longer paints \"44+\" in a " +
        "right-to-left page.",
    },
  ],
  [
    "DatePicker",
    {
      kb: 15.42,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): 13.03 -> 15.42 (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): locale-aware default format, ISO week numbers, month and year menus bounded by min and max, multiple months stacked on narrow widths, focus falling back to an enabled day, the clear button over the calendar icon, a filled range band and hover preview, '+N more' for multiple dates, marker tooltips clamped to the calendar. " +
        "2027-01-02, chumlab.com fixes, requested by Aditya: 12.96 -> 13.03 (own chunk +75 B on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no import edge added): the clear button positioned over the calendar icon, the icon kept in place but hidden under it. " +
        "2026-11-05, run F: 12.88 -> 12.96 (own chunk +93 B on a build of cdf15a66): onMonthChange through one path, focus kept while paging, no report of the same day. " +
        "2026-11-04, run E, keyboard and semantics: 12.84 -> 12.88 (exclusive 13,144 -> 13,185 B " +
        "gzipped, +41 B; own chunk +43 B, on a build of 36013216): an outside press returns focus to " +
        "the trigger, the loading spinner is out of aria-hidden, and a status announces the month. " +
        "2026-11-02, C run, approved by Aditya 2026-11-02 (+0.16 KB, at or over the 0.10 KB line): 12.67 -> " +
        "12.84 (exclusive 12,977 -> 13,144 B gzipped, +167 B; own chunk shared/DatePicker.js " +
        "12,771 -> 12,937 B, +166 B, styles.css +10 B; no chunk's imports changed; measured on a " +
        "build of 9eac438b plus this slice against the same tree with HEAD's DatePicker): M1-L2, " +
        "each month lists its marked days and their labels under the grid as plain text, so a " +
        "marker's label is reachable without hover or long-press. The bytes are the per-month " +
        "filter, the line's markup (one dir=auto entry per day) and its classes.markerList slot. " +
        "Smaller shapes measured on the same tree: without `text-start` +163 B (alignment then " +
        "inherits from the consumer's page); without the slot +149 B (classes and unstyled no " +
        "longer reach the line).\n\n" +
        "2026-11-01, B run: 12.66 -> 12.67 (exclusive 12,967 -> 12,977 B gzipped, +10 B; own " +
        "chunk +10 B; measured on a build of a70149f5): the calendar header row wraps its month " +
        "and year pickers under the arrows when they do not fit, which in a 280 px viewport " +
        "they did not in months with a long name. " +
        "12.59 before its optional halves moved into chunks of their own: " +
        "the presets panel with the default-preset helper it now resolves, and " +
        "the marker tooltip's subtree. 0.03 over, and the last 0.18 KB of it is " +
        "comment text — this gate measures the unminified dist, which a " +
        "consumer's bundler strips. Week numbers were the third candidate and " +
        "are not one: the rendering is fourteen lines interleaved in the day " +
        "grid, and a column that arrives with a chunk would reflow the grid " +
        "after paint.\n\n" +
        "12.03 -> 12.07 on 2026-09-10: the trigger gained the disabled and error " +
        "variants the library-wide audit added everywhere. A conformance fix, " +
        "not a feature.\n\n" +
        "12.07 -> 12.09 on 2026-10-10, A2d refs (exclusive 12,344 -> 12,378 B " +
        "gzipped, +34 B). The slot renames are 0 B here: built with every A2d " +
        "rename and the old ref, DatePicker measured 12,344 B, identical to " +
        "HEAD. All +34 B is the ref moving from the root `<div>` to the trigger " +
        "`<button>`, merged with the trigger's own ref, so `ref.current.focus()` " +
        "focuses the field and a form library can focus it on an error.\n\n" +
        "12.09 -> 12.15 on 2026-10-11, A2e routing (exclusive 12,378 -> 12,442 B " +
        "gzipped, +64 B): id/aria-* reach the primary control (a11y correctness). " +
        "The trigger takes the consumer's id, aria-label, aria-labelledby and " +
        "aria-describedby, which were spread onto the role-less root `<div>`; " +
        "the description joins the trigger's own error id.\n\n" +
        "12.15 -> 12.27 on 2026-10-12, L12 naming/form (exclusive 12,442 -> " +
        "12,569 B gzipped, +127 B): DatePicker name submitted nothing (documented " +
        "prop, silent no-op); description joins aria-describedby. Hidden inputs " +
        "carry the ISO value (single, range interval, one per date in multiple " +
        "mode), about 109 B; the description id joins the trigger's " +
        "aria-describedby, about 18 B. Reusing toDateString instead of a new " +
        "format call saved 14 B; a join-built range string saved none.\n\n" +
        "12.27 -> 12.34 on 2026-10-16, L20 forms (exclusive 12,567 -> 12,639 B " +
        "gzipped, +72 B): an empty `required` DatePicker submitted, and a form " +
        "reset left the changed date on screen and in FormData. The hidden " +
        "inputs became the shared FormValue control, which takes part in " +
        "validation and listens for the form's reset; the bytes here are the " +
        "call, its reset and focus wiring. Submitted values are unchanged in " +
        "every mode.\n\n" +
        "12.34 -> 12.42 on 2026-10-17, L24 open/close (exclusive 12,638 -> " +
        "12,721 B gzipped, +83 B): defaultOpen moved focus into the calendar, " +
        "and its focus return scrolled the page 2,791 px on every close with the " +
        "trigger off screen. A calendar open at mount takes no focus and claims " +
        "aria-modal only once focus moves in; the return takes preventScroll.\n\n" +
        "12.42 -> 12.49 on 2026-10-18, L28 day states (exclusive 12,726 -> " +
        "12,792 B gzipped, +66 B): a selected day, a range and the adjacent " +
        "month painted nothing since 6dd19258 deleted their classes keys, and " +
        "showTodayIndicator, on by default, painted nothing at all. The day " +
        "cell's default `item` gains one variant group per state, measured by " +
        "removing each from the built chunk: today's underline +24 B, the " +
        "selected fill with its hover +19 B, the range middle's accent text " +
        "+10 B, the adjacent month's tertiary text +8 B.\n\n" +
        "12.49 -> 12.60 on 2026-10-18, S3 (exclusive 12,792 -> 12,898 B " +
        "gzipped, +106 B; own chunk +105 B, entry +1 B): loading is " +
        "distinguishable from disabled: spinner and aria-busy. `loading` set " +
        "`data-loading` on a root with no class, so a loading picker looked " +
        "idle and opened on click. The trigger now carries it and is disabled " +
        "while loading, with the shared CircularLoader in place of the " +
        "calendar icon: loading +86 B. The active preset takes the accent " +
        "fill: +19 B.\n\n" +
        "12.60 -> 12.62 on 2026-10-19, A1b (exclusive 12,898 -> 12,918 B " +
        "gzipped, +20 B; own chunk +21 B): the calendar fits a phone screen. It " +
        "was 298 px of fixed 40 px days and a 279 px header in a 264 px room at " +
        "a 280 px viewport. Below `sm` the days are 32 px, the week-number " +
        "column 24 px (the inline `2rem` column became `auto` and the width " +
        "moved to the `weekNumber` class, which can carry a breakpoint), the " +
        "header's nav buttons p-1 and month and year buttons px-1, and the " +
        "panel p-1.5.\n\n" +
        "12.62 -> 12.64 on 2026-10-28, A2c (exclusive 12,916 -> 12,947 B " +
        "gzipped, +31 B; own chunk +30 B, entry -1 B; measured on a build of " +
        "844a6946, where it sat 2 B under the A1b figure inside " +
        "DECLARED_SLACK_KB): ArrowLeft and ArrowRight in the calendar grid read " +
        "the grid's direction through isRtl, so in a right-to-left page each " +
        "moves to the day it points at.\n\n" +
        "12.64 -> 12.66 on 2026-10-31, A2d (exclusive 12,947 -> 12,964 B " +
        "gzipped, +17 B; own chunk +20 B; measured on a build of 7fa7310c): " +
        "the previous and next month and year arrows carry MIRROR_IN_RTL, so " +
        "they point the way the page reads.",
    },
  ],
  [
    "Accordion",
    {
      kb: 9.74,
      why: "2027-01-02, chumlab.com page review (every docs page reviewed across devices, about 1,170 defects fixed), requested by Aditya ('fix even the minor issues, don't wait for any approval'): 9.25 -> 9.74 (on a build of fe9aa89d's working tree against a git archive of fe9aa89d; no chunk added, no import edge added): content height re-measured with a ResizeObserver, the prevent-close guard, aria-disabled triggers and panels mounted for print. " +
        "2026-11-01, B run: 9.29 -> 9.25, tightened to what it measures: exclusive 9.25 on a " +
        "build of a70149f5, 0.04 under the record and inside the 0.25 slack, so nothing " +
        "flagged it. " +
        "No code change behind this line. " +
        "2026-10-12, L15 accordion trigger id: 9.24 -> 9.29 (exclusive 9,457 -> 9,510 B gzipped, +53 B): " +
        "a consumer id on AccordionTrigger left the panel's aria-labelledby dangling; the trigger " +
        "reports its id to its item and the panel follows it. " +
        "2026-10-12, L14 idrefs: 9.23 -> 9.24 (exclusive 9,448 -> 9,457 B gzipped, +9 B): " +
        "AccordionTrigger sets aria-controls only while its item is expanded. " +
        "2026-10-11, A2g naming: 9.22 -> 9.23 (exclusive 9,401 -> 9,448 B gzipped, +47 B). " +
        "AccordionItem's id, aria-label and aria-labelledby reach its trigger, the button a " +
        "screen reader announces, instead of its role-less container. " +
        "Composed, and still 1.22 over. Its own chunk is 0.52 KB; the rest " +
        "is AccordionContent and useAccordionStateManager in sibling chunks " +
        "nothing else reaches. It shipped four sub-components against a " +
        "Button's 6 KB ceiling until the shape rule gained a positive test for " +
        "composed — the 8 KB it is measured against now is the one it earns, " +
        "and it is over that too. Nothing here is optional behind a prop: an " +
        "item, a trigger and a content panel are what an accordion is.\n\n" +
        "9.16 -> 9.22 on 2026-10-07 (b02b4771): AccordionContent reads its four " +
        "callbacks and its duration through refs and skips mount, which ended " +
        "an infinite render on inline callbacks (reproduced on React 18 and 19). " +
        "+79 B exclusive. The smaller variants were built and measured: writing " +
        "the refs during render saves 15 B, dropping the mount guard 28 B, and " +
        "neither reaches 9.16 without changing behaviour.",
    },
  ],
]);

/** How far under its record a declared breach may drift before it is stale. */
const DECLARED_SLACK_KB = 0.25;

/** Below this much under the record, the record is stale and must be lowered. */
const RATCHET_SLACK_KB = 0.5;

/** Every relative STATIC import reachable from an entry, entry included. */
const closure = (entry) => {
  const seen = new Set();
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    // `import()` is not followed: CountryFlag lazy-loads one flag chunk per
    // country, and summing all 250 reports it at 349 KB — every flag at once,
    // which no consumer pays.
    for (const m of readFileSync(file, "utf8").matchAll(/from\s*["'](\.[^"']+)["']/g)) {
      stack.push(resolve(dirname(file), m[1]));
    }
  }
  return [...seen].sort();
};

const gz = (files) =>
  gzipSync(Buffer.concat(files.map((f) => readFileSync(f)))).length / 1024;

/**
 * What this gate weighs, and what it does not.
 *
 * EVERY FIGURE IN THIS FILE IS GZIPPED `.js`. Types are excluded — `.d.ts` and
 * `.d.cts` are not counted at any point, by any check — and so is
 * `dist/styles.css`, which the CSS build owns. That exclusion is load-bearing
 * twice over: it is why 345 JSDoc descriptions written across `utils/types.ts`
 * files moved the total by 0.00 KB, and why a comment ABOVE an exported
 * declaration is free while the same prose INSIDE a value ships (the 150.61
 * and 150.79 rows below measure both). A consumer downloads the `.js`; their
 * editor reads the `.d.ts` and their bundler never sees it.
 *
 * The population is therefore: every directory under `dist/components` that
 * has an `index.js`, plus the shared chunks those entries reach. A component
 * whose build emitted no `index.js` is not "0 KB", it is ABSENT — and the
 * ledger's history would show the total dropping with no attribution, which is
 * the one thing the ledger refuses. It has not happened; this note exists so
 * that if it ever does, the reading is written down in advance.
 */
const components = () => {
  const dir = join(DIST, "components");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((e) => statSync(join(dir, e)).isDirectory())
    .filter((e) => existsSync(join(dir, e, "index.js")))
    .sort();
};

const SRC_COMPONENTS = resolve(root, "src/components");

/** Every source file of one component, tests excluded. */
const sourceFilesOf = (name) => {
  const base = join(SRC_COMPONENTS, name);
  if (!existsSync(base)) return [];
  const walk = (dir) =>
    readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return walk(path);
      return /\.tsx?$/.test(entry) && !path.includes("__tests__") ? [path] : [];
    });
  return walk(base);
};

/** The component directory a resolved path belongs to, or null if outside. */
const componentOwning = (absolute) => {
  const rel = absolute.slice(SRC_COMPONENTS.length + 1);
  if (absolute.slice(0, SRC_COMPONENTS.length) !== SRC_COMPONENTS) return null;
  const first = rel.split("/")[0];
  return first || null;
};

/**
 * The four tests, first match wins, over a component's own source.
 *
 * Separated from the file walk so the self-check can put synthetic sources
 * through the same function the gate uses.
 */
const shapeOf = (text, deps, ships = []) =>
  /role=["']grid["']|role:\s*["']grid["']/.test(text)
    ? "surface"
    : /\bcreatePortal\b|\bMenuSurface\b/.test(text)
      ? "overlay"
      : deps.size || ships.length
        ? "composed"
        : "control";

/**
 * Sub-components a component ships: a value export the package root re-exports
 * from this component's directory, which also declares a `<Tag>Props` type.
 *
 * Both halves matter. The root export is what makes it shipped rather than an
 * internal file — `TabButton` is exported from TabPanel's own index and not
 * from the package, so a consumer cannot compose with it. The props type is
 * what makes it a component rather than an icon: every component's index
 * exports `ChevronDownIcon` and friends, and none of them is composition.
 * This is the derivation `build-subcomponent-schemas.mjs` already uses to
 * decide what to write a schema for.
 */
const shipsSubComponents = (name, ownSource) => {
  const rootExports = readFileSync(join(SRC_COMPONENTS, "..", "index.ts"), "utf8");
  const tags = new Set();
  for (const m of rootExports.matchAll(
    /export\s*(type\s*)?\{([^}]*)\}\s*from\s*["']\.\/components\/([^/"']+)/g,
  )) {
    if (m[1] || m[3] !== name) continue;
    for (const part of m[2].split(",")) {
      const tag = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()?.trim();
      if (!tag || tag === name) continue;
      if (!/^[A-Z][A-Za-z0-9]*$/.test(tag) || /^[A-Z0-9_]+$/.test(tag)) continue;
      if (new RegExp(`(interface|type)\\s+${tag}Props\\b`).test(ownSource)) tags.add(tag);
    }
  }
  return [...tags];
};

/** A component's shape, read from `src/components/<name>`. */
const shapeFromSource = (name) => {
  const files = sourceFilesOf(name);
  if (files.length === 0) return { shape: "control", deps: [], ships: [] };
  let text = "";
  const deps = new Set();
  for (const file of files) {
    const body = readFileSync(file, "utf8");
    text += body + "\n";
    for (const m of body.matchAll(/from\s*["']([^"']+)["']/g)) {
      if (!m[1].startsWith(".")) continue;
      const owner = componentOwning(resolve(dirname(file), m[1]));
      if (owner && owner !== name) deps.add(owner);
    }
  }
  const ships = shipsSubComponents(name, text);
  return { shape: shapeOf(text, deps, ships), deps: [...deps], ships };
};

const measureAll = () => {
  const names = components();
  const sets = new Map(
    names.map((n) => [n, closure(join(DIST, "components", n, "index.js"))]),
  );
  const reach = new Map();
  for (const files of sets.values())
    for (const f of files) reach.set(f, (reach.get(f) ?? 0) + 1);


  const rows = names.map((name) => {
    const files = sets.get(name);
    const entry = join(DIST, "components", name, "index.js");
    const ownPattern = new RegExp(`(^|/)${name}-[A-Za-z0-9_-]+\\.js$`);
    const ownFile = files.find((f) => ownPattern.test(f.replace(`${DIST}/`, "")));

    const ownSrc = [ownFile, entry]
      .filter(Boolean)
      .map((f) => readFileSync(f, "utf8"))
      .join("");
    const deps = [
      ...new Set(
        files
          .map((f) =>
            /(^|\/)([A-Z][A-Za-z]*)-[A-Za-z0-9_-]+\.js$/.exec(
              f.replace(`${DIST}/shared/`, ""),
            ),
          )
          .filter(Boolean)
          .map((m) => m[2])
          .filter((d) => d !== name),
      ),
    ];
    // Read from source, not from `ownSrc`: which chunk a call lands in is
    // Rollup's decision, and it moved eight ceilings when the surfaces were
    // shared. `deps` above stays for the report; the shape uses the resolved
    // source imports instead.
    const { shape } = shapeFromSource(name);

    const exclusiveFiles = files.filter((f) => reach.get(f) === 1);
    return {
      name,
      shape,
      deps,
      own: gz([ownFile ?? entry]),
      closure: gz(files),
      exclusive: exclusiveFiles.length ? gz(exclusiveFiles) : 0,
      ceiling: CEILINGS[shape],
    };
  });

  const everything = [...new Set([...sets.values()].flat())];
  return { rows, libraryTotal: everything.length ? gz(everything) : 0, files: everything.length };
};

const run = () => {
  const { rows, libraryTotal, files } = measureAll();
  rows.sort((a, b) => b.exclusive - b.ceiling - (a.exclusive - a.ceiling));

  console.log(
    `  ${"component".padEnd(30)} ${"shape".padEnd(9)} ${"own".padStart(6)} ${"closure".padStart(8)} ${"excl".padStart(7)} ceiling`,
  );
  for (const r of rows) {
    const breach = r.exclusive > r.ceiling;
    console.log(
      `  ${r.name.padEnd(30)} ${r.shape.padEnd(9)} ${r.own.toFixed(2).padStart(6)} ${r.closure
        .toFixed(2)
        .padStart(8)} ${r.exclusive.toFixed(2).padStart(7)} ${String(r.ceiling).padStart(4)}` +
        (breach ? `  BREACH +${(r.exclusive - r.ceiling).toFixed(2)}` : ""),
    );
  }

  const breaches = rows.filter((r) => r.exclusive > r.ceiling);
  console.log(
    `\n  ${rows.length} entries, ${breaches.length} over their class ceiling (gated on exclusive)`,
  );
  console.log(
    `  library total ${libraryTotal.toFixed(2)} KB across ${files} files, recorded ${LIBRARY_TOTAL_KB} KB`,
  );

  let failed = 0;

  const undeclared = breaches.filter((r) => !DECLARED_BREACHES.has(r.name));
  const grew = breaches.filter(
    (r) => DECLARED_BREACHES.has(r.name) && r.exclusive > DECLARED_BREACHES.get(r.name).kb + 0.01,
  );
  const shrank = breaches.filter(
    (r) =>
      DECLARED_BREACHES.has(r.name) &&
      r.exclusive < DECLARED_BREACHES.get(r.name).kb - DECLARED_SLACK_KB,
  );
  const cleared = [...DECLARED_BREACHES.keys()].filter((name) => {
    const row = rows.find((r) => r.name === name);
    return row && row.exclusive <= row.ceiling;
  });
  const missing = [...DECLARED_BREACHES.keys()].filter(
    (name) => !rows.some((r) => r.name === name),
  );

  if (breaches.length) {
    console.log(
      `\n  ${breaches.length - undeclared.length} declared breach(es):\n` +
        breaches
          .filter((r) => DECLARED_BREACHES.has(r.name))
          .map(
            (r) =>
              `    ${r.name}: ${r.exclusive.toFixed(2)} KB > ${r.ceiling} KB (${r.shape}), recorded ${DECLARED_BREACHES.get(r.name).kb}`,
          )
          .join("\n"),
    );
  }

  if (undeclared.length) {
    console.error(
      `\n✗ ${undeclared.length} bundle(s) over the class ceiling and not declared:\n` +
        undeclared
          .map(
            (r) =>
              `    ${r.name}: ${r.exclusive.toFixed(2)} KB > ${r.ceiling} KB (${r.shape})`,
          )
          .join("\n"),
    );
    failed = 1;
  }

  if (grew.length) {
    console.error(
      `\n✗ ${grew.length} declared breach(es) grew past their record:\n` +
        grew
          .map(
            (r) =>
              `    ${r.name}: ${r.exclusive.toFixed(2)} KB > recorded ${DECLARED_BREACHES.get(r.name).kb} KB`,
          )
          .join("\n") +
        `\n  A declared breach is a number held still, not a licence to grow.`,
    );
    failed = 1;
  }

  if (shrank.length) {
    console.error(
      `\n✗ ${shrank.length} declared breach(es) are now smaller than recorded:\n` +
        shrank
          .map(
            (r) =>
              `    ${r.name}: ${r.exclusive.toFixed(2)} KB, recorded ${DECLARED_BREACHES.get(r.name).kb} KB — lower it`,
          )
          .join("\n") +
        `\n  A record left above reality buys back headroom nobody agreed to.`,
    );
    failed = 1;
  }

  if (cleared.length) {
    console.error(
      `\n✗ ${cleared.length} declared breach(es) are now under their ceiling: ${cleared.join(", ")}.` +
        ` Remove them from DECLARED_BREACHES — an entry nobody needs is a licence left lying about.`,
    );
    failed = 1;
  }

  if (missing.length) {
    console.error(
      `\n✗ DECLARED_BREACHES names entries that were not measured: ${missing.join(", ")}`,
    );
    failed = 1;
  }
  const historyProblems = auditHistory();
  if (historyProblems.length) {
    console.error(`\n✗ LIBRARY_TOTAL_HISTORY does not hold:`);
    for (const p of historyProblems) console.error(`    ${p}`);
    failed = 1;
  }
  if (libraryTotal > LIBRARY_TOTAL_KB + 0.01) {
    console.error(
      `\n✗ the library grew: ${libraryTotal.toFixed(2)} KB > recorded ${LIBRARY_TOTAL_KB} KB.` +
        ` Every entry can stay under its ceiling while the whole gets heavier; this is that check.` +
        ` Raising the record is allowed, but it is a move like any other: append it to` +
        ` LIBRARY_TOTAL_HISTORY with the reason it grew.`,
    );
    failed = 1;
  } else if (libraryTotal < LIBRARY_TOTAL_KB - RATCHET_SLACK_KB) {
    console.error(
      `\n✗ the library shrank to ${libraryTotal.toFixed(2)} KB, under the recorded ${LIBRARY_TOTAL_KB} KB.` +
        ` Append a move to LIBRARY_TOTAL_HISTORY — a record left above reality buys back headroom nobody agreed to.` +
        ` Say what got smaller. If nothing in the window explains it, mark it "unattributed" and answer the` +
        ` \`question\` field: a drop no one can account for is the library losing something, until shown otherwise.`,
    );
    failed = 1;
  }
  if (!failed)
    console.log(
      "\n✓ no undeclared breach, every declared breach held at its record, library total within record",
    );
  return failed;
};

/**
 * Proof both gates can fail: plant an entry that busts the smallest ceiling and
 * require it to be caught, and require it to move the library total too.
 * Without this, "0 breaches" and "the walk found nothing" are the same output —
 * which is how the record this replaces passed for four months.
 */
/**
 * The shape must be a fact about source, not about bundling.
 *
 * Two directions, because the bug had two halves: a portal call that moves
 * between chunks must not change a component's shape, and a component that
 * stops portalling must actually lose it. The first is what cost eight
 * components 2-4 KB of ceiling for getting smaller.
 */
/**
 * The ledger's rules, shown failing.
 *
 * `auditHistory` reads a module-level array, so the check runs against copies
 * with one field removed rather than against the real rows. A rule that stops
 * matching reports nothing, which is indistinguishable from a ledger that is
 * in order.
 */
const historySelfCheck = () => {
  const fail = (message) => {
    console.error(`✗ self-check: ${message}`);
    process.exit(1);
  };

  const audit = (rows) => {
    const real = LIBRARY_TOTAL_HISTORY.splice(0, LIBRARY_TOTAL_HISTORY.length, ...rows);
    try {
      return auditHistory();
    } finally {
      LIBRARY_TOTAL_HISTORY.splice(0, LIBRARY_TOTAL_HISTORY.length, ...real);
    }
  };

  const base = {
    kb: 100,
    commit: "0000000",
    date: "2026-01-01",
    attribution: "measured",
    reason: "A first record long enough to clear the length floor this gate applies.",
  };
  const drop = {
    ...base,
    kb: 90,
    commit: "1111111",
    attribution: "unattributed",
    reason: "A drop nobody has accounted for, stated at length but never actually explained.",
  };

  if (audit([base, { ...drop, question: "checked, and here is what was found" }]).length)
    fail("a well-formed ledger was reported as broken");

  if (!audit([base, drop]).some((p) => p.includes("question")))
    fail("an unattributed drop with no question passed — the clause this ledger exists for");

  if (!audit([base, { ...drop, attribution: "attributed", reason: "too short" }]).some((p) => p.includes("no usable reason")))
    fail("a move with no usable reason passed");

  if (!audit([base, { ...base, commit: "2222222", attribution: "attributed" }]).some((p) => p.includes("did not change")))
    fail("a move that moves nothing passed");

  if (!audit([base, { ...base, kb: 90, commit: "3333333" }]).some((p) => p.includes('"measured"')))
    fail("a second row claiming to be the first measurement passed");

  // An unattributed RISE is fine: the grow check already refuses unexplained
  // growth, and asking for a `question` there would be asking twice.
  if (audit([base, { ...drop, kb: 110 }]).length)
    fail("an unattributed rise was refused, which is the grow check's job, not this one");

  console.log(
    "✓ self-check: the ledger refuses a reasonless move, a still move, a duplicate first " +
      "record, and an unattributed drop that answers no question",
  );
};

const shapeSelfCheck = () => {
  const fail = (message) => {
    console.error(`✗ self-check: ${message}`);
    process.exit(1);
  };

  const none = new Set();
  if (shapeOf('createPortal(<div />, document.body)', none) !== "overlay")
    fail("a direct createPortal is not read as an overlay");
  if (shapeOf('<MenuSurface trigger={ref} isOpen>x</MenuSurface>', none) !== "overlay")
    fail("portalling through MenuSurface is not read as an overlay");
  if (shapeOf('<div>plain</div>', none) !== "control")
    fail("a component that portals nothing is still read as an overlay");
  if (shapeOf('<div role="grid" />', none) !== "surface")
    fail("a grid is not read as a surface");
  if (shapeOf('<div />', new Set(["Tooltip"])) !== "composed")
    fail("a component importing another is not read as composed");
  if (shapeOf('<div />', none, ["AccordionItem"]) !== "composed")
    fail("a component shipping a sub-component is not read as composed");
  if (shapeOf('<div />', none, []) !== "control")
    fail("a component shipping nothing and importing nothing is not read as control");
  // Against the real tree, both directions: Accordion ships four sub-components
  // and imports no sibling — it is the component the positive test was added
  // for — and Checkbox ships none and must stay a control.
  const accordion = shapeFromSource("Accordion");
  if (accordion.shape !== "composed" || accordion.ships.length === 0)
    fail(`Accordion reads as ${accordion.shape}; it ships ${accordion.ships.length} sub-component(s)`);
  if (shapeFromSource("Checkbox").shape !== "control")
    fail("Checkbox ships no sub-component and must still read as a control");

  // The regression itself, against the real tree: Dropdown portals through
  // MenuSurface, so its own built chunk contains no `createPortal` at all. If
  // the shape ever goes back to reading the artifact, this is what fails.
  const dropdown = shapeFromSource("Dropdown");
  if (dropdown.shape !== "overlay")
    fail(`Dropdown reads as ${dropdown.shape}; it portals through MenuSurface and is an overlay`);
  const ownChunk = join(DIST, "components", "Dropdown", "index.js");
  if (existsSync(ownChunk) && /createPortal/.test(readFileSync(ownChunk, "utf8")))
    console.warn("  note: Dropdown's entry now contains createPortal directly — the check above is weaker than it was");

  console.log(
    "✓ self-check: shape survives the call moving chunks, is lost when the call goes, " +
      "and composed has a positive test",
  );
};

const selfCheck = () => {
  const probeDir = join(DIST, "components", "__CeilingProbe");
  const probeChunk = join(DIST, "shared", "__CeilingProbe-probe01.js");
  if (existsSync(probeDir) || existsSync(probeChunk)) {
    console.error(`✗ a previous probe was left behind — remove ${probeDir}`);
    process.exit(1);
  }
  historySelfCheck();
  shapeSelfCheck();
  const before = measureAll();
  try {
    // Random, not repeated: 400k identical characters gzip to under half a KB,
    // and the first draft of this self-check said so.
    writeFileSync(
      probeChunk,
      `export const probe = "${randomBytes(24_000).toString("hex")}";\n`,
      "utf8",
    );
    mkdirSync(probeDir, { recursive: true });
    writeFileSync(
      join(probeDir, "index.js"),
      'export { probe } from "../../shared/__CeilingProbe-probe01.js";\n',
      "utf8",
    );

    const after = measureAll();
    const probe = after.rows.find((r) => r.name === "__CeilingProbe");
    if (!probe) {
      console.error("✗ self-check: the probe entry was not measured at all");
      process.exit(1);
    }
    if (probe.exclusive <= probe.ceiling) {
      console.error(
        `✗ self-check: the probe measured ${probe.exclusive.toFixed(2)} KB exclusive, under its ${probe.ceiling} KB ceiling — not a ceiling-buster`,
      );
      process.exit(1);
    }
    const growth = after.libraryTotal - before.libraryTotal;
    if (growth <= 0.5) {
      console.error(
        `✗ self-check: the library total moved only ${growth.toFixed(2)} KB — the aggregate gate would not see a regression`,
      );
      process.exit(1);
    }
    console.log(
      `✓ self-check: a ${probe.exclusive.toFixed(2)} KB entry breaches its ${probe.ceiling} KB ceiling, and moves the library total by ${growth.toFixed(2)} KB`,
    );
  } finally {
    rmSync(probeDir, { recursive: true, force: true });
    rmSync(probeChunk, { force: true });
  }
};

if (process.argv[2] === "--explain") {
  const name = process.argv[3];
  const entry = join(DIST, "components", name, "index.js");
  if (!existsSync(entry)) {
    console.error(`✗ no entry for ${name}`);
    process.exit(1);
  }
  const files = closure(entry);
  const { rows } = measureAll();
  const row = rows.find((r) => r.name === name);
  console.log(
    `${name}: shape=${row.shape} own=${row.own.toFixed(2)} closure=${row.closure.toFixed(2)} exclusive=${row.exclusive.toFixed(2)} ceiling=${row.ceiling}`,
  );
  console.log(`composes: ${row.deps.join(", ") || "-"}\n`);
  console.log(`  ${"file".padEnd(52)} ${"raw KB".padStart(8)} ${"gz KB".padStart(7)}`);
  for (const f of files
    .map((f) => ({ f, raw: statSync(f).size / 1024, g: gz([f]) }))
    .sort((a, b) => b.g - a.g)) {
    console.log(
      `  ${f.f.replace(`${DIST}/`, "").padEnd(52)} ${f.raw.toFixed(1).padStart(8)} ${f.g.toFixed(2).padStart(7)}`,
    );
  }
  process.exit(0);
}

if (components().length === 0) {
  console.error(
    "✗ no library build in dist/. This gate measures the packaged entries — run `npm run build:lib` first.",
  );
  process.exit(1);
}
console.log(`  floor ${FLOOR} KB (Loader) → control 6, composed 8, overlay 10, surface 12\n`);
selfCheck();
process.exit(run());
