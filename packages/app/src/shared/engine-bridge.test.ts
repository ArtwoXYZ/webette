/** Browser and native hosts enforce the same limits on console requests. */
import { expect, test } from "bun:test";
import { startApiServer } from "webette";
import { testLogger, testSite } from "../../../engine/src/core/test-site";
import { WebetteApi } from "../web/api";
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

test("a free port lasts for one preview and leaves the saved port alone", async () => {
  using site = testSite();
  const server = await startApiServer({ port: 0 }, testLogger);
  try {
    const api = new WebetteApi(engineBridge(`http://127.0.0.1:${server.port}`).apiFetch);
    site.write("webette.settings.json", JSON.stringify({ serve: { port: server.port } }));
    const busy = { ok: false, code: "serve_start_failed", problem: { kind: "busyPort", port: server.port } };
    expect(await api.serve(site.root)).toMatchObject(busy);
    const preview = await api.serve(site.root, 0);
    if (!preview.ok) throw new Error(preview.error);
    expect(preview.data.port).toBeGreaterThan(0);
    expect(preview.data.port).not.toBe(server.port);
    expect((await fetch(`http://127.0.0.1:${preview.data.port}/`)).ok).toBeTrue();
    expect((await api.stop()).ok).toBeTrue();
    expect(await api.serve(site.root)).toMatchObject(busy);
  } finally {
    await server.stop();
  }
});
