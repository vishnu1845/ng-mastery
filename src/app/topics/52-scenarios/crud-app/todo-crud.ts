import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { errorText, START_ON_RENDER } from '../_shared/scenario-api';
import { Todo, TodoApi } from './todo-api';

/**
 * The classic machine test: list, add, edit, toggle and delete todos on a REST API.
 * The list lives in a signal and is updated from each server answer, so there is no reload.
 */
@Component({
  selector: 'app-todo-crud',
  template: `
    <div class="row">
      <input
        class="draft"
        aria-label="New todo"
        placeholder="New todo"
        [value]="draft()"
        (input)="draft.set(text($event))"
        (keydown.enter)="add()"
      />
      <button
        type="button"
        class="btn-ghost add"
        [disabled]="busy() || !draft().trim()"
        (click)="add()"
      >
        Add
      </button>
    </div>
    @if (error()) {
      <p class="text-danger error" role="alert">{{ error() }}</p>
    }
    @if (loading()) {
      <p class="muted">Loading…</p>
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
          @if (editing() === todo.id) {
            <input
              class="edit"
              aria-label="Edit title"
              [value]="todo.title"
              (keydown.enter)="rename(todo, text($event))"
              (keydown.escape)="editing.set(null)"
            />
          } @else {
            <span class="title" [class.done]="todo.done">{{ todo.title }}</span>
            <button type="button" class="btn-ghost" (click)="editing.set(todo.id)">Edit</button>
          }
          <button type="button" class="btn-ghost delete" (click)="remove(todo)">Delete</button>
        </li>
      } @empty {
        @if (!loading()) {
          <li class="muted">Nothing to do</li>
        }
      }
    </ul>
    <p class="muted left">{{ left() }} left</p>
  `,
  styles: `
    .todos {
      display: grid;
      gap: var(--space-1);
      margin: 0;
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
    .draft,
    .edit {
      flex: 1;
      min-width: 0;
    }
  `,
})
export class TodoCrud {
  private readonly api = inject(TodoApi);

  readonly todos = signal<Todo[]>([]);
  readonly draft = signal('');
  readonly editing = signal<number | null>(null);
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly left = computed(() => this.todos().filter((todo) => !todo.done).length);

  constructor() {
    // Load in the browser only: the prerendered page has no data to go stale
    if (inject(START_ON_RENDER)) afterNextRender(() => this.load());
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.todos.set(await firstValueFrom(this.api.list()));
      this.error.set('');
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.loading.set(false);
    }
  }

  add(): Promise<void> {
    const title = this.draft().trim();
    if (!title) return Promise.resolve();
    return this.save(async () => {
      const created = await firstValueFrom(this.api.create(title));
      this.todos.update((list) => [...list, created]); // the server's row, with its new id
      this.draft.set('');
    });
  }

  toggle(todo: Todo): Promise<void> {
    return this.save(async () =>
      this.replace(await firstValueFrom(this.api.update(todo.id, { done: !todo.done }))),
    );
  }

  rename(todo: Todo, title: string): Promise<void> {
    if (!title.trim()) return Promise.resolve();
    return this.save(async () => {
      this.replace(await firstValueFrom(this.api.update(todo.id, { title: title.trim() })));
      this.editing.set(null);
    });
  }

  remove(todo: Todo): Promise<void> {
    return this.save(async () => {
      await firstValueFrom(this.api.remove(todo.id));
      this.todos.update((list) => list.filter((item) => item.id !== todo.id));
    });
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  private replace(saved: Todo): void {
    this.todos.update((list) => list.map((item) => (item.id === saved.id ? saved : item)));
  }

  /** One write at a time: a double click sends one request. Errors show on screen. */
  private async save(work: () => Promise<void>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await work();
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }
}
