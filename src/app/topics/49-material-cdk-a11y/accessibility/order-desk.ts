import { A11yModule, FocusMonitor, FocusOrigin, LiveAnnouncer } from '@angular/cdk/a11y';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

/** Two "Place order" controls (a div and a real button), a screen reader message and a focus trap. */
@Component({
  selector: 'app-order-desk',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [A11yModule],
  template: `
    <div class="pair">
      <div class="side">
        <p class="line muted">A div with a click handler:</p>
        <!-- The wrong way, on purpose. Our lint rules reject it, so they are switched off here -->
        <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
        <div class="fake-button" data-testid="div-order" (click)="order('the div')">
          Place order
        </div>
      </div>
      <div class="side">
        <p class="line muted">A real button:</p>
        <button type="button" #real data-testid="button-order" (click)="order('the button')">
          Place order
        </button>
        <p class="line muted" data-testid="origin">Focused by: {{ origin() }}</p>
      </div>
    </div>

    <p class="line" data-testid="log">Last order: {{ last() }}</p>

    <button type="button" (click)="confirming.set(true)">Confirm the order…</button>
    @if (confirming()) {
      <div
        class="confirm"
        role="group"
        aria-label="Confirm the order"
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="true"
        (keydown.escape)="confirming.set(false)"
      >
        <p class="line">Send Naruto's order to the kitchen?</p>
        <button type="button" (click)="confirm()">Yes, send it</button>
        <button type="button" (click)="confirming.set(false)">Not yet</button>
      </div>
    }
  `,
  styles: `
    .pair {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
      gap: var(--space-3);
    }

    .fake-button {
      display: inline-flex;
      padding: var(--space-2) var(--space-4);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--raised);
      cursor: pointer;
      font-size: var(--fs-sm);
      font-weight: 500;
    }

    .confirm {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      margin-top: var(--space-2);
      padding: var(--space-3);
      border: 2px solid var(--focus);
      border-radius: var(--radius-sm);
    }
  `,
})
export class OrderDesk {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly real = viewChild.required<ElementRef<HTMLButtonElement>>('real');

  readonly last = signal('none yet');
  readonly origin = signal<FocusOrigin | 'not focused'>('not focused');
  readonly confirming = signal(false);

  constructor() {
    // FocusMonitor tells how the button got focus: keyboard, mouse, touch or program
    const monitor = inject(FocusMonitor);
    afterNextRender(() => {
      monitor.monitor(this.real()).subscribe((origin) => this.origin.set(origin ?? 'not focused'));
    });
    inject(DestroyRef).onDestroy(() => monitor.stopMonitoring(this.real()));
  }

  protected order(from: string): void {
    this.last.set(`placed with ${from}`);
    // Screen readers read this out; sighted users see the line above
    void this.announcer.announce(`Order placed with ${from}`);
  }

  protected confirm(): void {
    this.confirming.set(false);
    this.last.set('sent to the kitchen');
    void this.announcer.announce('Order sent to the kitchen', 'assertive');
  }
}
