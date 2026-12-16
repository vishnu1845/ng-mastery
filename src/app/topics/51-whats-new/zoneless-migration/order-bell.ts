import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
} from '@angular/core';

/** How long the "kitchen" takes before it rings: a timer, like code written for Zone.js. */
const KITCHEN_MS = 10;

/**
 * Zone.js-era code and its two zoneless fixes. A timer changes the order count:
 * with Zone.js the timer itself started change detection, without it nothing does.
 */
@Component({
  selector: 'app-order-bell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="screen">
      Plain field:
      <strong data-testid="plain">{{ plain }}</strong>
      · signal:
      <strong data-testid="signal">{{ count() }}</strong>
    </p>
    <div class="buttons">
      <button type="button" (click)="plainLater()">Old code: field in a timer</button>
      <button type="button" (click)="signalLater()">Fix 1: signal in a timer</button>
      <button type="button" (click)="markLater()">Fix 2: field + markForCheck()</button>
    </div>
  `,
  styles: `
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }
  `,
})
export class OrderBell {
  private readonly cdr = inject(ChangeDetectorRef);

  /** A plain field, the way components were written for Zone.js. */
  plain = 0;
  /** The same count as a signal. */
  readonly count = signal(0);

  /** Old code: nothing tells Angular, so a zoneless app never re-renders for it. */
  plainLater(): void {
    setTimeout(() => this.plain++, KITCHEN_MS);
  }

  /** Fix 1: setting a signal that the template reads schedules a render. */
  signalLater(): void {
    setTimeout(() => this.count.update((n) => n + 1), KITCHEN_MS);
  }

  /** Fix 2: keep the field, and mark the view for check after changing it. */
  markLater(): void {
    setTimeout(() => {
      this.plain++;
      this.cdr.markForCheck();
    }, KITCHEN_MS);
  }
}
