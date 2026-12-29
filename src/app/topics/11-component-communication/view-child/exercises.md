# Fix: Focus that comes too early

The page should open with the cursor in the search box, but it crashes: in the constructor the box does not exist yet. Move the code to the right moment.

## Code

```ts
import { afterNextRender, Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<label>Search <input #box /></label>`,
})
export class App {
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  constructor() {
    this.box().nativeElement.focus();
  }
}
```

## Solution

```ts
import { afterNextRender, Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<label>Search <input #box /></label>`,
})
export class App {
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  constructor() {
    afterNextRender(() => this.box().nativeElement.focus());
  }
}
```

## Checks

- The page opens without an error | no errors | see "Search"
- The box has the focus | 1 of "input:focus"

## Hint

The class is created first, its template after that. `afterNextRender()` runs a function when the template is on the page.

## Why

`viewChild()` finds something only after the view is rendered. `viewChild.required()` throws NG0951 before that. `afterNextRender()` waits for the first render, and it never runs on a server, where there is no focus.
