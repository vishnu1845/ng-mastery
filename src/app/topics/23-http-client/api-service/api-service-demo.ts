import { Component, Service } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { Observable, of } from 'rxjs';
import { UserList } from './user-list';
import { UsersApi } from './users-api';

// A FAKE SERVICE: same methods, no HTTP. What a unit test would provide.
@Service({ autoProvided: false })
class FakeUsersApi implements Pick<UsersApi, 'list'> {
  list(city?: string): Observable<User[]> {
    const users: User[] = [
      { id: 1, name: 'Test User', email: 'test@example.dev', role: 'admin', city: 'Pune' },
      { id: 2, name: 'Another Test', email: 'other@example.dev', role: 'viewer', city: 'Goa' },
    ];
    return of(city ? users.filter((user) => user.city === city) : users);
  }
}

/** One component, two providers: the real API service and a fake one. */
@Component({
  imports: [UserList],
  selector: 'app-fake-users',
  template: '<app-user-list />',
  providers: [{ provide: UsersApi, useClass: FakeUsersApi }],
})
class WithFakeApi {}

@Component({
  imports: [UserList, WithFakeApi],
  selector: 'app-api-service-demo',
  styleUrl: './api-service-demo.scss',
  templateUrl: './api-service-demo.html',
})
export default class ApiServiceDemo {}
