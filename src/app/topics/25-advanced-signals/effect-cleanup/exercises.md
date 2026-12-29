# Fix: The rooms nobody leaves

Every time the room changes, the page joins the new one and forgets the old one. Leave the old room **before** the effect runs again.

## Code

```ts
import { Component, effect, signal } from '@angular/core';

/** Joins a chat room, and returns the function that leaves it. */
function join(room: string) {
  console.log('join', room);
  return () => console.log('leave', room);
}

@Component({
  selector: 'app-root',
  template: `<button (click)="room.set('Leaf')">Go to Leaf</button>`,
})
export class App {
  room = signal('Sand');

  constructor() {
    effect(() => {
      join(this.room());
    });
  }
}
```

## Solution

```ts
import { Component, effect, signal } from '@angular/core';

/** Joins a chat room, and returns the function that leaves it. */
function join(room: string) {
  console.log('join', room);
  return () => console.log('leave', room);
}

@Component({
  selector: 'app-root',
  template: `<button (click)="room.set('Leaf')">Go to Leaf</button>`,
})
export class App {
  room = signal('Sand');

  constructor() {
    effect((onCleanup) => {
      onCleanup(join(this.room()));
    });
  }
}
```

## Checks

- The old room is left before the new one is joined | click "Go to Leaf" | log "join Sand, leave Sand, join Leaf"

## Hint

The effect's function gets an argument: a function that takes your cleanup. `join()` already returns one.

## Why

`onCleanup` runs before the effect runs again, and when the component is destroyed. Everything you start in an effect, like a timer, a socket or a listener, needs one.
