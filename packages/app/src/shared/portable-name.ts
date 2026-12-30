/** A single folder or file name that works on all three desktops. */
export function portableName(name: string) {
  return typeof name === "string" && name.length <= 96 && !!name && !name.startsWith(".") &&
    !/[<>:"/\\|?*\x00-\x1f]|[. ]$/.test(name) && name === name.trim() &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name);
}
