# Fix: The spinner that never stops

When the request fails, the page says "Loading…" forever. Make sure loading ends in **every** case.

## Code

```ts
import { Component, signal } from '@angular/core';
import { finalize, throwError, timer, switchMap } from 'rxjs';

const save = () => timer(400).pipe(switchMap(() => throwError(() => new Error('500'))));

@Component({
  selector: 'app-root',
  template: `
    <button (click)="save()">Save</button>
    <p>{{ loading() ? 'Loading…' : 'Idle' }}</p>
  `,
})
export class App {
  loading = signal(false);

  save() {
    this.loading.set(true);
    save().subscribe({
      next: () => this.loading.set(false),
      error: () => console.log('failed'),
    });
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { finalize, throwError, timer, switchMap } from 'rxjs';

const save = () => timer(400).pipe(switchMap(() => throwError(() => new Error('500'))));

@Component({
  selector: 'app-root',
  template: `
    <button (click)="save()">Save</button>
    <p>{{ loading() ? 'Loading…' : 'Idle' }}</p>
  `,
})
export class App {
  loading = signal(false);

  save() {
    this.loading.set(true);
    save()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({ error: () => console.log('failed') });
  }
}
```

## Checks

- It says "Loading…" while it runs | click "Save" | see "Loading…"
- It stops after the error | click "Save" | wait 900 | see "Idle" | log has "failed"

## Hint

One operator runs its function when the stream ends, no matter how. It is already imported.

## Why

`finalize` runs on complete, on error **and** on unsubscribe, like `finally` in a `try`. So one line covers the case you forgot, and the user who leaves the page.
