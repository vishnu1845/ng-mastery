## Task

Build the to-do list every company asks for:

- Add with the button **or Enter**. Never add an empty one, and empty the box afterwards
- Tick and untick; ticked tasks get the class `done`
- Filters "All", "Active" and "Completed"
- A counter: **1 task left**, **2 tasks left**
- "Clear completed" removes the ticked ones

## Starter

```ts
import { Component, computed, signal } from '@angular/core';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

type Filter = 'All' | 'Active' | 'Completed';

@Component({
  selector: 'app-root',
  styles: `
    .done {
      text-decoration: line-through;
      opacity: 0.6;
    }
  `,
  template: `
    <label for="task">New task</label>
    <input id="task" />
    <button>Add</button>
  `,
})
export class App {
  readonly todos = signal<Todo[]>([
    { id: 1, text: 'Train', done: true },
    { id: 2, text: 'Buy ramen', done: false },
  ]);
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

type Filter = 'All' | 'Active' | 'Completed';

@Component({
  selector: 'app-root',
  styles: `
    .done {
      text-decoration: line-through;
      opacity: 0.6;
    }
  `,
  template: `
    <form (submit)="$event.preventDefault(); add(task)">
      <label for="task">New task</label>
      <input id="task" #task />
      <button>Add</button>
    </form>

    <p>
      @for (name of filters; track name) {
        <button [attr.aria-pressed]="filter() === name" (click)="filter.set(name)">
          {{ name }}
        </button>
      }
    </p>

    <ul>
      @for (todo of visible(); track todo.id) {
        <li [class.done]="todo.done">
          <label>
            <input type="checkbox" [checked]="todo.done" (change)="toggle(todo.id)" />
            {{ todo.text }}
          </label>
        </li>
      }
    </ul>

    <p>{{ left() }} {{ left() === 1 ? 'task' : 'tasks' }} left</p>
    <button (click)="clear()">Clear completed</button>
  `,
})
export class App {
  readonly todos = signal<Todo[]>([
    { id: 1, text: 'Train', done: true },
    { id: 2, text: 'Buy ramen', done: false },
  ]);
  readonly filters: Filter[] = ['All', 'Active', 'Completed'];
  readonly filter = signal<Filter>('All');

  readonly left = computed(() => this.todos().filter((todo) => !todo.done).length);
  readonly visible = computed(() => {
    const filter = this.filter();
    if (filter === 'All') return this.todos();
    return this.todos().filter((todo) => todo.done === (filter === 'Completed'));
  });

  private nextId = 3;

  add(field: HTMLInputElement): void {
    const text = field.value.trim();
    if (!text) return;
    this.todos.update((todos) => [...todos, { id: this.nextId++, text, done: false }]);
    field.value = '';
  }

  toggle(id: number): void {
    this.todos.update((todos) =>
      todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    );
  }

  clear(): void {
    this.todos.update((todos) => todos.filter((todo) => !todo.done));
  }
}
```

## Hints

1. Only two things are state: `todos` and `filter`. The visible list and the counter are `computed()`.
2. A `<form>` gives you Enter for free. Without `FormsModule`, stop the page reload with `$event.preventDefault()`.
3. Give each to-do an id from a counter, not from the length of the list: after a delete, ids would repeat.

## Why it works

Interviewers look for the shape of the state here: one list, one filter, and everything else derived. If you keep a second "filtered list" as state, it goes out of step the moment somebody ticks a task. Then come the details: trimmed text, "1 task" without an s, and stable ids for `track`.
