// SEARCH WHAT THE BROWSER DOWNLOADED: every JavaScript file this page loaded, as text

/** The URLs of every script this page has loaded so far (initial and lazy chunks). */
export function loadedScripts(): string[] {
  const urls = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => /\.m?js(\?|$)/.test(new URL(url).pathname));
  const tags = [...document.querySelectorAll<HTMLScriptElement>('script[src]')].map((s) => s.src);
  return [...new Set([...urls, ...tags])].filter((url) => new URL(url).origin === location.origin);
}

/** Downloads each script again and returns the ones whose text contains `needle`. */
export async function filesContaining(
  needle: string,
): Promise<{ searched: number; found: string[] }> {
  const urls = loadedScripts();
  const found: string[] = [];
  for (const url of urls) {
    const text = await (await fetch(url, { cache: 'force-cache' })).text();
    if (text.includes(needle)) found.push(new URL(url).pathname.split('/').pop()!);
  }
  return { searched: urls.length, found };
}
