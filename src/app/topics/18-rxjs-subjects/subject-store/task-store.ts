import { computed, Injectable, signal } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

interface TaskState {
  tasks: Task[];
}

function startTasks(): Task[] {
  return [
    { id: 1, title: 'Write the notes', done: true },
    { id: 2, title: 'Build the demo', done: false },
    { id: 3, title: 'Run the tests', done: false },
  ];
}

// THE RXJS STORE: a private BehaviorSubject, public read-only streams
@Injectable()
export class TaskStoreRx {
  private readonly state = new BehaviorSubject<TaskState>({ tasks: startTasks() });
  private nextId = 4;

  // SELECTORS: components subscribe to these (async pipe)
  readonly tasks$ = this.state.pipe(
    map((state) => state.tasks),
    distinctUntilChanged(), // only emit when the array is a new one
  );
  readonly remaining$ = this.tasks$.pipe(map((tasks) => tasks.filter((t) => !t.done).length));

  // ACTIONS: always a new state object, never a changed one
  add(title: string): void {
    const state = this.state.value;
    this.state.next({ ...state, tasks: [...state.tasks, this.task(title)] });
  }

  toggle(id: number): void {
    const state = this.state.value;
    const tasks = state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    this.state.next({ ...state, tasks });
  }

  // ❌ THE BUG: changes the current array, then sends the same reference again
  addByMutating(title: string): void {
    this.state.value.tasks.push(this.task(title));
    this.state.next(this.state.value);
  }

  /** DEMO ONLY: how many tasks the store really holds right now. */
  count(): number {
    return this.state.value.tasks.length;
  }

  private task(title: string): Task {
    return { id: this.nextId++, title, done: false };
  }
}

// THE SAME STORE WITH A SIGNAL
@Injectable()
export class TaskStoreSignal {
  private readonly state = signal<TaskState>({ tasks: startTasks() });
  private nextId = 4;

  readonly tasks = computed(() => this.state().tasks);
  readonly remaining = computed(() => this.tasks().filter((t) => !t.done).length);

  add(title: string): void {
    this.state.update((state) => ({ ...state, tasks: [...state.tasks, this.task(title)] }));
  }

  toggle(id: number): void {
    this.state.update((state) => ({
      ...state,
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  }

  // ❌ THE SAME BUG: a signal skips a value that is the same object (Object.is)
  addByMutating(title: string): void {
    this.state().tasks.push(this.task(title));
    this.state.set(this.state());
  }

  count(): number {
    return this.state().tasks.length;
  }

  private task(title: string): Task {
    return { id: this.nextId++, title, done: false };
  }
}
