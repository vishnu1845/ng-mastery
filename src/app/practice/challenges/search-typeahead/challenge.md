## Task

Search while the user types, but don't send a request for every letter:

- wait until the typing stops for **300 ms**
- don't ask again for the same text
- when a new search starts, **cancel** the old request, so a slow old answer can never replace a new one

`GET /api/anime?q=nar` answers with a list of names.

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="q">Search</label>
    <input id="q" />
    <ul>
      <!-- one <li> per name -->
    </ul>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `
    <label for="q">Search</label>
    <input id="q" (input)="query.set($event.target.value)" />
    <ul>
      @for (name of results(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly query = signal('');
  readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) => (q ? this.http.get<string[]>('/api/anime', { params: { q } }) : of([]))),
    ),
    { initialValue: [] },
  );
}
```

## Hints

1. You need a stream of what is typed: a signal with `toObservable(this.query)`, a `Subject`, or a form control's `valueChanges`.
2. The order matters: `debounceTime(300)`, then `distinctUntilChanged()`, then `switchMap(…)` with the request.
3. `toSignal(stream, { initialValue: [] })` gives the template a list to loop over, and unsubscribes for you.

## Why it works

`debounceTime` waits for a pause, `distinctUntilChanged` skips the same text, and `switchMap` drops the running request when a new one starts, so you see it cancelled in the network tab. With `mergeMap` a slow old answer could arrive last and win. That difference is what interviewers are after.
