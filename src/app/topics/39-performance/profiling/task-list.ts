import { ChangeDetectorRef, Component, computed, inject, input } from '@angular/core';
import { busyWait, makeTasks, Task } from '../_shared/work';

/** A slow "score" for a task: pretend it is a heavy calculation that takes `costMs`. */
function scoreOf(task: Task, costMs: number): number {
  busyWait(costMs);
  return (task.id * 37) % 100;
}

// SLOW: a method call in the template runs every time this component is checked
@Component({
  selector: 'app-task-list',
  template: `
    <ul class="log">
      @for (task of tasks; track task.id) {
        <li>{{ task.title }} · {{ task.owner }} · score {{ score(task) }}</li>
      }
    </ul>
  `,
})
export class TaskList {
  private readonly cdr = inject(ChangeDetectorRef);
  readonly costMs = input(1);
  protected readonly tasks = makeTasks(20);
  /** How many times score() ran. A plain field: never shown through a binding. */
  calls = 0;

  protected score(task: Task): number {
    this.calls++;
    return scoreOf(task, this.costMs());
  }

  /** Something in the list changed (a click, new data): check it in the next pass. */
  markForCheck(): void {
    this.cdr.markForCheck();
  }
}

// FIXED: computed() scores each task once, then every check reads the cached array
@Component({
  selector: 'app-task-list-fixed',
  template: `
    <ul class="log">
      @for (row of rows(); track row.id) {
        <li>{{ row.title }} · {{ row.owner }} · score {{ row.score }}</li>
      }
    </ul>
  `,
})
export class TaskListFixed {
  private readonly cdr = inject(ChangeDetectorRef);
  readonly costMs = input(1);
  calls = 0;
  protected readonly rows = computed(() =>
    makeTasks(20).map((task) => {
      this.calls++;
      return { ...task, score: scoreOf(task, this.costMs()) };
    }),
  );

  markForCheck(): void {
    this.cdr.markForCheck();
  }
}
