## Task

The weather server fails sometimes. Try up to **2 more times** before giving up. If it still fails, show **Weather is not available** instead of an empty page. The buttons must keep working after an error.

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load('konoha')">Konoha</button>
    <button (click)="load('ame')">Ame</button>
    <p>{{ text() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  readonly text = signal('');

  load(city: string): void {
    this.http
      .get<{ weather: string }>(`/api/weather/${city}`)
      .subscribe((answer) => this.text.set(answer.weather));
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { catchError, map, of, retry } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load('konoha')">Konoha</button>
    <button (click)="load('ame')">Ame</button>
    <p>{{ text() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  readonly text = signal('');

  load(city: string): void {
    this.http
      .get<{ weather: string }>(`/api/weather/${city}`)
      .pipe(
        retry(2),
        map((answer) => answer.weather),
        catchError(() => of('Weather is not available')),
      )
      .subscribe((text) => this.text.set(text));
  }
}
```

## Hints

1. `retry(2)` subscribes again after an error, up to two more times. For a request that means sending it again.
2. `catchError(() => of('Weather is not available'))` replaces the error with a normal value.
3. The order matters: `retry()` first, `catchError()` after it. The other way round there is no error left to retry.

## Why it works

An error ends a stream. `retry` starts it again from the beginning, and `catchError` swaps it for another stream, so the page always gets something to show. Only retry what is safe to repeat: a GET, not a payment. In real apps, add a pause between the tries with `retry({ count: 2, delay: 1000 })`.
