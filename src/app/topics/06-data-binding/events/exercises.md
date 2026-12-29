# Write: A greeting that follows the typing

While you type a name, the page shows `Hello, …!`. Listen to the input's event and take the text from `$event`. No FormsModule.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>Name <input /></label>
    <p>Hello, {{ name() }}!</p>
  `,
})
export class App {
  name = signal('stranger');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>Name <input (input)="name.set($event.target.value)" /></label>
    <p>Hello, {{ name() }}!</p>
  `,
})
export class App {
  name = signal('stranger');
}
```

## Checks

- The greeting follows the input | see "Hello, stranger!" | type "Mikasa" in "Name" | see "Hello, Mikasa!"

## Hint

The event is called `input`, and it fires on every letter. `$event` is the browser's event, so the text is in `$event.target.value`.

## Why

`(input)` listens to the real DOM event, and `$event` is that event. On an `<input>`, Angular even knows the type of `$event.target`, so you need no cast.
