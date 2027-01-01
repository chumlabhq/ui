import { describe, expect, it } from "vitest";
import { unmatchedPaths } from "../../../e2e/_reconcile-reporter.js";

/**
 * The e2e reconciliation reporter fails a run that names a spec path matching
 * no file. On Windows the files it lists carry backslashes, and release-gates'
 * scroll-lock job (run H, 52718648823) failed with both its tests passed:
 * "NO SPEC FILE MATCHES e2e/open-close.spec.ts".
 */
describe("e2e reconciliation: spec paths against the files on disk", () => {
  const argv = (...paths: string[]) => ["node", "playwright", "test", "--project=firefox", ...paths, "-g", "scroll lock"];
  const windows = ["D:\\a\\ui\\ui\\e2e\\open-close.spec.ts", "D:\\a\\ui\\ui\\e2e\\modal.spec.ts"];
  const posix = ["/home/runner/work/ui/ui/e2e/open-close.spec.ts"];

  it("matches a forward-slash path against Windows file paths", () => {
    expect(unmatchedPaths(argv("e2e/open-close.spec.ts"), windows)).toEqual({ named: 1, unmatched: [] });
  });

  it("matches a backslash path against Windows file paths", () => {
    expect(unmatchedPaths(argv("e2e\\open-close.spec.ts"), windows)).toEqual({ named: 1, unmatched: [] });
  });

  it("still names a path that matches no file, on either platform", () => {
    expect(unmatchedPaths(argv("e2e/open-close.spec.ts", "e2e/demo-names.spec.ts"), windows).unmatched).toEqual(["e2e/demo-names.spec.ts"]);
    expect(unmatchedPaths(argv("e2e/demo-names.spec.ts"), posix).unmatched).toEqual(["e2e/demo-names.spec.ts"]);
  });
});
