import { Component, DestroyRef, inject, signal } from '@angular/core';
import { exhaustMap, Observable, OperatorFunction, Subscription, switchMap, timer } from 'rxjs';
import { RequestTimeline, RequestTracker } from '../../21-rxjs-flattening/_shared/request-tracker';

type Speed = 'fast' | 'slow';
type Flatten = 'switchMap' | 'exhaustMap';

const ANSWER_MS: Record<Speed, number> = { fast: 300, slow: 1500 };
/** Each run polls for this long, then stops (just before the 5th tick). */
const RUN_MS = 3900;

/** Poll a status endpoint every second, against a fast or a slow server. */
@Component({
  imports: [RequestTimeline],
  selector: 'app-polling-demo',
  styleUrl: './polling-demo.scss',
  templateUrl: './polling-demo.html',
})
export default class PollingDemo {
  protected readonly tracker = new RequestTracker();
  protected readonly speed = signal<Speed>('fast');
  protected readonly flatten = signal<Flatten>('switchMap');
  protected readonly polling = signal(false);
  protected readonly status = signal<string | null>(null);
  private subscription?: Subscription;
  private stopTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected start(): void {
    this.stop();
    this.tracker.reset();
    this.status.set(null);
    this.polling.set(true);
    const ms = ANSWER_MS[this.speed()];
    let call = 0;
    const getStatus = (): Observable<string> => {
      call++;
      return this.tracker.request(`GET /status #${call}`, ms, `online (#${call})`);
    };
    const flatten: (project: () => Observable<string>) => OperatorFunction<number, string> =
      this.flatten() === 'switchMap' ? (p) => switchMap(p) : (p) => exhaustMap(p);

    // POLLING: tick at once, then every 1000 ms, and fetch on each tick
    this.subscription = timer(0, 1000)
      .pipe(flatten(getStatus))
      .subscribe((status) => this.status.set(status));

    this.stopTimer = setTimeout(() => this.stop(), RUN_MS);
  }

  protected stop(): void {
    clearTimeout(this.stopTimer);
    this.subscription?.unsubscribe();
    this.polling.set(false);
  }
}
