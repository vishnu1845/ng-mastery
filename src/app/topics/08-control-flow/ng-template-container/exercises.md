# Predict: A template nobody uses

What does the page show?

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <ng-template>
      <p>One</p>
    </ng-template>
    <ng-container>
      <p>Two</p>
    </ng-container>
  `,
})
export class App {}
```

## Answers

- [ ] One and Two
- [ ] Only One
- [x] Only Two
- [ ] Nothing

## Checks

- see "Two" | don't see "One" | 0 of "ng-container"

## Why

`<ng-template>` is a recipe: it shows nothing until somebody uses it, for example `ngTemplateOutlet`. `<ng-container>` shows its content, but leaves no element of its own on the page.
