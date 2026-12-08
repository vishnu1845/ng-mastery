import { Component, DestroyRef, inject, signal } from '@angular/core';
import { delay, finalize, map, Observable, of, Subscription, timer } from 'rxjs';
import { EventLog, EventRecorder } from '../../17-rxjs-basics/_shared/event-log';

type Ending = 'succeeds' | 'fails' | 'cancel';

/** A pretend request: 600 ms, then a profile, or an HTTP 500. */
function loadProfile(fails: boolean): Observable<string> {
  return fails
    ? timer(600).pipe(
        map(() => {
          throw new Error('HTTP 500');
        }),
      )
    : of('Naruto').pipe(delay(600));
}

/** The same request three ways, and a loading flag turned off in two different places. */
@Component({
  imports: [EventLog],
  selector: 'app-finalize-demo',
  styleUrl: './finalize-demo.scss',
  templateUrl: './finalize-demo.html',
})
export default class FinalizeDemo {
  protected readonly recorder = new EventRecorder();
  protected readonly loadingFinalize = signal(false);
  protected readonly loadingInNext = signal(false);
  protected readonly running = signal(false);
  private subscriptions: Subscription[] = [];
  private cancelTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected load(ending: Ending): void {
    this.stop();
    this.recorder.reset();
    this.running.set(true);
    const fails = ending === 'fails';

    // ✅ FINALIZE: runs however it ends
    this.loadingFinalize.set(true);
    const withFinalize = loadProfile(fails)
      .pipe(
        finalize(() => {
          this.loadingFinalize.set(false);
          this.recorder.note('finalize: loading = false');
          this.running.set(false);
        }),
      )
      .subscribe({
        next: (name) => this.recorder.add('next', `next("${name}")`),
        error: (error: Error) => this.recorder.add('error', `error: ${error.message}`),
        complete: () => this.recorder.add('complete', 'complete'),
      });

    // ❌ ONLY IN NEXT: an error or a cancel leaves the spinner on
    this.loadingInNext.set(true);
    const inNext = loadProfile(fails).subscribe({
      next: () => this.loadingInNext.set(false),
      error: () => undefined,
    });

    this.subscriptions = [withFinalize, inNext];
    if (ending === 'cancel') {
      this.cancelTimer = setTimeout(() => {
        this.recorder.note('unsubscribe() at 200 ms');
        this.stop();
      }, 200);
    }
  }

  private stop(): void {
    clearTimeout(this.cancelTimer);
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions = [];
  }
}
