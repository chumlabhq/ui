import { ModalBody } from "../../components/Modal/index.js";
import type { Fixtures } from "./types.js";

/** The part on its own. Run I: its documented `className` default was in no test. */
const fixtures: Fixtures<typeof ModalBody> = [{ name: "default", props: {}, children: "This cannot be undone." }];

export default fixtures;
