# Write: Enter sends, Escape clears

Enter adds the message to the list and empties the box. Escape only empties the box. Use key filters, not `event.key === …`.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>Message <input #box /></label>
    @for (message of messages(); track $index) {
      <p>{{ message }}</p>
    }
  `,
})
export class App {
  messages = signal<string[]>([]);

  send(box: HTMLInputElement) {
    this.messages.update((all) => [...all, box.value]);
    box.value = '';
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>
      Message
      <input #box (keydown.enter)="send(box)" (keydown.escape)="box.value = ''" />
    </label>
    @for (message of messages(); track $index) {
      <p>{{ message }}</p>
    }
  `,
})
export class App {
  messages = signal<string[]>([]);

  send(box: HTMLInputElement) {
    this.messages.update((all) => [...all, box.value]);
    box.value = '';
  }
}
```

## Checks

- Enter sends the message and empties the box | type "Hi Zoro" in "Message" | press "Enter" | see "Hi Zoro" | "Message" holds ""
- Escape empties the box and sends nothing | type "Oops" in "Message" | press "Escape" | "Message" holds "" | 0 of "p"
- Other keys do nothing | type "Hi" in "Message" | press "a" | "Message" holds "Hi" | 0 of "p"

## Hint

The filter goes after the event name: `(keydown.enter)`. The box is a template reference, so you can use it in the binding: `box.value`.

## Why

`(keydown.enter)` runs only for that key, so the handler stays clean. Use `keydown`, not `keyup`, when you may want to stop the key's normal work.
