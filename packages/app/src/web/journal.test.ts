import { expect, test } from "bun:test";
import { reactionFor } from "./journal";

test("Bebette reacts to completed site changes, never to the wording of a log entry", () => {
  const success = (params: Record<string, unknown>, warnings = false) => reactionFor({ messageKey: "build.success", params }, warnings);
  expect(success({ first: true, added: 5 })).toBe("first");
  expect(success({ added: 1 })).toBe("new");
  expect(success({ added: 0, removed: 1 })).toBe("removed");
  expect(success({ added: 0, removed: 0 })).toBeNull();
  expect(success({}, true)).toBe("warning");
  expect(success({ entries: 100 })).toBe("large");
  expect(reactionFor({ messageKey: "build.failed" })).toBe("failure");
  expect(reactionFor({ messageKey: "serve.rebuildError" })).toBe("failure");
  expect(reactionFor({ messageKey: "build.started", params: { added: 1 } })).toBeNull();
});
