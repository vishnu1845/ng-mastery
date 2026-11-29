import { Component } from '@angular/core';
import { mergeMap, of } from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { flattenLanes } from '../_shared/flatten-lanes';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

/** How long each user takes to load: the first one is the slowest. */
const LOAD_MS: Record<number, number> = { 1: 900, 2: 300, 3: 600 };

@Component({
  imports: [MarblePlayer, RequestTimeline],
  selector: 'app-merge-map-demo',
  styleUrl: './merge-map-demo.scss',
  templateUrl: './merge-map-demo.html',
})
export default class MergeMapDemo {
  // THE FOUR CLICKS
  protected readonly tracker = new RequestTracker();
  protected readonly lanes = (): LaneSpec[] =>
    flattenLanes('mergeMap((n) => request(n))', this.tracker, (project) => mergeMap(project));

  // OUT OF ORDER: three ids at once, the first one is the slowest
  protected readonly orderTracker = new RequestTracker();
  protected readonly orderLanes = (): LaneSpec[] => {
    this.orderTracker.reset();
    const ids$ = of(1, 2, 3);
    return [
      { code: 'of(1, 2, 3)', source$: ids$, input: true },
      {
        code: 'mergeMap((id) => loadUser(id))',
        source$: ids$.pipe(
          mergeMap((id) => this.orderTracker.request(`user ${id}`, LOAD_MS[id], `u${id}`)),
        ),
      },
    ];
  };

  // A CONCURRENCY LIMIT: five uploads, two at a time
  protected readonly uploadTracker = new RequestTracker();
  protected readonly uploadLanes = (): LaneSpec[] => {
    this.uploadTracker.reset();
    const files$ = of('a', 'b', 'c', 'd', 'e');
    return [
      { code: 'files$', source$: files$, input: true },
      {
        code: 'mergeMap((file) => upload(file), 2)',
        source$: files$.pipe(
          mergeMap((file) => this.uploadTracker.request(`upload ${file}`, 400, `${file}✓`), 2),
        ),
      },
    ];
  };
}
