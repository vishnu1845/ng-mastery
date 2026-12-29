# Fix: "app-hero-card is not a known element"

The compiler stops with this error, but `HeroCard` is right there in the file. What is missing?

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-hero-card',
  template: `<p>Hello, I am Luffy</p>`,
})
export class HeroCard {}

@Component({
  selector: 'app-root',
  template: `<app-hero-card />`,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-hero-card',
  template: `<p>Hello, I am Luffy</p>`,
})
export class HeroCard {}

@Component({
  selector: 'app-root',
  imports: [HeroCard],
  template: `<app-hero-card />`,
})
export class App {}
```

## Checks

- The page shows the card | see "Hello, I am Luffy"
- The card is its own element | 1 of "app-hero-card"

## Hint

A template knows only the components that its own component imports. Look at the metadata of `App`.

## Why

A standalone component lists everything its template uses in `imports`. Being in the same file, or even in the same folder, means nothing to the template.
