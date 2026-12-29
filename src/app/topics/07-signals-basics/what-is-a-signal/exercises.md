# Write: A like button that counts

Make `likes` a **signal** that starts at 0. Show it in the template, and add one on every click.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Likes: 0</p>
    <button (click)="like()">Like</button>
  `,
})
export class App {
  // likes = …

  like() {}
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Likes: {{ likes() }}</p>
    <button (click)="like()">Like</button>
  `,
})
export class App {
  likes = signal(0);

  like() {
    this.likes.update((likes) => likes + 1);
  }
}
```

## Checks

- The page starts with 0 likes, and every click adds one | see "Likes: 0" | click "Like" 3 times | see "Likes: 3"
- `likes` is a signal | code has "signal(0)"

## Hint

Three steps: `likes = signal(0)`, read it with brackets in the template, `{{ likes() }}`, and change it with `this.likes.update(…)`.

## Why

The template reads `likes()`, so Angular knows this page depends on it. When the signal changes, Angular refreshes the page by itself.

# Predict: A total made from a signal

What does the console show?

## Code

```ts
import { signal } from '@angular/core';

const price = signal(100);
const total = price() * 2;

price.set(500);
console.log(total);
```

## Answers

- [ ] 1000
- [x] 200
- [ ] 500

## Checks

- log "200"

## Why

`price()` reads the value **at that moment**, so `total` is just the number 200. It knows nothing about the signal. For a value that follows the signal, use `computed()`.
