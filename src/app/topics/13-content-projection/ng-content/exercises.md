# Write: A card for any content

`<app-card>` draws a frame, but what the parent writes between its tags is lost. Show it, under the title.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `<h3>Card</h3>`,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `
    <app-card>
      <p>Tanjiro never gives up</p>
    </app-card>
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `<h3>Card</h3>
    <ng-content />`,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `
    <app-card>
      <p>Tanjiro never gives up</p>
    </app-card>
  `,
})
export class App {}
```

## Checks

- The content is on the page, inside the card | see "Tanjiro never gives up" | 1 of "app-card p"

## Hint

One tag in the card's template says where the parent's content goes.

## Why

`<ng-content />` is a hole that the parent fills. The card decides **where** the content goes, the parent decides **what** it is, so one card works for text, images and forms.
