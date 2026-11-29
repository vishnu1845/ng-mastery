import { Component, DestroyRef, inject, signal } from '@angular/core';
import { exhaustMap, Subject } from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { flattenLanes } from '../_shared/flatten-lanes';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

@Component({
  imports: [MarblePlayer, RequestTimeline],
  selector: 'app-exhaust-map-demo',
  styleUrl: './exhaust-map-demo.scss',
  templateUrl: './exhaust-map-demo.html',
})
export default class ExhaustMapDemo {
  // THE FOUR CLICKS
  protected readonly tracker = new RequestTracker();
  protected readonly lanes = (): LaneSpec[] =>
    flattenLanes('exhaustMap((n) => request(n))', this.tracker, (project) => exhaustMap(project));

  // A PAY BUTTON: clicks while a payment runs are ignored (800 ms each)
  protected readonly payTracker = new RequestTracker();
  protected readonly clicks = signal(0);
  protected readonly paid = signal(0);
  private readonly payClicks = new Subject<void>();

  constructor() {
    const subscription = this.payClicks
      .pipe(exhaustMap(() => this.payTracker.request(`payment`, 800, '₹499')))
      .subscribe(() => this.paid.update((count) => count + 1));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected pay(): void {
    this.clicks.update((count) => count + 1);
    this.payClicks.next();
  }
}
