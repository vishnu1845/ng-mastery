# Fix: The toast that says nothing

The toast appears, but its text is empty. An input is a read-only signal, so `toast.instance.text.set(…)` doesn't exist. Set it the right way.

## Code

```ts
import { Component, inject, input, ViewContainerRef } from '@angular/core';

@Component({ selector: 'app-toast', template: `<p>Toast: {{ text() }}</p>` })
export class Toast {
  readonly text = input('');
}

@Component({
  selector: 'app-root',
  template: `<button (click)="notify()">Notify</button>`,
})
export class App {
  private readonly container = inject(ViewContainerRef);

  notify() {
    const toast = this.container.createComponent(Toast);
    // give it the text "Saved"
  }
}
```

## Solution

```ts
import { Component, inject, input, ViewContainerRef } from '@angular/core';

@Component({ selector: 'app-toast', template: `<p>Toast: {{ text() }}</p>` })
export class Toast {
  readonly text = input('');
}

@Component({
  selector: 'app-root',
  template: `<button (click)="notify()">Notify</button>`,
})
export class App {
  private readonly container = inject(ViewContainerRef);

  notify() {
    const toast = this.container.createComponent(Toast);
    toast.setInput('text', 'Saved');
  }
}
```

## Checks

- The toast says "Saved" | click "Notify" | see "Toast: Saved"

## Hint

The `ComponentRef` you get back has a method for inputs. It takes the name and the value.

## Why

`setInput()` does what a template binding does: it sets the input and marks the component for refresh. When all inputs are known at the start, `createComponent(Toast, { bindings: [inputBinding('text', () => 'Saved')] })` works too.
