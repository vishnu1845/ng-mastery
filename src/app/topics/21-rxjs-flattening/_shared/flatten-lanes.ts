import { Observable, OperatorFunction } from 'rxjs';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { emitAt, RequestTracker } from './request-tracker';

/** The same four clicks in every lesson: three quick ones, a pause, one more. */
export const CLICKS: [string, number][] = [
  ['1', 0],
  ['2', 300],
  ['3', 600],
  ['4', 1600],
];
/** Every request takes this long. */
export const REQUEST_MS = 500;

type Flatten = (project: (click: string) => Observable<string>) => OperatorFunction<string, string>;

/** Lanes for one flattening operator: the clicks, and what came out. Resets the tracker. */
export function flattenLanes(code: string, tracker: RequestTracker, flatten: Flatten): LaneSpec[] {
  tracker.reset();
  const clicks$ = emitAt(CLICKS);
  return [
    { code: 'clicks$ (at 0, 300, 600, 1600 ms)', source$: clicks$, input: true },
    {
      code,
      source$: clicks$.pipe(
        flatten((click) => tracker.request(`request ${click}`, REQUEST_MS, `r${click}`)),
      ),
    },
  ];
}
