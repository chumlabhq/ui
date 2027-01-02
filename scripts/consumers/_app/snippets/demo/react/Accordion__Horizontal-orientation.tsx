import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@chumlab/ui/accordion";

export default function AccordionExample() {
  return (
    <Accordion selectionMode="single" collapsible orientation="horizontal" defaultValue="h-1">
      <AccordionItem value="h-1">
        <AccordionTrigger>Overview</AccordionTrigger>
        <AccordionContent>
          Only the arrow keys change; the panel still opens below its trigger.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="h-2">
        <AccordionTrigger>Details</AccordionTrigger>
        <AccordionContent>
          Arrow Left and Right move between the triggers here.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
