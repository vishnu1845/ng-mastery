import { HttpInterceptorFn, withInterceptors } from '@angular/common/http';
import { Component, EnvironmentInjector, inject } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { catchError, debounceTime, map, mergeMap, Observable, of, Subject, switchMap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { requests, ScenarioApi, ScenarioApiOptions, withApi } from '../_shared/scenario-api';
import { SearchState, UserSearch } from './user-search';

/** The server answers the query "na" slowly (600 ms) and everything else fast. */
const slowNa: HttpInterceptorFn = (req, next) =>
  next(req.params.get('q') === 'na' ? req.clone({ setParams: { delay: '600' } }) : req);

/** The server fails the query "error" with a 500. */
const failError: HttpInterceptorFn = (req, next) =>
  next(req.params.get('q') === 'error' ? req.clone({ setParams: { fail: '500' } }) : req);

const firstNames = (state: SearchState) =>
  state.users.map((user) => user.name.split(' ')[0]).join(', ') || 'none';

@Component({
  selector: 'app-search-debounce-demo',
  imports: [CaseList, UserSearch],
  templateUrl: './search-debounce-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class SearchDebounceDemo {
  private readonly env = inject(EnvironmentInjector);

  /** Types each term into a fresh search box, waiting `gap` ms after each one. */
  private type(
    steps: [term: string, gap: number][],
    options: ScenarioApiOptions = {},
    report: (search: UserSearch, api: ScenarioApi) => string = (search, api) =>
      `${requests(api.server)} · results: ${firstNames(search.state())}`,
  ): Promise<string> {
    return withApi(this.env, options, (api) =>
      measure(UserSearch, api.injector, async (box) => {
        for (const [term, gap] of steps) {
          box.instance.search(term);
          await wait(gap);
        }
        return report(box.instance, api);
      }),
    );
  }

  /** "na" then "nar" through a hand-built pipeline, to compare flattening operators. */
  private race(flatten: 'switchMap' | 'mergeMap'): Promise<string> {
    return withApi(this.env, { features: [withInterceptors([slowNa])] }, async (api) => {
      const shown: string[] = [];
      const terms = new Subject<string>();
      const fetch = (query: string): Observable<string> =>
        api.http.get<User[]>('api/users', { params: { q: query } }).pipe(map(() => query));
      const answers =
        flatten === 'switchMap'
          ? terms.pipe(debounceTime(300), switchMap(fetch))
          : terms.pipe(debounceTime(300), mergeMap(fetch));
      const subscription = answers.subscribe((query) => shown.push(query));
      terms.next('na');
      await wait(350);
      terms.next('nar');
      await wait(1000);
      subscription.unsubscribe();
      return `${flatten}: answers shown: ${shown.join(' then ')} · the screen ends on "${shown.at(-1)}"`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: "Type 'naruto' one letter at a time, 50 ms apart",
      run: () =>
        this.type([
          ['n', 50],
          ['na', 50],
          ['nar', 50],
          ['naru', 50],
          ['narut', 50],
          ['naruto', 450],
        ]),
    },
    {
      code: "Type 'na', pause 450 ms, then 'nar'",
      run: () =>
        this.type([
          ['na', 450],
          ['nar', 450],
        ]),
    },
    {
      code: "Type 'nar', pause, then 'nar ' (a trailing space)",
      run: () =>
        this.type([
          ['nar', 450],
          ['nar ', 450],
        ]),
    },
    {
      code: "Type one letter: 'n'",
      run: () => this.type([['n', 450]]),
    },
    {
      code: "A slow server (500 ms): 'na', then 'nar' while 'na' is still loading",
      run: () =>
        this.type(
          [
            ['na', 350],
            ['nar', 1000],
          ],
          { delay: 500 },
          (search, api) =>
            `requests: ${api.server.log.length} · cancelled: ${api.server.cancelled} · results for "${search.state().query}": ${firstNames(search.state())}`,
        ),
    },
    {
      code: "'na' answers after 'nar' (600 ms vs 30 ms): mergeMap",
      run: () => this.race('mergeMap'),
    },
    {
      code: "'na' answers after 'nar' (600 ms vs 30 ms): switchMap",
      run: () => this.race('switchMap'),
    },
    {
      code: "The server fails one search ('error'), then the user types 'itachi'",
      run: () =>
        this.type(
          [
            ['error', 450],
            ['itachi', 450],
          ],
          { features: [withInterceptors([failError])] },
          (search, api) =>
            `${requests(api.server)} · after the error, results: ${firstNames(search.state())}`,
        ),
    },
    {
      code: 'The same, with catchError outside switchMap',
      run: () =>
        withApi(this.env, { features: [withInterceptors([failError])] }, async (api) => {
          const terms = new Subject<string>();
          const seen: string[] = [];
          const subscription = terms
            .pipe(
              debounceTime(300),
              switchMap((query) => api.http.get<User[]>('api/users', { params: { q: query } })),
              map((users) => `${users.length} users`),
              catchError(() => of('error shown')),
            )
            .subscribe({ next: (text) => seen.push(text), complete: () => seen.push('complete') });
          terms.next('error');
          await wait(450);
          terms.next('itachi');
          await wait(450);
          subscription.unsubscribe();
          return `${seen.join(' → ')} · ${requests(api.server)}`;
        }),
    },
  ];
}
