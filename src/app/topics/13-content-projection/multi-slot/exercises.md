# Fix: The title in the wrong place

The dialog shows the title at the bottom. Send the parent's `<h2>` into the header, and everything else into the body.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-dialog',
  template: `
    <header></header>
    <main><ng-content /></main>
  `,
})
export class Dialog {}

@Component({
  selector: 'app-root',
  imports: [Dialog],
  template: `
    <app-dialog>
      <p>All your notes will be gone.</p>
      <h2>Delete the notes?</h2>
    </app-dialog>
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-dialog',
  template: `
    <header><ng-content select="h2" /></header>
    <main><ng-content /></main>
  `,
})
export class Dialog {}

@Component({
  selector: 'app-root',
  imports: [Dialog],
  template: `
    <app-dialog>
      <p>All your notes will be gone.</p>
      <h2>Delete the notes?</h2>
    </app-dialog>
  `,
})
export class App {}
```

## Checks

- The title is in the header | "header" says "Delete the notes?"
- The text is in the body | "main" says "All your notes will be gone."

## Hint

A component can have several `<ng-content>`. `select` takes a CSS selector and says who goes there.

## Why

Every piece of content goes to the first slot whose `select` matches, and the slot without `select` takes the rest. The order in which the parent wrote it doesn't matter.
