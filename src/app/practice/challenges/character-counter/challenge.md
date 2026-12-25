## Task

A post can have at most **50 characters**. Show how many are left while the user types, and don't let them publish an empty or a too long post. After publishing, the post appears below and the box is empty again.

## Starter

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="post">Your post</label>
    <textarea id="post" rows="3"></textarea>
    <p>50 left</p>
    <button>Publish</button>

    <p>Last post: <span class="last"></span></p>
  `,
})
export class App {
  readonly max = 50;
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <label for="post">Your post</label>
    <textarea id="post" rows="3" [(ngModel)]="text"></textarea>
    <p [class.error]="left() < 0">{{ left() }} left</p>
    <button [disabled]="!text().trim() || left() < 0" (click)="publish()">Publish</button>

    <p>
      Last post: <span class="last">{{ last() }}</span>
    </p>
  `,
})
export class App {
  readonly max = 50;
  readonly text = signal('');
  readonly last = signal('');
  readonly left = computed(() => this.max - this.text().length);

  publish(): void {
    this.last.set(this.text());
    this.text.set('');
  }
}
```

## Hints

1. Keep the text in a signal. `[(ngModel)]="text"` (with `FormsModule` in `imports`) connects it both ways.
2. The number left is `computed(() => this.max - this.text().length)`.
3. `[disabled]="!text().trim() || left() < 0"` covers both the empty and the too long post.

## Why it works

`[(ngModel)]` writes to the signal while the user types, and writes back to the box when you set the signal, which is why `text.set('')` empties it. Everything else is worked out from that one signal, so the count and the button can't disagree.
