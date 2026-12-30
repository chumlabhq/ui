import { AccordionContent, AccordionItem, AccordionTrigger } from "../../components/Accordion/index.js";
import type { Fixtures } from "./types.js";
import { inAccordion } from "./_accordion.js";

/**
 * The item on its own, inside the open accordion its wrap gives it
 * (`defaultValue="a"`). Run I: the part had no registry entry and no fixture,
 * so its documented `asChild` default was in no test.
 */
const parts = (
  <>
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Ships in two days.</AccordionContent>
  </>
);

const fixtures: Fixtures<typeof AccordionItem> = [
  { name: "open", props: { value: "a" }, children: parts, wrap: inAccordion },
  { name: "closed", props: { value: "b" }, children: parts, wrap: inAccordion },
  { name: "disabled", props: { value: "b", disabled: true }, children: parts, wrap: inAccordion },
];

export default fixtures;
