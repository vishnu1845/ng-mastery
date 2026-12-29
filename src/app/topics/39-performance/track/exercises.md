# Predict: How many rows are made again?

The server sends the same three heroes as **new objects**. The list tracks by `id`. How many rows does Angular create after the click?

## Code

```ts
import { Component, input, signal } from '@angular/core';

@Component({ selector: 'app-row', template: `{{ name() }}` })
export class Row {
  readonly name = input.required<string>();

  constructor() {
    console.log('row');
  }
}

const load = () => [
  { id: 1, name: 'Tanjiro' },
  { id: 2, name: 'Nezuko' },
  { id: 3, name: 'Zenitsu' },
];

@Component({
  selector: 'app-root',
  imports: [Row],
  template: `
    <button (click)="heroes.set(load())">Refresh</button>
    @for (hero of heroes(); track hero.id) {
      <app-row [name]="hero.name" />
    }
  `,
})
export class App {
  protected readonly load = load;
  heroes = signal(load());
}
```

## Answers

- [x] None: the three rows from the start are kept
- [ ] 3: every object is new
- [ ] 1: only the first one is checked

## Checks

- log "row, row, row" | click "Refresh" | log "row, row, row"

## Why

With `track hero.id`, Angular recognises the heroes by their id and keeps their rows. With `track hero`, the new objects would be strangers: three rows thrown away, three created. Try it: change the `track` and press Run.
