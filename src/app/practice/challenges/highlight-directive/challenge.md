## Task

Write a directive that colors its element's background while the mouse is over it: `<p appHighlight="gold">`. Without a value the color is **yellow**. When the mouse leaves, the color goes away.

Use the `host` object of the decorator for the events and the style.

## Starter

```ts
import { Component, Directive } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
})
export class Highlight {}

@Component({
  selector: 'app-root',
  imports: [Highlight],
  template: `
    <p id="a" appHighlight="gold">Hover me: gold</p>
    <p id="b" appHighlight>Hover me: yellow</p>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed, Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'over.set(true)',
    '(mouseleave)': 'over.set(false)',
    '[style.background-color]': 'background()',
  },
})
export class Highlight {
  readonly appHighlight = input('');
  readonly over = signal(false);
  readonly background = computed(() => (this.over() ? this.appHighlight() || 'yellow' : null));
}

@Component({
  selector: 'app-root',
  imports: [Highlight],
  template: `
    <p id="a" appHighlight="gold">Hover me: gold</p>
    <p id="b" appHighlight>Hover me: yellow</p>
  `,
})
export class App {}
```

## Hints

1. An input with the same name as the selector takes the value: `readonly appHighlight = input('');`.
2. `host: { '(mouseenter)': 'over.set(true)', '(mouseleave)': 'over.set(false)' }` listens on the element itself.
3. `'[style.background-color]': 'background()'` binds the style. A `null` value removes it.

## Why it works

A directive adds behaviour to an element that already exists, without a template of its own. The `host` object is where it listens and binds, and Angular removes the listeners for you. Writing `appHighlight` with no value passes an empty string, which is why the fallback uses `||`.
