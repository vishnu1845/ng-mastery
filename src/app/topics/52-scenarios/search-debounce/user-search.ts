import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { User } from '@core/mock-api/mock-data';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { errorText } from '../_shared/scenario-api';

export interface SearchState {
  query: string;
  users: User[];
  loading: boolean;
  error: string;
}

const IDLE: SearchState = { query: '', users: [], loading: false, error: '' };

/** Search as you type: wait for a pause, skip repeats, and drop answers to old queries. */
@Component({
  selector: 'app-user-search',
  template: `
    <input
      type="search"
      class="query"
      aria-label="Search users"
      placeholder="Search users, for example: na"
      (input)="search(text($event))"
    />
    <p class="muted sent">Requests sent: {{ sent() }}</p>
    @if (state().loading) {
      <p class="muted">Searching…</p>
    }
    @if (state().error) {
      <p class="text-danger" role="alert">{{ state().error }}</p>
    }
    <ul class="results">
      @for (user of state().users; track user.id) {
        <li>
          {{ user.name }} <span class="muted">· {{ user.role }} · {{ user.city }}</span>
        </li>
      } @empty {
        @if (state().query.length >= 2 && !state().loading && !state().error) {
          <li class="muted">No users match "{{ state().query }}"</li>
        }
      }
    </ul>
  `,
  styles: `
    .query {
      width: 100%;
    }
    .results {
      display: grid;
      gap: var(--space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
})
export class UserSearch {
  private readonly http = inject(HttpClient);
  private readonly terms = new Subject<string>();
  readonly sent = signal(0);

  readonly state = toSignal(
    this.terms.pipe(
      debounceTime(300), // wait until typing pauses for 300 ms
      map((term) => term.trim()),
      distinctUntilChanged(), // "nar" then "nar " is one search
      switchMap((query) =>
        query.length < 2
          ? of({ ...IDLE, query })
          : this.http.get<User[]>('api/users', { params: { q: query } }).pipe(
              tap({ subscribe: () => this.sent.update((count) => count + 1) }),
              map((users): SearchState => ({ query, users, loading: false, error: '' })),
              // INSIDE switchMap: one failed search shows an error, the next search still runs
              catchError((error) => of({ ...IDLE, query, error: errorText(error) })),
              startWith({ ...IDLE, query, loading: true }),
            ),
      ),
    ),
    { initialValue: IDLE },
  );

  search(term: string): void {
    this.terms.next(term);
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
