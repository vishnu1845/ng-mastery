# Fix: The choice that is no longer there

Pick "Pickup", then switch to "Digital". The page still says "Pickup", which digital goods don't have. The choice must go back to the **first** option when the list changes.

## Code

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (option of options(); track option) {
      <button (click)="choice.set(option)">{{ option }}</button>
    }
    <button (click)="digital.set(true)">Digital goods</button>
    <p>Chosen: {{ choice() }}</p>
  `,
})
export class App {
  digital = signal(false);
  options = computed(() => (this.digital() ? ['Email', 'Download'] : ['Post', 'Pickup']));
  choice = signal(this.options()[0]);
}
```

## Solution

```ts
import { Component, computed, linkedSignal, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (option of options(); track option) {
      <button (click)="choice.set(option)">{{ option }}</button>
    }
    <button (click)="digital.set(true)">Digital goods</button>
    <p>Chosen: {{ choice() }}</p>
  `,
})
export class App {
  digital = signal(false);
  options = computed(() => (this.digital() ? ['Email', 'Download'] : ['Post', 'Pickup']));
  choice = linkedSignal(() => this.options()[0]);
}
```

## Checks

- You can still choose | see "Chosen: Post" | click "Pickup" | see "Chosen: Pickup"
- A new list starts with its first option | click "Pickup" | click "Digital goods" | see "Chosen: Email"

## Hint

You need a signal you can `set`, that also resets by itself. It lies between `signal` and `computed`.

## Why

`computed()` would follow the list, but nobody could choose. `signal()` lets you choose, but never resets. `linkedSignal()` does both: writable, and worked out again when its source changes.
