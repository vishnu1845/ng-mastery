import { Topic } from '@core/models/topic.model';

export const rxjsCombinationTopic: Topic = {
  id: 20,
  slug: 'rxjs-combination',
  title: 'RxJS Operators: Combination',
  part: 'rxjs',
  outline: [
    'merge-vs-concat',
    'fork-join',
    'combine-latest',
    'zip',
    'with-latest-from',
    'race',
    'compared',
  ],
  lessons: [
    { slug: 'merge-vs-concat', title: 'merge vs concat' },
    { slug: 'fork-join', title: 'forkJoin' },
    { slug: 'combine-latest', title: 'combineLatest' },
    { slug: 'zip', title: 'zip' },
    { slug: 'with-latest-from', title: 'withLatestFrom' },
    { slug: 'race', title: 'race' },
    { slug: 'compared', title: 'All seven, side by side' },
  ],
  content: () => import('./lessons'),
};
