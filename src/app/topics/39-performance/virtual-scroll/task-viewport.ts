import { ListRange } from '@angular/cdk/collections';
import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualForOf,
  CdkVirtualScrollViewport,
} from '@angular/cdk/scrolling';
import { Component, output, viewChild } from '@angular/core';
import { makeTasks, Task } from '../_shared/work';

// VIRTUAL: only the rows in view (plus a small buffer) exist in the DOM
@Component({
  selector: 'app-task-viewport',
  imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf],
  template: `
    <cdk-virtual-scroll-viewport
      itemSize="32"
      class="viewport"
      (scrolledIndexChange)="scrolled.emit($event)"
    >
      <div *cdkVirtualFor="let task of tasks; trackBy: byId" class="item">
        <span class="mono">#{{ task.id }}</span> {{ task.title }} · {{ task.owner }}
      </div>
    </cdk-virtual-scroll-viewport>
  `,
  styles: `
    .viewport {
      height: 320px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
    }

    .item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      height: 32px; /* must match itemSize */
      padding: 0 var(--space-2);
      border-bottom: 1px solid var(--border);
      font-size: var(--fs-xs);
      white-space: nowrap;
    }
  `,
})
export class TaskViewport {
  readonly tasks = makeTasks(10_000);
  readonly viewport = viewChild.required(CdkVirtualScrollViewport);
  readonly sizing = viewChild.required(CdkFixedSizeVirtualScroll);
  readonly scrolled = output<number>();
  protected readonly byId = (_: number, task: Task) => task.id;

  /** The rows that exist right now: from the first rendered index up to (not including) the end. */
  range(): ListRange {
    return this.viewport().getRenderedRange();
  }
}

// PLAIN: every one of the 10,000 rows is created
@Component({
  selector: 'app-task-list-plain',
  template: `
    @for (task of tasks; track task.id) {
      <div class="item">#{{ task.id }} {{ task.title }} · {{ task.owner }}</div>
    }
  `,
})
export class TaskListPlain {
  readonly tasks = makeTasks(10_000);
}
