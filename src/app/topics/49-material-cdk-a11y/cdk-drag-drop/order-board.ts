import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

type Column = 'queued' | 'cooking' | 'served';

interface Lane {
  id: Column;
  title: string;
  next?: Column;
}

/** A kitchen board: drag orders between columns, or use the keyboard button on each card. */
@Component({
  selector: 'app-order-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkDrag, CdkDropList, CdkDropListGroup],
  template: `
    <div class="board" cdkDropListGroup>
      @for (lane of lanes; track lane.id) {
        <section class="lane" [attr.aria-labelledby]="'lane-' + lane.id">
          <h4 [id]="'lane-' + lane.id">{{ lane.title }}</h4>
          <ul
            cdkDropList
            [id]="lane.id"
            [cdkDropListData]="orders[lane.id]"
            [cdkDropListEnterPredicate]="allowed"
            (cdkDropListDropped)="drop($event)"
            [attr.data-testid]="lane.id"
          >
            @for (order of orders[lane.id]; track order) {
              <li class="order" cdkDrag [cdkDragData]="order">
                <span>{{ order }}</span>
                @if (lane.next; as next) {
                  <!-- Drag and drop has no keyboard support: this button is the keyboard way -->
                  <button
                    type="button"
                    class="move"
                    [attr.aria-label]="'Move ' + order + ' to ' + next"
                    (click)="move(order, lane.id, next)"
                  >
                    →
                  </button>
                }
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <p class="line muted" data-testid="last" aria-live="polite">Last move: {{ last() }}</p>
  `,
  styles: `
    .board {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
      gap: var(--space-2);
    }

    .lane {
      padding: var(--space-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);

      h4 {
        margin: 0 0 var(--space-2);
        font-size: var(--fs-sm);
      }
    }

    ul {
      display: grid;
      gap: var(--space-1);
      min-height: 3rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .order {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-1);
      padding: var(--space-1) var(--space-2);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--raised);
      cursor: grab;
      font-size: var(--fs-sm);
    }

    .move {
      min-height: 0;
      padding: 0 var(--space-2);
    }

    // The copy that follows the pointer, and the gap left behind
    .cdk-drag-preview {
      box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
    }

    .cdk-drag-animating,
    .cdk-drop-list-dragging .order:not(.cdk-drag-placeholder) {
      transition: transform 200ms ease;
    }
  `,
})
export class OrderBoard {
  protected readonly lanes: Lane[] = [
    { id: 'queued', title: 'Queued', next: 'cooking' },
    { id: 'cooking', title: 'Cooking', next: 'served' },
    { id: 'served', title: 'Served' },
  ];

  /** Plain arrays: moveItemInArray and transferArrayItem change them in place. */
  readonly orders: Record<Column, string[]> = {
    queued: ['Miso (Naruto)', 'Shoyu (Sakura)', 'Tonkotsu (Goku)'],
    cooking: ['Shio (Kakashi)'],
    served: [],
  };

  readonly last = signal('none yet');

  /** Nothing jumps from Queued straight to Served. */
  protected readonly allowed = (drag: CdkDrag<string>, drop: CdkDropList<string[]>) =>
    !(drop.id === 'served' && this.orders.queued.includes(drag.data));

  protected drop(event: CdkDragDrop<string[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }
    this.last.set(
      `${event.item.data} to ${event.container.id}, position ${event.currentIndex + 1}`,
    );
  }

  protected move(order: string, from: Column, to: Column): void {
    transferArrayItem(this.orders[from], this.orders[to], this.orders[from].indexOf(order), 0);
    this.last.set(`${order} to ${to}, position 1`);
  }
}
