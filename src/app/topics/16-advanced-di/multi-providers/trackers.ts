import { Component, inject, InjectionToken, Service, signal } from '@angular/core';

// THE LOG: every tracker writes here, so the demo can show who received an event
@Service({ autoProvided: false })
export class TrackLog {
  readonly lines = signal<string[]>([]);
  add(line: string): void {
    this.lines.update((lines) => [line, ...lines].slice(0, 6));
  }
}

// ONE TOKEN, MANY VALUES
export interface Tracker {
  readonly name: string;
  track(event: string): void;
}
export const TRACKERS = new InjectionToken<Tracker[]>('TRACKERS');

@Service({ autoProvided: false })
export class ConsoleTracker implements Tracker {
  readonly name = 'ConsoleTracker';
  private readonly log = inject(TrackLog);
  track(event: string): void {
    this.log.add(`${this.name} got "${event}"`);
  }
}

@Service({ autoProvided: false })
export class CounterTracker implements Tracker {
  readonly name = 'CounterTracker';
  private readonly log = inject(TrackLog);
  private count = 0;
  track(event: string): void {
    this.log.add(`${this.name} got "${event}" (#${++this.count})`);
  }
}

@Service({ autoProvided: false })
export class CheckoutTracker implements Tracker {
  readonly name = 'CheckoutTracker';
  private readonly log = inject(TrackLog);
  track(event: string): void {
    this.log.add(`${this.name} got "${event}"`);
  }
}

// A BUTTON THAT SENDS TO EVERY TRACKER IT CAN SEE
@Component({
  selector: 'app-track-button',
  template: `
    <button type="button" (click)="send()">Track "{{ event() }}"</button>
    <span class="muted mono">sees {{ names }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-3);
      align-items: center;
      font-size: var(--fs-sm);
    }
  `,
})
export class TrackButton {
  private readonly trackers = inject(TRACKERS);
  protected readonly names = this.trackers.map((tracker) => tracker.name).join(', ');
  readonly event = signal('click');

  protected send(): void {
    this.trackers.forEach((tracker) => tracker.track(this.event()));
  }
}

// A CHECKOUT AREA THAT REGISTERS ITS OWN TRACKER
@Component({
  selector: 'app-checkout-area',
  imports: [TrackButton],
  providers: [{ provide: TRACKERS, useClass: CheckoutTracker, multi: true }],
  template: `
    <p class="label mono">&lt;app-checkout-area&gt; adds CheckoutTracker (multi: true)</p>
    <app-track-button />
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-3);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-md);
    }
    .label {
      margin: 0;
      color: var(--text-faint);
      font-size: var(--fs-xs);
    }
  `,
})
export class CheckoutArea {}
