import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import {
  EMPTY,
  from,
  fromEvent,
  interval,
  Observable,
  of,
  Subscription,
  throwError,
  timer,
} from 'rxjs';
import { EventLog, EventRecorder } from '../_shared/event-log';

interface Creation {
  code: string;
  create: () => Observable<unknown>;
  /** Never completes on its own: needs the Stop button. */
  endless?: boolean;
}

/** A pretend API call: a Promise that resolves after 400 ms. */
function fetchUserName(): Promise<string> {
  return new Promise((resolve) => setTimeout(() => resolve('Naruto'), 400));
}

/** One button per creation function. Each run is subscribed with the same logging observer. */
@Component({
  imports: [EventLog],
  selector: 'app-creation-functions-demo',
  styleUrl: './creation-functions-demo.scss',
  templateUrl: './creation-functions-demo.html',
})
export default class CreationFunctionsDemo {
  private readonly target = viewChild.required<ElementRef<HTMLButtonElement>>('target');

  protected readonly recorder = new EventRecorder();
  protected readonly current = signal<Creation | null>(null);
  protected readonly running = signal(false);
  private subscription?: Subscription;

  protected readonly creations: Creation[] = [
    { code: 'of(1, 2, 3)', create: () => of(1, 2, 3) },
    { code: 'of([1, 2, 3])', create: () => of([1, 2, 3]) },
    { code: 'from([1, 2, 3])', create: () => from([1, 2, 3]) },
    { code: 'from(fetchUserName())', create: () => from(fetchUserName()) },
    { code: 'interval(500)', create: () => interval(500), endless: true },
    { code: 'timer(1000)', create: () => timer(1000) },
    { code: 'timer(1000, 500)', create: () => timer(1000, 500), endless: true },
    {
      code: "fromEvent(button, 'click')",
      create: () => fromEvent(this.target().nativeElement, 'click'),
      endless: true,
    },
    {
      code: "throwError(() => new Error('Not found'))",
      create: () => throwError(() => new Error('Not found')),
    },
    { code: 'EMPTY', create: () => EMPTY },
  ];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  // RUN ONE: stop the previous run, then subscribe to the new one
  protected run(creation: Creation): void {
    this.subscription?.unsubscribe();
    this.recorder.reset();
    this.current.set(creation);
    this.running.set(true);

    const observer = this.recorder.observer<unknown>();
    this.subscription = creation.create().subscribe({
      // A click event is too big to print: show its type instead
      next: (value) =>
        value instanceof Event
          ? this.recorder.add('next', `next(${value.type} event)`)
          : observer.next(value),
      error: (error) => {
        observer.error(error);
        this.running.set(false);
      },
      complete: () => {
        observer.complete();
        this.running.set(false);
      },
    });
  }

  protected stop(): void {
    this.subscription?.unsubscribe();
    this.recorder.note('unsubscribe()');
    this.running.set(false);
  }
}
