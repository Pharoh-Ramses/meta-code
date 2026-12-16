export const WINDOW_GAP = 16;

export function companionSize(host: { width: number; height: number }) {
  const width = Math.min(320, Math.floor((1600 - host.width) / 2) - WINDOW_GAP);
  if (!(host.width > 0 && width >= 160 && host.height >= 240 && host.height <= 960)) {
    return null;
  }
  return { windowWidth: width, windowHeight: Math.floor(host.height) };
}
