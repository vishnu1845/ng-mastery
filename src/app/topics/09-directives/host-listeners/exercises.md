# Fix: The directive that never hears a click

`appCopy` should log what it copied, but a click does nothing. Fix the `host` binding.

## Code

```ts
import { Component, Directive, input } from '@angular/core';

@Directive({
  selector: '[appCopy]',
  host: {
    '[click]': 'copy()',
  },
})
export class Copy {
  readonly appCopy = input('');

  copy() {
    console.log('copied', this.appCopy());
  }
}

@Component({
  selector: 'app-root',
  imports: [Copy],
  template: `<button appCopy="ABC-123">Copy the code</button>`,
})
export class App {}
```

## Solution

```ts
import { Component, Directive, input } from '@angular/core';

@Directive({
  selector: '[appCopy]',
  host: {
    '(click)': 'copy()',
  },
})
export class Copy {
  readonly appCopy = input('');

  copy() {
    console.log('copied', this.appCopy());
  }
}

@Component({
  selector: 'app-root',
  imports: [Copy],
  template: `<button appCopy="ABC-123">Copy the code</button>`,
})
export class App {}
```

## Checks

- A click logs the code | click "Copy the code" | log "copied ABC-123"

## Hint

`[ ]` sets something on the element. What do you write to listen to it?

## Why

The keys in `host` follow the rules of a template: `[x]` writes a property, `(x)` listens to an event. With `[click]`, Angular called `copy()` while it rendered and tried to store the result, and nothing listened to clicks.
