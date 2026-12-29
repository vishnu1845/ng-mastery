# Write: One broken card, not a broken page

The weather card throws, and the whole page is gone. Put a `@boundary` around it, and show `No weather today` instead.

## Code

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-weather', template: `<p>{{ load() }}</p>` })
export class Weather {
  load(): string {
    throw new Error('No satellite');
  }
}

@Component({
  selector: 'app-root',
  imports: [Weather],
  template: `
    <h1>Good morning</h1>
    <app-weather />
    <p>Your tasks for today</p>
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-weather', template: `<p>{{ load() }}</p>` })
export class Weather {
  load(): string {
    throw new Error('No satellite');
  }
}

@Component({
  selector: 'app-root',
  imports: [Weather],
  template: `
    <h1>Good morning</h1>
    @boundary {
      <app-weather />
    } @error {
      <p>No weather today</p>
    }
    <p>Your tasks for today</p>
  `,
})
export class App {}
```

## Checks

- The card shows a message | see "No weather today"
- The rest of the page is still there | see "Good morning" | see "Your tasks for today"

## Hint

`@boundary { … } @error { … }`, like `@if` and `@else`.

## Why

An error while rendering stops everything around it. A boundary catches it at its edge, so only that part is replaced. Put one around every piece that can live without the others.
