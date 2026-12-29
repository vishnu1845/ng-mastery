# Write: *appIf, by hand

Finish the directive, so `*appIf` shows its content when the value is true and removes it when it is false. This is how `*ngIf` works inside.

## Code

```ts
import {
  Component,
  Directive,
  effect,
  inject,
  input,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

@Directive({ selector: '[appIf]' })
export class AppIf {
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  readonly appIf = input.required<boolean>();

  constructor() {
    effect(() => {
      // use this.container and this.template
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [AppIf],
  template: `
    <button (click)="open.set(!open())">Toggle</button>
    <p *appIf="open()">Secret scroll</p>
  `,
})
export class App {
  open = signal(false);
}
```

## Solution

```ts
import {
  Component,
  Directive,
  effect,
  inject,
  input,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

@Directive({ selector: '[appIf]' })
export class AppIf {
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  readonly appIf = input.required<boolean>();

  constructor() {
    effect(() => {
      this.container.clear();
      if (this.appIf()) this.container.createEmbeddedView(this.template);
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [AppIf],
  template: `
    <button (click)="open.set(!open())">Toggle</button>
    <p *appIf="open()">Secret scroll</p>
  `,
})
export class App {
  open = signal(false);
}
```

## Checks

- It is closed at the start, and opens | don't see "Secret scroll" | click "Toggle" | see "Secret scroll"
- It closes again, and never shows twice | click "Toggle" 3 times | 1 of "p" | click "Toggle" | 0 of "p"

## Hint

`createEmbeddedView(this.template)` puts the content on the page, `clear()` takes everything away.

## Why

The star wraps the element in an `<ng-template>`. The directive gets that template and the place where it stood, and decides when to stamp it. That is all a structural directive is.
