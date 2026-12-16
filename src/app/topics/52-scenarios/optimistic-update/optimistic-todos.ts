import { HttpClient } from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { errorText, START_ON_RENDER } from '../_shared/scenario-api';
import { Todo } from '../crud-app/todo-api';

/** Ticks and deletes show at once; the server's answer can only undo them. */
@Component({
  selector: 'app-optimistic-todos',
  template: `
    <label class="row fail">
      <input type="checkbox" [checked]="failNext()" (change)="failNext.set(!failNext())" />
      Make the next save fail
    </label>
    @if (error()) {
      <p class="text-danger error" role="alert">{{ error() }}</p>
    }
    <ul class="todos">
      @for (todo of todos(); track todo.id) {
        <li [attr.data-id]="todo.id">
          <input
            type="checkbox"
            [checked]="todo.done"
            [attr.aria-label]="'Done: ' + todo.title"
            (change)="toggle(todo)"
          />
          <span class="title" [class.done]="todo.done">{{ todo.title }}</span>
          <button type="button" class="btn-ghost" (click)="remove(todo)">Delete</button>
        </li>
      }
    </ul>
  `,
  styles: `
    .todos {
      display: grid;
      gap: var(--space-1);
      margin: var(--space-2) 0 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }
    .title {
      flex: 1;
      min-width: 8rem;
      overflow-wrap: anywhere;
    }
    .done {
      color: var(--text-muted);
      text-decoration: line-through;
    }
  `,
})
export class OptimisticTodos {
  private readonly http = inject(HttpClient);
  readonly todos = signal<Todo[]>([]);
  readonly error = signal('');
  /** For the demo: the next save gets ?fail=500. */
  readonly failNext = signal(false);

  constructor() {
    if (inject(START_ON_RENDER)) afterNextRender(() => this.load());
  }

  async load(): Promise<void> {
    this.todos.set(await firstValueFrom(this.http.get<Todo[]>('api/todos')));
  }

  async toggle(todo: Todo): Promise<void> {
    const done = !todo.done;
    this.patchOne(todo.id, { done }); // 1. the screen changes now
    try {
      await firstValueFrom(this.http.patch<Todo>(this.url(todo.id), { done })); // 2. then the server
    } catch (error) {
      this.patchOne(todo.id, { done: todo.done }); // 3. undo only this todo, not the whole list
      this.error.set(`Couldn't save "${todo.title}": ${errorText(error)}`);
    }
  }

  async remove(todo: Todo): Promise<void> {
    const index = this.todos().findIndex((item) => item.id === todo.id);
    this.todos.update((list) => list.filter((item) => item.id !== todo.id));
    try {
      await firstValueFrom(this.http.delete(this.url(todo.id)));
    } catch (error) {
      // Put it back where it was
      this.todos.update((list) => [...list.slice(0, index), todo, ...list.slice(index)]);
      this.error.set(`Couldn't delete "${todo.title}": ${errorText(error)}`);
    }
  }

  private patchOne(id: number, changes: Partial<Todo>): void {
    this.todos.update((list) =>
      list.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  private url(id: number): string {
    const fail = this.failNext();
    this.failNext.set(false);
    return fail ? `api/todos/${id}?fail=500` : `api/todos/${id}`;
  }
}
