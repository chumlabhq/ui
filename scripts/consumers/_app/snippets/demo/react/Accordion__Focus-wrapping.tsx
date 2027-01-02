import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@chumlab/ui/accordion";

export default function AccordionExample() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <p className="text-xs font-medium mb-2 text-cl-text-tertiary">loop (default)</p>
        <Accordion selectionMode="single" collapsible loop>
          <AccordionItem value="loop-1">
            <AccordionTrigger>First</AccordionTrigger>
            <AccordionContent>Wraps round to First from Last.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="loop-2">
            <AccordionTrigger>Last</AccordionTrigger>
            <AccordionContent>ArrowDown here goes back to First.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
      <div>
        <p className="text-xs font-medium mb-2 text-cl-text-tertiary">loop={"{false}"}</p>
        <Accordion selectionMode="single" collapsible loop={false}>
          <AccordionItem value="noloop-1">
            <AccordionTrigger>First</AccordionTrigger>
            <AccordionContent>Stops at the ends.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="noloop-2">
            <AccordionTrigger>Last</AccordionTrigger>
            <AccordionContent>ArrowDown here stays put.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
