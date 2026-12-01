import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '@core/mock-api/mock-data';

/** The page for /users/:id. The router puts the :id from the URL into the `id` input. */
@Component({
  selector: 'app-user-card',
  imports: [RouterLink],
  template: `
    <p class="param mono">
      id = <strong class="id-value">"{{ id() }}"</strong> · typeof
      <strong class="id-type">{{ typeof id() }}</strong>
    </p>
    @if (user.hasValue()) {
      <h4 class="page-name">{{ user.value().name }}, {{ user.value().city }}</h4>
      <a [routerLink]="['posts', 1]">Their post 1</a>
    } @else if (user.error()) {
      <p class="user-error">No user {{ id() }}: {{ user.statusCode() }}</p>
    } @else {
      <p class="muted">Loading user {{ id() }}…</p>
    }
  `,
})
export class UserCard {
  // PATH PARAM: always a string
  readonly id = input.required<string>();

  protected readonly user = httpResource<User>(() => `api/users/${this.id()}`);
}

/** The page for /users/:id/posts/:postId: two params from one URL. */
@Component({
  selector: 'app-user-post',
  template: `
    <p class="param mono">
      id = <strong class="id-value">"{{ id() }}"</strong> · postId =
      <strong class="post-value">"{{ postId() }}"</strong>
    </p>
  `,
})
export class UserPost {
  readonly id = input.required<string>();
  readonly postId = input.required<string>();
}
