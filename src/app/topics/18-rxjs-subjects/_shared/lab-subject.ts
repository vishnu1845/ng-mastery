import { signal } from '@angular/core';
import { AsyncSubject, BehaviorSubject, ReplaySubject, Subject, Subscription } from 'rxjs';

export type SubjectKind = 'subject' | 'behavior' | 'replay' | 'async';
export type Who = 'A' | 'B' | 'C';
export const SUBSCRIBERS: Who[] = ['A', 'B', 'C'];

/** What one subscriber received: a value, the end, or a note from the demo. */
export interface Received {
  kind: 'next' | 'error' | 'complete' | 'note';
  text: string;
}

export interface ReplayOptions {
  /** How many values to keep. Infinity = all. */
  bufferSize: number;
  /** How long a value is kept, in ms. Infinity = forever. */
  windowTime: number;
}

const LABELS: Record<SubjectKind, string> = {
  subject: 'Subject',
  behavior: 'BehaviorSubject',
  replay: 'ReplaySubject',
  async: 'AsyncSubject',
};

/**
 * DEMO ONLY: one real RxJS Subject of any kind, with three subscribers A, B and C.
 * Everything a subscriber receives is kept in a signal, so the page can show it.
 */
export class LabSubject {
  readonly received = signal<Record<Who, Received[] | null>>({ A: null, B: null, C: null });
  readonly listening = signal<Record<Who, boolean>>({ A: false, B: false, C: false });
  readonly observed = signal(false);
  /** BehaviorSubject only: what `.value` returns right now. */
  readonly value = signal<string | null>(null);

  private readonly subject: Subject<number>;
  private readonly subscriptions = new Map<Who, Subscription>();

  constructor(
    readonly kind: SubjectKind,
    readonly replay: ReplayOptions = { bufferSize: 2, windowTime: Infinity },
  ) {
    this.subject = this.create();
    this.refresh();
  }

  get label(): string {
    return LABELS[this.kind];
  }

  /** The line of code that made this subject. */
  get code(): string {
    switch (this.kind) {
      case 'behavior':
        return 'new BehaviorSubject<number>(0)';
      case 'replay': {
        const { bufferSize, windowTime } = this.replay;
        const size = bufferSize === Infinity ? '' : String(bufferSize);
        const args = windowTime === Infinity ? size : `${size || 'Infinity'}, ${windowTime}`;
        return `new ReplaySubject<number>(${args})`;
      }
      default:
        return `new ${this.label}<number>()`;
    }
  }

  subscribe(who: Who): void {
    this.received.update((received) => ({ ...received, [who]: [] }));
    this.listening.update((listening) => ({ ...listening, [who]: true }));
    const subscription = this.subject.subscribe({
      next: (value) => this.add(who, { kind: 'next', text: String(value) }),
      error: (error: Error) => this.add(who, { kind: 'error', text: error.message }),
      complete: () => this.add(who, { kind: 'complete', text: 'complete' }),
    });
    this.subscriptions.set(who, subscription);
    this.refresh();
  }

  unsubscribe(who: Who): void {
    this.subscriptions.get(who)?.unsubscribe();
    this.subscriptions.delete(who);
    this.listening.update((listening) => ({ ...listening, [who]: false }));
    this.add(who, { kind: 'note', text: 'unsubscribed' });
    this.refresh();
  }

  next(value: number): void {
    this.subject.next(value);
    this.refresh();
  }

  complete(): void {
    this.subject.complete();
    this.refresh();
  }

  error(message: string): void {
    this.subject.error(new Error(message));
    this.refresh();
  }

  /** Stops every subscriber. Called when the demo resets or the page closes. */
  destroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions.clear();
  }

  private create(): Subject<number> {
    switch (this.kind) {
      case 'behavior':
        return new BehaviorSubject<number>(0);
      case 'replay':
        return new ReplaySubject<number>(this.replay.bufferSize, this.replay.windowTime);
      case 'async':
        return new AsyncSubject<number>();
      default:
        return new Subject<number>();
    }
  }

  private add(who: Who, item: Received): void {
    this.received.update((received) => ({ ...received, [who]: [...(received[who] ?? []), item] }));
    // complete and error close the subscription: the subscriber can join again
    if (item.kind === 'complete' || item.kind === 'error') {
      this.listening.update((listening) => ({ ...listening, [who]: false }));
    }
  }

  private refresh(): void {
    this.observed.set(this.subject.observed);
    if (this.subject instanceof BehaviorSubject) {
      const subject = this.subject;
      try {
        this.value.set(String(subject.value));
      } catch (error) {
        this.value.set(`throws Error: ${(error as Error).message}`);
      }
    }
  }
}
