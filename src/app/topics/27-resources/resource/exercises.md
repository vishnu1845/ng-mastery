# Write: Load again when the id changes

Use `resource()` to load the hero for `id()`. Show `Loading…` while it runs. When the id changes, it must load again **by itself**.

## Code

```ts
import { Component, resource, signal } from '@angular/core';

const loadHero = async (id: number) => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return `Hero ${id}`;
};

@Component({
  selector: 'app-root',
  template: `
    <button (click)="id.set(2)">Next</button>
    <p>???</p>
  `,
})
export class App {
  protected readonly id = signal(1);
}
```

## Solution

```ts
import { Component, resource, signal } from '@angular/core';

const loadHero = async (id: number) => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return `Hero ${id}`;
};

@Component({
  selector: 'app-root',
  template: `
    <button (click)="id.set(2)">Next</button>
    <p>{{ hero.isLoading() ? 'Loading…' : hero.value() }}</p>
  `,
})
export class App {
  protected readonly id = signal(1);
  protected readonly hero = resource({
    params: () => this.id(),
    loader: ({ params: id }) => loadHero(id),
  });
}
```

## Checks

- First "Loading…", then the hero | see "Loading…" | wait for "Hero 1"
- A new id loads again | wait for "Hero 1" | click "Next" | see "Loading…" | wait for "Hero 2"

## Hint

`resource({ params: () => this.id(), loader: ({ params }) => … })`. The result has `value()` and `isLoading()`.

## Why

`params` is a reactive function: when a signal in it changes, the loader runs again. The loader itself is **not** tracked, so everything it depends on belongs in `params`.
