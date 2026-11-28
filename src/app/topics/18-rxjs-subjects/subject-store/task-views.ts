import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TaskStoreRx, TaskStoreSignal } from './task-store';

const STYLES = `
  .count { margin: 0 0 var(--space-2); color: var(--text-muted); font-size: var(--fs-sm); }
  .tasks { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }
  label { display: flex; align-items: center; gap: var(--space-2); color: var(--text); }
  .done { color: var(--text-faint); text-decoration: line-through; }
`;

// READS THE RXJS STORE: the async pipe subscribes and unsubscribes
@Component({
  imports: [AsyncPipe],
  selector: 'app-rx-task-view',
  template: `
    @let tasks = store.tasks$ | async;
    <p class="count">
      <strong class="remaining">{{ store.remaining$ | async }}</strong> left,
      <strong class="shown">{{ tasks?.length }}</strong> on screen
    </p>
    <ul class="tasks">
      @for (task of tasks; track task.id) {
        <li>
          <label [class.done]="task.done">
            <input type="checkbox" [checked]="task.done" (change)="store.toggle(task.id)" />
            {{ task.title }}
          </label>
        </li>
      }
    </ul>
  `,
  styles: STYLES,
})
export class RxTaskView {
  protected readonly store = inject(TaskStoreRx);
}

// READS THE SIGNAL STORE: just call the signals
@Component({
  selector: 'app-signal-task-view',
  template: `
    <p class="count">
      <strong class="remaining">{{ store.remaining() }}</strong> left,
      <strong class="shown">{{ store.tasks().length }}</strong> on screen
    </p>
    <ul class="tasks">
      @for (task of store.tasks(); track task.id) {
        <li>
          <label [class.done]="task.done">
            <input type="checkbox" [checked]="task.done" (change)="store.toggle(task.id)" />
            {{ task.title }}
          </label>
        </li>
      }
    </ul>
  `,
  styles: STYLES,
})
export class SignalTaskView {
  protected readonly store = inject(TaskStoreSignal);
}
