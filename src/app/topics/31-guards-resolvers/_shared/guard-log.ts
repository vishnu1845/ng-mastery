import { Service, signal } from '@angular/core';

/** Counts how often each guard or resolver ran, for the demos to show. */
@Service()
export class GuardLog {
  readonly runs = signal<Record<string, number>>({});

  count(name: string): void {
    this.runs.update((runs) => ({ ...runs, [name]: (runs[name] ?? 0) + 1 }));
  }

  /** "canActivate 1, canActivateChild 2", or "none". */
  text(): string {
    const entries = Object.entries(this.runs());
    return entries.length ? entries.map(([name, n]) => `${name} ${n}`).join(', ') : 'none';
  }

  reset(): void {
    this.runs.set({});
  }
}
