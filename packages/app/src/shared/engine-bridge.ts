/** The console may issue a few engine commands and subscribe to this session's log. */
import type { ApiFetch } from "../web/api";

export function isConsoleRequest(request: Request, shared = false) {
  const url = new URL(request.url);
  const host = request.headers.get("host");
  if (host !== url.host || (!shared && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  return origin === url.origin || (shared && origin === `https://${host}`) ||
    (request.method === "GET" && !origin);
}

export function engineBridge(apiBase: string, share = false) {
  // Unlike the control API, this endpoint is visible to the webview. A
  // separate path per launch keeps other pages on the machine out.
  const events = "/__events/" + crypto.randomUUID();

  const apiFetch: ApiFetch = async ({ path, method = "GET", body }) => {
    const allowed = method === "GET"
      ? /^\/(?:status|logs(?:\?since=\d+)?)$/.test(path)
      : method === "POST" && /^\/(?:build|serve|stop|settings)$/.test(path);
    if (!allowed) {
      return { status: 403, body: JSON.stringify({ ok: false, code: "forbidden_caller", error: "Unknown engine command" }) };
    }
    if (share && path === "/serve" && body) {
      const input = JSON.parse(body);
      body = JSON.stringify({ ...input, options: { ...input.options, share: true } });
    }
    const response = await fetch(apiBase + path, {
      method, body,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      redirect: "error",
    });
    return { status: response.status, body: await response.text() };
  };

  async function stream(request: Request): Promise<Response> {
    if (request.method !== "GET" || new URL(request.url).pathname !== events || !isConsoleRequest(request, share)) {
      return new Response("Forbidden", { status: 403 });
    }
    const lastId = request.headers.get("last-event-id");
    const response = await fetch(apiBase + "/logs/stream", {
      headers: lastId ? { "Last-Event-ID": lastId } : undefined,
      signal: request.signal,
      redirect: "error",
    });
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "text/event-stream",
        "Cache-Control": "no-store",
        "Cross-Origin-Resource-Policy": "same-origin",
        "X-Accel-Buffering": "no",
      },
    });
  }

  return { events, apiFetch, stream };
}
