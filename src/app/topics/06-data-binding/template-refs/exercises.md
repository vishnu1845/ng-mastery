# Write: Read the box only on click

"Save" shows the text of the box. Read the box with a **template reference**, only at the click. While you type, nothing changes.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>Email <input /></label>
    <button>Save</button>
    <p>Saved: {{ saved() }}</p>
  `,
})
export class App {
  saved = signal('nothing');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>Email <input #email /></label>
    <button (click)="saved.set(email.value)">Save</button>
    <p>Saved: {{ saved() }}</p>
  `,
})
export class App {
  saved = signal('nothing');
}
```

## Checks

- Typing alone saves nothing | type "zoro@mail.jp" in "Email" | see "Saved: nothing"
- "Save" shows the text of the box | type "zoro@mail.jp" in "Email" | click "Save" | see "Saved: zoro@mail.jp"

## Hint

`#email` on the input gives the element a name in the template. A click handler can pass `email.value` on.

## Why

`#email` is the real `<input>` element, so `email.value` is always the current text. When you need a value only at one moment, this is simpler than two-way binding.
