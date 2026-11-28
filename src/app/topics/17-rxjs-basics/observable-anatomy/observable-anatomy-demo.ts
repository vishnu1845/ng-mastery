import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { EventLog, EventRecorder } from '../_shared/event-log';
import { orderStatus$ } from './order-status';

/** Create the Observable, subscribe, and watch the producer, the observer and the teardown. */
@Component({
  imports: [EventLog],
  selector: 'app-observable-anatomy-demo',
  styleUrl: './observable-anatomy-demo.scss',
  templateUrl: './observable-anatomy-demo.html',
})
export default class ObservableAnatomyDemo {
  protected readonly recorder = new EventRecorder();
  protected readonly fails = signal(false);
  protected readonly created = signal(false);
  protected readonly active = signal(false);

  private order$?: Observable<string>;
  private subscription?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  // CREATE: builds the Observable. Nothing runs yet
  protected create(): void {
    this.subscription?.unsubscribe();
    this.recorder.reset();
    this.order$ = orderStatus$(this.fails(), (text) => this.recorder.note(text));
    this.recorder.note('order$ created');
    this.created.set(true);
    this.active.set(false);
  }

  // SUBSCRIBE: the producer runs now
  protected subscribe(): void {
    if (!this.order$) return;
    this.recorder.reset();
    this.active.set(true);
    const observer = this.recorder.observer<string>();

    this.recorder.note('before subscribe()');
    this.subscription = this.order$.subscribe({
      next: observer.next,
      error: (error) => {
        observer.error(error);
        this.active.set(false);
      },
      complete: () => {
        observer.complete();
        this.active.set(false);
      },
    });
    this.recorder.note('after subscribe()');
  }

  // UNSUBSCRIBE: stops it early, the teardown runs
  protected unsubscribe(): void {
    this.recorder.note('unsubscribe()');
    this.subscription?.unsubscribe();
    this.active.set(false);
  }

  // The Observable is built with the setting, so build it again
  protected toggleFails(): void {
    this.fails.update((fails) => !fails);
    this.create();
  }
}
