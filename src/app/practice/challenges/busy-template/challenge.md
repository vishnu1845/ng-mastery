## Task

Type your name and watch the console: `ranking()` sorts the whole list again **for every letter**, although the scores didn't change. Make it run only when the scores change, and keep the page the same.

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="name">Your name</label>
    <input id="name" [value]="name()" (input)="name.set($event.target.value)" />
    <p>Hello {{ name() }}</p>

    <ol>
      @for (player of ranking(); track player.name) {
        <li>{{ player.name }}: {{ player.score }}</li>
      }
    </ol>
    <button (click)="win()">Point for Kageyama</button>
  `,
})
export class App {
  readonly name = signal('');
  readonly scores = signal([
    { name: 'Hinata', score: 21 },
    { name: 'Kageyama', score: 20 },
    { name: 'Tsukishima', score: 25 },
  ]);

  ranking() {
    console.log('sorting');
    return [...this.scores()].sort((a, b) => b.score - a.score);
  }

  win(): void {
    this.scores.update((scores) =>
      scores.map((item) => (item.name === 'Kageyama' ? { ...item, score: item.score + 2 } : item)),
    );
  }
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="name">Your name</label>
    <input id="name" [value]="name()" (input)="name.set($event.target.value)" />
    <p>Hello {{ name() }}</p>

    <ol>
      @for (player of ranking(); track player.name) {
        <li>{{ player.name }}: {{ player.score }}</li>
      }
    </ol>
    <button (click)="win()">Point for Kageyama</button>
  `,
})
export class App {
  readonly name = signal('');
  readonly scores = signal([
    { name: 'Hinata', score: 21 },
    { name: 'Kageyama', score: 20 },
    { name: 'Tsukishima', score: 25 },
  ]);

  readonly ranking = computed(() => {
    console.log('sorting');
    return [...this.scores()].sort((a, b) => b.score - a.score);
  });

  win(): void {
    this.scores.update((scores) =>
      scores.map((item) => (item.name === 'Kageyama' ? { ...item, score: item.score + 2 } : item)),
    );
  }
}
```

## Hints

1. Angular can't know what a method returns, so it calls it on every render of this template.
2. You want: "calculate again only when `scores` changes". Which signal function remembers its result?
3. `readonly ranking = computed(() => { … })`. The template stays `ranking()`.

## Why it works

In a template, `ranking()` looks the same for a method and for a signal, but a method runs on every render, while a `computed()` returns the remembered result until something it read has changed. A pure pipe does the same for values that aren't signals.
