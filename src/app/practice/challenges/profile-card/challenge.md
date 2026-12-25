## Task

The app shows only the first ninja, and the card's text is fixed. Make `Card` reusable: it gets a ninja through a **required signal input**, and the app shows one card for each ninja.

## Starter

```ts
import { Component } from '@angular/core';

interface Ninja {
  name: string;
  village: string;
}

@Component({
  selector: 'app-card',
  template: `
    <article class="card">
      <h2>Naruto</h2>
      <p>From Konoha</p>
    </article>
  `,
})
export class Card {
  // ninja input goes here
}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `<app-card />`,
})
export class App {
  readonly team: Ninja[] = [
    { name: 'Naruto', village: 'Konoha' },
    { name: 'Gaara', village: 'Suna' },
    { name: 'Killer Bee', village: 'Kumo' },
  ];
}
```

## Solution

```ts
import { Component, input } from '@angular/core';

interface Ninja {
  name: string;
  village: string;
}

@Component({
  selector: 'app-card',
  template: `
    <article class="card">
      <h2>{{ ninja().name }}</h2>
      <p>From {{ ninja().village }}</p>
    </article>
  `,
})
export class Card {
  readonly ninja = input.required<Ninja>();
}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `
    @for (ninja of team; track ninja.name) {
      <app-card [ninja]="ninja" />
    }
  `,
})
export class App {
  readonly team: Ninja[] = [
    { name: 'Naruto', village: 'Konoha' },
    { name: 'Gaara', village: 'Suna' },
    { name: 'Killer Bee', village: 'Kumo' },
  ];
}
```

## Hints

1. In `Card`: `readonly ninja = input.required<Ninja>();`. It is a signal, so the template reads `ninja().name`.
2. In the app's template, loop with `@for (ninja of team; track ninja.name) { … }`.
3. Square brackets pass a value: `<app-card [ninja]="ninja" />`.

## Why it works

Data goes down through inputs. `input.required()` makes the compiler complain when a parent forgets the input, so the card can never render without its ninja, and because an input is a signal, the card updates when the parent sends a new one.
