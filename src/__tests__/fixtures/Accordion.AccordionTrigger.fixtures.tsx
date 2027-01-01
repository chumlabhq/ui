import { AccordionTrigger } from "../../components/Accordion/index.js";
import type { Fixtures } from "./types.js";
import { triggerInOpenItem } from "./_accordion.js";

/** The trigger inside an open item (its wrap). Run I: no fixture before. */
const fixtures: Fixtures<typeof AccordionTrigger> = [
  { name: "default", props: {}, children: "Shipping", wrap: triggerInOpenItem },
  { name: "with-subtitle", props: { subtitle: "Two days" }, children: "Shipping", wrap: triggerInOpenItem },
];

export default fixtures;
