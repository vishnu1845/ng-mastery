## Task

Build the box for a login code: 6 inputs named "Digit 1" to "Digit 6" (`aria-label`).

- Typing a digit moves the focus to the next box. Anything that isn't a digit is refused
- **Backspace** in an empty box goes back to the one before and empties it
- **Pasting** `123456` fills all boxes
- When all six are filled, show **Code: 123456**

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  styles: `
    input {
      width: 40px;
      text-align: center;
    }
  `,
  template: `<h1>Enter your code</h1>`,
})
export class App {}
```

## Solution

```ts
import { Component, computed, ElementRef, signal, viewChildren } from '@angular/core';

const LENGTH = 6;

@Component({
  selector: 'app-root',
  styles: `
    input {
      width: 40px;
      text-align: center;
    }
  `,
  template: `
    <h1>Enter your code</h1>
    @for (digit of digits(); track $index; let i = $index) {
      <input
        #box
        inputmode="numeric"
        autocomplete="one-time-code"
        [attr.aria-label]="'Digit ' + (i + 1)"
        [value]="digit"
        (input)="type(i, box)"
        (keydown.backspace)="back(i, $event)"
        (paste)="paste($event)"
      />
    }
    @if (code().length === 6) {
      <p>Code: {{ code() }}</p>
    }
  `,
})
export class App {
  readonly digits = signal<string[]>(Array(LENGTH).fill(''));
  readonly code = computed(() => this.digits().join(''));
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  type(index: number, box: HTMLInputElement): void {
    const digit = box.value.replace(/\D/g, '').slice(-1);
    box.value = digit;
    this.set(index, digit);
    if (digit) this.focus(index + 1);
  }

  back(index: number, event: Event): void {
    if (this.digits()[index] || index === 0) return;
    event.preventDefault();
    this.set(index - 1, '');
    this.focus(index - 1);
  }

  paste(event: ClipboardEvent): void {
    event.preventDefault();
    const text = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, LENGTH) ?? '';
    this.digits.set(Array.from({ length: LENGTH }, (_, i) => text[i] ?? ''));
    this.focus(Math.min(text.length, LENGTH - 1));
  }

  private set(index: number, digit: string): void {
    this.digits.update((digits) => digits.map((old, i) => (i === index ? digit : old)));
  }

  private focus(index: number): void {
    this.boxes()[index]?.nativeElement.focus();
  }
}
```

## Hints

1. Keep an array of six texts in one signal and loop with `track $index`: here the position really is the identity.
2. Get the elements with `viewChildren<ElementRef<HTMLInputElement>>('box')`, then `boxes()[i + 1]?.nativeElement.focus()`.
3. Clean the text with `replace(/\D/g, '')`. When you refuse a letter, set `box.value` yourself: the signal didn't change, so Angular won't write to the box.

## Why it works

The hard part is the refused letter. The signal stays `''`, so nothing changes for Angular, but the browser has already put the letter in the box. When the page and your state can differ, you have to correct the element. Pasting matters most to users, because the code usually comes from a message.
