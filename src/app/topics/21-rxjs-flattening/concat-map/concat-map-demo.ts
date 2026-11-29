import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { concatMap, Subject } from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { flattenLanes } from '../_shared/flatten-lanes';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

@Component({
  imports: [MarblePlayer, RequestTimeline],
  selector: 'app-concat-map-demo',
  styleUrl: './concat-map-demo.scss',
  templateUrl: './concat-map-demo.html',
})
export default class ConcatMapDemo {
  // THE FOUR CLICKS
  protected readonly tracker = new RequestTracker();
  protected readonly lanes = (): LaneSpec[] =>
    flattenLanes('concatMap((n) => request(n))', this.tracker, (project) => concatMap(project));

  // A SAVE QUEUE: every click is saved, in order, one at a time (600 ms each)
  protected readonly saveTracker = new RequestTracker();
  protected readonly clicks = signal(0);
  protected readonly saved = signal<number[]>([]);
  protected readonly waiting = computed(() => this.clicks() - this.saveTracker.counts().started);
  private readonly saves = new Subject<number>();

  constructor() {
    const subscription = this.saves
      .pipe(concatMap((version) => this.saveTracker.request(`save v${version}`, 600, version)))
      .subscribe((version) => this.saved.update((list) => [...list, version]));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected save(): void {
    this.clicks.update((count) => count + 1);
    this.saves.next(this.clicks());
  }
}
