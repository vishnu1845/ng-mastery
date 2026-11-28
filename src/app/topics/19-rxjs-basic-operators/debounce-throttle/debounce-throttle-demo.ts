import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  auditTime,
  debounceTime,
  delay,
  distinctUntilChanged,
  Subject,
  Subscription,
  throttleTime,
} from 'rxjs';
import { MarbleDiagram, MarbleRun } from '../_shared/marbles';

/** Keys are recorded for this long, then the run ends. */
const WINDOW_MS = 2500;
/** The burst: six fast keys, a pause, two more. */
const BURST: [string, number][] = [
  ['a', 0],
  ['b', 150],
  ['c', 300],
  ['d', 450],
  ['e', 600],
  ['f', 750],
  ['g', 1800],
  ['h', 1950],
];

/** The same keys through four time operators, plus a search box that counts requests. */
@Component({
  imports: [MarbleDiagram],
  selector: 'app-debounce-throttle-demo',
  styleUrl: './debounce-throttle-demo.scss',
  templateUrl: './debounce-throttle-demo.html',
})
export default class DebounceThrottleDemo {
  protected readonly run = new MarbleRun();
  protected readonly span = 3100;
  private keys?: Subject<string>;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.timers.forEach(clearTimeout);
      this.run.stop();
    });
    destroyRef.onDestroy(() => this.searchSubscription.unsubscribe());
    this.startSearch();
  }

  // A RUN: a fresh Subject of keys, recorded through every operator
  private startRun(): Subject<string> {
    this.timers.forEach(clearTimeout);
    const keys = new Subject<string>();
    this.keys = keys;
    this.run.play([
      { code: 'keys$', source$: keys, input: true },
      { code: 'debounceTime(500)', source$: keys.pipe(debounceTime(500)) },
      { code: 'throttleTime(500)', source$: keys.pipe(throttleTime(500)) },
      { code: 'auditTime(500)', source$: keys.pipe(auditTime(500)) },
      { code: 'delay(500)', source$: keys.pipe(delay(500)) },
    ]);
    // The run ends after the window: complete() lets every lane finish
    this.timers.push(setTimeout(() => keys.complete(), WINDOW_MS));
    return keys;
  }

  // YOUR OWN TYPING: the first key starts a run
  protected type(text: string): void {
    const key = text.slice(-1) || '⌫';
    if (!this.run.running()) this.startRun();
    this.keys?.next(key === ' ' ? '␣' : key);
  }

  // THE BURST: always the same timing, so the result can be compared
  protected playBurst(): void {
    const keys = this.startRun();
    for (const [key, at] of BURST) {
      this.timers.push(setTimeout(() => keys.next(key), at));
    }
  }

  // A SEARCH BOX: one request per keystroke, or one per pause
  protected readonly rawRequests = signal<string[]>([]);
  protected readonly debouncedRequests = signal<string[]>([]);
  private readonly search = new Subject<string>();
  private searchSubscription = new Subscription();

  protected onSearch(term: string): void {
    this.search.next(term);
  }

  protected clearSearch(input: HTMLInputElement): void {
    input.value = '';
    this.rawRequests.set([]);
    this.debouncedRequests.set([]);
  }

  private startSearch(): void {
    this.searchSubscription.add(
      this.search.subscribe((term) => this.rawRequests.update((list) => [...list, term])),
    );
    this.searchSubscription.add(
      this.search
        .pipe(debounceTime(400), distinctUntilChanged())
        .subscribe((term) => this.debouncedRequests.update((list) => [...list, term])),
    );
  }
}
