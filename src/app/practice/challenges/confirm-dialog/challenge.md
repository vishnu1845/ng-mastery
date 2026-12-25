## Task

Build a reusable `app-confirm` dialog. "Delete" opens it with a question that names the item; the row goes away only after **Yes, delete**.

- "Cancel", the **Escape** key and a click on the dark backdrop (class `backdrop`) close it without deleting
- The box has `role="dialog"`, and the parent passes the question in
- When it opens, "Cancel" gets the focus

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-confirm',
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgb(0 0 0 / 0.6);
    }
  `,
  template: `
    <div class="backdrop">
      <div class="card" role="dialog" aria-modal="true"></div>
    </div>
  `,
})
export class Confirm {}

@Component({
  selector: 'app-root',
  template: `
    @for (item of items(); track item) {
      <p>{{ item }} <button>Delete</button></p>
    } @empty {
      <p>All gone</p>
    }
  `,
})
export class App {
  readonly items = signal(['Old scroll']);
}
```

## Solution

```ts
import {
  afterNextRender,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-confirm',
  host: { '(document:keydown.escape)': 'closed.emit(false)' },
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgb(0 0 0 / 0.6);
    }
  `,
  template: `
    <div class="backdrop" (click)="closed.emit(false)">
      <div
        class="card"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="question()"
        (click)="$event.stopPropagation()"
      >
        <p>{{ question() }}</p>
        <button #cancel (click)="closed.emit(false)">Cancel</button>
        <button (click)="closed.emit(true)">Yes, delete</button>
      </div>
    </div>
  `,
})
export class Confirm {
  readonly question = input.required<string>();
  /** true for yes, false for every other way out. */
  readonly closed = output<boolean>();
  private readonly cancel = viewChild.required<ElementRef<HTMLButtonElement>>('cancel');

  constructor() {
    afterNextRender(() => this.cancel().nativeElement.focus());
  }
}

@Component({
  selector: 'app-root',
  imports: [Confirm],
  template: `
    @for (item of items(); track item) {
      <p>{{ item }} <button (click)="asking.set(item)">Delete</button></p>
    } @empty {
      <p>All gone</p>
    }

    @if (asking(); as item) {
      <app-confirm [question]="'Delete ' + item + '?'" (closed)="answer(item, $event)" />
    }
  `,
})
export class App {
  readonly items = signal(['Old scroll']);
  readonly asking = signal('');

  answer(item: string, yes: boolean): void {
    this.asking.set('');
    if (yes) this.items.update((items) => items.filter((other) => other !== item));
  }
}
```

## Hints

1. The parent decides if the dialog exists: `@if (asking(); as item) { <app-confirm … /> }`. The dialog only reports the answer through one output.
2. `host: { '(document:keydown.escape)': 'closed.emit(false)' }` catches Escape anywhere on the page.
3. A click inside the box also reaches the backdrop. Stop it with `(click)="$event.stopPropagation()"`. Set the focus in `afterNextRender()`.

## Why it works

One output with yes or no keeps the dialog reusable: it knows nothing about deleting. Focus and Escape are what people with a keyboard need, and what interviewers check next. In a real app, the native `<dialog>` element or the CDK's Dialog also keeps the focus inside for you.
