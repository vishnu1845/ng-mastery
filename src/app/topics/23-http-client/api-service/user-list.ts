import { Component, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { UsersApi } from './users-api';

/** Knows nothing about HTTP: it asks the service and shows the answer. */
@Component({
  selector: 'app-user-list',
  template: `
    <div class="actions">
      <button type="button" (click)="load()">Load users</button>
      <button type="button" (click)="load('Pune')">Only Pune</button>
    </div>
    @if (loading()) {
      <p class="muted">Loading…</p>
    } @else if (users(); as users) {
      <ul class="users">
        @for (user of users; track user.id) {
          <li>{{ user.name }}, {{ user.city }}</li>
        }
      </ul>
    }
  `,
  styles: `
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .users {
      margin: var(--space-2) 0 0;
      padding-left: var(--space-5);
      font-size: var(--fs-sm);
    }
  `,
})
export class UserList {
  private readonly api = inject(UsersApi);
  protected readonly users = signal<User[] | null>(null);
  protected readonly loading = signal(false);

  protected load(city?: string): void {
    this.loading.set(true);
    this.api.list(city).subscribe((users) => {
      this.users.set(users);
      this.loading.set(false);
    });
  }
}
