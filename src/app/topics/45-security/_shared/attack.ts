// SHARED HELPERS for the security lessons: harmless "attacks" that only count how often they ran

/** Scripts an attack managed to run on this page (each payload adds 1, nothing else). */
export const hits = (): number => (window as { xssHits?: number }).xssHits ?? 0;

/** Sets the counter back to 0 before an experiment. */
export const resetHits = (): void => {
  (window as { xssHits?: number }).xssHits = 0;
};

/** Typical attacks a comment box receives. Each one only adds 1 to the counter. */
export const PAYLOADS = {
  bold: '<b>Mikasa</b> was here',
  image: '<img src="/x-broken.png" onerror="window.xssHits = (window.xssHits || 0) + 1">Nice pic',
  script: '<script>window.xssHits = (window.xssHits || 0) + 1</script>Hello',
  link: 'javascript:window.xssHits=(window.xssHits||0)+1',
} as const;

/** Polls until `check` is true or the time is up; resolves with the last result. */
export async function waitFor(check: () => boolean, ms = 1500): Promise<boolean> {
  const end = performance.now() + ms;
  while (!check() && performance.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  return check();
}

/** Calls one of the server's /demo-session endpoints (see src/demo-session.ts). */
export async function server<T>(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`/demo-session/${path}`, { cache: 'no-store', ...init });
  return { status: response.status, body: (await response.json()) as T };
}
