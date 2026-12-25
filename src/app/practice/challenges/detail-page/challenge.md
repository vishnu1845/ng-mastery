## Task

`/heroes` lists the heroes. Each name should link to `/heroes/:id`, and the detail page shows that hero. It also has a "Next hero" link: the page must update when only the id changes.

Let the router pass the id as an **input** (`withComponentInputBinding()`).

## Starter

```ts
import { ApplicationConfig, Component, computed, input } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet, Routes } from '@angular/router';

const HEROES = [
  { id: 1, name: 'Goku', skill: 'Kamehameha' },
  { id: 2, name: 'Saitama', skill: 'One punch' },
  { id: 3, name: 'Mikasa', skill: 'Blades' },
];

@Component({
  selector: 'app-heroes',
  template: `
    @for (hero of heroes; track hero.id) {
      <p>
        <a>{{ hero.name }}</a>
      </p>
    }
  `,
})
export class Heroes {
  readonly heroes = HEROES;
}

@Component({
  selector: 'app-hero',
  template: `<h1>Which hero?</h1>`,
})
export class Hero {}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {}

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'heroes' },
  { path: 'heroes', component: Heroes },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Solution

```ts
import { ApplicationConfig, Component, computed, input } from '@angular/core';
import {
  provideRouter,
  RouterLink,
  RouterOutlet,
  Routes,
  withComponentInputBinding,
} from '@angular/router';

const HEROES = [
  { id: 1, name: 'Goku', skill: 'Kamehameha' },
  { id: 2, name: 'Saitama', skill: 'One punch' },
  { id: 3, name: 'Mikasa', skill: 'Blades' },
];

@Component({
  selector: 'app-heroes',
  imports: [RouterLink],
  template: `
    @for (hero of heroes; track hero.id) {
      <p>
        <a [routerLink]="['/heroes', hero.id]">{{ hero.name }}</a>
      </p>
    }
  `,
})
export class Heroes {
  readonly heroes = HEROES;
}

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  template: `
    @if (hero(); as hero) {
      <h1>{{ hero.name }}</h1>
      <p>Skill: {{ hero.skill }}</p>
      <a [routerLink]="['/heroes', hero.id + 1]">Next hero</a>
    } @else {
      <h1>No such hero</h1>
    }
  `,
})
export class Hero {
  readonly id = input.required<string>();
  readonly hero = computed(() => HEROES.find((hero) => hero.id === Number(this.id())));
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {}

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'heroes' },
  { path: 'heroes', component: Heroes },
  { path: 'heroes/:id', component: Hero },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withComponentInputBinding())],
};
```

## Hints

1. The route is `{ path: 'heroes/:id', component: Hero }`, and a link to it is `[routerLink]="['/heroes', hero.id]"`.
2. With `provideRouter(routes, withComponentInputBinding())`, `readonly id = input.required<string>()` gets the `:id` from the address.
3. A param is always **text**: compare with `Number(this.id())`. Work the hero out with `computed()`.

## Why it works

Going from `/heroes/1` to `/heroes/2`, Angular **reuses** the component: the constructor doesn't run again. Code that reads the id once keeps showing the old hero. An input is a signal, so everything computed from it follows the address by itself.
