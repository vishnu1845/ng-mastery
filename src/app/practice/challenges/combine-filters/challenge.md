## Task

There are two streams: `village$` and `minLevel$`. Build `visible$`, which always holds the ninjas that match **both** filters. The full list must be there from the start, before anybody touches a filter.

## Starter

```ts
import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';

interface Ninja {
  name: string;
  village: string;
  level: number;
}

const NINJAS: Ninja[] = [
  { name: 'Naruto', village: 'Konoha', level: 90 },
  { name: 'Konohamaru', village: 'Konoha', level: 40 },
  { name: 'Gaara', village: 'Suna', level: 85 },
  { name: 'Kankuro', village: 'Suna', level: 55 },
];

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  template: `
    <button (click)="village$.next('')">All villages</button>
    <button (click)="village$.next('Konoha')">Konoha</button>
    <button (click)="village$.next('Suna')">Suna</button>
    <br />
    <button (click)="minLevel$.next(0)">Any level</button>
    <button (click)="minLevel$.next(80)">Level 80+</button>
    <ul>
      @for (ninja of visible$ | async; track ninja.name) {
        <li>{{ ninja.name }}</li>
      }
    </ul>
  `,
})
export class App {
  readonly village$ = new Subject<string>();
  readonly minLevel$ = new Subject<number>();

  readonly visible$: Observable<Ninja[]> = of([]);
}
```

## Solution

```ts
import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';

interface Ninja {
  name: string;
  village: string;
  level: number;
}

const NINJAS: Ninja[] = [
  { name: 'Naruto', village: 'Konoha', level: 90 },
  { name: 'Konohamaru', village: 'Konoha', level: 40 },
  { name: 'Gaara', village: 'Suna', level: 85 },
  { name: 'Kankuro', village: 'Suna', level: 55 },
];

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  template: `
    <button (click)="village$.next('')">All villages</button>
    <button (click)="village$.next('Konoha')">Konoha</button>
    <button (click)="village$.next('Suna')">Suna</button>
    <br />
    <button (click)="minLevel$.next(0)">Any level</button>
    <button (click)="minLevel$.next(80)">Level 80+</button>
    <ul>
      @for (ninja of visible$ | async; track ninja.name) {
        <li>{{ ninja.name }}</li>
      }
    </ul>
  `,
})
export class App {
  readonly village$ = new BehaviorSubject('');
  readonly minLevel$ = new BehaviorSubject(0);

  readonly visible$: Observable<Ninja[]> = combineLatest([this.village$, this.minLevel$]).pipe(
    map(([village, minLevel]) =>
      NINJAS.filter((ninja) => (!village || ninja.village === village) && ninja.level >= minLevel),
    ),
  );
}
```

## Hints

1. `combineLatest([a$, b$])` gives you both newest values whenever one of them changes.
2. It stays silent until **every** stream has a value. Make the filters start with one: a `BehaviorSubject`, or `startWith()`.
3. Then `map(([village, minLevel]) => NINJAS.filter(…))` works out the list.

## Why it works

`combineLatest` is the operator for "several inputs, one result". The trap interviewers ask about is the start: with plain Subjects it emits nothing until each one has emitted. That is why filters are a `BehaviorSubject` or get a `startWith()`.
