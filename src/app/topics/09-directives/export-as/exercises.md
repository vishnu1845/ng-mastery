# Fix: No directive found with exportAs

The template wants to talk to the directive, and the compiler stops with NG8003. One line is missing.

## Code

```ts
import { Component, Directive, signal } from '@angular/core';

@Directive({
  selector: '[appToggle]',
})
export class Toggle {
  readonly open = signal(false);

  flip() {
    this.open.update((open) => !open);
  }
}

@Component({
  selector: 'app-root',
  imports: [Toggle],
  template: `
    <div appToggle #menu="toggle">
      <button (click)="menu.flip()">Menu</button>
      @if (menu.open()) {
        <p>Profile, Settings, Log out</p>
      }
    </div>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, Directive, signal } from '@angular/core';

@Directive({
  selector: '[appToggle]',
  exportAs: 'toggle',
})
export class Toggle {
  readonly open = signal(false);

  flip() {
    this.open.update((open) => !open);
  }
}

@Component({
  selector: 'app-root',
  imports: [Toggle],
  template: `
    <div appToggle #menu="toggle">
      <button (click)="menu.flip()">Menu</button>
      @if (menu.open()) {
        <p>Profile, Settings, Log out</p>
      }
    </div>
  `,
})
export class App {}
```

## Checks

- The menu opens and closes | don't see "Settings" | click "Menu" | see "Settings" | click "Menu" | don't see "Settings"

## Hint

`#menu` alone is the `<div>`. `#menu="toggle"` asks for a directive with that public name. Where does a directive say its public name?

## Why

`exportAs` gives a directive a name for templates. Without it, a `#ref` on that element can only be the element itself. `#form="ngForm"` works the same way.
