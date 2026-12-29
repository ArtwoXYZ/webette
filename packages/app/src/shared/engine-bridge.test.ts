/** Browser and native hosts enforce the same limits on console requests. */
import { expect, test } from "bun:test";
import { engineBridge, isConsoleRequest } from "./engine-bridge";

test("the console accepts same-origin requests and rejects other pages on the same host", () => {
  const url = "http://127.0.0.1:4178/__host/getBootstrap";
  const request = (origin: string, site: string) => new Request(url, {
    method: "POST",
    headers: { host: "127.0.0.1:4178", origin, "sec-fetch-site": site },
  });
  expect(isConsoleRequest(request("http://127.0.0.1:4178", "same-origin"))).toBeTrue();
  expect(isConsoleRequest(request("http://127.0.0.1:4174", "same-site"))).toBeFalse();
  expect(isConsoleRequest(request("null", "cross-site"))).toBeFalse();
  expect(isConsoleRequest(new Request("http://example.org/", { headers: { host: "example.org" } }))).toBeFalse();
});

test("engine commands use a fixed list and each log stream belongs to one launch", async () => {
  const a = engineBridge("http://127.0.0.1:0");
  const b = engineBridge("http://127.0.0.1:0");
  expect(a.events).not.toBe(b.events);
  const req = new Request("http://127.0.0.1:4178" + b.events, { headers: { host: "127.0.0.1:4178" } });
  expect((await a.stream(req)).status).toBe(403);
  for (const path of ["https://example.org", "/logs/stream", "/build", "/log", "//other", "/status?extra=1"]) {
    expect((await a.apiFetch({ path })).status).toBe(403);
  }
  expect((await a.apiFetch({ path: "/status", method: "POST" })).status).toBe(403);
});
