# Write: A search with both

The text is a **signal**, the waiting is a job for **RxJS**, and the result is a signal again. Search 300 ms after the last letter.

## Code

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, delay, of, switchMap } from 'rxjs';

const search = (text: string) => {
  console.log('search', text);
  return of(text ? `Found: ${text}` : 'Type something').pipe(delay(20));
};

@Component({
  selector: 'app-root',
  template: `
    <label>Search <input (input)="text.set($event.target.value)" /></label>
    <p>{{ result() }}</p>
  `,
})
export class App {
  protected readonly text = signal('');
  protected readonly result = signal('Type something');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, delay, of, switchMap } from 'rxjs';

const search = (text: string) => {
  console.log('search', text);
  return of(text ? `Found: ${text}` : 'Type something').pipe(delay(20));
};

@Component({
  selector: 'app-root',
  template: `
    <label>Search <input (input)="text.set($event.target.value)" /></label>
    <p>{{ result() }}</p>
  `,
})
export class App {
  protected readonly text = signal('');
  protected readonly result = toSignal(
    toObservable(this.text).pipe(
      debounceTime(300),
      switchMap((text) => search(text)),
    ),
    { initialValue: 'Type something' },
  );
}
```

## Checks

- The result shows up | type "Bleach" in "Search" | wait for "Found: Bleach"
- Fast typing searches once | type "B" in "Search" | type "Bl" in "Search" | type "Ble" in "Search" | wait for "Found: Ble" | log "search Ble"

## Hint

`toObservable(this.text)` goes into the stream, `toSignal(…, { initialValue })` comes out of it. Between them: `debounceTime` and `switchMap`.

## Why

Signals are for **what is now**, RxJS is for **when**. The page only sees signals, and the timing stays in one small pipe between the two bridges.
