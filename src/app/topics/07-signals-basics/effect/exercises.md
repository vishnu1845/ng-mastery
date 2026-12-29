# Write: Unread messages in the page title

Keep the browser tab's title in step with `unread`: `Inbox (3)` when there are 3 unread messages. The title is outside Angular, so this is a job for an **effect**.

## Code

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Unread: {{ unread() }}</p>
    <button (click)="unread.set(unread() + 1)">New message</button>
  `,
})
export class App {
  unread = signal(3);

  constructor() {
    // document.title = …
  }
}
```

## Solution

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Unread: {{ unread() }}</p>
    <button (click)="unread.set(unread() + 1)">New message</button>
  `,
})
export class App {
  unread = signal(3);

  constructor() {
    effect(() => {
      document.title = `Inbox (${this.unread()})`;
    });
  }
}
```

## Checks

- The title is right when the page opens | title is "Inbox (3)"
- The title follows every new message | click "New message" 2 times | title is "Inbox (5)"

## Hint

`effect(() => { … })` in the constructor. Read `this.unread()` inside it, and the effect runs again whenever that signal changes.

## Why

An effect runs once at the start, then again when a signal it read changes. It is the right tool here because nothing in Angular needs the value: we only **do** something with it.

# Predict: Three changes in one click

The page opens, then you click the button once. What does the console show?

## Code

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<button (click)="levelUp()">Level up</button>`,
})
export class App {
  level = signal(0);

  constructor() {
    effect(() => console.log('level', this.level()));
  }

  levelUp() {
    this.level.set(1);
    this.level.set(2);
    this.level.set(3);
  }
}
```

## Answers

- [ ] `level 0`, `level 1`, `level 2`, `level 3`
- [ ] `level 3`
- [x] `level 0`, `level 3`

## Checks

- click "Level up" | log "level 0, level 3"

## Why

The effect runs once when the page opens. After the click it does not run in between: Angular runs effects **later**, when the click handler has finished, and then it sees only the last value.
