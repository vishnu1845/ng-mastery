## Task

Show the questions as an accordion:

- A click on a question shows its answer; another click hides it
- Opening one **closes** the other
- Each question button tells screen readers its state with `aria-expanded`

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: ``,
})
export class App {
  readonly items = [
    { question: 'What is a signal?', answer: 'A value that tells Angular when it changes.' },
    { question: 'What is a pipe?', answer: 'A function that formats a value in the template.' },
    { question: 'What is a guard?', answer: 'A check before a route opens.' },
  ];
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (item of items; track item.question; let i = $index) {
      <h3>
        <button [attr.aria-expanded]="open() === i" (click)="open.set(open() === i ? -1 : i)">
          {{ item.question }}
        </button>
      </h3>
      @if (open() === i) {
        <p>{{ item.answer }}</p>
      }
    }
  `,
})
export class App {
  readonly items = [
    { question: 'What is a signal?', answer: 'A value that tells Angular when it changes.' },
    { question: 'What is a pipe?', answer: 'A function that formats a value in the template.' },
    { question: 'What is a guard?', answer: 'A check before a route opens.' },
  ];

  /** The index of the open item, -1 when all are closed. */
  readonly open = signal(-1);
}
```

## Hints

1. Don't give every item its own `open` flag. How many can be open? One. So one signal is enough.
2. `open = signal(-1)` holds the index of the open item, and `-1` means none.
3. The click: `open.set(open() === i ? -1 : i)`.

## Why it works

With a flag on each item you must close all the others on every click, and one day somebody forgets. With one index, "two open at once" is impossible. Choosing state that can't be wrong is the whole trick of this task. When many may be open, use a `Set` of indexes.
