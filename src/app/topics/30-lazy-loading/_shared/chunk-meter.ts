import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

export interface JsFile {
  name: string;
  /** Uncompressed size in kB. */
  kb: number;
}

/** "https://site/chunk-AB12CD.js?v=3" → "chunk-AB12CD.js" */
function fileName(url: string): string {
  return new URL(url).pathname.split('/').pop() ?? url;
}

/**
 * Every JavaScript file this page has downloaded, from the browser's Resource Timing API.
 * Files that came with the page are counted; files downloaded during a later navigation
 * (a click in the demo) are listed one by one.
 */
@Component({
  selector: 'app-chunk-meter',
  template: `
    <p class="facts mono">
      JS with the page: <strong class="initial-count">{{ initial().length }}</strong> files,
      <strong class="initial-kb">{{ initialKb() }}</strong> kB · downloaded since:
      <strong class="later-count">{{ later().length }}</strong>
    </p>
    <ol class="later mono" aria-label="JavaScript files downloaded after the page loaded">
      @for (file of later(); track file.name) {
        <li>
          {{ file.name }} <span class="muted">{{ file.kb }} kB</span>
        </li>
      } @empty {
        <li class="muted">Nothing yet. Open a lazy page.</li>
      }
    </ol>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
    }
    .facts {
      margin: 0;
      font-size: var(--fs-sm);
    }
    .later {
      margin: 0;
      padding-left: var(--space-5);
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
  `,
})
export class ChunkMeter {
  protected readonly initial = signal<JsFile[]>([]);
  readonly later = signal<JsFile[]>([]);
  protected readonly initialKb = computed(() =>
    Math.round(this.initial().reduce((sum, file) => sum + file.kb, 0)),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    const router = inject(Router);

    // NAVIGATION WINDOWS: [start, end] times of each navigation, to tell its downloads apart
    const windows: [number, number][] = [];
    const sub = router.events.subscribe((event) => {
      if (event instanceof NavigationStart) windows.push([performance.now(), Infinity]);
      if (event instanceof NavigationEnd && windows.length) windows.at(-1)![1] = performance.now();
    });
    destroyRef.onDestroy(() => sub.unsubscribe());

    afterNextRender(() => {
      windows.length = 0;
      const seen = new Set<string>();
      const toFile = (entry: PerformanceResourceTiming): JsFile | null => {
        const name = fileName(entry.name);
        if (!/\.m?js$/.test(name) || seen.has(name)) return null;
        seen.add(name);
        return { name, kb: Math.round(entry.decodedBodySize / 102.4) / 10 };
      };
      const duringNavigation = (entry: PerformanceEntry) =>
        windows.some(([start, end]) => entry.startTime >= start && entry.startTime <= end);

      // FILES SO FAR: everything the page needed to show this lesson
      const files = (entries: PerformanceEntryList) =>
        (entries as PerformanceResourceTiming[]).map(toFile).filter((file) => file !== null);
      this.initial.set(files(performance.getEntriesByType('resource')));

      // FILES FROM NOW ON: the lazy chunks a click in the demo downloaded
      const observer = new PerformanceObserver((list) => {
        const added = files(list.getEntries().filter(duringNavigation));
        if (added.length) this.later.update((all) => [...all, ...added]);
      });
      observer.observe({ type: 'resource' });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
