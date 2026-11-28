import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { UsersStore } from './users-store';

// WITHOUT A SHARED SERVICE: every component fetches and keeps its own copy

@Component({
  selector: 'app-own-user-list',
  styleUrl: './user-views.scss',
  template: `
    <p class="title">User list · my API calls: {{ calls() }}</p>
    <p>{{ users().length }} users</p>
  `,
})
export class OwnUserList {
  protected readonly users = signal<User[]>([]);
  protected readonly calls = signal(0);

  constructor() {
    this.calls.update((calls) => calls + 1);
    inject(HttpClient)
      .get<User[]>('api/users')
      .subscribe((users) => this.users.set(users));
  }
}

@Component({
  selector: 'app-own-user-count',
  styleUrl: './user-views.scss',
  template: `
    <p class="title">User count · my API calls: {{ calls() }}</p>
    <p>{{ users().length }} users</p>
  `,
})
export class OwnUserCount {
  protected readonly users = signal<User[]>([]);
  protected readonly calls = signal(0);

  constructor() {
    this.calls.update((calls) => calls + 1);
    inject(HttpClient)
      .get<User[]>('api/users')
      .subscribe((users) => this.users.set(users));
  }
}

// WITH A SHARED SERVICE: both read the same store

@Component({
  selector: 'app-store-user-list',
  styleUrl: './user-views.scss',
  template: `
    <p class="title">User list</p>
    @if (store.loading()) {
      <p class="muted">Loading…</p>
    }
    <ul>
      @for (user of store.users(); track user.id) {
        <li>
          {{ user.name }}
          <button
            type="button"
            class="btn-ghost"
            [attr.aria-label]="'Remove ' + user.name"
            (click)="store.remove(user.id)"
          >
            ✕
          </button>
        </li>
      }
    </ul>
  `,
})
export class StoreUserList {
  protected readonly store = inject(UsersStore);

  constructor() {
    this.store.load();
  }
}

@Component({
  selector: 'app-store-user-count',
  styleUrl: './user-views.scss',
  template: `
    <p class="title">User count</p>
    <p>
      <strong>{{ store.count() }}</strong> users · <strong>{{ store.admins() }}</strong>
      {{ store.admins() === 1 ? 'admin' : 'admins' }}
    </p>
  `,
})
export class StoreUserCount {
  protected readonly store = inject(UsersStore);

  constructor() {
    this.store.load();
  }
}
