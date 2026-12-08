import { Component, computed, effect, signal, untracked, WritableSignal } from '@angular/core';

interface User {
  id: number;
  name: string;
}

const USERS: User[] = [
  { id: 1, name: 'Naruto' },
  { id: 2, name: 'Goku' },
];

// SAME USER = SAME ID, even if it is a new object
const sameId = (a: User, b: User) => a.id === b.id;

/** The same "new object, same data" update, with the default equality and with a custom one. */
@Component({
  selector: 'app-equality-demo',
  styleUrl: './equality-demo.scss',
  templateUrl: './equality-demo.html',
})
export default class EqualityDemo {
  // 1. DEFAULT: Object.is, so every new object counts as a change
  protected readonly byReference = signal<User>(USERS[0]);
  // 2. CUSTOM: equal by id
  protected readonly byId = signal<User>(USERS[0], { equal: sameId });

  protected readonly referenceRuns = signal(0);
  protected readonly idRuns = signal(0);

  // A COMPUTED THAT BUILDS A NEW OBJECT on every run
  protected readonly query = signal({ city: 'Pune', page: 1 });
  protected readonly filters = computed(() => ({ city: this.query().city }));
  protected readonly stableFilters = computed(() => ({ city: this.query().city }), {
    equal: (a, b) => a.city === b.city,
  });
  protected readonly filterRuns = signal(0);
  protected readonly stableRuns = signal(0);

  constructor() {
    // EFFECTS stand in for anything downstream: a template, an HTTP call, a resource
    effect(() => count(this.referenceRuns, this.byReference()));
    effect(() => count(this.idRuns, this.byId()));
    effect(() => count(this.filterRuns, this.filters()));
    effect(() => count(this.stableRuns, this.stableFilters()));
  }

  // "Refresh" from the server: same data, new objects
  protected reloadSame(): void {
    this.byReference.set({ ...this.byReference() });
    this.byId.set({ ...this.byId() });
  }

  protected pickOther(): void {
    const next = this.byId().id === 1 ? USERS[1] : USERS[0];
    this.byReference.set({ ...next });
    this.byId.set({ ...next });
  }

  // THE PAGE CHANGES: the computed runs again, but the city it returns is the same
  protected nextPage(): void {
    this.query.update((query) => ({ ...query, page: query.page + 1 }));
  }

  protected switchCity(): void {
    this.query.update((query) => ({ ...query, city: query.city === 'Pune' ? 'Goa' : 'Pune' }));
  }
}

function count(runs: WritableSignal<number>, value: unknown): void {
  void value;
  untracked(() => runs.update((n) => n + 1));
}
