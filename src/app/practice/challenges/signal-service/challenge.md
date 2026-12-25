## Task

This is how most services looked for years: a `BehaviorSubject`, constructor injection, `subscribe()` in `ngOnInit` and an unsubscribe in `ngOnDestroy`. Move it to a signal and `inject()`. Nothing changes for the user.

## Starter

```ts
import { Component, Injectable, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly teamSubject = new BehaviorSubject<string[]>(['Naruto', 'Sakura']);
  readonly team$ = this.teamSubject.asObservable();

  add(name: string): void {
    this.teamSubject.next([...this.teamSubject.value, name]);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <h1>Team of {{ team.length }}</h1>
    <p>{{ team.join(', ') }}</p>
    <button (click)="addSasuke()">Add Sasuke</button>
  `,
})
export class App implements OnInit, OnDestroy {
  team: string[] = [];
  private subscription?: Subscription;

  constructor(private readonly service: TeamService) {}

  ngOnInit(): void {
    this.subscription = this.service.team$.subscribe((team) => (this.team = team));
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  addSasuke(): void {
    this.service.add('Sasuke');
  }
}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class TeamService {
  private readonly members = signal(['Naruto', 'Sakura']);
  readonly team = this.members.asReadonly();

  add(name: string): void {
    this.members.update((members) => [...members, name]);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <h1>Team of {{ team().length }}</h1>
    <p>{{ team().join(', ') }}</p>
    <button (click)="addSasuke()">Add Sasuke</button>
  `,
})
export class App {
  private readonly service = inject(TeamService);
  readonly team = this.service.team;

  addSasuke(): void {
    this.service.add('Sasuke');
  }
}
```

## Hints

1. `new BehaviorSubject([...])` becomes a private `signal([...])`, and `asObservable()` becomes `asReadonly()`.
2. `next([...this.teamSubject.value, name])` becomes `update((members) => [...members, name])`.
3. The component reads the signal in its template, so the subscription, `ngOnInit` and `ngOnDestroy` all go.

## Why it works

A `BehaviorSubject` was a value with a list of listeners, and so is a signal, but Angular itself is the listener: no subscribe, no unsubscribe, no leak. Keep RxJS for streams over time (typing, sockets) and use signals for state.
