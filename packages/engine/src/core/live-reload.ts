/** Tie a browser tab to the preview that served it, even when the next site reuses its port. */
const headers = { "Cache-Control": "no-store" };

export class PreviewUpdates {
  private readonly session = crypto.randomUUID();
  private revision = Date.now();
  private closed = false;
  private readonly waiting = new Set<() => void>();

  get version() { return String(this.revision); }
  get stamp() { return this.session + ":" + this.version; }

  changed() {
    this.revision = Math.max(Date.now(), this.revision + 1);
    for (const wake of this.waiting) wake();
  }

  close() {
    this.closed = true;
    for (const wake of this.waiting) wake();
  }

  // A save can answer the pending check immediately. Idle pages check at the
  // configured interval and a disconnected or hidden tab leaves no timer behind.
  async check(stamp: string, signal: AbortSignal, interval: number) {
    if (stamp === this.stamp && !signal.aborted && !this.closed) {
      await new Promise<void>(resolve => {
        const wake = () => {
          clearTimeout(timer);
          signal.removeEventListener("abort", wake);
          this.waiting.delete(wake);
          resolve();
        };
        const timer = setTimeout(wake, interval);
        this.waiting.add(wake);
        signal.addEventListener("abort", wake, { once: true });
      });
    }
    const stopped = this.closed || signal.aborted || !stamp.startsWith(this.session + ":");
    return new Response(stopped ? "stopped" : this.stamp, { headers });
  }
}

// Stamp only the HTTP response. The files on disk and the preview's HTML
// cache stay reusable, and opening an exported file cannot start a poll.
export function markPreview(response: Response, stamp: string): Response {
  return new HTMLRewriter()
    .on('script[data-webette-preview=""]', {
      element(el) { el.setAttribute("data-webette-preview", stamp); },
    })
    .transform(response);
}

export const liveReload = `
  <script data-webette-preview="">
    (function () {
      const stamp = document.currentScript.dataset.webettePreview;
      if (!stamp) return;
      const url = "/__webette-version?watch=" + encodeURIComponent(stamp);
      const session = stamp.split(":")[0] + ":";
      let active;
      let stopped = false;
      function pause() {
        if (active) active.abort();
        active = undefined;
      }
      async function resume() {
        if (stopped || active || document.hidden) return;
        const controller = active = new AbortController();
        const signal = controller.signal;
        try {
          while (!signal.aborted) {
            const response = await fetch(url, { signal, cache: "no-store", redirect: "error" });
            if (response.status !== 200 || signal.aborted) return;
            const update = await response.text();
            if (update === stamp) continue;
            if (signal.aborted) return;
            stopped = true;
            if (update.startsWith(session)) location.reload();
            return;
          }
        } catch {
          // The local server may have closed while this page was being read.
        }
      }
      addEventListener("pagehide", pause);
      addEventListener("pageshow", resume);
      document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume());
      resume();
    })();
  </script>`;
