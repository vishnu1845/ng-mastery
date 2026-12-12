import { NgComponentOutlet } from '@angular/common';
import { afterNextRender, Component, isDevMode, signal, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { plural } from '../../38-state-management/_shared/store-app';
import { EXPORT_FORMATS } from './export-formats';
import { PdfExporter } from './pdf-exporter';

/** One file the page downloaded. */
interface LoadedFile {
  url: string;
  name: string;
  /** Over the network (compressed), in kB. 0 when it came from the cache. */
  sentKb: number;
  /** After unzipping: what the budgets in angular.json measure, in kB. */
  rawKb: number;
  /** Listed in the HTML (main.js, modulepreload, styles): part of the initial bundle. */
  initial: boolean;
}

/** The JavaScript and CSS files of this site that the page has downloaded so far. */
function loadedFiles(): LoadedFile[] {
  const inHtml = new Set(
    [
      ...document.querySelectorAll<HTMLScriptElement>('script[type=module][src]'),
      ...document.querySelectorAll<HTMLLinkElement>(
        'link[rel=modulepreload], link[rel=stylesheet]',
      ),
    ].map((el) => ('src' in el ? el.src : el.href)),
  );
  return (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .filter((entry) => {
      const url = new URL(entry.name);
      return url.origin === location.origin && /\.(js|css)$/.test(url.pathname);
    })
    .map((entry) => ({
      url: entry.name,
      name: new URL(entry.name).pathname.split('/').pop()!,
      sentKb: entry.transferSize / 1024,
      rawKb: entry.decodedBodySize / 1024,
      initial: inHtml.has(entry.name),
    }));
}

const scripts = () => loadedFiles().filter((file) => file.name.endsWith('.js'));

/** Is this text anywhere in the JavaScript the page downloaded? */
async function inDownloadedCode(text: string): Promise<boolean> {
  for (const file of scripts()) {
    const code = await (await fetch(file.url, { cache: 'force-cache' })).text();
    if (code.includes(text)) return true;
  }
  return false;
}

/** Loads the report screen with import(): its own chunk, downloaded on first use. */
async function importReport(): Promise<{ component: Type<unknown>; newFiles: string[] }> {
  const before = new Set(scripts().map((file) => file.name));
  const { SalesReport } = await import('./sales-report');
  const newFiles = scripts()
    .map((file) => file.name)
    .filter((name) => !before.has(name));
  return { component: SalesReport, newFiles };
}

interface Budget {
  type: string;
  maximumWarning: string;
  maximumError: string;
}

/** Bundle size, measured on the files this page really downloaded. */
@Component({
  imports: [CaseList, NgComponentOutlet],
  selector: 'app-bundle-analysis-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './bundle-analysis-demo.html',
  // Listed here, never injected: the class still ships (see pdf-exporter.ts)
  providers: [PdfExporter],
})
export default class BundleAnalysisDemo {
  protected readonly files = signal<LoadedFile[]>([]);
  protected readonly report = signal<Type<unknown> | null>(null);
  protected readonly reportFiles = signal<string[] | null>(null);
  protected readonly devMode = isDevMode();
  protected readonly formats = EXPORT_FORMATS;

  constructor() {
    afterNextRender(() => this.refresh());
  }

  protected refresh(): void {
    this.files.set(loadedFiles());
  }

  protected total(initial: boolean, key: 'sentKb' | 'rawKb'): string {
    const files = this.files().filter((file) => file.initial === initial);
    return files.reduce((sum, file) => sum + file[key], 0).toFixed(0);
  }

  protected count(initial: boolean): number {
    return this.files().filter((file) => file.initial === initial).length;
  }

  protected async openReport(): Promise<void> {
    const { component, newFiles } = await importReport();
    this.report.set(component);
    this.reportFiles.set(newFiles);
    this.refresh();
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): the budgets of this site's production build",
      run: async () => {
        const config = await (await fetch('/code/angular.json')).json();
        const budgets: Budget[] =
          config.projects['ng-mastery'].architect.build.configurations.production.budgets;
        return budgets
          .map((b) => `${b.type}: warning at ${b.maximumWarning}, error at ${b.maximumError}`)
          .join(' · ');
      },
    },
    {
      code: "await import('./sales-report'): the first time",
      run: async () => {
        const { newFiles } = await importReport();
        return newFiles.length === 0
          ? 'already loaded: 0 new files'
          : `${plural(newFiles.length, 'new JavaScript file')} downloaded: ${newFiles.every((name) => /^chunk-.+\.js$/.test(name)) ? 'chunk-….js' : newFiles.join(', ')}`;
      },
    },
    {
      code: "await import('./sales-report'): again",
      run: async () => `${(await importReport()).newFiles.length} new files: a module loads once`,
    },
    {
      code: 'CsvExporter: providedIn root, no file imports it. Is its code in the downloaded files?',
      run: async () => {
        const found = await inDownloadedCode(['CSV', 'EXPORTER', '7731'].join('-'));
        return `${isDevMode() ? 'development' : 'production'} build: ${found}`;
      },
    },
    {
      code: 'PdfExporter: in providers: [PdfExporter], never injected. Is its code there?',
      run: async () => {
        const found = await inDownloadedCode(['PDF', 'EXPORTER', '7732'].join('-'));
        return `${isDevMode() ? 'development' : 'production'} build: ${found}`;
      },
    },
    {
      code: 'XlsxExporter: providedIn root, never injected, but its file is imported for EXPORT_FORMATS',
      run: async () => {
        const found = await inDownloadedCode(['XLSX', 'EXPORTER', '7733'].join('-'));
        return `${isDevMode() ? 'development' : 'production'} build: ${found}`;
      },
    },
  ];
}
