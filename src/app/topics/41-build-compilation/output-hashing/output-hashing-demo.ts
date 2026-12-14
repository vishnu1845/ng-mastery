import { afterNextRender, Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, fileText, hashPattern, mainScript } from '../_shared/build-files';
import { workspace } from '../_shared/workspace';

/** The Cache-Control header the server sends for a URL, or "(none)". */
async function cacheControl(url: string): Promise<string> {
  const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
  return response.headers.get('cache-control') ?? '(none)';
}

/** One file of this page, with its name made general: `main-2DKIA2PE.js` → `main-[hash].js`. */
interface FileRow {
  url: string;
  name: string;
  pattern: string;
  hashed: boolean;
}

/** The site's own files on this page: scripts, styles, fonts and the favicon. */
function pageFiles(): FileRow[] {
  const files = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .map((entry) => new URL(entry.name))
    .filter((url) => url.origin === location.origin && /\.(js|css|woff2|svg)$/.test(url.pathname))
    .filter((url) => !url.pathname.startsWith('/@') && !url.pathname.startsWith('/code/'));
  return files.map((url) => {
    const name = decodeURIComponent(url.pathname.slice(1));
    const pattern = hashPattern(name);
    return { url: url.href, name, pattern, hashed: pattern !== name };
  });
}

/** Output hashing: a file's name changes when, and only when, its content changes. */
@Component({
  imports: [CaseList],
  selector: 'app-output-hashing-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './output-hashing-demo.html',
})
export default class OutputHashingDemo {
  protected readonly build = buildName();
  protected readonly rows = signal<(FileRow & { cache?: string })[]>([]);

  constructor() {
    afterNextRender(() => this.rows.set(pageFiles().slice(0, 40)));
  }

  protected async readHeaders(): Promise<void> {
    const rows = pageFiles().slice(0, 40);
    const withCache = await Promise.all(
      rows.map(async (row) => ({ ...row, cache: await cacheControl(row.url) })),
    );
    this.rows.set(withCache);
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): outputHashing in each configuration",
      run: async () => {
        const { build } = await workspace();
        const value = (name: string) =>
          String(build.configurations[name]?.['outputHashing'] ?? '(not set: "none")');
        return `production: ${value('production')} · development: ${value('development')}`;
      },
    },
    {
      code: 'The names of the main script and the global styles',
      run: () => {
        const main = mainScript()?.getAttribute('src') ?? '(none)';
        const styles = document.querySelector('link[rel=stylesheet][href*="styles"]');
        const css = styles?.getAttribute('href') ?? '(none)';
        return `${this.build} build: ${hashPattern(main)} · ${hashPattern(css)}`;
      },
    },
    {
      code: 'Lazy chunks and fonts this page loaded',
      run: () => {
        const files = pageFiles();
        const chunks = files.filter((file) => file.name.startsWith('chunk-'));
        const fonts = files.filter((file) => file.name.endsWith('.woff2'));
        return `${this.build} build: chunks hashed: ${chunks.length > 0 && chunks.every((file) => file.hashed)} · fonts: ${fonts.length ? [...new Set(fonts.map((font) => font.pattern.replace(/[^/]+-\[hash\]/, '…-[hash]')))].join(', ') : '(none loaded)'}`;
      },
    },
    {
      code: 'public/favicon.svg: a file from the public folder',
      run: async () => {
        const icon = document.querySelector('link[rel=icon]')?.getAttribute('href') ?? '(none)';
        return `${icon}: never hashed (public files are copied as they are) · Cache-Control: ${await cacheControl('/' + icon)}`;
      },
    },
    {
      code: 'Cache-Control: the main script vs this HTML page',
      run: async () => {
        const main = mainScript();
        const script = main ? await cacheControl(main.src) : '(none)';
        const page = await cacheControl(location.pathname);
        return `${this.build} build: script: ${script} · page: ${page}`;
      },
    },
    {
      code: 'Inside the main script: the lazy chunk names it imports with import()',
      run: async () => {
        const main = mainScript();
        if (!main) return '(no main script)';
        const code = await fileText(main.src);
        const lazy = [...code.matchAll(/import\(\s*["'`][^"'`]*chunk-[^"'`]+\.js["'`]\s*\)/g)];
        return `${this.build} build: ${lazy.length} import() calls with a hashed chunk name: a changed chunk gets a new name, so main changes too`;
      },
    },
  ];
}
