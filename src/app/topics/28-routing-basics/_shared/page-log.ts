import { Service, signal } from '@angular/core';

/** Counts how many times each demo page was created and destroyed. */
@Service()
export class PageLog {
  readonly created = signal<Record<string, number>>({});
  readonly destroyed = signal<Record<string, number>>({});

  add(kind: 'created' | 'destroyed', page: string): number {
    const counts = this[kind];
    counts.update((all) => ({ ...all, [page]: (all[page] ?? 0) + 1 }));
    return counts()[page];
  }

  /** "Home 1, Products 2", or "none". */
  text(kind: 'created' | 'destroyed'): string {
    const entries = Object.entries(this[kind]());
    return entries.length ? entries.map(([page, count]) => `${page} ${count}`).join(', ') : 'none';
  }

  reset(): void {
    this.created.set({});
    this.destroyed.set({});
  }
}
