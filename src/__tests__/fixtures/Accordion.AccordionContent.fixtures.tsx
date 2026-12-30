import { AccordionContent } from "../../components/Accordion/index.js";
import type { Fixtures } from "./types.js";
import { contentInOpenItem } from "./_accordion.js";

/** The content of an open item (its wrap). Run I: no fixture before. */
const fixtures: Fixtures<typeof AccordionContent> = [
  { name: "default", props: {}, children: "Ships in two days.", wrap: contentInOpenItem },
];

export default fixtures;
