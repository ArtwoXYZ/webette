/**
 * Preview host: the same requests as the desktop host, answered by the
 * preview server over HTTP so the UI runs in a plain browser.
 *
 * What only a native window can do is stubbed here, in the open:
 * the folder picker becomes a prompt for a path on the machine running
 * the preview, the file explorer cannot be opened, and the window frame
 * is the browser viewport.
 */

import type { Host, HostRequests } from "./host-types";

async function ask<Name extends keyof HostRequests>(
  name: Name,
  params?: HostRequests[Name]["params"]
): Promise<HostRequests[Name]["response"]> {
  const response = await fetch(`/__host/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params ?? null),
  });
  if (!response.ok) {
    throw new Error(`Preview host refused ${name} (${response.status})`);
  }
  return (await response.json()) as HostRequests[Name]["response"];
}

export const host: Host = {
  apiFetch: (params) => ask("apiFetch", params),
  getBootstrap: () => ask("getBootstrap"),
  updateNightly: async () => ({ status: "failed" }),
  openTutorial: params => ask("openTutorial", params),
  siteGuide: params => ask("siteGuide", params),
  rememberRecentFolder: (params) => ask("rememberRecentFolder", params),
  setAudio: (params) => ask("setAudio", params),
  setLocale: (params) => ask("setLocale", params),

  reportCheck: async () => false,
  prepareCopy: async ({ root }) => {
    const parent = window.prompt("Absolute path to the parent folder for a new copy")?.trim();
    return parent ? ask("prepareCopy", { root, parent }) : null;
  },
  // The HTTP preview has no route to the desktop's SSH client.
  reviewPublication: async () => ({ ok: false, reason: "client" }),
  confirmPublication: async () => ({ ok: false, reason: "client" }),
  cancelPublication: async () => false,
  // Git addresses and repository access stay in the native console.
  gitClone: async () => ({ ok: false, reason: "missing" }),
  gitOpen: async () => ({ ok: false, reason: "missing" }),
  gitReview: async () => ({ ok: false, reason: "missing" }),
  gitApply: async () => ({ ok: false, reason: "missing" }),
  gitCancel: async () => false,
  insertStarter: async () => {
    const archive = window.prompt("Absolute path to the starter ZIP on the preview machine")?.trim();
    return archive ? ask("insertStarter", { archive }) : null;
  },
  createFromStarter: async ({ name, token, trusted }) => {
    const parent = window.prompt("Where should the new site folder go? Enter an absolute path.")?.trim();
    return parent ? ask("createFromStarter", { name, token, trusted, parent }) : null;
  },
  ejectStarter: () => ask("ejectStarter"),
  pickFolder: async () => {
    const typed = window.prompt(
      "Preview mode: path of the site folder on the machine running webette"
    );
    return typed?.trim() || null;
  },

  // The engine reports `localhost`, which is the preview machine, not
  // necessarily the one showing this page: keep the port, follow the page.
  openExternal: async ({ url }) => {
    const target = new URL(url);
    if (target.hostname === "localhost" || target.hostname === "127.0.0.1") {
      target.hostname = window.location.hostname;
    }
    window.open(target, "_blank", "noopener");
    return true;
  },

  openPath: async ({ path }) => {
    console.info(`[preview] the desktop app would open ${path}`);
    return false;
  },

  closeWindow: async () => {
    console.info("[preview] the desktop app would close its window");
    return false;
  },

  getWindowFrame: async () => ({
    x: 0,
    y: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  }),

  setWindowFrame: async () => false,
};
