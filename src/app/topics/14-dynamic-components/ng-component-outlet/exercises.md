# Write: Pick the widget by name

Show `Weather` or `News`, whatever `widget` holds. No `@if`: the class itself is the value.

## Code

```ts
import { NgComponentOutlet } from '@angular/common';
import { Component, signal, Type } from '@angular/core';

@Component({ selector: 'app-weather', template: `<p>Sunny in Konoha</p>` })
export class Weather {}

@Component({ selector: 'app-news', template: `<p>Naruto is Hokage</p>` })
export class News {}

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <button (click)="widget.set(news)">News</button>
    <!-- show the widget here -->
  `,
})
export class App {
  protected readonly news = News;
  widget = signal<Type<unknown>>(Weather);
}
```

## Solution

```ts
import { NgComponentOutlet } from '@angular/common';
import { Component, signal, Type } from '@angular/core';

@Component({ selector: 'app-weather', template: `<p>Sunny in Konoha</p>` })
export class Weather {}

@Component({ selector: 'app-news', template: `<p>Naruto is Hokage</p>` })
export class News {}

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <button (click)="widget.set(news)">News</button>
    <ng-container [ngComponentOutlet]="widget()" />
  `,
})
export class App {
  protected readonly news = News;
  widget = signal<Type<unknown>>(Weather);
}
```

## Checks

- It starts with the weather, and switches | see "Sunny in Konoha" | click "News" | see "Naruto is Hokage" | don't see "Sunny"

## Hint

`[ngComponentOutlet]` takes a component class. Put it on an `<ng-container>`, so there is no extra element.

## Why

A component class is a value like any other, so it can live in a signal, a config or a map. The outlet creates it, and destroys the old one when the value changes.
