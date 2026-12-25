## Task

Click "Goku" and then quickly "Saitama": Saitama appears, and a moment later **Goku replaces him**, because his answer was slower. The cause is a `subscribe()` inside another `subscribe()`.

Fix it with one stream and the right flattening operator.

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';

interface Hero {
  name: string;
  power: number;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="picked.next(1)">Goku</button>
    <button (click)="picked.next(2)">Saitama</button>
    <p>{{ hero()?.name }} {{ hero()?.power }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly picked = new Subject<number>();
  readonly hero = signal<Hero | undefined>(undefined);

  constructor() {
    this.picked.subscribe((id) => {
      this.http.get<Hero>(`/api/heroes/${id}`).subscribe((hero) => {
        this.hero.set(hero);
      });
    });
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject, switchMap } from 'rxjs';

interface Hero {
  name: string;
  power: number;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="picked.next(1)">Goku</button>
    <button (click)="picked.next(2)">Saitama</button>
    <p>{{ hero()?.name }} {{ hero()?.power }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly picked = new Subject<number>();
  readonly hero = toSignal(
    this.picked.pipe(switchMap((id) => this.http.get<Hero>(`/api/heroes/${id}`))),
  );
}
```

## Hints

1. The inner `subscribe()` runs on its own: nothing connects it to the next click, so nothing can cancel it.
2. `switchMap((id) => this.http.get(…))` subscribes to the request for you, and leaves it when a new id comes.
3. Then one `toSignal(…)` (or one `subscribe()`) at the end is enough.

## Why it works

With nested subscribes every click starts a request that nobody can stop, and the slowest answer wins. `switchMap` keeps only the latest inner stream: one stream, one subscription, and the unsubscribe reaches everything inside it.
