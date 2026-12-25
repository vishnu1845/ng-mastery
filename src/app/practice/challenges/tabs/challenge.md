## Task

Build tabs from the `tabs` data:

- One button with `role="tab"` for each, inside a `role="tablist"`. The open one has `aria-selected="true"`, the others `"false"`
- The text of the open tab in one element with `role="tabpanel"`
- The **arrow keys** left and right open the previous or next tab, and go around at the ends

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: ``,
})
export class App {
  readonly tabs = [
    { title: 'Story', text: 'A boy with a fox inside.' },
    { title: 'Cast', text: 'Naruto, Sasuke, Sakura.' },
    { title: 'Reviews', text: 'Ten out of ten.' },
  ];
}
```

## Solution

```ts
import { Component, ElementRef, signal, viewChildren } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div role="tablist" aria-label="About the show">
      @for (tab of tabs; track tab.title; let i = $index) {
        <button
          #tabButton
          role="tab"
          [attr.aria-selected]="i === open()"
          [tabindex]="i === open() ? 0 : -1"
          (click)="open.set(i)"
          (keydown.arrowRight)="move(1)"
          (keydown.arrowLeft)="move(-1)"
        >
          {{ tab.title }}
        </button>
      }
    </div>
    <div role="tabpanel">{{ tabs[open()].text }}</div>
  `,
})
export class App {
  readonly tabs = [
    { title: 'Story', text: 'A boy with a fox inside.' },
    { title: 'Cast', text: 'Naruto, Sasuke, Sakura.' },
    { title: 'Reviews', text: 'Ten out of ten.' },
  ];
  readonly open = signal(0);
  private readonly buttons = viewChildren<ElementRef<HTMLElement>>('tabButton');

  move(step: number): void {
    this.open.update((index) => (index + step + this.tabs.length) % this.tabs.length);
    this.buttons()[this.open()].nativeElement.focus();
  }
}
```

## Hints

1. One number is the whole state: `open = signal(0)`. Everything else compares with it.
2. `aria-selected` is an attribute, so bind it with `[attr.aria-selected]="i === open()"`.
3. `(keydown.arrowRight)="move(1)"`, and go around with `(index + step + length) % length`. Move the focus to the new tab too.

## Why it works

Anybody can switch a panel. What makes this answer strong is the behaviour people expect from tabs: roles for screen readers, one Tab stop for the whole row (`tabindex="-1"` on the closed ones), and arrow keys inside it. In a real project, Angular Aria's tabs give you this.
