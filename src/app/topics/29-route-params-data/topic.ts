import { Topic } from '@core/models/topic.model';

export const routeParamsDataTopic: Topic = {
  id: 29,
  slug: 'route-params-data',
  title: 'Route Params, Query Params & Route Data',
  part: 'routing',
  outline: [
    'path-params',
    'query-params',
    'snapshot-vs-observable',
    'input-binding',
    'route-data-state',
    'relative-navigation',
    'params-inheritance',
    'url-state',
  ],
  lessons: [
    { slug: 'path-params', title: 'Path params (/users/:id)' },
    { slug: 'query-params', title: 'Query params & fragments' },
    { slug: 'snapshot-vs-observable', title: 'ActivatedRoute: snapshot vs Observables' },
    { slug: 'input-binding', title: 'Params as input() (withComponentInputBinding)' },
    { slug: 'route-data-state', title: 'Route data & navigation state' },
    { slug: 'relative-navigation', title: 'Relative navigation (relativeTo)' },
    { slug: 'params-inheritance', title: 'Params inheritance (v22 default)' },
    { slug: 'url-state', title: 'Real example: the URL as page state' },
  ],
  content: () => import('./lessons'),
};
