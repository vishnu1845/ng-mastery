import { Component, signal } from '@angular/core';
import { CALLS, fakeRequest, FakeCall } from './fake-api';

type Mode = 'sequential' | 'all' | 'allSettled';

interface Row {
  name: string;
  start: number;
  end?: number;
  status: 'waiting' | 'loading' | 'done' | 'failed';
}

/** The bars use one fixed scale, so one-by-one and parallel runs can be compared by eye. */
const SCALE_MS = 1400;

/**
 * Three fake API calls, awaited one by one or in parallel, with an optional failure.
 * Every number on screen is measured with performance.now().
 */
@Component({
  selector: 'app-promises-async-await-demo',
  styleUrl: './promises-async-await-demo.scss',
  templateUrl: './promises-async-await-demo.html',
})
export default class PromisesAsyncAwaitDemo {
  protected readonly scale = SCALE_MS;
  protected readonly ordersFail = signal(false);
  protected readonly running = signal(false);
  protected readonly mode = signal<Mode | null>(null);
  protected readonly rows = signal<Row[]>([]);
  protected readonly total = signal<number | null>(null);
  protected readonly outcome = signal('');

  // SEQUENTIAL VS PARALLEL
  protected async run(mode: Mode): Promise<void> {
    this.running.set(true);
    this.mode.set(mode);
    this.total.set(null);
    this.outcome.set('');
    this.rows.set(CALLS.map((call) => ({ name: call.name, start: 0, status: 'waiting' })));
    const startedAt = performance.now();

    try {
      if (mode === 'sequential') {
        // Each await waits for the previous call before starting the next
        for (const call of CALLS) {
          await this.track(call, startedAt);
        }
        this.outcome.set('All 3 loaded.');
      } else if (mode === 'all') {
        // All three start now; Promise.all waits for every one, or the first failure
        await Promise.all(CALLS.map((call) => this.track(call, startedAt)));
        this.outcome.set('All 3 loaded.');
      } else {
        // allSettled never rejects: it reports how each call ended
        const results = await Promise.allSettled(CALLS.map((call) => this.track(call, startedAt)));
        const failed = results.filter((result) => result.status === 'rejected').length;
        this.outcome.set(`allSettled: ${results.length - failed} fulfilled, ${failed} rejected.`);
      }
    } catch (error) {
      this.outcome.set(`Caught by try/catch: ${(error as Error).message}`);
    } finally {
      this.total.set(Math.round(performance.now() - startedAt));
      this.running.set(false);
    }
  }

  /** Runs one call and records when it started and ended. */
  private async track(call: FakeCall, startedAt: number): Promise<string> {
    const now = () => Math.round(performance.now() - startedAt);
    this.updateRow(call.name, { start: now(), status: 'loading' });
    try {
      const value = await fakeRequest(call, this.ordersFail() && call.name === 'orders');
      this.updateRow(call.name, { end: now(), status: 'done' });
      return value;
    } catch (error) {
      this.updateRow(call.name, { end: now(), status: 'failed' });
      throw error;
    }
  }

  private updateRow(name: string, changes: Partial<Row>): void {
    this.rows.update((rows) =>
      rows.map((row) => (row.name === name ? { ...row, ...changes } : row)),
    );
  }

  // WHAT RUNS FIRST: the same six lines as the code block, logging the order they really run in
  protected readonly order = signal<string[]>([]);

  protected runOrder(): void {
    const log: string[] = [];
    const show = () => this.order.set([...log]);

    log.push('sync start');
    setTimeout(() => {
      log.push('setTimeout callback');
      show();
    }, 0);
    Promise.resolve().then(() => log.push('then callback'));
    const load = async () => {
      log.push('async function, before await');
      await null;
      log.push('async function, after await');
    };
    load();
    log.push('sync end');
    show();
  }
}
