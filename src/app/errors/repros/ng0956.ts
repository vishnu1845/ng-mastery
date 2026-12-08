import { Component, input, signal } from '@angular/core';
import { render, ReproPair } from './repro';

interface User {
  id: number;
  name: string;
}

const fetchUsers = (): User[] => [
  { id: 1, name: 'Naruto' },
  { id: 2, name: 'Goku' },
  { id: 3, name: 'Mikasa' },
];

@Component({ selector: 'app-user-row', template: '{{ user().name }}' })
class UserRow {
  readonly user = input.required<User>();
}

// BROKEN: tracked by the object itself
@Component({
  selector: 'app-users',
  imports: [UserRow],
  template: '@for (user of users(); track user) { <app-user-row [user]="user" /> }',
})
class Users {
  readonly users = signal(fetchUsers());
}

// FIXED: tracked by id
@Component({
  selector: 'app-users-fixed',
  imports: [UserRow],
  template: '@for (user of users(); track user.id) { <app-user-row [user]="user" /> }',
})
class UsersFixed {
  readonly users = signal(fetchUsers());
}

// Render, then "refetch": the same users, as new objects
export default [
  {
    broken: (env) =>
      render(Users, env, (ref) => {
        ref.instance.users.set(fetchUsers());
        ref.changeDetectorRef.detectChanges();
      }),
    fixed: (env) =>
      render(UsersFixed, env, (ref) => {
        ref.instance.users.set(fetchUsers());
        ref.changeDetectorRef.detectChanges();
      }),
  },
] satisfies ReproPair[];
