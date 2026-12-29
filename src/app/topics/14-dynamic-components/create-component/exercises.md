# Write: A message made in code

"Notify" should put a new `Toast` on the page. Nobody wrote `<app-toast>` in the template: create it in the class.

## Code

```ts
import { Component, inject, ViewContainerRef } from '@angular/core';

@Component({ selector: 'app-toast', template: `<p>Saved!</p>` })
export class Toast {}

@Component({
  selector: 'app-root',
  template: `<button (click)="notify()">Notify</button>`,
})
export class App {
  private readonly container = inject(ViewContainerRef);

  notify() {}
}
```

## Solution

```ts
import { Component, inject, ViewContainerRef } from '@angular/core';

@Component({ selector: 'app-toast', template: `<p>Saved!</p>` })
export class Toast {}

@Component({
  selector: 'app-root',
  template: `<button (click)="notify()">Notify</button>`,
})
export class App {
  private readonly container = inject(ViewContainerRef);

  notify() {
    this.container.createComponent(Toast);
  }
}
```

## Checks

- Nothing at the start, a toast after the click | 0 of "app-toast" | click "Notify" | see "Saved!"
- Every click makes a new one | click "Notify" 3 times | 3 of "app-toast"

## Hint

`ViewContainerRef` is a place on the page where you can put components. Its method is called `createComponent()`.

## Why

`createComponent()` creates the component, puts it next to the host element and gives you a `ComponentRef`. With that you can set inputs (`setInput`) or remove it (`destroy`).
