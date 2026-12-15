import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectedOverlayPositionChange,
  ConnectedPosition,
} from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

const TOPPINGS = ['Chashu', 'Soft egg', 'Nori', 'Menma', 'Narutomaki'];

/** A dropdown panel built on the CDK overlay: below the button if it fits, above if not. */
@Component({
  selector: 'app-topping-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkConnectedOverlay, CdkOverlayOrigin],
  template: `
    <button
      type="button"
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      aria-haspopup="true"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      Toppings: {{ picked() }}
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayPositions]="positions"
      (positionChange)="placed($event)"
      (overlayOutsideClick)="open.set(false)"
      (overlayKeydown)="$event.key === 'Escape' && open.set(false)"
      (detach)="open.set(false)"
    >
      <ul class="topping-panel" role="list">
        @for (topping of toppings; track topping) {
          <li>
            <button type="button" (click)="pick(topping)">{{ topping }}</button>
          </li>
        }
      </ul>
    </ng-template>
    <p class="line muted" data-testid="side">Last opened: {{ side() }}</p>
  `,
  styles: `
    .topping-panel {
      display: grid;
      gap: 2px;
      min-width: 10rem;
      margin: 4px 0;
      padding: var(--space-1);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--raised);
      box-shadow: 0 8px 24px rgb(0 0 0 / 0.3);
      list-style: none;

      button {
        width: 100%;
        justify-content: flex-start;
        border-color: transparent;
      }
    }
  `,
})
export class ToppingPicker {
  protected readonly toppings = TOPPINGS;
  readonly open = signal(false);
  readonly picked = signal('none');
  /** Which position the overlay picked the last time it opened. */
  readonly side = signal('not yet');

  /** Tried in order: the first one that fits the screen wins. */
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
  ];

  protected placed(change: ConnectedOverlayPositionChange): void {
    this.side.set(change.connectionPair.originY === 'bottom' ? 'below the button' : 'above it');
  }

  protected pick(topping: string): void {
    this.picked.set(topping);
    this.open.set(false);
  }
}
