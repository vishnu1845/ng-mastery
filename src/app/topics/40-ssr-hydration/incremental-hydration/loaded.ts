/**
 * MEASUREMENT HOOK: each deferred file calls this when its chunk runs, so the demo can tell
 * which chunks the browser has downloaded. (The server has no window: it records nothing.)
 */
export function markLoaded(name: string): void {
  if (typeof window === 'undefined') return;
  const global = window as { chunksLoaded?: string[] };
  (global.chunksLoaded ??= []).push(name);
}
