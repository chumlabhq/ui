import { ToastProvider } from "../../components/Toast/index.js";
import type { Fixtures } from "./types.js";
import { ShowSix } from "./_toast.js";

/**
 * The provider holding six toasts. Run I: its seven documented defaults were
 * in no test. Position, gap, the region's name and the toast limit show in
 * the markup; the timing and Escape defaults are proved by the S5 probes.
 */
const fixtures: Fixtures<typeof ToastProvider> = [{ name: "six-toasts", props: {}, children: <ShowSix /> }];

export default fixtures;
