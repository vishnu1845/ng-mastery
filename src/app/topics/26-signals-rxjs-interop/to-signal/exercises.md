# Write: From a stream to the template

`time$` sends a new number every half second. Show it in the template as a **signal**, starting with 0. No `subscribe`, no `async` pipe.

## Code

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `<p>Seconds: ???</p>`,
})
export class App {
  private readonly time$ = interval(500).pipe(map((n) => n + 1));
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `<p>Seconds: {{ time() }}</p>`,
})
export class App {
  private readonly time$ = interval(500).pipe(map((n) => n + 1));
  protected readonly time = toSignal(this.time$, { initialValue: 0 });
}
```

## Checks

- It starts at 0 | see "Seconds: 0"
- It follows the stream | wait for "Seconds: 2"
- Nobody subscribes by hand | code has "toSignal(" | code has no "subscribe("

## Hint

`toSignal(stream$, { initialValue: … })` as a field of the class.

## Why

`toSignal` subscribes at once and unsubscribes when the component is destroyed. A signal always has a value, so it needs an `initialValue`; without one, the type is `number | undefined`.
