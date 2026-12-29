# Predict: Which block first?

The trigger is `when ready()`, and nobody has clicked yet. What does the page show?

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({ selector: 'app-map', template: `<p>The map</p>` })
export class Map {}

@Component({
  selector: 'app-root',
  imports: [Map],
  template: `
    <button (click)="ready.set(true)">Go</button>
    @defer (when ready()) {
      <app-map />
    } @placeholder {
      <p>Placeholder</p>
    } @loading {
      <p>Loading</p>
    }
  `,
})
export class App {
  ready = signal(false);
}
```

## Answers

- [ ] Loading
- [x] Placeholder
- [ ] Nothing

## Checks

- see "Placeholder" | don't see "Loading" | click "Go" | wait for "The map"

## Why

`@placeholder` is there **before** the trigger, `@loading` only **while** the file is on its way, and `@error` when that failed. On a fast connection you may never see `@loading`; `@loading (after 100ms; minimum 1s)` avoids a flicker.
