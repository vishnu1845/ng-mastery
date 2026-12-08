import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { UsersApi } from '../../23-http-client/api-service/users-api';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs';

// VALUECHANGES IN PRACTICE: a search box that asks the server only when the user pauses
@Component({
  selector: 'app-city-search',
  imports: [ReactiveFormsModule],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <div class="field">
      <label for="cs-search">Search users by city (try "pune")</label>
      <input id="cs-search" [formControl]="search" />
    </div>
    <p class="note mono">requests sent: {{ requests() }}</p>
    <ul class="results">
      @for (user of users(); track user.id) {
        <li>{{ user.name }} · {{ user.city }}</li>
      } @empty {
        <li class="muted">No users.</li>
      }
    </ul>
  `,
  styles: `
    .results {
      margin: 0;
      padding-left: var(--space-4);
      font-size: var(--fs-sm);
    }
  `,
})
export class CitySearch {
  private readonly api = inject(UsersApi);
  protected readonly requests = signal(0);
  readonly search = new FormControl('', { nonNullable: true });

  protected readonly users = toSignal(
    this.search.valueChanges.pipe(
      debounceTime(300), // wait for a pause
      map((text) => text.trim()),
      distinctUntilChanged(), // "pune " and "pune" are the same search
      switchMap((city) => {
        this.requests.update((n) => n + 1);
        return this.api.list(city); // a newer search cancels the older request
      }),
    ),
    { initialValue: [] },
  );
}
