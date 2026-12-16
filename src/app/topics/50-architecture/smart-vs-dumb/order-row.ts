import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RenderCount } from '../../36-change-detection/_shared/render-count';

export interface Order {
  id: number;
  guest: string;
  dish: string;
  status: 'cooking' | 'served';
}

/**
 * A dumb (presentational) component: data in through inputs, events out through outputs.
 * No services, no state of its own, so it works anywhere and is easy to test.
 */
@Component({
  selector: 'app-order-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="who">{{ order().guest }}: {{ order().dish }}</span>
    <span class="status" [class.done]="order().status === 'served'">{{ order().status }}</span>
    <button
      type="button"
      [disabled]="order().status === 'served'"
      (click)="served.emit(order().id)"
    >
      Serve
    </button>
    <span class="muted renders" aria-hidden="true">renders {{ renders.hit() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      padding: var(--space-1) 0;
    }

    .who {
      flex: 1 1 10rem;
    }

    .status.done {
      color: var(--success);
    }

    .renders {
      font-size: var(--fs-xs);
    }
  `,
})
export class OrderRow {
  readonly order = input.required<Order>();
  readonly served = output<number>();
  readonly renders = new RenderCount();
}
