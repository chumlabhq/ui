import { ModalHeader } from "../../components/Modal/index.js";
import type { Fixtures } from "./types.js";

/** The part on its own. Run I: its documented `className` default was in no test. */
const fixtures: Fixtures<typeof ModalHeader> = [{ name: "default", props: {}, children: "Delete file?" }];

export default fixtures;
