import { Topic } from '@core/models/topic.model';

export const rxjsFlatteningTopic: Topic = {
  id: 21,
  slug: 'rxjs-flattening',
  title: 'RxJS Operators: Flattening (switchMap & co.)',
  part: 'rxjs',
  outline: [
    'why-flatten',
    'switch-map',
    'merge-map',
    'concat-map',
    'exhaust-map',
    'compared',
    'dependent-calls',
  ],
  lessons: [
    { slug: 'why-flatten', title: 'Why flatten?' },
    { slug: 'switch-map', title: 'switchMap' },
    { slug: 'merge-map', title: 'mergeMap' },
    { slug: 'concat-map', title: 'concatMap' },
    { slug: 'exhaust-map', title: 'exhaustMap' },
    { slug: 'compared', title: 'All four, side by side' },
    { slug: 'dependent-calls', title: 'Dependent API calls' },
  ],
  content: () => import('./lessons'),
};
