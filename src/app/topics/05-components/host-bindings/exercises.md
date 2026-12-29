# Write: A tag you can switch on

Clicking the `<app-tag>` element itself switches it on and off. While it is on, the element has the class `is-on`. Use the `host` property, not a wrapper element.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tag',
  template: `{{ on() ? 'On' : 'Off' }}`,
  host: {
    // your bindings here
  },
})
export class Tag {
  on = signal(false);

  toggle() {
    this.on.update((on) => !on);
  }
}

@Component({
  selector: 'app-root',
  imports: [Tag],
  template: `<app-tag role="button" />`,
})
export class App {}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tag',
  template: `{{ on() ? 'On' : 'Off' }}`,
  host: {
    '(click)': 'toggle()',
    '[class.is-on]': 'on()',
  },
})
export class Tag {
  on = signal(false);

  toggle() {
    this.on.update((on) => !on);
  }
}

@Component({
  selector: 'app-root',
  imports: [Tag],
  template: `<app-tag role="button" />`,
})
export class App {}
```

## Checks

- A click switches it on, the next one off | see "Off" | click "Off" | see "On" | click "On" | see "Off"
- The element has the class `is-on` only while it is on | 0 of "app-tag.is-on" | click "Off" | 1 of "app-tag.is-on"

## Hint

The keys are the same bindings as in a template, written as strings: `'(click)': 'toggle()'` and `'[class.name]': 'on()'`.

## Why

`host` binds to the component's own element, which has no place in its template. It replaces `@HostListener` and `@HostBinding`, and everything about the element is in one spot.
