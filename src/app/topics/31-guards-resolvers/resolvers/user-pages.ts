import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, input, Service, signal } from '@angular/core';
import { createUrlTreeFromSnapshot, RedirectCommand, ResolveFn } from '@angular/router';
import { User } from '@core/mock-api/mock-data';
import { catchError, of } from 'rxjs';

/** When the last click happened, and how long until a page was on screen. */
@Service()
export class ShowTimer {
  private clickedAt = 0;
  readonly shown = signal('');

  click(): void {
    this.clickedAt = performance.now();
  }

  pageShown(what: string): void {
    const ms = Math.round((performance.now() - this.clickedAt) / 100) * 100;
    this.shown.set(`${what} appeared after ~${ms} ms`);
  }
}

/** Loads the user BEFORE the page opens. A missing user redirects instead of failing. */
export const userResolver: ResolveFn<User> = (route) =>
  inject(HttpClient)
    .get<User>(`api/users/${route.paramMap.get('id')}?delay=600`)
    .pipe(
      catchError(() =>
        of(new RedirectCommand(createUrlTreeFromSnapshot(route, ['../../not-found']))),
      ),
    );

/** users/:id with the resolver: the data is there from the first render. */
@Component({
  selector: 'app-resolved-user',
  template: `
    <h4 class="page-name">{{ user().name }}</h4>
    <p class="muted">{{ user().city }} · resolved before the page opened</p>
  `,
})
export class ResolvedUser {
  // resolve: { user: userResolver } → an input called user (withComponentInputBinding)
  readonly user = input.required<User>();

  constructor() {
    inject(ShowTimer).pageShown('the resolved page');
  }
}

/** live/:id without a resolver: the page opens at once and loads inside. */
@Component({
  selector: 'app-live-user',
  template: `
    @if (user.hasValue()) {
      <h4 class="page-name">{{ user.value().name }}</h4>
      <p class="muted">{{ user.value().city }} · loaded inside the page</p>
    } @else {
      <p class="muted loading-user">Loading user {{ id() }}…</p>
    }
  `,
})
export class LiveUser {
  readonly id = input.required<string>();
  protected readonly user = httpResource<User>(() => `api/users/${this.id()}?delay=600`);

  constructor() {
    inject(ShowTimer).pageShown('the live page');
  }
}
