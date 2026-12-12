import { Component, DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { interval, tap } from 'rxjs';

// THE WATCHER: every widget reports "I am still doing work" with its id
let nextId = 1;
/** When each widget last did work (its timer, subscription or listener ran). */
const lastSeen = new Map<number, number>();

function seen(id: number): void {
  lastSeen.set(id, performance.now());
}

/** How many widgets did work since `time`. */
export function workingSince(time: number): number {
  return [...lastSeen.values()].filter((seenAt) => seenAt >= time).length;
}
/** Undo functions for what the leaky widgets left behind, so this demo can clean up after itself. */
const leftovers: (() => void)[] = [];

export function cleanUpLeaks(): void {
  leftovers.splice(0).forEach((undo) => undo());
}

/** A root service that keeps callbacks: a classic place for a leak. */
@Injectable({ providedIn: 'root' })
export class PriceAlerts {
  readonly listeners: (() => void)[] = [];

  notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}

// LEAKY: each one starts something and never stops it
@Component({ selector: 'app-leaky-subscription', template: 'live prices' })
export class LeakySubscription {
  private readonly id = nextId++;
  constructor() {
    const subscription = interval(50).subscribe(() => seen(this.id));
    leftovers.push(() => subscription.unsubscribe());
  }
}

@Component({ selector: 'app-leaky-timer', template: 'clock' })
export class LeakyTimer {
  private readonly id = nextId++;
  constructor() {
    const timer = setInterval(() => seen(this.id), 50);
    leftovers.push(() => clearInterval(timer));
  }
}

@Component({ selector: 'app-leaky-listener', template: 'layout' })
export class LeakyListener {
  private readonly id = nextId++;
  constructor() {
    const onResize = () => seen(this.id);
    window.addEventListener('resize', onResize);
    leftovers.push(() => window.removeEventListener('resize', onResize));
  }
}

@Component({ selector: 'app-leaky-alert', template: 'alerts' })
export class LeakyAlert {
  private readonly id = nextId++;
  constructor() {
    const alerts = inject(PriceAlerts);
    const listener = () => seen(this.id);
    alerts.listeners.push(listener);
    leftovers.push(() => alerts.listeners.splice(alerts.listeners.indexOf(listener), 1));
  }
}

// FIXED: the same work, stopped when the component is destroyed
@Component({ selector: 'app-fixed-subscription', template: 'live prices' })
export class FixedSubscription {
  private readonly id = nextId++;
  constructor() {
    interval(50)
      .pipe(takeUntilDestroyed())
      .subscribe(() => seen(this.id));
  }
}

@Component({ selector: 'app-signal-subscription', template: 'live prices: {{ price() }}' })
export class SignalSubscription {
  private readonly id = nextId++;
  /** toSignal() unsubscribes by itself when the component is destroyed. */
  protected readonly price = toSignal(interval(50).pipe(tap(() => seen(this.id))));
}

@Component({ selector: 'app-fixed-timer', template: 'clock' })
export class FixedTimer {
  private readonly id = nextId++;
  constructor() {
    const timer = setInterval(() => seen(this.id), 50);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}

@Component({
  selector: 'app-fixed-listener',
  template: 'layout',
  // Angular adds the listener and removes it with the component
  host: { '(window:resize)': 'onResize()' },
})
export class FixedListener {
  private readonly id = nextId++;
  protected onResize(): void {
    seen(this.id);
  }
}

@Component({ selector: 'app-fixed-alert', template: 'alerts' })
export class FixedAlert {
  private readonly id = nextId++;
  constructor() {
    const alerts = inject(PriceAlerts);
    const listener = () => seen(this.id);
    alerts.listeners.push(listener);
    inject(DestroyRef).onDestroy(() =>
      alerts.listeners.splice(alerts.listeners.indexOf(listener), 1),
    );
  }
}
