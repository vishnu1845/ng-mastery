import { computed, signal } from '@angular/core';

/** A small class with state: the kind of code a unit test checks. */
export class TodoList {
  private readonly items = signal<{ title: string; done: boolean }[]>([]);
  readonly open = computed(() => this.items().filter((item) => !item.done).length);
  readonly titles = computed(() => this.items().map((item) => item.title));

  add(title: string): void {
    const clean = title.trim();
    if (!clean) throw new Error('A todo needs a title');
    this.items.update((items) => [...items, { title: clean, done: false }]);
  }

  complete(title: string): void {
    this.items.update((items) =>
      items.map((item) => (item.title === title ? { ...item, done: true } : item)),
    );
  }
}
