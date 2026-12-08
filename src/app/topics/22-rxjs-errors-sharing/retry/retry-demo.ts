import { Component, DestroyRef, inject, signal } from '@angular/core';
import { defer, Observable, retry, Subscription, timer } from 'rxjs';
import { RequestTimeline, RequestTracker } from '../../21-rxjs-flattening/_shared/request-tracker';

interface Strategy {
  title: string;
  code: string;
  /** How many times the pretend server fails before it answers. */
  failures: number;
  build: (request$: Observable<string>) => Observable<string>;
}

/** The same flaky request, retried in different ways. Every attempt is drawn as a bar. */
@Component({
  imports: [RequestTimeline],
  selector: 'app-retry-demo',
  styleUrl: './retry-demo.scss',
  templateUrl: './retry-demo.html',
})
export default class RetryDemo {
  protected readonly tracker = new RequestTracker();
  protected readonly active = signal<number | null>(null);
  protected readonly outcome = signal<string | null>(null);
  private subscription?: Subscription;

  protected readonly strategies: Strategy[] = [
    {
      title: 'No retry, the server fails once',
      code: 'getUser()',
      failures: 1,
      build: (request$) => request$,
    },
    {
      title: 'retry(2), the server fails twice',
      code: 'getUser().pipe(retry(2))',
      failures: 2,
      build: (request$) => request$.pipe(retry(2)),
    },
    {
      title: 'retry(2), the server is down',
      code: 'getUser().pipe(retry(2))',
      failures: 99,
      build: (request$) => request$.pipe(retry(2)),
    },
    {
      title: 'Wait 500 ms between tries',
      code: 'getUser().pipe(retry({ count: 3, delay: 500 }))',
      failures: 2,
      build: (request$) => request$.pipe(retry({ count: 3, delay: 500 })),
    },
    {
      title: 'Wait longer each time (backoff)',
      code: 'getUser().pipe(retry({ count: 3, delay: (error, n) => timer(n * 300) }))',
      failures: 3,
      build: (request$) => request$.pipe(retry({ count: 3, delay: (_, n) => timer(n * 300) })),
    },
  ];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  protected run(index: number): void {
    this.subscription?.unsubscribe();
    this.tracker.reset();
    this.active.set(index);
    this.outcome.set(null);
    const strategy = this.strategies[index];

    // A FLAKY SERVER: fails the first N times, then answers. defer: a fresh try on each subscribe
    let attempt = 0;
    const request$ = defer(() => {
      attempt++;
      const fails = attempt <= strategy.failures;
      return this.tracker.request(`try ${attempt}`, 150, 'Naruto', fails ? 'HTTP 503' : undefined);
    });

    this.subscription = strategy.build(request$).subscribe({
      next: (user) => this.outcome.set(`✓ got "${user}" after ${attempt} tries`),
      error: (error: Error) => this.outcome.set(`✗ ${error.message} after ${attempt} tries`),
    });
  }
}
