import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { hmr } from './network';

/** "https://site/chunk-AB12CD.js" → "chunk-AB12CD.js" */
const fileName = (url: string) => new URL(url).pathname.split('/').pop() ?? url;

/**
 * Every JavaScript file the browser downloads after the reader's first click or key press on the
 * page, from the Resource Timing API.
 */
@Component({
  selector: 'app-download-list',
  template: `
    <p class="downloads mono" data-testid="downloads">
      JS downloaded since your first click:
      @for (file of files(); track $index) {
        <strong>{{ file }}</strong>
      } @empty {
        none yet
      }
    </p>
    @if (hmr) {
      <p class="note">ng serve with HMR: &#64;defer dependencies are bundled with the page here.</p>
    }
  `,
  styles: `
    .downloads {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-2);
      margin: 0;
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
    .note {
      margin: 0;
      font-size: var(--fs-xs);
    }
  `,
})
export class DownloadList {
  protected readonly hmr = hmr;
  protected readonly files = signal<string[]>([]);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // TIME ZERO: the reader's first click or key press, so the site's own idle chunks are left out
      let from = Infinity;
      const start = () => (from = Math.min(from, performance.now()));
      document.addEventListener('pointerdown', start, { capture: true, once: true });
      document.addEventListener('keydown', start, { capture: true, once: true });
      destroyRef.onDestroy(() => {
        document.removeEventListener('pointerdown', start, { capture: true });
        document.removeEventListener('keydown', start, { capture: true });
      });

      const observer = new PerformanceObserver((list) => {
        const scripts = list
          .getEntries()
          .filter((entry) => entry.startTime >= from && /\.m?js(\?|$)/.test(entry.name));
        if (scripts.length)
          this.files.update((all) => [...all, ...scripts.map((s) => fileName(s.name))]);
      });
      observer.observe({ type: 'resource' });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
