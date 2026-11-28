import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';

/**
 * Users, loaded once and shared by every component that injects the store.
 * Components read signals and call methods. Only the store writes the state.
 */
@Service()
export class UsersStore {
  private readonly http = inject(HttpClient);

  // STATE: writable inside the store, read-only outside
  private readonly list = signal<User[]>([]);
  private readonly busy = signal(false);
  private readonly calls = signal(0);
  readonly users = this.list.asReadonly();
  readonly loading = this.busy.asReadonly();
  readonly apiCalls = this.calls.asReadonly();

  // DERIVED STATE
  readonly count = computed(() => this.list().length);
  readonly admins = computed(() => this.list().filter((user) => user.role === 'admin').length);

  private loaded = false;

  /** Safe to call from every component: only the first call fetches. */
  load(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.fetch();
  }

  reload(): void {
    this.fetch();
  }

  remove(id: number): void {
    this.list.update((users) => users.filter((user) => user.id !== id));
  }

  private fetch(): void {
    this.busy.set(true);
    this.calls.update((calls) => calls + 1);
    this.http.get<User[]>('api/users').subscribe({
      next: (users) => this.list.set(users),
      complete: () => this.busy.set(false),
      error: () => this.busy.set(false),
    });
  }
}
