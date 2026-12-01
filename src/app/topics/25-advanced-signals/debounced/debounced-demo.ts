import { Component, computed, debounced, effect, signal, untracked } from '@angular/core';

const NAMES = [
  'Angular',
  'Angular Material',
  'AngularFire',
  'Analog',
  'NgRx',
  'RxJS',
  'Nx',
  'Vitest',
  'Playwright',
];

/** A search box: the typed text changes on every key, the debounced value only when typing stops. */
@Component({
  selector: 'app-debounced-demo',
  styleUrl: './debounced-demo.scss',
  templateUrl: './debounced-demo.html',
})
export default class DebouncedDemo {
  // EVERY KEY
  protected readonly query = signal('');

  // 300 MS AFTER THE LAST KEY: a Resource with value(), status() and isLoading()
  protected readonly search = debounced(this.query, 300);

  protected readonly results = computed(() => {
    const text = this.search.value().trim().toLowerCase();
    return text ? NAMES.filter((name) => name.toLowerCase().includes(text)) : [];
  });

  // HOW OFTEN EACH ONE CHANGED
  protected readonly typedChanges = signal(0);
  protected readonly debouncedChanges = signal(0);

  constructor() {
    effect(() => {
      void this.query();
      untracked(() => this.typedChanges.update((n) => n + 1));
    });
    effect(() => {
      void this.search.value();
      untracked(() => this.debouncedChanges.update((n) => n + 1));
    });
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
