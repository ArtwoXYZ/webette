/** These choices belong to the console, never to the site folder. */
export const musicChoices = ["console", "lofi", "off"] as const;
export type Music = typeof musicChoices[number];
export type AudioSettings = { music: Music; volume: number; muted: boolean };

export function audioSettings(value?: unknown): AudioSettings {
  const saved = value as Partial<AudioSettings> | undefined;
  const volume = saved?.volume;
  return {
    music: musicChoices.find(item => item === saved?.music) ?? "console",
    volume: typeof volume === "number" && Number.isFinite(volume)
      ? Math.min(100, Math.max(0, Math.round(volume))) : 60,
    muted: saved?.muted === true,
  };
}
