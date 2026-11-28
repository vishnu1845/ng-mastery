import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Broadcast, counter$, fakeGet$ } from './streams';

type Kind = 'cold' | 'hot';
type Who = 'A' | 'B';

/** Subscribe A, wait, subscribe B: does B start from the beginning, or join in the middle? */
@Component({
  selector: 'app-cold-vs-hot-demo',
  styleUrl: './cold-vs-hot-demo.scss',
  templateUrl: './cold-vs-hot-demo.html',
})
export default class ColdVsHotDemo {
  protected readonly subscribers: Who[] = ['A', 'B'];
  protected readonly kind = signal<Kind>('cold');
  protected readonly values = signal<Record<Who, number[] | null>>({ A: null, B: null });
  protected readonly producerStarts = signal(0);
  protected readonly onAir = signal<number | null>(null);
  protected readonly requests = signal<string[]>([]);
  protected readonly responses = signal(0);

  private subscriptions = new Subscription();
  private broadcast?: Broadcast;
  private source$!: Observable<number>;

  constructor() {
    this.reset();
    inject(DestroyRef).onDestroy(() => this.stopAll());
  }

  protected pick(kind: Kind): void {
    this.kind.set(kind);
    this.reset();
  }

  // RESET: stop everything, then build a fresh source of the chosen kind
  protected reset(): void {
    this.stopAll();
    this.values.set({ A: null, B: null });
    this.producerStarts.set(0);
    this.onAir.set(null);

    if (this.kind() === 'cold') {
      this.source$ = counter$(() => this.producerStarts.update((count) => count + 1));
    } else {
      this.broadcast = new Broadcast();
      this.broadcast.start((value) => this.onAir.set(value));
      this.producerStarts.set(1);
      this.source$ = this.broadcast.live$;
    }
  }

  protected subscribe(who: Who): void {
    this.values.update((values) => ({ ...values, [who]: [] }));
    this.subscriptions.add(
      this.source$.subscribe((value) =>
        this.values.update((values) => ({ ...values, [who]: [...(values[who] ?? []), value] })),
      ),
    );
  }

  // HTTP IS COLD: two subscribers, two requests
  protected subscribeTwice(): void {
    this.requests.set([]);
    this.responses.set(0);
    const users$ = fakeGet$('/api/users', (url) =>
      this.requests.update((requests) => [...requests, `GET ${url}`]),
    );
    const done = () => this.responses.update((count) => count + 1);
    this.subscriptions.add(users$.subscribe(done));
    this.subscriptions.add(users$.subscribe(done));
  }

  private stopAll(): void {
    this.subscriptions.unsubscribe();
    // A closed Subscription can't hold new ones, so start a fresh one
    this.subscriptions = new Subscription();
    this.broadcast?.stop();
  }
}
