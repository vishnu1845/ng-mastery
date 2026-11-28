import { Component, inject } from '@angular/core';
import { OwnUserCount, OwnUserList, StoreUserCount, StoreUserList } from './user-views';
import { UsersStore } from './users-store';

/** Two components that need the same users: each fetching, or both reading one store. */
@Component({
  selector: 'app-shared-state-demo',
  imports: [OwnUserList, OwnUserCount, StoreUserList, StoreUserCount],
  styleUrl: './shared-state-demo.scss',
  templateUrl: './shared-state-demo.html',
})
export default class SharedStateDemo {
  protected readonly store = inject(UsersStore);
}
