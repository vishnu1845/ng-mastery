// Set by Angular's builder: true on `ng serve` with hot module replacement (the default)
declare const ngHmrMode: boolean | undefined;

/**
 * True on `ng serve` with HMR. The compiler then imports every `@defer` dependency eagerly
 * (the console says so), so no chunk is downloaded when a block triggers. Production builds split them.
 */
export const hmr = typeof ngHmrMode !== 'undefined' && !!ngHmrMode;

/**
 * A slow network for one chunk. A deferred component's file awaits this at its top level,
 * so `import()` of that file finishes `ms` later, like a big chunk on a 3G phone.
 * With HMR the file is part of the page, so it doesn't wait.
 */
export function slowNetwork(ms: number): Promise<void> {
  return hmr ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * A chunk that fails to load, like a 404 after a new deploy removed the old file.
 * Throwing at the top level of a file makes every `import()` of it reject.
 */
export function brokenNetwork(): void {
  if (!hmr) throw new Error('Failed to fetch dynamically imported module');
}

/** "1 JS file", and for @defer, why there are none on ng serve (HMR only changes @defer). */
export function jsFiles(count: number, forDefer = true): string {
  const why = hmr && forDefer && count === 0 ? ' (ng serve with HMR)' : '';
  return `${count} JS file${count === 1 ? '' : 's'}${why}`;
}

/** The same slow network for a lazy route's chunk. Routes are split even with HMR, so it always waits. */
export function slowRoute(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
