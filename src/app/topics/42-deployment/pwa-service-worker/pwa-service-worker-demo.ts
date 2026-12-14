import {
  afterNextRender,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { provideServiceWorker, SwUpdate } from '@angular/service-worker';
import type { Filesystem } from '@angular/service-worker/config';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName } from '../../41-build-compilation/_shared/build-files';
import { NGSW_CONFIG } from './ngsw-config';

/** The parts of ngsw.json this lesson reads (the generator returns a plain object). */
interface Manifest {
  hashTable: Record<string, string>;
  assetGroups: { name: string; installMode: string; urls: string[] }[];
  dataGroups: {
    strategy: string;
    maxAge: number;
    timeoutMs?: number;
    maxSize: number;
    patterns: string[];
  }[];
  navigationUrls: { positive: boolean; regex: string }[];
}

/** The site's own files this page downloaded, as paths: `/main-VVJLYFKC.js`. */
function pageFiles(): string[] {
  const paths = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .map((entry) => new URL(entry.name))
    .filter((url) => url.origin === location.origin && !url.search)
    .map((url) => decodeURIComponent(url.pathname))
    .filter((path) => /\.(js|css|woff2|svg|ico)$/.test(path))
    .filter((path) => !path.startsWith('/@') && !path.startsWith('/code/'));
  return [...new Set(paths)].sort();
}

/** SHA-1 of a file's bytes, as hex: what the build writes into ngsw.json's hashTable. */
async function sha1(path: string): Promise<string> {
  const bytes = await (await fetch(path, { cache: 'force-cache' })).arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Runs Angular's real ngsw.json generator on this page's files. */
async function generateManifest(): Promise<Manifest> {
  const { Generator } = await import('@angular/service-worker/config');
  const files = pageFiles();
  const fs: Filesystem = {
    list: async () => files,
    read: async (file) => (await fetch(file)).text(),
    hash: (file) => sha1(file),
    write: async () => undefined,
  };
  return (await new Generator(fs, '/').process(NGSW_CONFIG)) as Manifest;
}

/** Which URLs the service worker answers with index.html (navigations), by ngsw.json's rules. */
function isNavigation(manifest: Manifest, url: string): boolean {
  const rules = manifest.navigationUrls.map(({ positive, regex }) => ({
    positive,
    regex: new RegExp(regex),
  }));
  return (
    rules.some((rule) => rule.positive && rule.regex.test(url)) &&
    !rules.some((rule) => !rule.positive && rule.regex.test(url))
  );
}

/** The service worker: an offline cache that serves the app shell and checks for new versions. */
@Component({
  imports: [CaseList],
  selector: 'app-pwa-service-worker-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './pwa-service-worker-demo.html',
})
export default class PwaServiceWorkerDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly build = buildName();
  protected readonly groups = signal<
    { name: string; installMode: string; files: number; example: string }[]
  >([]);
  protected readonly hashes = signal(0);

  constructor() {
    afterNextRender(() => this.generate());
  }

  protected async generate(): Promise<void> {
    const manifest = await generateManifest();
    this.hashes.set(Object.keys(manifest.hashTable).length);
    this.groups.set(
      manifest.assetGroups.map((group) => ({
        name: group.name,
        installMode: group.installMode,
        files: group.urls.length,
        example: group.urls[0] ?? '(none)',
      })),
    );
  }

  /** SwUpdate from a throwaway injector with these options (no worker is registered). */
  private swUpdate(enabled: boolean): { update: SwUpdate; destroy: () => void } {
    const injector = createEnvironmentInjector(
      [provideServiceWorker('ngsw-worker.js', { enabled })],
      this.env,
    );
    return { update: injector.get(SwUpdate), destroy: () => injector.destroy() };
  }

  protected readonly cases: Case[] = [
    {
      code: "'serviceWorker' in navigator · navigator.serviceWorker.controller · getRegistrations()",
      run: async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        return `supported: ${'serviceWorker' in navigator} · controller: ${navigator.serviceWorker.controller ?? 'none'} · registrations: ${registrations.length}`;
      },
    },
    {
      code: "fetch('/ngsw.json'): does this site ship a service worker manifest?",
      run: async () => {
        const response = await fetch('/ngsw.json', { cache: 'no-store' });
        const type = (response.headers.get('content-type') ?? '').split(';')[0];
        return `${this.build} build: ${response.status} ${type}`;
      },
    },
    {
      code: 'new Generator(files of this page, "/").process(NGSW_CONFIG): the asset groups',
      run: async () => {
        const manifest = await generateManifest();
        const groups = manifest.assetGroups
          .map(
            (group) =>
              `${group.name} (${group.installMode}): ${group.urls.length > 0 ? 'some files' : 'no files'}`,
          )
          .join(' · ');
        const hashed = Object.values(manifest.hashTable).every((hash) =>
          /^[0-9a-f]{40}$/.test(hash),
        );
        return `${groups} · every file has a SHA-1 hash: ${hashed}`;
      },
    },
    {
      code: 'The api data group, as ngsw.json stores it',
      run: async () => {
        const [api] = (await generateManifest()).dataGroups;
        return `strategy: ${api.strategy} · maxAge: ${api.maxAge} ms · timeoutMs: ${api.timeoutMs} · maxSize: ${api.maxSize} · pattern: ${api.patterns[0]}`;
      },
    },
    {
      code: 'navigationUrls: which requests get index.html from the service worker?',
      run: async () => {
        const manifest = await generateManifest();
        return ['/products/42', '/main.js', '/api/orders', '/__debug']
          .map((url) => `${url}: ${isNavigation(manifest, url)}`)
          .join(' · ');
      },
    },
    {
      code: "provideServiceWorker('ngsw-worker.js', { enabled: false }): SwUpdate",
      run: async () => {
        const { update, destroy } = this.swUpdate(false);
        try {
          await update.checkForUpdate();
          return `isEnabled: ${update.isEnabled} · checkForUpdate() resolved`;
        } catch (error) {
          return `isEnabled: ${update.isEnabled} · checkForUpdate() rejects: ${(error as Error).message}`;
        } finally {
          destroy();
        }
      },
    },
    {
      code: '{ enabled: true }, but no worker was ever registered',
      run: () => {
        const { update, destroy } = this.swUpdate(true);
        try {
          return `isEnabled: ${update.isEnabled}: it means "supported and turned on", not "a worker is running"`;
        } finally {
          destroy();
        }
      },
    },
  ];
}
