import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/Accordion/index.js";

/**
 * The parent an Accordion part cannot render without (each throws outside
 * <Accordion>). Set as each part fixture's own `wrap`, which every contract,
 * the SSR and hydration renders and the /__fixtures pages honour; the
 * registry's REQUIRED_WRAPPER is read by only some of them.
 */
export const inAccordion = (node: ReactNode) => (
  <Accordion selectionMode="single" defaultValue="a">
    {node}
  </Accordion>
);

/**
 * An open item holding the trigger under test and the panel it controls:
 * the trigger's aria-controls names that panel, so a trigger alone would
 * point at nothing, which no real accordion does.
 */
export const triggerInOpenItem = (node: ReactNode) =>
  inAccordion(
    <AccordionItem value="a">
      {node}
      <AccordionContent>Ships in two days.</AccordionContent>
    </AccordionItem>,
  );

/** An open item holding the panel under test and the trigger that names it (aria-labelledby). */
export const contentInOpenItem = (node: ReactNode) =>
  inAccordion(
    <AccordionItem value="a">
      <AccordionTrigger>Shipping</AccordionTrigger>
      {node}
    </AccordionItem>,
  );
