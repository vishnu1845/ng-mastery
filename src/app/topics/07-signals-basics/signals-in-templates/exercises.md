# Fix: The page shows [Signal: 12]

Something small is missing in this template. Fix it so the page shows the number.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Mikasa</h1>
    <p>Followers: {{ followers }}</p>
    <button (click)="followers.set(followers() + 1)">Follow</button>
  `,
})
export class App {
  followers = signal(12);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Mikasa</h1>
    <p>Followers: {{ followers() }}</p>
    <button (click)="followers.set(followers() + 1)">Follow</button>
  `,
})
export class App {
  followers = signal(12);
}
```

## Checks

- The page shows the number | see "Followers: 12" | don't see "[Signal"
- It follows every click | click "Follow" | see "Followers: 13"

## Hint

Look at what the compiler says after a run: it names the line. A signal is a function, so reading it needs `()`.

## Why

`followers` is the signal itself, the box. `followers()` is the value inside. Calling it is also what tells Angular that this template depends on it.

# Write: Hello, or please log in

`user` is `null` until somebody logs in. Show `Hello Zoro` when there is a user, and `Please log in` when there is none. Read the signal once, with `@if (…; as …)`.

## Code

```ts
import { Component, signal } from '@angular/core';

interface User {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <!-- your @if here -->

    <button (click)="user.set({ name: 'Zoro' })">Log in</button>
    <button (click)="user.set(null)">Log out</button>
  `,
})
export class App {
  user = signal<User | null>(null);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

interface User {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    @if (user(); as person) {
      <p>Hello {{ person.name }}</p>
    } @else {
      <p>Please log in</p>
    }

    <button (click)="user.set({ name: 'Zoro' })">Log in</button>
    <button (click)="user.set(null)">Log out</button>
  `,
})
export class App {
  user = signal<User | null>(null);
}
```

## Checks

- Nobody is logged in at the start | see "Please log in" | don't see "Hello"
- After "Log in" it says hello | click "Log in" | see "Hello Zoro" | don't see "Please log in"
- After "Log out" it asks again | click "Log in" | click "Log out" | see "Please log in"

## Hint

`@if (user(); as person) { … } @else { … }`. Inside the first block, `person` can't be null.

## Why

`as person` keeps the value of one read. In the block, TypeScript knows it is a `User`, so `person.name` needs no `?.`.
