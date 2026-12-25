## Task

The filter is lost when somebody shares the link. Keep it in the address instead: typing "zo" makes it `/?q=zo`, and opening `/?q=zo` shows the filtered list with the text already in the box.

## Starter

```ts
import { ApplicationConfig, Component, computed, signal } from '@angular/core';
import { provideRouter, RouterOutlet, Routes } from '@angular/router';

@Component({
  selector: 'app-crew',
  template: `
    <label for="filter">Filter</label>
    <input id="filter" [value]="q()" (input)="search($event.target.value)" />
    <ul>
      @for (name of visible(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class Crew {
  readonly crew = ['Luffy', 'Zoro', 'Nami', 'Sanji'];

  readonly q = signal('');
  readonly visible = computed(() =>
    this.crew.filter((name) => name.toLowerCase().includes(this.q().toLowerCase())),
  );

  search(text: string): void {
    this.q.set(text);
  }
}

@Component({ selector: 'app-root', imports: [RouterOutlet], template: `<router-outlet />` })
export class App {}

const routes: Routes = [{ path: '', component: Crew }];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Solution

```ts
import { ApplicationConfig, Component, computed, inject, input } from '@angular/core';
import {
  provideRouter,
  Router,
  RouterOutlet,
  Routes,
  withComponentInputBinding,
} from '@angular/router';

@Component({
  selector: 'app-crew',
  template: `
    <label for="filter">Filter</label>
    <input id="filter" [value]="q() ?? ''" (input)="search($event.target.value)" />
    <ul>
      @for (name of visible(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class Crew {
  private readonly router = inject(Router);
  readonly crew = ['Luffy', 'Zoro', 'Nami', 'Sanji'];

  /** From the address: ?q=… */
  readonly q = input<string>();
  readonly visible = computed(() => {
    const q = (this.q() ?? '').toLowerCase();
    return this.crew.filter((name) => name.toLowerCase().includes(q));
  });

  search(text: string): void {
    void this.router.navigate([], {
      queryParams: { q: text || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}

@Component({ selector: 'app-root', imports: [RouterOutlet], template: `<router-outlet />` })
export class App {}

const routes: Routes = [{ path: '', component: Crew }];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withComponentInputBinding())],
};
```

## Hints

1. The address becomes the only state. With `withComponentInputBinding()`, `readonly q = input<string>()` reads `?q=`.
2. Typing changes the address: `router.navigate([], { queryParams: { q: text || null }, queryParamsHandling: 'merge' })`. `null` removes the param.
3. `replaceUrl: true` keeps the back button useful: otherwise every letter is a step in the history.

## Why it works

If a filter, a page number or an open tab matters to the user, it belongs in the address: then reload, back and "send me the link" all work. The component reads it and never keeps a second copy, so the two can't disagree.
