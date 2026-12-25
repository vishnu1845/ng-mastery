## Task

The user picks a country and then a city. When the country changes, the city must go back to the **first city** of the new country. The user can still choose another one.

Use **linkedSignal()**, not an effect.

## Starter

```ts
import { Component, computed, signal } from '@angular/core';

const CITIES: Record<string, string[]> = {
  Japan: ['Tokyo', 'Osaka', 'Kyoto'],
  India: ['Pune', 'Mumbai', 'Delhi'],
};

@Component({
  selector: 'app-root',
  template: `
    <label for="country">Country</label>
    <select id="country" (change)="country.set($any($event.target).value)">
      <option>Japan</option>
      <option>India</option>
    </select>

    @for (name of cities(); track name) {
      <button [attr.aria-pressed]="name === city()" (click)="city.set(name)">{{ name }}</button>
    }
    <p>Travel to {{ city() }}, {{ country() }}</p>
  `,
})
export class App {
  readonly country = signal('Japan');
  readonly cities = computed(() => CITIES[this.country()]);
  readonly city = signal('Tokyo');
}
```

## Solution

```ts
import { Component, computed, linkedSignal, signal } from '@angular/core';

const CITIES: Record<string, string[]> = {
  Japan: ['Tokyo', 'Osaka', 'Kyoto'],
  India: ['Pune', 'Mumbai', 'Delhi'],
};

@Component({
  selector: 'app-root',
  template: `
    <label for="country">Country</label>
    <select id="country" (change)="country.set($any($event.target).value)">
      <option>Japan</option>
      <option>India</option>
    </select>

    @for (name of cities(); track name) {
      <button [attr.aria-pressed]="name === city()" (click)="city.set(name)">{{ name }}</button>
    }
    <p>Travel to {{ city() }}, {{ country() }}</p>
  `,
})
export class App {
  readonly country = signal('Japan');
  readonly cities = computed(() => CITIES[this.country()]);
  readonly city = linkedSignal(() => this.cities()[0]);
}
```

## Hints

1. A `computed()` would reset the city, but the user couldn't change it: it is read-only.
2. `linkedSignal(() => …)` works like a `computed()` that you can also `set()`.
3. `readonly city = linkedSignal(() => this.cities()[0]);`

## Why it works

`linkedSignal()` starts from a calculation and runs it again when its source changes. In between, `set()` works as usual. That is exactly "a default that depends on something else, until the user chooses".
