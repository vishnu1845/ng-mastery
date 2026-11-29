import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  debounceTime,
  distinctUntilChanged,
  MonoTypeOperatorFunction,
  Observable,
  pipe,
  Subject,
  Subscription,
  switchMap,
} from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { flattenLanes } from '../_shared/flatten-lanes';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

type Mode = 'plain' | 'debounced';

const TOPICS = [
  'Angular',
  'Animations',
  'Signals',
  'RxJS',
  'Routing',
  'Forms',
  'Testing',
  'Services',
];

@Component({
  imports: [MarblePlayer, RequestTimeline],
  selector: 'app-switch-map-demo',
  styleUrl: './switch-map-demo.scss',
  templateUrl: './switch-map-demo.html',
})
export default class SwitchMapDemo {
  // THE FOUR CLICKS
  protected readonly tracker = new RequestTracker();
  protected readonly lanes = (): LaneSpec[] =>
    flattenLanes('switchMap((n) => request(n))', this.tracker, (project) => switchMap(project));

  // A SEARCH BOX: every request takes 600 ms
  protected readonly searchTracker = new RequestTracker();
  protected readonly mode = signal<Mode>('plain');
  protected readonly keys = signal(0);
  protected readonly results = signal<string[] | null>(null);
  private readonly terms = new Subject<string>();
  private subscription = new Subscription();

  constructor() {
    this.connect();
    inject(DestroyRef).onDestroy(() => this.subscription.unsubscribe());
  }

  protected type(term: string): void {
    this.keys.update((keys) => keys + 1);
    this.terms.next(term);
  }

  protected pick(mode: Mode, field: HTMLInputElement): void {
    this.mode.set(mode);
    field.value = '';
    this.connect();
  }

  // ONE SEARCH PIPELINE, with or without the debounce in front
  private connect(): void {
    this.subscription.unsubscribe();
    this.searchTracker.reset();
    this.keys.set(0);
    this.results.set(null);
    const before: MonoTypeOperatorFunction<string> =
      this.mode() === 'debounced'
        ? pipe(debounceTime(300), distinctUntilChanged())
        : (source) => source;
    this.subscription = this.terms
      .pipe(
        before,
        switchMap((term) => this.search(term)),
      )
      .subscribe((results) => this.results.set(results));
  }

  private search(term: string): Observable<string[]> {
    const found = TOPICS.filter((topic) => topic.toLowerCase().includes(term.toLowerCase()));
    return this.searchTracker.request(`"${term}"`, 600, found);
  }
}
