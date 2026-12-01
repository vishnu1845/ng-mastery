import { Component, effect, signal, untracked, WritableSignal } from '@angular/core';

interface Runs {
  runs: number;
  last: string;
}

/** Two pairs of effects read the same signals; the second of each pair uses untracked(). */
@Component({
  selector: 'app-untracked-demo',
  styleUrl: './untracked-demo.scss',
  templateUrl: './untracked-demo.html',
})
export default class UntrackedDemo {
  // STATE
  protected readonly count = signal(0);
  protected readonly user = signal('Vishnu');
  protected readonly theme = signal<'dark' | 'light'>('dark');

  // WHAT EACH EFFECT DID
  protected readonly tracked = signal<Runs>({ runs: 0, last: '' });
  protected readonly withUntracked = signal<Runs>({ runs: 0, last: '' });
  protected readonly hidden = signal<Runs>({ runs: 0, last: '' });
  protected readonly guarded = signal<Runs>({ runs: 0, last: '' });

  constructor() {
    // 1. TRACKS BOTH: re-runs when count OR user changes
    effect(() => {
      const line = `count ${this.count()} by ${this.user()}`;
      record(this.tracked, line);
    });

    // 2. TRACKS ONLY COUNT: user is read with untracked()
    effect(() => {
      const count = this.count();
      const line = untracked(() => `count ${count} by ${this.user()}`);
      record(this.withUntracked, line);
    });

    // 3. A HIDDEN DEPENDENCY: describe() reads theme() inside it
    effect(() => record(this.hidden, this.describe(this.count())));

    // 4. THE SAME CALL, wrapped in untracked()
    effect(() => {
      const count = this.count();
      record(
        this.guarded,
        untracked(() => this.describe(count)),
      );
    });
  }

  /** A helper that, without saying so, reads a signal. */
  private describe(count: number): string {
    return `[${this.theme()}] count is ${count}`;
  }

  protected toggleTheme(): void {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }
}

/** Counts a run. untracked(): writing the counter must not become a dependency itself. */
function record(target: WritableSignal<Runs>, last: string): void {
  untracked(() => target.update(({ runs }) => ({ runs: runs + 1, last })));
}
