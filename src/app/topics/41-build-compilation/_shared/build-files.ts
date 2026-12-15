import { isDevMode } from '@angular/core';

/** "development" or "production": the build that made the page the reader is on. */
export function buildName(): 'development' | 'production' {
  return isDevMode() ? 'development' : 'production';
}

/** One JavaScript or CSS file of this site that the page downloaded. */
export interface SiteFile {
  url: string;
  /** The path without the leading slash, like `main-2DKIA2PE.js` or `@vite/client`. */
  name: string;
  /** Size after unzipping: what the build table and the budgets measure. */
  bytes: number;
}

/** The scripts and styles of this site that the page has downloaded so far (Resource Timing). */
export function downloadedFiles(): SiteFile[] {
  return (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .filter((entry) => {
      const url = new URL(entry.name);
      return (
        url.origin === location.origin &&
        (/\.(js|css|mjs)$/.test(url.pathname) || url.pathname.startsWith('/@'))
      );
    })
    .map((entry) => ({
      url: entry.name,
      name: decodeURIComponent(new URL(entry.name).pathname.slice(1)),
      bytes: entry.decodedBodySize,
    }));
}

/** The text of a file of this site, from the browser cache when it is there. */
export async function fileText(url: string): Promise<string> {
  return (await fetch(url, { cache: 'force-cache' })).text();
}

/** A downloaded script that contains some text, with that text's position. */
export interface FoundCode {
  file: SiteFile;
  code: string;
  index: number;
}

/** Looks for a piece of text (or a pattern) in every script the page downloaded. */
export async function findInScripts(text: string | RegExp): Promise<FoundCode | null> {
  // the site's own files first; the dev server's pre-bundled packages (@fs/…) last
  const scripts = downloadedFiles()
    .filter((file) => /\.m?js$/.test(file.name))
    .sort((a, b) => Number(a.name.startsWith('@')) - Number(b.name.startsWith('@')));
  for (const file of scripts) {
    const code = await fileText(file.url);
    const index = typeof text === 'string' ? code.indexOf(text) : code.search(text);
    if (index >= 0) return { file, code, index };
  }
  return null;
}

/** The `<script type="module">` that starts the app: `main.js` or `main-HASH.js`. */
export function mainScript(): HTMLScriptElement | null {
  return document.querySelector<HTMLScriptElement>('script[type=module][src*="main"]');
}

/** The static imports of a module (`import … from "./chunk-X.js"`), not the `import()` calls. */
export function staticImports(code: string, base: string): string[] {
  const found = [...code.matchAll(/(?:from|import)\s*["']([^"']+\.m?js)["']/g)];
  return [...new Set(found.map((match) => new URL(match[1], base).href))];
}

/** One file of the initial bundle, as the build counts it. */
export interface InitialFile {
  name: string;
  bytes: number;
}

/**
 * The initial bundle of this page: main.js and polyfills.js, every file they import statically (and
 * what those import), and the global styles. The same set as "Initial chunk files" in the `ng build` table.
 */
export async function initialBundle(): Promise<InitialFile[]> {
  const main = mainScript();
  if (!main) return [];
  const polyfills = document.querySelector<HTMLScriptElement>(
    'script[type=module][src*="polyfills"]',
  );
  const seen = new Map<string, number>();
  const queue = polyfills ? [main.src, polyfills.src] : [main.src];
  while (queue.length) {
    const url = queue.shift()!;
    if (seen.has(url)) continue;
    const response = await fetch(url, { cache: 'force-cache' });
    const buffer = await response.arrayBuffer();
    seen.set(url, buffer.byteLength);
    queue.push(...staticImports(new TextDecoder().decode(buffer), url));
  }
  const styles = [...document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')]
    .map((link) => link.href)
    .filter((href) => new URL(href).origin === location.origin && /styles/.test(href));
  for (const href of new Set(styles)) {
    const buffer = await (await fetch(href, { cache: 'force-cache' })).arrayBuffer();
    seen.set(href, buffer.byteLength);
  }
  return [...seen].map(([url, bytes]) => ({
    name: decodeURIComponent(new URL(url).pathname.slice(1)),
    bytes,
  }));
}

/** Sizes the way the Angular CLI prints them: 1 kB = 1000 bytes, two decimals. */
export function formatSize(size: number): string {
  if (size <= 0) return '0 bytes';
  const units = ['bytes', 'kB', 'MB', 'GB'];
  const index = Math.floor(Math.log(size) / Math.log(1000));
  const rounded = size / Math.pow(1000, index);
  return `${rounded.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

/** Turns a hashed file name into a pattern: `main-2DKIA2PE.js` → `main-[hash].js`. */
export function hashPattern(name: string): string {
  return name.replace(/-[A-Za-z0-9_-]{8}(?=\.\w+$)/, '-[hash]');
}

/** A short piece of code around a position, on one line, for showing on a phone. */
export function excerpt(code: string, index: number, before = 40, after = 260): string {
  const start = Math.max(0, index - before);
  const piece = code.slice(start, index + after).replace(/\s+/g, ' ');
  return `${start > 0 ? '…' : ''}${piece}${index + after < code.length ? '…' : ''}`;
}
