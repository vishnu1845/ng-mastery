# Write: A card that comes with a tooltip

`Tooltip` already works. Make every `<app-card>` have it **by itself**, so `App` can write `<app-card tip="…" />` and import only `Card`.

## Code

```ts
import { Component, Directive, input } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  host: { '[title]': 'tip()' },
})
export class Tooltip {
  readonly tip = input('');
}

@Component({
  selector: 'app-card',
  template: `Rock Lee`,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `<app-card tip="Never gives up" />`,
})
export class App {}
```

## Solution

```ts
import { Component, Directive, input } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  host: { '[title]': 'tip()' },
})
export class Tooltip {
  readonly tip = input('');
}

@Component({
  selector: 'app-card',
  hostDirectives: [{ directive: Tooltip, inputs: ['tip'] }],
  template: `Rock Lee`,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `<app-card tip="Never gives up" />`,
})
export class App {}
```

## Checks

- The card has the tooltip | 1 of "app-card[title='Never gives up']" | see "Rock Lee"

## Hint

The metadata is called `hostDirectives`. Its inputs are private until you list them: `{ directive: …, inputs: […] }`.

## Why

A host directive sits on the component's own element without anybody writing it in a template. Inputs and outputs stay hidden unless you expose them, so the component decides what others can set.
