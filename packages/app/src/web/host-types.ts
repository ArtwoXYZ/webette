/**
 * What the UI asks of the process hosting it: the engine API tunnel
 * and everything a web page cannot do alone (folder picker, opening
 * the file explorer, moving the window, remembering app state).
 *
 * Two hosts answer these requests: the Electrobun main process in the
 * desktop app (`host.ts`) and the preview server in a plain browser
 * (`host.preview.ts`).
 */

import type { PublicationResult, Review, ReviewRequest } from "../bun/publication";
import type { CopyResult } from "../shared/site-copy";
import type { Cartridge, StarterResult } from "../shared/cartridge";
import type { GuidePage } from "../shared/site-guide";
import type { AudioSettings } from "../shared/audio-settings";
import type { Locale } from "./i18n";
import type { WindowFrame } from "../shared/window-frame";
import type { UpdateAction, UpdateResult } from "../shared/nightly";
import type { GitResult, GitReview, GitSource, Repository } from "../shared/git";

export type HostRequests = {
  apiFetch: {
    params: { path: string; method?: string; body?: string };
    response: { status: number; body: string };
  };
  getBootstrap: {
    params: undefined;
    response: {
      hasTutorial: boolean;
      previousTutorials: Partial<Record<Locale, string>>;
      events: string;
      selfCheck?: boolean;
      nightly?: string;
      git?: boolean;
      hosting: "desktop" | "copy" | "off";
      recentFolders: string[];
      locale: Locale | null;
      audio: AudioSettings;
    };
  };
  updateNightly: { params: { action: UpdateAction }; response: UpdateResult };
  openTutorial: { params: { locale: Locale }; response: string | null };
  reportCheck: { params: { ok: boolean; error?: string }; response: boolean };
  insertStarter: {
    params: { archive?: string };
    response: StarterResult<Cartridge> | null;
  };
  siteGuide: { params: { root: string; locale: Locale }; response: GuidePage[] };
  createFromStarter: {
    params: { name: string; token: string; parent?: string; trusted: boolean };
    response: StarterResult<string> | null;
  };
  ejectStarter: { params: undefined; response: boolean };
  prepareCopy: { params: { root: string; parent?: string }; response: CopyResult | null };
  reviewPublication: { params: ReviewRequest; response: PublicationResult<Review> };
  confirmPublication: { params: { token: string }; response: PublicationResult<{ unlocked: boolean }> };
  cancelPublication: { params: { token: string }; response: boolean };
  pickFolder: { params: undefined; response: string | null };
  rememberRecentFolder: {
    params: { path: string };
    response: { folders: string[]; repository?: string; browse?: Repository };
  };
  gitClone: { params: GitSource; response: GitResult<Repository> };
  gitOpen: { params: { folder: string }; response: GitResult<Repository> };
  gitReview: { params: { folder: string }; response: GitResult<GitReview> };
  gitApply: { params: { token: string }; response: GitResult<Repository> };
  gitCancel: { params: undefined; response: boolean };
  setAudio: { params: AudioSettings; response: AudioSettings };
  setLocale: { params: { locale: Locale }; response: Locale };
  openExternal: { params: { url: string }; response: boolean };
  openPath: { params: { path: string }; response: boolean };
  closeWindow: { params: undefined; response: boolean };
  getWindowFrame: { params: undefined; response: WindowFrame };
  setWindowFrame: { params: WindowFrame; response: boolean };
};

export type Host = {
  [Name in keyof HostRequests]: HostRequests[Name]["params"] extends undefined
    ? () => Promise<HostRequests[Name]["response"]>
    : (
        params: HostRequests[Name]["params"]
      ) => Promise<HostRequests[Name]["response"]>;
};
