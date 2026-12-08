import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  defaultIfEmpty,
  EMPTY,
  endWith,
  map,
  Observable,
  startWith,
  Subscription,
  timer,
} from 'rxjs';
import { MarblePlayer } from '../_shared/marble-player';
import { LaneSpec } from '../_shared/marbles';

interface ProfileState {
  loading: boolean;
  name: string | null;
}

/** A pretend HTTP call: one value after 800 ms, then complete. */
function loadProfile(): Observable<string> {
  return timer(800).pipe(map(() => 'Naruto'));
}

@Component({
  imports: [MarblePlayer, ReactiveFormsModule],
  selector: 'app-start-with-demo',
  styleUrl: './start-with-demo.scss',
  templateUrl: './start-with-demo.html',
})
export default class StartWithDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const data$ = timer(1200).pipe(map(() => 'data'));
    return [
      { code: 'data$', source$: data$, input: true },
      { code: "startWith('loading')", source$: data$.pipe(startWith('loading')) },
      { code: "endWith('done')", source$: data$.pipe(endWith('done')) },
      { code: "EMPTY.pipe(defaultIfEmpty('none'))", source$: EMPTY.pipe(defaultIfEmpty('none')) },
    ];
  };

  // A FORM FIELD: valueChanges only fires on a change
  protected readonly city = new FormControl('Pune', { nonNullable: true });
  protected readonly plain = signal<string | null>(null);
  protected readonly withStart = signal<string | null>(null);

  // A LOADING STATE: startWith gives the template something to show at once
  protected readonly states = signal<string[]>([]);
  private loadSubscription?: Subscription;

  constructor() {
    const subscriptions = new Subscription();
    subscriptions.add(this.city.valueChanges.subscribe((value) => this.plain.set(value)));
    subscriptions.add(
      this.city.valueChanges
        .pipe(startWith(this.city.value))
        .subscribe((value) => this.withStart.set(value)),
    );
    inject(DestroyRef).onDestroy(() => {
      subscriptions.unsubscribe();
      this.loadSubscription?.unsubscribe();
    });
  }

  protected load(): void {
    this.loadSubscription?.unsubscribe();
    this.states.set([]);
    const started = performance.now();
    this.loadSubscription = loadProfile()
      .pipe(
        map((name): ProfileState => ({ loading: false, name })),
        startWith<ProfileState>({ loading: true, name: null }),
      )
      .subscribe((state) => {
        const ms = Math.round(performance.now() - started);
        const text = state.loading ? 'loading: true' : `loading: false, name: ${state.name}`;
        this.states.update((states) => [...states, `${ms} ms: ${text}`]);
      });
  }
}
