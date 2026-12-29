# Fix: The card that has no border

The styles of the card never show up. Find out why, and fix the selector in `styles`.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `<p>One Piece</p>`,
  styles: `
    app-card {
      display: block;
      color: orange;
    }
  `,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `<app-card />`,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `<p>One Piece</p>`,
  styles: `
    :host {
      display: block;
      color: orange;
    }
  `,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `<app-card />`,
})
export class App {}
```

## Checks

- The card is orange, and a block | style color of "app-card" is "rgb(255, 165, 0)" | style display of "app-card" is "block"

## Hint

The styles of a component only reach the elements **inside** its template. The `<app-card>` tag itself is outside. There is a special selector for it.

## Why

`<app-card>` is written in the template of `App`, so the card's own styles don't match it by name. `:host` means "the element I sit on". Custom elements are inline by default, so `display: block` is almost always the first line.
