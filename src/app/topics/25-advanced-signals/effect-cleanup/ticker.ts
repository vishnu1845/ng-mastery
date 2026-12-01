import { Component, effect, input, signal } from '@angular/core';

/** Counts the intervals that are running right now. */
export class TimerStats {
  readonly running = signal(0);
  /** The demo page clears leaked intervals when you leave it, so the site itself doesn't leak. */
  readonly leaked: ReturnType<typeof setInterval>[] = [];
}

/** ❌ Starts an interval for each symbol, and never clears the old one. */
@Component({
  selector: 'app-ticker-leaky',
  template: `<p class="mono">{{ symbol() }}: tick {{ ticks() }}</p>`,
})
export class TickerLeaky {
  readonly symbol = input.required<string>();
  readonly stats = input.required<TimerStats>();
  protected readonly ticks = signal(0);

  private readonly ref = effect(() => {
    void this.symbol(); // re-run when the symbol changes
    const id = setInterval(() => this.ticks.update((n) => n + 1), 300);
    this.stats().running.update((n) => n + 1);
    this.stats().leaked.push(id);
  });

  stop(): void {
    this.ref.destroy();
  }
}

/** ✅ Clears the interval before each re-run, and when the effect is destroyed. */
@Component({
  selector: 'app-ticker-clean',
  template: `<p class="mono">{{ symbol() }}: tick {{ ticks() }}</p>`,
})
export class TickerClean {
  readonly symbol = input.required<string>();
  readonly stats = input.required<TimerStats>();
  protected readonly ticks = signal(0);

  private readonly ref = effect((onCleanup) => {
    void this.symbol();
    const id = setInterval(() => this.ticks.update((n) => n + 1), 300);
    this.stats().running.update((n) => n + 1);

    // CLEANUP: runs before the next run, and when the effect is destroyed
    onCleanup(() => {
      clearInterval(id);
      this.stats().running.update((n) => n - 1);
    });
  });

  // EFFECTREF: stop this effect by hand, before the component is destroyed
  stop(): void {
    this.ref.destroy();
  }
}
