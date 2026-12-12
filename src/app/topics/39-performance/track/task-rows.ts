import { Component, input, OnChanges, OnDestroy, signal } from '@angular/core';
import { makeTasks, Task } from '../_shared/work';

/** What the rows did: created, destroyed, or given a different task. Reset before each test. */
export const rowStats = { created: 0, destroyed: 0, updated: 0 };

export function resetRowStats(): void {
  rowStats.created = rowStats.destroyed = rowStats.updated = 0;
}

/** One row: a real component, so creating it costs what a real row costs. */
@Component({
  selector: 'app-task-row',
  template: `<span class="mono">#{{ task().id }}</span> {{ task().title }} · {{ task().owner }}`,
})
export class TaskRow implements OnChanges, OnDestroy {
  readonly task = input.required<Task>();

  constructor() {
    rowStats.created++;
  }

  ngOnChanges(): void {
    rowStats.updated++;
  }

  ngOnDestroy(): void {
    rowStats.destroyed++;
  }
}

export type TrackMode = 'id' | 'identity' | 'index';

// THE SAME LIST three times: only the track expression differs
@Component({
  selector: 'app-task-table',
  imports: [TaskRow],
  template: `
    @switch (mode()) {
      @case ('id') {
        @for (task of tasks(); track task.id) {
          <app-task-row [task]="task" />
        }
      }
      @case ('identity') {
        @for (task of tasks(); track task) {
          <app-task-row [task]="task" />
        }
      }
      @case ('index') {
        @for (task of tasks(); track $index) {
          <app-task-row [task]="task" />
        }
      }
    }
  `,
  styles: `
    :host {
      display: grid;
    }
  `,
})
export class TaskTable {
  readonly mode = input<TrackMode>('id');
  readonly tasks = signal<Task[]>(makeTasks(1000));

  /** The same 1,000 tasks again, as new objects: what every HTTP refetch gives you. */
  refetch(): void {
    this.tasks.set(makeTasks(this.tasks().length));
  }

  /** The next page of 50, added at the end. */
  loadMore(): void {
    this.tasks.update((tasks) => [...tasks, ...makeTasks(50, tasks.length + 1)]);
  }

  /** The first task is done: remove it. */
  removeFirst(): void {
    this.tasks.update((tasks) => tasks.slice(1));
  }
}
