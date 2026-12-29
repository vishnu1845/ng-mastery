# Fix: [object Object] instead of the heroes

`heroes$` is an Observable. Show the names, without a `subscribe()` in the class.

## Code

```ts
import { Component } from '@angular/core';
import { delay, of } from 'rxjs';

@Component({
  selector: 'app-root',
  template: ` <p>Heroes: {{ heroes$ }}</p> `,
})
export class App {
  heroes$ = of(['Goku', 'Vegeta']).pipe(delay(200));
}
```

## Solution

```ts
import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { delay, of } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  template: ` <p>Heroes: {{ heroes$ | async }}</p> `,
})
export class App {
  heroes$ = of(['Goku', 'Vegeta']).pipe(delay(200));
}
```

## Checks

- The names show up when they arrive | wait for "Goku,Vegeta"
- Nobody subscribes by hand | don't see "[object" | code has no "subscribe("

## Hint

There is a pipe that subscribes for you. It must be imported from `@angular/common`.

## Why

`async` subscribes when the page appears, shows the newest value, and unsubscribes when the component is destroyed. Until the first value arrives, it gives `null`, so the page shows nothing.
