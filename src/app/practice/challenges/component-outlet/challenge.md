## Task

A dashboard gets its widgets from data, so the template can't know them. Show each widget of the current list with `*ngComponentOutlet`, and pass it its `inputs`. "Swap" turns the order around.

## Starter

```ts
import { Component, input, signal, Type } from '@angular/core';

@Component({ selector: 'app-score', template: `<p class="card">Score: {{ points() }}</p>` })
export class Score {
  readonly points = input(0);
}

@Component({ selector: 'app-note', template: `<p class="card">Note: {{ text() }}</p>` })
export class Note {
  readonly text = input('');
}

interface Widget {
  component: Type<unknown>;
  inputs: Record<string, unknown>;
}

@Component({
  selector: 'app-root',
  template: `
    <button>Swap</button>
    <!-- the widgets go here -->
  `,
})
export class App {
  readonly widgets = signal<Widget[]>([
    { component: Score, inputs: { points: 42 } },
    { component: Note, inputs: { text: 'Train more' } },
  ]);
}
```

## Solution

```ts
import { NgComponentOutlet } from '@angular/common';
import { Component, input, signal, Type } from '@angular/core';

@Component({ selector: 'app-score', template: `<p class="card">Score: {{ points() }}</p>` })
export class Score {
  readonly points = input(0);
}

@Component({ selector: 'app-note', template: `<p class="card">Note: {{ text() }}</p>` })
export class Note {
  readonly text = input('');
}

interface Widget {
  component: Type<unknown>;
  inputs: Record<string, unknown>;
}

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <button (click)="swap()">Swap</button>
    @for (widget of widgets(); track widget) {
      <ng-container *ngComponentOutlet="widget.component; inputs: widget.inputs" />
    }
  `,
})
export class App {
  readonly widgets = signal<Widget[]>([
    { component: Score, inputs: { points: 42 } },
    { component: Note, inputs: { text: 'Train more' } },
  ]);

  swap(): void {
    this.widgets.update((widgets) => [...widgets].reverse());
  }
}
```

## Hints

1. Import `NgComponentOutlet` from `@angular/common`.
2. `<ng-container *ngComponentOutlet="widget.component; inputs: widget.inputs" />` renders one widget.
3. `[...widgets].reverse()` gives you a new array. `reverse()` alone would change the old one.

## Why it works

A component class is just a value, so it can sit in an array, come from a config, or be loaded with `import()`. `ngComponentOutlet` creates it, passes the inputs and destroys it again. For full control there is `ViewContainerRef.createComponent()`.
